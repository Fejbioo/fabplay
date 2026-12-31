import { ucebnicaIndex } from './fyziologia-index.js'
import searchIndexUrl from './fyziologia-search.json?url'
import { bindFeedbackLinks } from '../config.js'
import { initSidebar } from '../components/sidebar.js'
import { getLightbox } from '../components/lightbox.js'

const LAST_CHAPTER_STORAGE_KEY = 'fyziologia-last-chapter'
const DEFAULT_TITLE = 'Fyziológia - skriptá | Fabian Smolár'
const LOADING_DELAY_MS = 150

const kapitolyLoaders = import.meta.glob('./kapitoly/*.html', {
    query: '?raw',
    import: 'default',
})

const obsahCache = new Map()
const prebiehajuceNacitania = new Map()

function escHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

function normalizujText(text = '') {
    return String(text ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
}

function ocistiNazovKapitoly(nazov = '') {
    return String(nazov)
        .replace(/\s*[-–—]\s*Neoveren[ýy]\s+obsah.*$/i, '')
        .trim()
}

const vsetkyKapitoly = []
ucebnicaIndex.forEach((kategoria) => {
    kategoria.kapitoly.forEach((kapitola) => {
        const normalizovanyNazov = normalizujText(kapitola.nazov)
        const jeNeoverena = normalizovanyNazov.includes('neovereny obsah')
        const cistyNazov = jeNeoverena ? ocistiNazovKapitoly(kapitola.nazov) : kapitola.nazov

        vsetkyKapitoly.push({
            ...kapitola,
            jeUvod: kapitola.code === 'uvod',
            index: vsetkyKapitoly.length,
            kategoria: kategoria.kategoria,
            normalizovanyNazov,
            jeNeoverena,
            cistyNazov,
        })
    })
})

const kapitolyPodlaId = new Map(vsetkyKapitoly.map((kapitola) => [kapitola.id, kapitola]))
const kapitolyPodlaKodu = new Map(vsetkyKapitoly.map((kapitola) => [kapitola.code, kapitola]))

function nacitajObsahKapitoly(kapitola) {
    if (obsahCache.has(kapitola.code)) {
        return Promise.resolve(obsahCache.get(kapitola.code))
    }

    if (prebiehajuceNacitania.has(kapitola.code)) {
        return prebiehajuceNacitania.get(kapitola.code)
    }

    const loader = kapitolyLoaders[`./kapitoly/${kapitola.code}.html`]
    if (!loader) {
        return Promise.reject(new Error(`Chýba súbor kapitoly: ${kapitola.code}.html`))
    }

    const promise = loader()
        .then((html) => {
            obsahCache.set(kapitola.code, html)
            return html
        })
        .finally(() => {
            prebiehajuceNacitania.delete(kapitola.code)
        })

    prebiehajuceNacitania.set(kapitola.code, promise)
    return promise
}

function prednacitajKapitolu(kapitola) {
    if (!kapitola || obsahCache.has(kapitola.code) || prebiehajuceNacitania.has(kapitola.code)) {
        return
    }
    nacitajObsahKapitoly(kapitola).catch(() => {})
}

function naplanujPrednacitanieDalsej(kapitola) {
    if (!kapitola) return
    const dalsiaKapitola = vsetkyKapitoly[kapitola.index + 1]
    if (!dalsiaKapitola) return

    const spusti = () => prednacitajKapitolu(dalsiaKapitola)
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(spusti, { timeout: 1500 })
    } else {
        window.setTimeout(spusti, 150)
    }
}

function najdiKapitoluPodlaParametra(param) {
    const kluc = String(param ?? '').trim()
    if (!kluc) return null
    return kapitolyPodlaKodu.get(kluc) ?? kapitolyPodlaId.get(kluc) ?? null
}

function vytvorUrlPreKapitolu(kapitola) {
    const url = new URL(window.location.href)
    url.hash = ''
    if (kapitola.jeUvod) {
        url.searchParams.delete('kapitola')
    } else {
        url.searchParams.set('kapitola', kapitola.code)
    }
    return `${url.pathname}${url.search}`
}

function ulozPoslednuKapitolu(kapitola) {
    if (!kapitola || kapitola.jeUvod) return
    try {
        localStorage.setItem(LAST_CHAPTER_STORAGE_KEY, kapitola.code)
    } catch {
        // Ignoruj chybu prístupu k localStorage (napr. súkromný režim)
    }
}

function nacitajPoslednuKapitolu() {
    try {
        const ulozenyKod = localStorage.getItem(LAST_CHAPTER_STORAGE_KEY)
        const kapitola = najdiKapitoluPodlaParametra(ulozenyKod)
        return kapitola && !kapitola.jeUvod ? kapitola : null
    } catch {
        return null
    }
}

function renderSidebar(normalizovanyDotaz = '', fulltextIndex = null) {
    const obsahSidebaru = ucebnicaIndex
        .map((kategoria) => {
            const filtrovaneKapitoly = kategoria.kapitoly.filter((kap) => {
                const indexKap = kapitolyPodlaId.get(kap.id)
                if (!indexKap) return false
                if (!normalizovanyDotaz) return true

                const zdrojTextu =
                    fulltextIndex && Object.prototype.hasOwnProperty.call(fulltextIndex, kap.id)
                        ? fulltextIndex[kap.id]
                        : indexKap.normalizovanyNazov

                return zdrojTextu.includes(normalizovanyDotaz)
            })

            if (filtrovaneKapitoly.length === 0) return ''

            return `
            <div class="mb-6">
                <h3 class="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-stone-400 mb-2 px-3">
                    ${kategoria.kategoria}
                </h3>
                <ul class="flex flex-col gap-0.5">
                    ${filtrovaneKapitoly
                        .map((kap) => {
                            const indexKap = kapitolyPodlaId.get(kap.id)
                            const nazov = indexKap?.cistyNazov ?? kap.nazov
                            const neoverenaAttr = indexKap?.jeNeoverena
                                ? ' title="Neoverený obsah (zatiaľ bez revízie)"'
                                : ''
                            const neoverenaBodka = indexKap?.jeNeoverena
                                ? '<span class="mt-1.5 size-2 rounded-full bg-amber-400 shrink-0" aria-label="Neoverený obsah"></span>'
                                : ''

                            return `
                        <li>
                            <button
                                type="button"
                                data-id="${escHtml(kap.id)}"${neoverenaAttr}
                                class="kapitola-btn w-full text-left px-3 py-2 text-[14px] text-slate-600 dark:text-stone-300 rounded-md hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors flex items-start justify-between gap-2"
                            >
                                <span class="min-w-0">${escHtml(nazov)}</span>
                                ${neoverenaBodka}
                            </button>
                        </li>
                    `
                        })
                        .join('')}
                </ul>
            </div>
        `
        })
        .join('')

    if (obsahSidebaru.trim()) return obsahSidebaru

    return `
        <p class="px-3 py-2 text-sm text-slate-400 dark:text-stone-400">
            Pre zadaný výraz sa nenašli žiadne kapitoly.
        </p>
    `
}

export function initFyziologia() {
    const sidebarContainer = document.getElementById('sidebar-nav')
    const obsahContainer = document.getElementById('obsah-kapitoly')
    const sidebar = document.getElementById('sidebar')

    if (!sidebarContainer || !obsahContainer || !sidebar) return

    if (vsetkyKapitoly.length === 0) {
        obsahContainer.innerHTML = `
            <p class="text-slate-400 dark:text-stone-400 text-sm px-4 py-6">Žiadne kapitoly sa nenašli.</p>
        `
        return
    }

    let aktivnaKapitolaId = null
    let aktivneRequestId = 0
    let normalizovanyDotaz = ''
    let fulltextIndex = null
    let fulltextPromise = null
    let fulltextStav = 'idle'

    // --- Vyhľadávacie pole ---
    const searchWrapper = document.createElement('div')
    searchWrapper.className = 'mb-4 px-1'
    searchWrapper.innerHTML = `
        <label for="kapitola-search" class="sr-only">Hľadať kapitolu</label>
        <input
            id="kapitola-search"
            type="search"
            placeholder="Vyhľadať slovo..."
            class="w-full rounded-md border border-slate-200 dark:border-stone-700 bg-white dark:bg-[#1c1b19] px-3 py-2 text-sm text-slate-700 dark:text-stone-200 placeholder:text-slate-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-900 focus:border-emerald-400 dark:focus:border-emerald-600"
        />
        <p id="kapitola-search-status" class="mt-1.5 px-1 text-[11px] text-slate-400 dark:text-stone-400 hidden" aria-live="polite"></p>
    `
    sidebar.insertBefore(searchWrapper, sidebarContainer)
    const searchInput = document.getElementById('kapitola-search')
    const searchStatus = document.getElementById('kapitola-search-status')

    function aktualizujStavVyhladavania() {
        if (!searchStatus) return
        if (fulltextStav === 'loading' && normalizovanyDotaz) {
            searchStatus.textContent = 'Načítavam fulltextové vyhľadávanie…'
            searchStatus.classList.remove('hidden')
        } else if (fulltextStav === 'error' && normalizovanyDotaz) {
            searchStatus.textContent = 'Fulltext nedostupný, hľadám len v názvoch.'
            searchStatus.classList.remove('hidden')
        } else {
            searchStatus.textContent = ''
            searchStatus.classList.add('hidden')
        }
    }

    function nacitajFulltextIndex() {
        if (fulltextIndex || fulltextPromise) return fulltextPromise

        fulltextStav = 'loading'
        aktualizujStavVyhladavania()

        fulltextPromise = fetch(searchIndexUrl)
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`)
                return res.json()
            })
            .then((data) => {
                fulltextIndex = data
                fulltextStav = 'ready'
                aktualizujStavVyhladavania()
                if (normalizovanyDotaz) {
                    vykresliSidebar()
                }
                return data
            })
            .catch(() => {
                fulltextPromise = null
                fulltextStav = 'error'
                aktualizujStavVyhladavania()
                return null
            })

        return fulltextPromise
    }

    // --- Scroll aktívnej položky v sidebare ---
    function scrollSidebarNaAktivnu(btn) {
        if (!btn || document.body.classList.contains('sidebar-collapsed')) return
        const sidebarRect = sidebar.getBoundingClientRect()
        if (sidebarRect.height === 0) return

        const btnRect = btn.getBoundingClientRect()
        const padding = 16
        if (btnRect.top < sidebarRect.top + padding) {
            sidebar.scrollTop += btnRect.top - sidebarRect.top - padding
        } else if (btnRect.bottom > sidebarRect.bottom - padding) {
            sidebar.scrollTop += btnRect.bottom - sidebarRect.bottom + padding
        }
    }

    // --- Pomocné šablóny pre obsah ---
    function vytvorNotFoundBanner(notFound) {
        if (!notFound) return ''
        return `
            <div role="status" class="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-sm text-amber-800 dark:text-amber-200">
                <span>Požadovaná kapitola sa nenašla. Zobrazujeme úvodné informácie.</span>
            </div>
        `
    }

    function vytvorHlavicku(kapitola) {
        return `
            <div class="mb-8 pb-6 border-b border-slate-200 dark:border-stone-800">
                <h1 class="font-serif text-2xl sm:text-4xl md:text-5xl leading-tight text-slate-900 dark:text-stone-100 wrap-break-word">${escHtml(kapitola.cistyNazov)}</h1>
            </div>
        `
    }

    function vytvorSpodnuNavigaciu(kapitola) {
        const prevKap = kapitola.index > 0 ? vsetkyKapitoly[kapitola.index - 1] : null
        const nextKap =
            kapitola.index < vsetkyKapitoly.length - 1 ? vsetkyKapitoly[kapitola.index + 1] : null

        const prevBtn = prevKap
            ? `
                <a
                    href="${escHtml(vytvorUrlPreKapitolu(prevKap))}"
                    data-kap-id="${escHtml(prevKap.id)}"
                    class="kapitola-nav-link inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-stone-700 bg-white dark:bg-[#1c1b19] text-sm font-semibold text-slate-700 dark:text-stone-200 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                >
                    ← Predchádzajúca
                </a>
            `
            : '<div></div>'

        const nextBtn = nextKap
            ? `
                <a
                    href="${escHtml(vytvorUrlPreKapitolu(nextKap))}"
                    data-kap-id="${escHtml(nextKap.id)}"
                    class="kapitola-nav-link inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-stone-700 bg-white dark:bg-[#1c1b19] text-sm font-semibold text-slate-700 dark:text-stone-200 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                >
                    Ďalšia →
                </a>
            `
            : ''

        return `
            <nav aria-label="Navigácia medzi kapitolami" class="mt-12 pt-6 border-t border-slate-200 dark:border-stone-800 flex items-center justify-between gap-4">
                ${prevBtn}
                ${nextBtn}
            </nav>
        `
    }

    // --- Priprava obrázkov pre lightbox ---
    function pripravObrazkyPreLightbox(kontajner, kapitola) {
        kontajner.querySelectorAll('.text-obsah img').forEach((img) => {
            img.classList.add('cursor-zoom-in')
            const obalujuciOdkaz = img.closest('a')
            const popis = (img.getAttribute('alt') || '').trim() || kapitola.cistyNazov

            if (obalujuciOdkaz) {
                obalujuciOdkaz.classList.add('cursor-zoom-in')
                obalujuciOdkaz.setAttribute('aria-label', `Zväčšiť obrázok: ${popis}`)
            } else {
                img.setAttribute('tabindex', '0')
                img.setAttribute('role', 'button')
                img.setAttribute('aria-label', `Zväčšiť obrázok: ${popis}`)
            }
        })
    }

    function otvorLightboxPreObrazok(targetImg, triggerEl) {
        const kapitola = kapitolyPodlaId.get(aktivnaKapitolaId)
        const obrazky = [...obsahContainer.querySelectorAll('.text-obsah img')]
        const startIndex = obrazky.indexOf(targetImg)
        if (startIndex === -1) return

        const nazovKapitoly = kapitola?.cistyNazov || ''
        const polozky = obrazky.map((ob) => {
            const altText = (ob.getAttribute('alt') || '').trim()
            const title = altText || nazovKapitoly
            const subtitle = altText && nazovKapitoly && altText !== nazovKapitoly ? nazovKapitoly : ''
            return {
                src: ob.getAttribute('src') || ob.currentSrc,
                alt: title,
                title,
                subtitle,
            }
        })

        getLightbox().open(polozky, startIndex, triggerEl)
    }

    // --- Obsah kapitoly ---
    function renderObsah(kapitola, obsahHtml, { notFound = false } = {}) {
        const poslednaKapitola = kapitola.jeUvod ? nacitajPoslednuKapitolu() : null
        const continueBanner = poslednaKapitola
            ? `
                <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/35 px-4 py-3.5">
                    <div class="min-w-0">
                        <p class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-0.5">
                            Pokračovať tam, kde si skončil
                        </p>
                        <p class="text-sm font-medium text-slate-800 dark:text-stone-100 line-clamp-2">
                            ${escHtml(poslednaKapitola.cistyNazov)}
                        </p>
                    </div>
                    <a
                        href="${escHtml(vytvorUrlPreKapitolu(poslednaKapitola))}"
                        data-kap-id="${escHtml(poslednaKapitola.id)}"
                        class="kapitola-nav-link shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                    >
                        Pokračovať →
                    </a>
                </div>
            `
            : ''

        const neoverenaBanner = kapitola.jeNeoverena
            ? `
                <div class="mb-6 inline-flex items-center gap-2 rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2 text-xs font-medium text-amber-800 dark:text-amber-200">
                    <span class="size-2 rounded-full bg-amber-500 shrink-0"></span>
                    <span>Neoverený obsah: táto kapitola zatiaľ neprešla odbornou revíziou.</span>
                </div>
            `
            : ''

        obsahContainer.innerHTML = `
            ${vytvorNotFoundBanner(notFound)}
            ${vytvorHlavicku(kapitola)}
            ${continueBanner}
            ${neoverenaBanner}
            <div class="text-obsah text-slate-700 dark:text-stone-300 leading-relaxed space-y-4">
                ${obsahHtml}
            </div>
            ${vytvorSpodnuNavigaciu(kapitola)}
        `

        bindFeedbackLinks(obsahContainer)
        pripravObrazkyPreLightbox(obsahContainer, kapitola)

        // --- Manuálne spustenie skriptov vložených cez innerHTML ---
        const skripty = obsahContainer.querySelectorAll('script')
        skripty.forEach((starySkript) => {
            const novySkript = document.createElement('script')

            Array.from(starySkript.attributes).forEach((attr) => {
                novySkript.setAttribute(attr.name, attr.value)
            })

            novySkript.appendChild(document.createTextNode(starySkript.innerHTML))

            starySkript.parentNode.replaceChild(novySkript, starySkript)
        })
    }

    function renderNacitavanie(kapitola, { notFound = false } = {}) {
        obsahContainer.innerHTML = `
            ${vytvorNotFoundBanner(notFound)}
            ${vytvorHlavicku(kapitola)}
            <div role="status" aria-live="polite" class="space-y-4 py-2 animate-pulse">
                <p class="text-sm text-slate-400 dark:text-stone-400">Načítavam kapitolu…</p>
                <div class="h-4 bg-slate-100 dark:bg-stone-800 rounded w-11/12"></div>
                <div class="h-4 bg-slate-100 dark:bg-stone-800 rounded w-full"></div>
                <div class="h-4 bg-slate-100 dark:bg-stone-800 rounded w-4/5"></div>
                <div class="h-4 bg-slate-100 dark:bg-stone-800 rounded w-5/6 mt-6"></div>
                <div class="h-4 bg-slate-100 dark:bg-stone-800 rounded w-2/3"></div>
            </div>
            ${vytvorSpodnuNavigaciu(kapitola)}
        `
    }

    function renderChybaNacitania(kapitola, { notFound = false } = {}) {
        obsahContainer.innerHTML = `
            ${vytvorNotFoundBanner(notFound)}
            ${vytvorHlavicku(kapitola)}
            <div role="alert" class="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 px-5 py-6 text-center space-y-4">
                <p class="text-sm text-amber-900 dark:text-amber-200">
                    Nepodarilo sa načítať obsah kapitoly. Skontroluj pripojenie na internet a skús to znova.
                </p>
                <button
                    type="button"
                    data-retry-kap-id="${escHtml(kapitola.id)}"
                    data-retry-not-found="${notFound ? 'true' : 'false'}"
                    class="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                    Skúsiť znova
                </button>
            </div>
            ${vytvorSpodnuNavigaciu(kapitola)}
        `
    }

    // --- Aktívne tlačidlo ---
    function nastavAktivneTlacidlo({ scrollIntoView = false } = {}) {
        let aktivneTlacidlo = null

        sidebarContainer.querySelectorAll('.kapitola-btn').forEach((btn) => {
            const jeAktivne = btn.getAttribute('data-id') === aktivnaKapitolaId
            btn.classList.toggle('bg-emerald-50', jeAktivne)
            btn.classList.toggle('dark:bg-emerald-950/60', jeAktivne)
            btn.classList.toggle('text-emerald-700', jeAktivne)
            btn.classList.toggle('dark:text-emerald-300', jeAktivne)
            btn.classList.toggle('font-semibold', jeAktivne)
            btn.classList.toggle('text-slate-600', !jeAktivne)
            btn.classList.toggle('dark:text-stone-300', !jeAktivne)
            if (jeAktivne) {
                btn.setAttribute('aria-current', 'page')
                aktivneTlacidlo = btn
            } else {
                btn.removeAttribute('aria-current')
            }
        })

        if (scrollIntoView && aktivneTlacidlo) {
            scrollSidebarNaAktivnu(aktivneTlacidlo)
        }
    }

    // --- Sidebar ---
    function vykresliSidebar() {
        sidebarContainer.innerHTML = renderSidebar(normalizovanyDotaz, fulltextIndex)
        nastavAktivneTlacidlo({ scrollIntoView: false })
    }

    // --- Otvorenie kapitoly + história ---
    async function otvorKapitolu(
        kapId,
        { historyMode = 'push', scrollTop = true, scrollSidebar = true, notFound = false } = {}
    ) {
        const kapitola = kapitolyPodlaId.get(kapId)
        if (!kapitola) return

        const requestId = ++aktivneRequestId
        aktivnaKapitolaId = kapitola.id
        ulozPoslednuKapitolu(kapitola)

        const targetUrl = vytvorUrlPreKapitolu(kapitola)
        const currentUrl = `${window.location.pathname}${window.location.search}`
        if (historyMode === 'push' && targetUrl !== currentUrl) {
            window.history.pushState({ kapId: kapitola.id }, '', targetUrl)
        } else if (historyMode === 'replace') {
            window.history.replaceState({ kapId: kapitola.id }, '', targetUrl)
        }

        document.title = kapitola.jeUvod
            ? DEFAULT_TITLE
            : `${kapitola.cistyNazov} | Fyziológia | Fabian Smolár`

        nastavAktivneTlacidlo({ scrollIntoView: scrollSidebar })

        if (scrollTop) {
            window.scrollTo(0, 0)
        }

        if (obsahCache.has(kapitola.code)) {
            renderObsah(kapitola, obsahCache.get(kapitola.code), { notFound })
            naplanujPrednacitanieDalsej(kapitola)
            return
        }

        const loadingTimer = window.setTimeout(() => {
            if (requestId === aktivneRequestId) {
                renderNacitavanie(kapitola, { notFound })
            }
        }, LOADING_DELAY_MS)

        try {
            const obsahHtml = await nacitajObsahKapitoly(kapitola)
            window.clearTimeout(loadingTimer)
            if (requestId !== aktivneRequestId) return

            renderObsah(kapitola, obsahHtml, { notFound })
            naplanujPrednacitanieDalsej(kapitola)
        } catch {
            window.clearTimeout(loadingTimer)
            if (requestId !== aktivneRequestId) return

            renderChybaNacitania(kapitola, { notFound })
        }
    }

    function nacitajKapitoluZUrl({ historyMode = 'none', scrollTop = true } = {}) {
        const param = new URLSearchParams(window.location.search).get('kapitola')
        if (!param) {
            otvorKapitolu(vsetkyKapitoly[0].id, {
                historyMode,
                scrollTop,
                scrollSidebar: true,
                notFound: false,
            })
            return
        }

        const kapitola = najdiKapitoluPodlaParametra(param)
        if (kapitola) {
            const trebaNormalizovat = kapitola.jeUvod || param !== kapitola.code
            otvorKapitolu(kapitola.id, {
                historyMode: trebaNormalizovat ? 'replace' : historyMode,
                scrollTop,
                scrollSidebar: true,
                notFound: false,
            })
        } else {
            otvorKapitolu(vsetkyKapitoly[0].id, {
                historyMode: 'replace',
                scrollTop,
                scrollSidebar: true,
                notFound: true,
            })
        }
    }

    // --- Delegované kliknutia ---
    sidebarContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.kapitola-btn')
        if (!btn) return

        const kapId = btn.getAttribute('data-id')
        if (!kapId) return

        otvorKapitolu(kapId, { historyMode: 'push', scrollTop: true, scrollSidebar: false })
        if (window.innerWidth < 1280) sidebarCtrl?.closeSidebar()
    })

    obsahContainer.addEventListener('click', (e) => {
        const obalujuciLink = e.target.closest('.text-obsah a')
        const kliknutyImg = e.target.closest('.text-obsah img')
        const obrazok = kliknutyImg || obalujuciLink?.querySelector('img')
        if (obrazok) {
            if (
                obalujuciLink &&
                (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
            ) {
                return
            }
            e.preventDefault()
            otvorLightboxPreObrazok(obrazok, obalujuciLink || obrazok)
            return
        }

        const retryBtn = e.target.closest('[data-retry-kap-id]')
        if (retryBtn) {
            const kapId = retryBtn.getAttribute('data-retry-kap-id')
            const notFound = retryBtn.getAttribute('data-retry-not-found') === 'true'
            if (kapId) {
                otvorKapitolu(kapId, {
                    historyMode: 'none',
                    scrollTop: false,
                    scrollSidebar: false,
                    notFound,
                })
            }
            return
        }

        const link = e.target.closest('.kapitola-nav-link')
        if (!link) return
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return

        const kapId = link.dataset.kapId
        if (!kapId) return

        e.preventDefault()
        otvorKapitolu(kapId, { historyMode: 'push', scrollTop: true, scrollSidebar: true })
    })

    obsahContainer.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        const img = e.target.closest('.text-obsah img[role="button"]')
        if (!img) return
        e.preventDefault()
        otvorLightboxPreObrazok(img, img)
    })

    // --- Tichý prefetch pri nabehnutí myšou / focus ---
    function obsluzPrefetchSidebaru(e) {
        const btn = e.target.closest('.kapitola-btn')
        if (!btn) return
        const kap = kapitolyPodlaId.get(btn.getAttribute('data-id'))
        prednacitajKapitolu(kap)
    }

    function obsluzPrefetchObsahu(e) {
        const link = e.target.closest('.kapitola-nav-link')
        if (!link) return
        const kap = kapitolyPodlaId.get(link.dataset.kapId)
        prednacitajKapitolu(kap)
    }

    sidebarContainer.addEventListener('mouseover', obsluzPrefetchSidebaru)
    sidebarContainer.addEventListener('focusin', obsluzPrefetchSidebaru)
    obsahContainer.addEventListener('mouseover', obsluzPrefetchObsahu)
    obsahContainer.addEventListener('focusin', obsluzPrefetchObsahu)

    // --- Spoločný sidebar (mobil + desktop) ---
    const sidebarCtrl = initSidebar({
        storageKey: 'fyziologia-sidebar-collapsed',
        onMobileOpen: () => {
            const aktivneTlacidlo = sidebarContainer.querySelector(
                '.kapitola-btn[aria-current="page"]'
            )
            if (aktivneTlacidlo) scrollSidebarNaAktivnu(aktivneTlacidlo)
        },
    })

    searchInput?.addEventListener('focus', () => {
        nacitajFulltextIndex()
    })

    searchInput?.addEventListener('input', (e) => {
        normalizovanyDotaz = normalizujText(e.target.value.trim())
        nacitajFulltextIndex()
        aktualizujStavVyhladavania()
        vykresliSidebar()
    })

    searchInput?.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return
        e.preventDefault()

        const prvaKapitolaBtn = sidebarContainer.querySelector('.kapitola-btn')
        if (!prvaKapitolaBtn) return

        const kapId = prvaKapitolaBtn.getAttribute('data-id')
        if (!kapId) return

        otvorKapitolu(kapId, { historyMode: 'push', scrollTop: true, scrollSidebar: true })
        if (window.innerWidth < 1280) sidebarCtrl?.closeSidebar()
    })

    window.addEventListener('popstate', () => {
        nacitajKapitoluZUrl({ historyMode: 'none', scrollTop: true })
    })

    // --- Inicializácia ---
    vykresliSidebar()
    nacitajKapitoluZUrl({ historyMode: 'replace', scrollTop: false })
}

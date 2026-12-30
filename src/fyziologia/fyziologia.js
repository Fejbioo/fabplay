import { ucebnica } from './fyziologia-data.js'
import { bindFeedbackLinks } from '../config.js'

const LAST_CHAPTER_STORAGE_KEY = 'fyziologia-last-chapter'
const DEFAULT_TITLE = 'Fyziológia - skriptá | Fabian Smolár'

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

function odstranHtml(text = '') {
    return String(text ?? '').replace(/<[^>]*>/g, ' ')
}

const vsetkyKapitoly = []
ucebnica.forEach((kategoria, katIndex) => {
    const partNum =
        katIndex === 0
            ? null
            : (kategoria.kategoria.match(/(\d+)/)?.[1] ?? String(katIndex))

    kategoria.kapitoly.forEach((kapitola, idx) => {
        const code =
            katIndex === 0
                ? idx === 0
                    ? 'uvod'
                    : `uvod-${idx + 1}`
                : `${partNum}-${idx + 1}`

        vsetkyKapitoly.push({
            ...kapitola,
            code,
            jeUvod: code === 'uvod',
            index: vsetkyKapitoly.length,
            kategoria: kategoria.kategoria,
            hladatelnyText: normalizujText(`${kapitola.nazov} ${odstranHtml(kapitola.obsah)}`),
        })
    })
})

const kapitolyPodlaId = new Map(vsetkyKapitoly.map((kapitola) => [kapitola.id, kapitola]))
const kapitolyPodlaKodu = new Map(vsetkyKapitoly.map((kapitola) => [kapitola.code, kapitola]))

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

function renderSidebar(normalizovanyDotaz = '') {
    const obsahSidebaru = ucebnica
        .map((kategoria) => {
            const filtrovaneKapitoly = kategoria.kapitoly.filter((kap) => {
                const indexKap = kapitolyPodlaId.get(kap.id)
                if (!indexKap) return false
                return !normalizovanyDotaz || indexKap.hladatelnyText.includes(normalizovanyDotaz)
            })

            if (filtrovaneKapitoly.length === 0) return ''

            return `
            <div class="mb-6">
                <h3 class="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-2 px-3">
                    ${kategoria.kategoria}
                </h3>
                <ul class="flex flex-col gap-0.5">
                    ${filtrovaneKapitoly
                        .map(
                            (kap) => `
                        <li>
                            <button
                                type="button"
                                data-id="${escHtml(kap.id)}"
                                class="kapitola-btn w-full text-left px-3 py-2 text-[14px] text-slate-600 rounded-md hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                            >
                                ${escHtml(kap.nazov)}
                            </button>
                        </li>
                    `
                        )
                        .join('')}
                </ul>
            </div>
        `
        })
        .join('')

    if (obsahSidebaru.trim()) return obsahSidebaru

    return `
        <p class="px-3 py-2 text-sm text-slate-400">
            Pre zadaný výraz sa nenašli žiadne kapitoly.
        </p>
    `
}

export function initFyziologia() {
    const sidebarContainer = document.getElementById('sidebar-nav')
    const obsahContainer = document.getElementById('obsah-kapitoly')
    const sidebar = document.getElementById('sidebar')
    const toggle = document.getElementById('sidebar-toggle')
    const desktopToggle = document.getElementById('sidebar-desktop-toggle')
    const overlay = document.getElementById('sidebar-overlay')
    const iconOpen = document.getElementById('icon-open')
    const iconClose = document.getElementById('icon-close')

    if (!sidebarContainer || !obsahContainer || !sidebar || !toggle || !overlay) return

    if (vsetkyKapitoly.length === 0) {
        obsahContainer.innerHTML = `
            <p class="text-slate-400 text-sm px-4 py-6">Žiadne kapitoly sa nenašli.</p>
        `
        return
    }

    let aktivnaKapitolaId = null
    let normalizovanyDotaz = ''

    // --- Vyhľadávacie pole ---
    const searchWrapper = document.createElement('div')
    searchWrapper.className = 'mb-4 px-1'
    searchWrapper.innerHTML = `
        <label for="kapitola-search" class="sr-only">Hľadať kapitolu</label>
        <input
            id="kapitola-search"
            type="search"
            placeholder="Vyhľadať slovo..."
            class="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400"
        />
    `
    sidebar.insertBefore(searchWrapper, sidebarContainer)
    const searchInput = document.getElementById('kapitola-search')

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

    // --- Obsah kapitoly ---
    function renderObsah(kapId, { notFound = false } = {}) {
        const kapitola = kapitolyPodlaId.get(kapId)
        if (!kapitola) return

        const notFoundBanner = notFound
            ? `
                <div role="status" class="mb-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
                    <span>Požadovaná kapitola sa nenašla. Zobrazujeme úvodné informácie.</span>
                </div>
            `
            : ''

        const poslednaKapitola = kapitola.jeUvod ? nacitajPoslednuKapitolu() : null
        const continueBanner = poslednaKapitola
            ? `
                <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5">
                    <div class="min-w-0">
                        <p class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-0.5">
                            Pokračovať tam, kde si skončil
                        </p>
                        <p class="text-sm font-medium text-slate-800 line-clamp-2">
                            ${escHtml(poslednaKapitola.nazov)}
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

        const jeNeoverena = normalizujText(kapitola.nazov).includes('neovereny obsah')
        const neoverenaBanner = jeNeoverena
            ? `
                <div class="mb-6 inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
                    <span class="size-2 rounded-full bg-amber-500 shrink-0"></span>
                    <span>Neoverený obsah – táto kapitola zatiaľ neprešla odbornou revíziou.</span>
                </div>
            `
            : ''

        const prevKap = kapitola.index > 0 ? vsetkyKapitoly[kapitola.index - 1] : null
        const nextKap =
            kapitola.index < vsetkyKapitoly.length - 1 ? vsetkyKapitoly[kapitola.index + 1] : null

        const prevBtn = prevKap
            ? `
                <a
                    href="${escHtml(vytvorUrlPreKapitolu(prevKap))}"
                    data-kap-id="${escHtml(prevKap.id)}"
                    class="kapitola-nav-link inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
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
                    class="kapitola-nav-link inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                >
                    Ďalšia →
                </a>
            `
            : ''

        const bottomNav = `
            <nav aria-label="Navigácia medzi kapitolami" class="mt-12 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
                ${prevBtn}
                ${nextBtn}
            </nav>
        `

        obsahContainer.innerHTML = `
            ${notFoundBanner}
            <div class="mb-8 pb-6 border-b border-slate-200">
                <h1 class="font-serif text-2xl sm:text-4xl md:text-5xl leading-tight text-slate-900 wrap-break-word">${escHtml(kapitola.nazov)}</h1>
            </div>
            ${continueBanner}
            ${neoverenaBanner}
            <div class="text-obsah text-slate-700 leading-relaxed space-y-4">
                ${kapitola.obsah}
            </div>
            ${bottomNav}
        `

        bindFeedbackLinks(obsahContainer)

        document.title = kapitola.jeUvod
            ? DEFAULT_TITLE
            : `${kapitola.nazov} | Fyziológia | Fabian Smolár`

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

    // --- Aktívne tlačidlo ---
    function nastavAktivneTlacidlo({ scrollIntoView = false } = {}) {
        let aktivneTlacidlo = null

        sidebarContainer.querySelectorAll('.kapitola-btn').forEach((btn) => {
            const jeAktivne = btn.getAttribute('data-id') === aktivnaKapitolaId
            btn.classList.toggle('bg-emerald-50', jeAktivne)
            btn.classList.toggle('text-emerald-700', jeAktivne)
            btn.classList.toggle('font-semibold', jeAktivne)
            btn.classList.toggle('text-slate-600', !jeAktivne)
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
        sidebarContainer.innerHTML = renderSidebar(normalizovanyDotaz)
        nastavAktivneTlacidlo({ scrollIntoView: false })
    }

    // --- Otvorenie kapitoly + história ---
    function otvorKapitolu(
        kapId,
        { historyMode = 'push', scrollTop = true, scrollSidebar = true, notFound = false } = {}
    ) {
        const kapitola = kapitolyPodlaId.get(kapId)
        if (!kapitola) return

        aktivnaKapitolaId = kapitola.id
        ulozPoslednuKapitolu(kapitola)

        const targetUrl = vytvorUrlPreKapitolu(kapitola)
        const currentUrl = `${window.location.pathname}${window.location.search}`
        if (historyMode === 'push' && targetUrl !== currentUrl) {
            window.history.pushState({ kapId: kapitola.id }, '', targetUrl)
        } else if (historyMode === 'replace') {
            window.history.replaceState({ kapId: kapitola.id }, '', targetUrl)
        }

        renderObsah(kapitola.id, { notFound })
        nastavAktivneTlacidlo({ scrollIntoView: scrollSidebar })

        if (scrollTop) {
            window.scrollTo(0, 0)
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
        if (window.innerWidth < 1280) closeSidebar()
    })

    obsahContainer.addEventListener('click', (e) => {
        const link = e.target.closest('.kapitola-nav-link')
        if (!link) return
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return

        const kapId = link.dataset.kapId
        if (!kapId) return

        e.preventDefault()
        otvorKapitolu(kapId, { historyMode: 'push', scrollTop: true, scrollSidebar: true })
    })

    // --- Hamburger (mobil) ---
    function closeSidebar() {
        sidebar.classList.remove('open')
        overlay.classList.add('hidden')
        iconOpen?.classList.remove('hidden')
        iconClose?.classList.add('hidden')
    }

    toggle.addEventListener('click', () => {
        const jeOtvoreny = sidebar.classList.contains('open')
        if (jeOtvoreny) {
            closeSidebar()
        } else {
            sidebar.classList.add('open')
            overlay.classList.remove('hidden')
            iconOpen?.classList.add('hidden')
            iconClose?.classList.remove('hidden')
            const aktivneTlacidlo = sidebarContainer.querySelector(
                '.kapitola-btn[aria-current="page"]'
            )
            if (aktivneTlacidlo) scrollSidebarNaAktivnu(aktivneTlacidlo)
        }
    })

    overlay.addEventListener('click', closeSidebar)

    function jeDesktop() {
        return window.innerWidth >= 1280
    }

    function nastavDesktopToggleText() {
        if (!desktopToggle) return
        const jeSkryty = document.body.classList.contains('sidebar-collapsed')
        const popis = jeSkryty ? 'Zobraziť menu' : 'Skryť menu'
        desktopToggle.setAttribute('title', popis)
        desktopToggle.setAttribute('aria-label', popis)
    }

    function aplikujDesktopSidebarStav(jeSkryty) {
        document.body.classList.toggle('sidebar-collapsed', jeSkryty)
        nastavDesktopToggleText()
    }

    const ulozenySidebarStav = localStorage.getItem('fyziologia-sidebar-collapsed') === 'true'
    aplikujDesktopSidebarStav(ulozenySidebarStav)

    desktopToggle?.addEventListener('click', () => {
        if (!jeDesktop()) return

        const dalsiStav = !document.body.classList.contains('sidebar-collapsed')
        aplikujDesktopSidebarStav(dalsiStav)
        localStorage.setItem('fyziologia-sidebar-collapsed', String(dalsiStav))
    })

    window.addEventListener('resize', () => {
        if (!jeDesktop()) {
            closeSidebar()
        }
        nastavDesktopToggleText()
    })

    searchInput?.addEventListener('input', (e) => {
        normalizovanyDotaz = normalizujText(e.target.value.trim())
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
        if (window.innerWidth < 1280) closeSidebar()
    })

    window.addEventListener('popstate', () => {
        nacitajKapitoluZUrl({ historyMode: 'none', scrollTop: true })
    })

    // --- Inicializácia ---
    vykresliSidebar()
    nacitajKapitoluZUrl({ historyMode: 'replace', scrollTop: false })
}

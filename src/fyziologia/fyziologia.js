import { ucebnica } from './fyziologia-data.js'

const vsetkyKapitoly = ucebnica.flatMap((kategoria) => kategoria.kapitoly)

function normalizujText(text = '') {
    return String(text ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
}

function odstranHtml(text = '') {
    return String(text ?? '').replace(/<[^>]*>/g, ' ')
}

const kapitolyPreVyhladavanie = vsetkyKapitoly.map((kapitola) => ({
    ...kapitola,
    hladatelnyText: normalizujText(`${kapitola.nazov} ${odstranHtml(kapitola.obsah)}`),
}))

const kapitolyPodlaId = new Map(kapitolyPreVyhladavanie.map((kapitola) => [kapitola.id, kapitola]))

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
                                data-id="${kap.id}"
                                class="kapitola-btn w-full text-left px-3 py-2 text-[14px] text-slate-600 rounded-md hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                            >
                                ${kap.nazov}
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

    // --- Obsah kapitoly ---
    function renderObsah(kapId) {
        const kapitola = kapitolyPodlaId.get(kapId)
        if (!kapitola) return

        const jeNeoverena = normalizujText(kapitola.nazov).includes('neovereny obsah')
        const neoverenaBanner = jeNeoverena
            ? `
                <div class="mb-6 inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
                    <span class="size-2 rounded-full bg-amber-500 shrink-0"></span>
                    <span>Neoverený obsah – táto kapitola zatiaľ neprešla odbornou revíziou.</span>
                </div>
            `
            : ''

        obsahContainer.innerHTML = `
            <div class="mb-8 pb-6 border-b border-slate-200">
                <h1 class="font-serif text-2xl sm:text-4xl md:text-5xl leading-tight text-slate-900 break-words">${kapitola.nazov}</h1>
            </div>
            ${neoverenaBanner}
            <div class="text-obsah text-slate-700 leading-relaxed space-y-4">
                ${kapitola.obsah}
            </div>
        `

        // --- PRIDANÝ KÓD: Manuálne spustenie skriptov vložených cez innerHTML ---
        const skripty = obsahContainer.querySelectorAll('script')
        skripty.forEach((starySkript) => {
            const novySkript = document.createElement('script')

            // Skopírujeme všetky atribúty, ak nejaké skript má
            Array.from(starySkript.attributes).forEach((attr) => {
                novySkript.setAttribute(attr.name, attr.value)
            })

            // Skopírujeme samotný kód skriptu
            novySkript.appendChild(document.createTextNode(starySkript.innerHTML))

            // Nahradíme starý (zablokovaný) skript novým (funkčným), čím sa okamžite spustí
            starySkript.parentNode.replaceChild(novySkript, starySkript)
        })
        // ------------------------------------------------------------------------
    }

    // --- Aktívne tlačidlo ---
    function nastavAktivneTlacidlo() {
        document.querySelectorAll('.kapitola-btn').forEach((btn) => {
            const jeAktivne = btn.getAttribute('data-id') === aktivnaKapitolaId
            btn.classList.toggle('bg-emerald-50', jeAktivne)
            btn.classList.toggle('text-emerald-700', jeAktivne)
            btn.classList.toggle('font-semibold', jeAktivne)
            btn.classList.toggle('text-slate-600', !jeAktivne)
        })
    }

    // --- Sidebar ---
    function vykresliSidebar() {
        sidebarContainer.innerHTML = renderSidebar(normalizovanyDotaz)

        const tlacidla = document.querySelectorAll('.kapitola-btn')

        tlacidla.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                const kapId = e.currentTarget.getAttribute('data-id')
                if (!kapId) return

                aktivnaKapitolaId = kapId
                nastavAktivneTlacidlo()
                renderObsah(kapId)
                window.scrollTo(0, 0)
                if (window.innerWidth < 1280) closeSidebar()
            })
        })

        // Ak aktívna kapitola nie je vo výsledkoch, prepni na prvú viditeľnú
        const jeAktivnaViditelna = [...tlacidla].some(
            (btn) => btn.getAttribute('data-id') === aktivnaKapitolaId
        )
        if (!jeAktivnaViditelna && tlacidla.length > 0) {
            aktivnaKapitolaId = tlacidla[0].getAttribute('data-id')
            renderObsah(aktivnaKapitolaId)
        }

        nastavAktivneTlacidlo()
    }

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

    // --- Inicializácia ---
    aktivnaKapitolaId = vsetkyKapitoly[0].id
    renderObsah(aktivnaKapitolaId)
    vykresliSidebar()
}

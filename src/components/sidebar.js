export function initSidebar({ storageKey, onMobileOpen } = {}) {
    const sidebar = document.getElementById('sidebar')
    const toggle = document.getElementById('sidebar-toggle')
    const overlay = document.getElementById('sidebar-overlay')
    const iconOpen = document.getElementById('icon-open')
    const iconClose = document.getElementById('icon-close')
    const desktopToggle = document.getElementById('sidebar-desktop-toggle')

    if (!sidebar || !toggle || !overlay) return null

    function jeDesktop() {
        return window.innerWidth >= 1280
    }

    function openSidebar() {
        sidebar.classList.add('open')
        overlay.classList.remove('hidden')
        iconOpen?.classList.add('hidden')
        iconClose?.classList.remove('hidden')
        toggle.setAttribute('aria-expanded', 'true')
        toggle.setAttribute('aria-label', 'Zavrieť menu')
        onMobileOpen?.()
    }

    function closeSidebar() {
        sidebar.classList.remove('open')
        overlay.classList.add('hidden')
        iconOpen?.classList.remove('hidden')
        iconClose?.classList.add('hidden')
        toggle.setAttribute('aria-expanded', 'false')
        toggle.setAttribute('aria-label', 'Otvoriť menu')
    }

    function nastavDesktopToggleStav() {
        if (!desktopToggle) return
        const jeSkryty = document.body.classList.contains('sidebar-collapsed')
        const popis = jeSkryty ? 'Zobraziť menu' : 'Skryť menu'
        desktopToggle.setAttribute('title', popis)
        desktopToggle.setAttribute('aria-label', popis)
        desktopToggle.setAttribute('aria-expanded', String(!jeSkryty))
    }

    function aplikujDesktopSidebarStav(jeSkryty) {
        document.body.classList.toggle('sidebar-collapsed', jeSkryty)
        nastavDesktopToggleStav()
    }

    toggle.addEventListener('click', () => {
        if (sidebar.classList.contains('open')) {
            closeSidebar()
        } else {
            openSidebar()
        }
    })

    overlay.addEventListener('click', closeSidebar)

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !jeDesktop() && sidebar.classList.contains('open')) {
            closeSidebar()
            toggle.focus()
        }
    })

    let ulozenyStav = false
    if (storageKey) {
        try {
            ulozenyStav = localStorage.getItem(storageKey) === 'true'
        } catch {
            ulozenyStav = false
        }
    }
    aplikujDesktopSidebarStav(ulozenyStav)

    desktopToggle?.addEventListener('click', () => {
        if (!jeDesktop()) return

        const dalsiStav = !document.body.classList.contains('sidebar-collapsed')
        aplikujDesktopSidebarStav(dalsiStav)
        if (storageKey) {
            try {
                localStorage.setItem(storageKey, String(dalsiStav))
            } catch {
                // Ignoruj chybu prístupu k localStorage (napr. súkromný režim)
            }
        }
    })

    window.addEventListener('resize', () => {
        if (!jeDesktop()) {
            closeSidebar()
        }
        nastavDesktopToggleStav()
    })

    return { sidebar, openSidebar, closeSidebar }
}

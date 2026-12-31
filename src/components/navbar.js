import {
    FEEDBACK_FORM_URL,
    applyTheme,
    isDarkTheme,
    matchesSection,
    watchSystemTheme,
} from '../config.js'

const NAV_LINKS = [
    { href: '/pages/fyziologia/', slug: 'fyziologia', label: 'Fyziológia' },
    { href: '/pages/materialy/', slug: 'materialy', label: 'Materiály' },
    { href: '/pages/embryologia/', slug: 'embryologia', label: 'Embryológia' },
]

export function injectNavbar() {
    const el = document.getElementById('navbar')
    if (!el) return

    const path = window.location.pathname

    const desktopItems = NAV_LINKS.map((link) => {
        const isActive = matchesSection(path, link.slug)
        const stateClass = isActive
            ? 'text-slate-900 dark:text-stone-100 font-semibold'
            : 'text-slate-400 dark:text-stone-400 font-medium hover:text-slate-900 dark:hover:text-stone-100'
        const ariaCurrent = isActive ? ' aria-current="page"' : ''

        return `
          <li>
            <a href="${link.href}"${ariaCurrent} class="p-3.5 ${stateClass} transition-colors uppercase tracking-widest text-[11px]">
              ${link.label}
            </a>
          </li>
        `
    }).join('')

    const mobileItems = NAV_LINKS.map((link) => {
        const isActive = matchesSection(path, link.slug)
        const stateClass = isActive
            ? 'text-blue-500 dark:text-blue-400'
            : 'text-slate-600 dark:text-stone-300 hover:text-blue-500 dark:hover:text-blue-400'
        const ariaCurrent = isActive ? ' aria-current="page"' : ''

        return `
          <li>
            <a href="${link.href}"${ariaCurrent} class="block py-3 text-sm font-semibold ${stateClass} uppercase tracking-widest transition-colors">
              ${link.label}
            </a>
          </li>
        `
    }).join('')

    el.outerHTML = `
    <nav class="sticky top-0 z-50 bg-white dark:bg-[#1c1b19] border-b border-slate-200 dark:border-stone-800 transition-colors">
      <div class="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
        
        <a href="/" class="p-2 pl-0 font-serif text-xl text-slate-900 dark:text-stone-100 hover:text-slate-600 dark:hover:text-stone-300 transition-colors shrink-0">
          Fabian <em class="text-blue-400 not-italic">Smolár</em>
        </a>

        <div class="flex items-center gap-1 md:gap-3">
          <ul class="hidden md:flex items-center gap-4">
            ${desktopItems}
            <li aria-hidden="true" class="h-4 w-px bg-slate-200 dark:bg-stone-700 mx-1"></li>
            <li>
              <a
                href="${FEEDBACK_FORM_URL}"
                data-feedback-link
                target="_blank"
                rel="noopener noreferrer"
                class="p-3.5 pr-2 text-slate-400 dark:text-stone-400 font-medium hover:text-slate-900 dark:hover:text-stone-100 transition-colors uppercase tracking-widest text-[11px] inline-flex items-center gap-1">
                <span>Spätná väzba</span>
                <span aria-hidden="true" class="text-[10px] leading-none">↗</span>
              </a>
            </li>
          </ul>

          <button
            id="theme-toggle"
            type="button"
            class="p-2 rounded-lg text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-stone-100 hover:bg-slate-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            aria-label="Prepnúť na tmavý režim"
            aria-pressed="false"
            title="Prepnúť na tmavý režim">
            <svg id="icon-theme-dark" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
            </svg>
            <svg id="icon-theme-light" class="w-5 h-5 hidden" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
            </svg>
          </button>

          <button
            id="mobile-menu-btn"
            type="button"
            class="md:hidden p-2 text-slate-600 dark:text-stone-300 hover:text-slate-900 dark:hover:text-stone-100 transition-colors"
            aria-label="Otvoriť menu"
            aria-controls="mobile-dropdown"
            aria-expanded="false">
            <svg id="icon-menu-open" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <svg id="icon-menu-close" class="w-6 h-6 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

      </div>

      <div id="mobile-dropdown" class="hidden md:hidden border-t border-slate-100 dark:border-stone-800 bg-slate-50 dark:bg-[#141312]">
        <ul class="flex flex-col px-6 py-4 gap-2">
          ${mobileItems}
          <li class="pt-2 mt-1 border-t border-slate-200/80 dark:border-stone-800">
            <a
              href="${FEEDBACK_FORM_URL}"
              data-feedback-link
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-1.5 py-3 text-sm font-semibold text-slate-500 dark:text-stone-400 hover:text-blue-500 dark:hover:text-blue-400 uppercase tracking-widest transition-colors">
              <span>Spätná väzba</span>
              <span aria-hidden="true" class="text-xs leading-none">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </nav>
  `

    const themeBtn = document.getElementById('theme-toggle')
    const iconThemeDark = document.getElementById('icon-theme-dark')
    const iconThemeLight = document.getElementById('icon-theme-light')

    function syncThemeButton() {
        if (!themeBtn) return
        const dark = isDarkTheme()
        const label = dark ? 'Prepnúť na svetlý režim' : 'Prepnúť na tmavý režim'
        iconThemeDark?.classList.toggle('hidden', dark)
        iconThemeLight?.classList.toggle('hidden', !dark)
        themeBtn.setAttribute('aria-pressed', String(dark))
        themeBtn.setAttribute('aria-label', label)
        themeBtn.setAttribute('title', label)
    }

    syncThemeButton()
    watchSystemTheme(syncThemeButton)
    themeBtn?.addEventListener('click', () => {
        applyTheme(isDarkTheme() ? 'light' : 'dark')
        syncThemeButton()
    })

    const btn = document.getElementById('mobile-menu-btn')
    const dropdown = document.getElementById('mobile-dropdown')
    const iconOpen = document.getElementById('icon-menu-open')
    const iconClose = document.getElementById('icon-menu-close')

    if (!btn || !dropdown) return

    function setMobileMenuOpen(isOpen) {
        dropdown.classList.toggle('hidden', !isOpen)
        iconOpen?.classList.toggle('hidden', isOpen)
        iconClose?.classList.toggle('hidden', !isOpen)
        btn.setAttribute('aria-expanded', String(isOpen))
        btn.setAttribute('aria-label', isOpen ? 'Zavrieť menu' : 'Otvoriť menu')
    }

    btn.addEventListener('click', () => {
        const willOpen = dropdown.classList.contains('hidden')
        setMobileMenuOpen(willOpen)
    })

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !dropdown.classList.contains('hidden')) {
            setMobileMenuOpen(false)
            btn.focus()
        }
    })
}

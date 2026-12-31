import { FEEDBACK_FORM_URL, matchesSection } from '../config.js'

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
            ? 'text-slate-900 font-semibold'
            : 'text-slate-400 font-medium hover:text-slate-900'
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
        const stateClass = isActive ? 'text-blue-500' : 'text-slate-600 hover:text-blue-500'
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
    <nav class="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div class="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        
        <a href="/" class="p-2 pl-0 font-serif text-xl text-slate-900 hover:text-slate-600 transition-colors shrink-0">
          Fabian <em class="text-blue-400 not-italic">Smolár</em>
        </a>

        <ul class="hidden md:flex items-center gap-4">
          ${desktopItems}
          <li aria-hidden="true" class="h-4 w-px bg-slate-200 mx-1"></li>
          <li>
            <a
              href="${FEEDBACK_FORM_URL}"
              data-feedback-link
              target="_blank"
              rel="noopener noreferrer"
              class="p-3.5 pr-0 text-slate-400 font-medium hover:text-slate-900 transition-colors uppercase tracking-widest text-[11px] inline-flex items-center gap-1">
              <span>Spätná väzba</span>
              <span aria-hidden="true" class="text-[10px] leading-none">↗</span>
            </a>
          </li>
        </ul>

        <button
          id="mobile-menu-btn"
          type="button"
          class="md:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors"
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

      <div id="mobile-dropdown" class="hidden md:hidden border-t border-slate-100 bg-slate-50">
        <ul class="flex flex-col px-6 py-4 gap-2">
          ${mobileItems}
          <li class="pt-2 mt-1 border-t border-slate-200/80">
            <a
              href="${FEEDBACK_FORM_URL}"
              data-feedback-link
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-1.5 py-3 text-sm font-semibold text-slate-500 hover:text-blue-500 uppercase tracking-widest transition-colors">
              <span>Spätná väzba</span>
              <span aria-hidden="true" class="text-xs leading-none">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </nav>
  `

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

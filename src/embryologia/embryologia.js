import { stages } from './embryologia-data.js'

const farby = {
    blue: {
        badge: 'bg-blue-50 text-blue-600',
        pruh: 'border-blue-200',
        sipka: 'text-blue-400',
        sidebar: 'bg-blue-50 text-blue-600',
        sidebarDot: 'bg-blue-400',
    },
    cyan: {
        badge: 'bg-cyan-50 text-cyan-600',
        pruh: 'border-cyan-200',
        sipka: 'text-cyan-400',
        sidebar: 'bg-cyan-50 text-cyan-600',
        sidebarDot: 'bg-cyan-400',
    },
    teal: {
        badge: 'bg-teal-50 text-teal-600',
        pruh: 'border-teal-200',
        sipka: 'text-teal-400',
        sidebar: 'bg-teal-50 text-teal-600',
        sidebarDot: 'bg-teal-400',
    },
    violet: {
        badge: 'bg-violet-50 text-violet-600',
        pruh: 'border-violet-200',
        sipka: 'text-violet-400',
        sidebar: 'bg-violet-50 text-violet-600',
        sidebarDot: 'bg-violet-400',
    },
    orange: {
        badge: 'bg-orange-50 text-orange-600',
        pruh: 'border-orange-200',
        sipka: 'text-orange-400',
        sidebar: 'bg-orange-50 text-orange-600',
        sidebarDot: 'bg-orange-400',
    },
    red: {
        badge: 'bg-red-50 text-red-600',
        pruh: 'border-red-200',
        sipka: 'text-red-400',
        sidebar: 'bg-red-50 text-red-600',
        sidebarDot: 'bg-red-400',
    },
    emerald: {
        badge: 'bg-emerald-50 text-emerald-600',
        pruh: 'border-emerald-200',
        sipka: 'text-emerald-400',
        sidebar: 'bg-emerald-50 text-emerald-600',
        sidebarDot: 'bg-emerald-400',
    },
    pink: {
        badge: 'bg-pink-50 text-pink-600',
        pruh: 'border-pink-200',
        sipka: 'text-pink-400',
        sidebar: 'bg-pink-50 text-pink-600',
        sidebarDot: 'bg-pink-400',
    },
}

function renderKarta(stage) {
    const f = farby[stage.farba] || farby['blue']

    const obrazok = stage.obrazok
        ? `
    <figure class="max-w-2xl mx-auto w-full">
      <button
        type="button"
        data-lightbox-id="${stage.id}"
        aria-label="Zväčšiť obrázok: ${stage.nazov}"
        class="group block w-full overflow-hidden rounded-xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        <img
          src="${stage.obrazok}"
          alt="${stage.obrazokAlt || stage.nazov}"
          loading="lazy"
          decoding="async"
          class="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.01]"
        />
      </button>
      ${
          stage.obrazokPopis
              ? `<figcaption class="text-xs text-slate-400 italic mt-2 text-center">${stage.obrazokPopis}</figcaption>`
              : ''
      }
    </figure>
  `
        : ''

    const body = stage.body
        .map(
            (bod) => `
    <li class="flex items-start gap-3 text-[14px] leading-relaxed text-slate-700 bg-slate-50 rounded-lg px-4 py-3 border border-slate-100">
      <span class="${f.sipka} font-bold mt-0.5 shrink-0">→</span>
      <span>${bod}</span>
    </li>
  `
        )
        .join('')

    const klinika =
        stage.klinika && stage.klinika.length > 0
            ? `
    <div class="bg-amber-50 border border-amber-200 rounded-lg px-4 sm:px-5 py-4">
      <p class="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-600 mb-2">⚕️ Klinická poznámka</p>
      <ul class="flex flex-col gap-1.5">
        ${stage.klinika
            .map(
                (n) => `
          <li class="text-[14px] text-amber-900 flex items-start gap-2">
            <span class="shrink-0 mt-0.5">⚠️</span>
            ${n}
          </li>
        `
            )
            .join('')}
      </ul>
    </div>
  `
            : ''

    return `
    <section id="${stage.id}" class="stage-section bg-white border border-slate-200 rounded-xl overflow-hidden">

      <div class="flex items-center gap-4 px-5 sm:px-7 py-5 border-b border-slate-100">
        <div class="min-w-0">
          <div class="flex items-center flex-wrap gap-2 mb-1">
            <span class="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${f.badge}">${stage.den}</span>
            <span class="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-400">${stage.tyzden}</span>
          </div>
          <h2 class="font-serif text-xl sm:text-2xl leading-tight break-words">
            ${stage.nazov}
            <em class="block sm:inline text-slate-400 font-sans text-sm sm:text-base font-normal not-italic mt-1 sm:mt-0 sm:ml-2">${stage.podnazov}</em>
          </h2>
        </div>
      </div>

      <div class="px-5 sm:px-7 py-6 flex flex-col gap-6">
        <p class="text-[15px] leading-[1.8] text-slate-600 border-l-4 ${f.pruh} pl-4">${stage.popis}</p>
        ${obrazok}
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 mb-3">Kľúčové body</p>
          <ul class="flex flex-col gap-2">${body}</ul>
        </div>
        ${klinika}
      </div>

    </section>
  `
}

function renderSidebar(stage) {
    const f = farby[stage.farba] || farby['blue']

    return `
    <a href="#${stage.id}" class="nav-stage group flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-slate-100 transition-colors" data-farba="${stage.farba}">
      <div class="w-2 h-2 rounded-full shrink-0 ${f.sidebarDot}"></div>
      <div>
        <div class="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">${stage.den}</div>
        <div class="text-[13px] font-semibold leading-tight">${stage.nazov}</div>
      </div>
    </a>
  `
}

export function initEmbryologia() {
    const kartyContainer = document.getElementById('karty')
    const sidebarContainer = document.getElementById('sidebar-nav')

    if (kartyContainer) {
        kartyContainer.innerHTML = stages.map(renderKarta).join('')
    }

    if (sidebarContainer) {
        sidebarContainer.innerHTML = stages.map(renderSidebar).join('')
    }

    const sections = document.querySelectorAll('.stage-section')
    const navLinks = document.querySelectorAll('.nav-stage')

    if (navLinks.length > 0) {
        navLinks[0].classList.add('active')
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    navLinks.forEach((l) => l.classList.remove('active'))
                    const active = document.querySelector(`.nav-stage[href="#${entry.target.id}"]`)
                    if (active) active.classList.add('active')
                }
            })
        },
        { rootMargin: '-20% 0px -60% 0px' }
    )

    sections.forEach((s) => observer.observe(s))

    // Hamburger sidebar
    const toggle = document.getElementById('sidebar-toggle')
    const sidebar = document.getElementById('sidebar')
    const overlay = document.getElementById('sidebar-overlay')
    const iconOpen = document.getElementById('icon-open')
    const iconClose = document.getElementById('icon-close')

    if (!toggle || !sidebar) return

    function openSidebar() {
        sidebar.classList.add('open')
        overlay.classList.remove('hidden')
        iconOpen.classList.add('hidden')
        iconClose.classList.remove('hidden')
    }

    function closeSidebar() {
        sidebar.classList.remove('open')
        overlay.classList.add('hidden')
        iconOpen.classList.remove('hidden')
        iconClose.classList.add('hidden')
    }

    toggle.addEventListener('click', () => {
        sidebar.classList.contains('open') ? closeSidebar() : openSidebar()
    })

    overlay.addEventListener('click', closeSidebar)

    document.getElementById('sidebar-nav').addEventListener('click', (e) => {
        if (e.target.closest('a')) closeSidebar()
    })

    // Desktop skrytie / zobrazenie sidebaru
    const desktopToggle = document.getElementById('sidebar-desktop-toggle')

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

    const ulozenySidebarStav = localStorage.getItem('embryologia-sidebar-collapsed') === 'true'
    aplikujDesktopSidebarStav(ulozenySidebarStav)

    desktopToggle?.addEventListener('click', () => {
        if (!jeDesktop()) return

        const dalsiStav = !document.body.classList.contains('sidebar-collapsed')
        aplikujDesktopSidebarStav(dalsiStav)
        localStorage.setItem('embryologia-sidebar-collapsed', String(dalsiStav))
    })

    window.addEventListener('resize', () => {
        if (!jeDesktop()) {
            closeSidebar()
        }
        nastavDesktopToggleText()
    })

    // Lightbox galéria pre obrázky
    const gallery = stages.filter((s) => Boolean(s.obrazok))
    if (gallery.length === 0 || !kartyContainer) return

    const LB_OPEN_CLASS =
        'fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/85 backdrop-blur-xs p-4 md:p-8'

    const lightbox = document.createElement('div')
    lightbox.id = 'embryo-lightbox'
    lightbox.className = 'hidden'
    lightbox.setAttribute('role', 'dialog')
    lightbox.setAttribute('aria-modal', 'true')
    lightbox.setAttribute('aria-label', 'Náhľad obrázka')
    lightbox.innerHTML = `
      <div class="w-full max-w-5xl flex items-center justify-between gap-4 mb-3 text-white">
        <div class="min-w-0">
          <h3 id="lb-title" class="font-serif text-lg md:text-xl leading-tight truncate"></h3>
          <p id="lb-meta" class="text-xs text-white/70 mt-0.5"></p>
        </div>
        <button
          type="button"
          id="lb-close"
          aria-label="Zavrieť"
          class="shrink-0 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="relative w-full max-w-5xl flex items-center justify-center">
        <button
          type="button"
          id="lb-prev"
          aria-label="Predchádzajúci obrázok"
          class="absolute left-2 md:left-3 z-10 p-2.5 rounded-full bg-black/50 hover:bg-black/75 text-white transition-colors cursor-pointer"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <img
          id="lb-img"
          src=""
          alt=""
          class="max-h-[74vh] sm:max-h-[82vh] max-w-full w-auto h-auto rounded-xl shadow-2xl object-contain select-none"
        />
        <button
          type="button"
          id="lb-next"
          aria-label="Ďalší obrázok"
          class="absolute right-2 md:right-3 z-10 p-2.5 rounded-full bg-black/50 hover:bg-black/75 text-white transition-colors cursor-pointer"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    `
    document.body.appendChild(lightbox)

    const lbImg = document.getElementById('lb-img')
    const lbTitle = document.getElementById('lb-title')
    const lbMeta = document.getElementById('lb-meta')
    const lbClose = document.getElementById('lb-close')
    const lbPrev = document.getElementById('lb-prev')
    const lbNext = document.getElementById('lb-next')

    let currentIndex = 0
    let isOpen = false

    function showSlide(index) {
        currentIndex = (index + gallery.length) % gallery.length
        const item = gallery[currentIndex]
        lbImg.src = item.obrazok
        lbImg.alt = item.obrazokAlt || item.nazov
        lbTitle.textContent = item.nazov
        lbMeta.textContent = `${item.den} · ${currentIndex + 1} / ${gallery.length}`
    }

    function openLightbox(stageId) {
        const idx = gallery.findIndex((s) => s.id === stageId)
        if (idx === -1) return
        showSlide(idx)
        lightbox.className = LB_OPEN_CLASS
        document.body.style.overflow = 'hidden'
        isOpen = true
    }

    function closeLightbox() {
        lightbox.className = 'hidden'
        document.body.style.overflow = ''
        isOpen = false
    }

    kartyContainer.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-lightbox-id]')
        if (!trigger) return
        openLightbox(trigger.getAttribute('data-lightbox-id'))
    })

    lbClose.addEventListener('click', closeLightbox)
    lbPrev.addEventListener('click', (e) => {
        e.stopPropagation()
        showSlide(currentIndex - 1)
    })
    lbNext.addEventListener('click', (e) => {
        e.stopPropagation()
        showSlide(currentIndex + 1)
    })

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target === lbImg.parentElement) {
            closeLightbox()
        }
    })

    document.addEventListener('keydown', (e) => {
        if (!isOpen) return
        if (e.key === 'Escape') closeLightbox()
        else if (e.key === 'ArrowLeft') showSlide(currentIndex - 1)
        else if (e.key === 'ArrowRight') showSlide(currentIndex + 1)
    })

    let touchStartX = 0
    let touchStartY = 0
    lightbox.addEventListener(
        'touchstart',
        (e) => {
            if (!isOpen || e.touches.length !== 1) return
            touchStartX = e.touches[0].clientX
            touchStartY = e.touches[0].clientY
        },
        { passive: true }
    )
    lightbox.addEventListener(
        'touchend',
        (e) => {
            if (!isOpen || e.changedTouches.length !== 1) return
            const dx = e.changedTouches[0].clientX - touchStartX
            const dy = e.changedTouches[0].clientY - touchStartY
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                showSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1)
            }
        },
        { passive: true }
    )
}

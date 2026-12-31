import { stages } from './embryologia-data.js'
import { initSidebar } from '../components/sidebar.js'
import { getLightbox } from '../components/lightbox.js'

const farby = {
    blue: {
        badge: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300',
        pruh: 'border-blue-200 dark:border-blue-800/80',
        sipka: 'text-blue-400',
        sidebar: 'bg-blue-50 text-blue-600',
        sidebarDot: 'bg-blue-400',
    },
    cyan: {
        badge: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-300',
        pruh: 'border-cyan-200 dark:border-cyan-800/80',
        sipka: 'text-cyan-400',
        sidebar: 'bg-cyan-50 text-cyan-600',
        sidebarDot: 'bg-cyan-400',
    },
    teal: {
        badge: 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-300',
        pruh: 'border-teal-200 dark:border-teal-800/80',
        sipka: 'text-teal-400',
        sidebar: 'bg-teal-50 text-teal-600',
        sidebarDot: 'bg-teal-400',
    },
    violet: {
        badge: 'bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-300',
        pruh: 'border-violet-200 dark:border-violet-800/80',
        sipka: 'text-violet-400',
        sidebar: 'bg-violet-50 text-violet-600',
        sidebarDot: 'bg-violet-400',
    },
    orange: {
        badge: 'bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-300',
        pruh: 'border-orange-200 dark:border-orange-800/80',
        sipka: 'text-orange-400',
        sidebar: 'bg-orange-50 text-orange-600',
        sidebarDot: 'bg-orange-400',
    },
    red: {
        badge: 'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-300',
        pruh: 'border-red-200 dark:border-red-800/80',
        sipka: 'text-red-400',
        sidebar: 'bg-red-50 text-red-600',
        sidebarDot: 'bg-red-400',
    },
    emerald: {
        badge: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-300',
        pruh: 'border-emerald-200 dark:border-emerald-800/80',
        sipka: 'text-emerald-400',
        sidebar: 'bg-emerald-50 text-emerald-600',
        sidebarDot: 'bg-emerald-400',
    },
    pink: {
        badge: 'bg-pink-50 dark:bg-pink-950/60 text-pink-600 dark:text-pink-300',
        pruh: 'border-pink-200 dark:border-pink-800/80',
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
        class="group block w-full overflow-hidden rounded-xl border border-slate-200/80 dark:border-stone-700/80 shadow-xs hover:shadow-md transition-shadow cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-blue-400"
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
              ? `<figcaption class="text-xs text-slate-400 dark:text-stone-400 italic mt-2 text-center">${stage.obrazokPopis}</figcaption>`
              : ''
      }
    </figure>
  `
        : ''

    const body = stage.body
        .map(
            (bod) => `
    <li class="flex items-start gap-3 text-[14px] leading-relaxed text-slate-700 dark:text-stone-200 bg-slate-50 dark:bg-stone-800/60 rounded-lg px-4 py-3 border border-slate-100 dark:border-stone-800">
      <span class="${f.sipka} font-bold mt-0.5 shrink-0">→</span>
      <span>${bod}</span>
    </li>
  `
        )
        .join('')

    const klinika =
        stage.klinika && stage.klinika.length > 0
            ? `
    <div class="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg px-4 sm:px-5 py-4">
      <p class="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-600 dark:text-amber-400 mb-2">⚕️ Klinická poznámka</p>
      <ul class="flex flex-col gap-1.5">
        ${stage.klinika
            .map(
                (n) => `
          <li class="text-[14px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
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
    <section id="${stage.id}" class="stage-section bg-white dark:bg-[#1c1b19] border border-slate-200 dark:border-stone-800 rounded-xl overflow-hidden">

      <div class="flex items-center gap-4 px-5 sm:px-7 py-5 border-b border-slate-100 dark:border-stone-800">
        <div class="min-w-0">
          <div class="flex items-center flex-wrap gap-2 mb-1">
            <span class="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${f.badge}">${stage.den}</span>
            <span class="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-stone-800 text-slate-400 dark:text-stone-400">${stage.tyzden}</span>
          </div>
          <h2 class="font-serif text-xl sm:text-2xl leading-tight break-words text-slate-900 dark:text-stone-100">
            ${stage.nazov}
            <em class="block sm:inline text-slate-400 dark:text-stone-400 font-sans text-sm sm:text-base font-normal not-italic mt-1 sm:mt-0 sm:ml-2">${stage.podnazov}</em>
          </h2>
        </div>
      </div>

      <div class="px-5 sm:px-7 py-6 flex flex-col gap-6">
        <p class="text-[15px] leading-[1.8] text-slate-600 dark:text-stone-300 border-l-4 ${f.pruh} pl-4">${stage.popis}</p>
        ${obrazok}
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-stone-400 mb-3">Kľúčové body</p>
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
    <a href="#${stage.id}" class="nav-stage group flex items-center gap-2.5 px-3 py-2 rounded-md text-slate-700 dark:text-stone-200 hover:bg-slate-100 dark:hover:bg-stone-800 transition-colors" data-farba="${stage.farba}">
      <div class="w-2 h-2 rounded-full shrink-0 ${f.sidebarDot}"></div>
      <div>
        <div class="text-[10px] font-semibold text-slate-400 dark:text-stone-400 uppercase tracking-wide">${stage.den}</div>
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

    // Spoločný sidebar (mobil + desktop)
    const sidebarCtrl = initSidebar({ storageKey: 'embryologia-sidebar-collapsed' })

    if (sidebarContainer) {
        sidebarContainer.addEventListener('click', (e) => {
            if (e.target.closest('a') && window.innerWidth < 1280) {
                sidebarCtrl?.closeSidebar()
            }
        })
    }

    // Lightbox galéria pre obrázky (zdieľaný komponent so zoomom)
    const galleryStages = stages.filter((s) => Boolean(s.obrazok))
    if (galleryStages.length === 0 || !kartyContainer) return

    const galleryItems = galleryStages.map((s) => ({
        src: s.obrazok,
        alt: s.obrazokAlt || s.nazov,
        title: s.nazov,
        subtitle: s.den,
    }))

    const lightbox = getLightbox()

    kartyContainer.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-lightbox-id]')
        if (!trigger) return
        const idx = galleryStages.findIndex((s) => s.id === trigger.getAttribute('data-lightbox-id'))
        if (idx === -1) return
        lightbox.open(galleryItems, idx, trigger)
    })
}

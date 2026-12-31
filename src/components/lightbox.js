let lightboxInstance = null

const LB_OPEN_CLASS =
    'fixed inset-0 z-[60] flex flex-col bg-black/85 backdrop-blur-xs p-3 sm:p-6 md:p-8'
const IMG_FIT_CLASS =
    'max-h-[75vh] sm:max-h-[82vh] max-w-full w-auto h-auto rounded-xl shadow-2xl object-contain select-none cursor-zoom-in'
const IMG_ZOOM_CLASS =
    'max-w-none max-h-none h-auto rounded-xl shadow-2xl select-none cursor-zoom-out'

function createLightbox() {
    const lightbox = document.createElement('div')
    lightbox.id = 'app-lightbox'
    lightbox.className = 'hidden'
    lightbox.setAttribute('role', 'dialog')
    lightbox.setAttribute('aria-modal', 'true')
    lightbox.setAttribute('aria-label', 'Náhľad obrázka')
    lightbox.innerHTML = `
      <div class="w-full max-w-5xl mx-auto flex items-center justify-between gap-4 mb-3 text-white shrink-0">
        <div class="min-w-0">
          <h3 id="lb-title" class="font-serif text-base sm:text-lg md:text-xl leading-tight truncate"></h3>
          <p id="lb-meta" class="text-xs text-white/70 mt-0.5 truncate"></p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="lb-zoom"
            aria-label="Priblížiť obrázok"
            aria-pressed="false"
            title="Priblížiť / oddialiť"
            class="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <svg id="lb-zoom-in-icon" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M11 8v6M8 11h6M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z" />
            </svg>
            <svg id="lb-zoom-out-icon" class="w-5 h-5 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M8 11h6M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z" />
            </svg>
          </button>
          <button
            type="button"
            id="lb-close"
            aria-label="Zavrieť"
            class="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      <div class="relative flex-1 min-h-0 w-full flex items-center justify-center">
        <button
          type="button"
          id="lb-prev"
          aria-label="Predchádzajúci obrázok"
          class="hidden absolute left-1 sm:left-3 z-10 p-2.5 rounded-full bg-black/50 hover:bg-black/75 text-white transition-colors cursor-pointer"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div id="lb-scroll" class="w-full h-full overflow-auto flex">
          <div id="lb-inner" class="m-auto flex items-center justify-center">
            <img
              id="lb-img"
              src=""
              alt=""
              draggable="false"
              class="${IMG_FIT_CLASS}"
            />
          </div>
        </div>
        <button
          type="button"
          id="lb-next"
          aria-label="Ďalší obrázok"
          class="hidden absolute right-1 sm:right-3 z-10 p-2.5 rounded-full bg-black/50 hover:bg-black/75 text-white transition-colors cursor-pointer"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    `
    document.body.appendChild(lightbox)

    const lbImg = lightbox.querySelector('#lb-img')
    const lbScroll = lightbox.querySelector('#lb-scroll')
    const lbInner = lightbox.querySelector('#lb-inner')
    const lbTitle = lightbox.querySelector('#lb-title')
    const lbMeta = lightbox.querySelector('#lb-meta')
    const lbZoom = lightbox.querySelector('#lb-zoom')
    const lbZoomInIcon = lightbox.querySelector('#lb-zoom-in-icon')
    const lbZoomOutIcon = lightbox.querySelector('#lb-zoom-out-icon')
    const lbClose = lightbox.querySelector('#lb-close')
    const lbPrev = lightbox.querySelector('#lb-prev')
    const lbNext = lightbox.querySelector('#lb-next')

    let items = []
    let currentIndex = 0
    let isOpen = false
    let isZoomed = false
    let lastFocusedTrigger = null

    // Stav pre ťahanie myšou pri zoome
    let isDragging = false
    let hasDragged = false
    let dragStartX = 0
    let dragStartY = 0
    let dragScrollLeft = 0
    let dragScrollTop = 0

    function setZoom(zoomed, focalPoint = null) {
        if (!zoomed) {
            isZoomed = false
            lbImg.style.width = ''
            lbImg.className = IMG_FIT_CLASS
            lbScroll.scrollLeft = 0
            lbScroll.scrollTop = 0
            lbZoom.setAttribute('aria-pressed', 'false')
            lbZoom.setAttribute('aria-label', 'Priblížiť obrázok')
            lbZoomInIcon.classList.remove('hidden')
            lbZoomOutIcon.classList.add('hidden')
            return
        }

        const fitRect = lbImg.getBoundingClientRect()
        const baseFitW = fitRect.width || 600
        const natW = lbImg.naturalWidth || 1200
        const targetW = Math.round(Math.max(baseFitW * 2, Math.min(natW * 1.35, 2200), 1000))

        let rx = 0.5
        let ry = 0.5
        if (focalPoint && fitRect.width > 0 && fitRect.height > 0) {
            rx = Math.min(1, Math.max(0, (focalPoint.clientX - fitRect.left) / fitRect.width))
            ry = Math.min(1, Math.max(0, (focalPoint.clientY - fitRect.top) / fitRect.height))
        }

        isZoomed = true
        lbImg.className = IMG_ZOOM_CLASS
        lbImg.style.width = `${targetW}px`
        lbZoom.setAttribute('aria-pressed', 'true')
        lbZoom.setAttribute('aria-label', 'Oddialiť obrázok')
        lbZoomInIcon.classList.add('hidden')
        lbZoomOutIcon.classList.remove('hidden')

        lbScroll.scrollLeft = Math.max(0, lbImg.offsetWidth * rx - lbScroll.clientWidth / 2)
        lbScroll.scrollTop = Math.max(0, lbImg.offsetHeight * ry - lbScroll.clientHeight / 2)
    }

    function showSlide(index) {
        if (items.length === 0) return
        setZoom(false)
        currentIndex = (index + items.length) % items.length
        const item = items[currentIndex]
        const hasMultiple = items.length > 1

        lbImg.src = item.src
        lbImg.alt = item.alt || item.title || ''
        lbTitle.textContent = item.title || ''

        const metaParts = []
        if (item.subtitle) metaParts.push(item.subtitle)
        if (hasMultiple) metaParts.push(`${currentIndex + 1} / ${items.length}`)
        const metaText = metaParts.join(' · ')
        lbMeta.textContent = metaText
        lbMeta.classList.toggle('hidden', !metaText)

        lbPrev.classList.toggle('hidden', !hasMultiple)
        lbNext.classList.toggle('hidden', !hasMultiple)
    }

    function open(nextItems, startIndex = 0, trigger = null) {
        if (!Array.isArray(nextItems) || nextItems.length === 0) return
        items = nextItems
        lastFocusedTrigger = trigger || document.activeElement
        lightbox.className = LB_OPEN_CLASS
        document.body.style.overflow = 'hidden'
        isOpen = true
        showSlide(startIndex)
        lbClose.focus()
    }

    function close() {
        if (!isOpen) return
        setZoom(false)
        lightbox.className = 'hidden'
        document.body.style.overflow = ''
        isOpen = false
        if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
            lastFocusedTrigger.focus()
            lastFocusedTrigger = null
        }
    }

    lbClose.addEventListener('click', close)
    lbZoom.addEventListener('click', () => setZoom(!isZoomed))
    lbPrev.addEventListener('click', (e) => {
        e.stopPropagation()
        showSlide(currentIndex - 1)
    })
    lbNext.addEventListener('click', (e) => {
        e.stopPropagation()
        showSlide(currentIndex + 1)
    })

    // Kliknutie / ťahanie na obrázku
    lbImg.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return
        hasDragged = false
        if (!isZoomed) return
        isDragging = true
        dragStartX = e.clientX
        dragStartY = e.clientY
        dragScrollLeft = lbScroll.scrollLeft
        dragScrollTop = lbScroll.scrollTop
        lbImg.classList.add('cursor-grabbing')
    })

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return
        const dx = e.clientX - dragStartX
        const dy = e.clientY - dragStartY
        if (Math.hypot(dx, dy) > 6) {
            hasDragged = true
        }
        lbScroll.scrollLeft = dragScrollLeft - dx
        lbScroll.scrollTop = dragScrollTop - dy
    })

    window.addEventListener('mouseup', () => {
        if (!isDragging) return
        isDragging = false
        lbImg.classList.remove('cursor-grabbing')
    })

    lbImg.addEventListener('click', (e) => {
        e.stopPropagation()
        if (hasDragged) {
            hasDragged = false
            return
        }
        setZoom(!isZoomed, { clientX: e.clientX, clientY: e.clientY })
    })

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target === lbScroll || e.target === lbInner) {
            close()
        }
    })

    document.addEventListener('keydown', (e) => {
        if (!isOpen) return
        if (e.key === 'Escape') {
            close()
        } else if (e.key === 'ArrowLeft' && !isZoomed && items.length > 1) {
            showSlide(currentIndex - 1)
        } else if (e.key === 'ArrowRight' && !isZoomed && items.length > 1) {
            showSlide(currentIndex + 1)
        } else if (e.key === '+' || e.key === '=') {
            e.preventDefault()
            setZoom(true)
        } else if (e.key === '-') {
            e.preventDefault()
            setZoom(false)
        } else if (e.key === 'Tab') {
            const focusable = [lbZoom, lbClose, lbPrev, lbNext].filter(
                (btn) => !btn.classList.contains('hidden')
            )
            const idx = focusable.indexOf(document.activeElement)
            e.preventDefault()
            if (e.shiftKey) {
                const prevIdx = idx <= 0 ? focusable.length - 1 : idx - 1
                focusable[prevIdx].focus()
            } else {
                const nextIdx = idx === -1 || idx >= focusable.length - 1 ? 0 : idx + 1
                focusable[nextIdx].focus()
            }
        }
    })

    let touchStartX = 0
    let touchStartY = 0
    lightbox.addEventListener(
        'touchstart',
        (e) => {
            if (!isOpen || isZoomed || items.length <= 1 || e.touches.length !== 1) return
            touchStartX = e.touches[0].clientX
            touchStartY = e.touches[0].clientY
        },
        { passive: true }
    )
    lightbox.addEventListener(
        'touchend',
        (e) => {
            if (!isOpen || isZoomed || items.length <= 1 || e.changedTouches.length !== 1) return
            const dx = e.changedTouches[0].clientX - touchStartX
            const dy = e.changedTouches[0].clientY - touchStartY
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                showSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1)
            }
        },
        { passive: true }
    )

    return { open, close }
}

export function getLightbox() {
    if (!lightboxInstance) {
        lightboxInstance = createLightbox()
    }
    return lightboxInstance
}

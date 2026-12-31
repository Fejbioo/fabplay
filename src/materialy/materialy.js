// ============================================================
//  materialy.js
//  Logika stránky — dáta sú v materialy-data.js
// ============================================================

import { PREDMETY, SEKCIE } from './materialy-data.js'

const PILL_BASE =
    'filter-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-widest cursor-pointer transition-colors select-none'
const PILL_INACTIVE =
    'border-slate-200 dark:border-stone-700 bg-white dark:bg-[#1c1b19] text-slate-600 dark:text-stone-300 hover:border-slate-400 dark:hover:border-stone-500 hover:text-slate-900 dark:hover:text-white'
const PILL_DEFAULT_ACTIVE =
    'border-slate-900 bg-slate-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'

const SUB_PILL_BASE =
    'sub-pill inline-flex items-center px-3 py-1 rounded-full border text-xs font-medium cursor-pointer transition-colors select-none'

const ICON_PDF = `
    <div class="p-2.5 bg-red-50 dark:bg-red-950/50 text-red-500 dark:text-red-400 rounded-lg">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
    </div>
`

const ICON_APKG = `
    <div class="p-2.5 bg-blue-50 dark:bg-blue-950/50 text-blue-500 dark:text-blue-400 rounded-lg">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
    </div>
`

// ── Helpers ──────────────────────────────────────────────────

function escHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

function normalizujText(text = '') {
    return String(text)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
}

function sklonujMaterial(pocet) {
    if (pocet === 1) return 'materiál'
    if (pocet >= 2 && pocet <= 4) return 'materiály'
    return 'materiálov'
}

// ── Render helpers ───────────────────────────────────────────

function renderKarta(item) {
    const isApkg = item.typ === 'APKG'
    const icon = isApkg ? ICON_APKG : ICON_PDF
    const hasPopis = Boolean(item.popis && item.popis.trim())

    const actions = isApkg
        ? `
            <a
                href="${escHtml(item.subor)}"
                download="${escHtml(item.download)}"
                class="block w-full py-2.5 px-4 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors text-center"
            >
                Stiahnuť balíček
            </a>
        `
        : `
            <div class="grid grid-cols-2 gap-2.5">
                <a
                    href="${escHtml(item.subor)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center justify-center py-2.5 px-3 border border-slate-300 dark:border-stone-700 text-slate-700 dark:text-stone-200 hover:border-slate-900 dark:hover:border-stone-400 hover:text-slate-900 dark:hover:text-white text-sm font-semibold rounded-lg transition-colors text-center"
                >
                    Náhľad
                </a>
                <a
                    href="${escHtml(item.subor)}"
                    download="${escHtml(item.download)}"
                    class="inline-flex items-center justify-center py-2.5 px-3 bg-slate-900 hover:bg-slate-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white text-white text-sm font-semibold rounded-lg transition-colors text-center"
                >
                    Stiahnuť
                </a>
            </div>
        `

    return `
        <div class="bg-white dark:bg-[#1c1b19] border border-slate-200 dark:border-stone-800 rounded-xl p-6 hover:shadow-md hover:border-slate-300 dark:hover:border-stone-700 transition-all flex flex-col h-full">
            <div class="flex items-start justify-between mb-4">
                ${icon}
                <span class="text-xs font-bold text-slate-400 dark:text-stone-400 uppercase tracking-wider bg-slate-100 dark:bg-stone-800 px-2 py-1 rounded">
                    ${escHtml(item.typ)} • ${escHtml(item.velkost)}
                </span>
            </div>
            <div class="flex-1">
                <h3 class="font-bold text-lg text-slate-900 dark:text-stone-100 ${hasPopis ? 'mb-2' : 'mb-6'}">${escHtml(item.nazov)}</h3>
                ${
                    hasPopis
                        ? `<p class="text-sm text-slate-500 dark:text-stone-400 leading-relaxed mb-6">${escHtml(item.popis)}</p>`
                        : ''
                }
            </div>
            ${actions}
        </div>
    `
}

function renderComingSoon() {
    return `
        <div class="bg-slate-50 dark:bg-[#1c1b19]/60 border border-slate-200 dark:border-stone-800 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center h-full min-h-62.5">
            <p class="text-slate-400 dark:text-stone-500 text-sm font-medium">
                Ďalšie materiály sa pripravujú...
            </p>
        </div>
    `
}

// ── Init ─────────────────────────────────────────────────────

export function initMaterialy() {
    const searchInput = document.getElementById('materialySearch')
    const countBadge = document.getElementById('materialyCount')
    const subjectFilters = document.getElementById('subjectFilters')
    const subFilters = document.getElementById('subFilters')
    const listContainer = document.getElementById('materialyList')
    const emptyState = document.getElementById('materialyEmpty')

    if (
        !searchInput ||
        !countBadge ||
        !subjectFilters ||
        !subFilters ||
        !listContainer ||
        !emptyState
    ) {
        return
    }

    const totalCount = SEKCIE.reduce((acc, s) => acc + s.polozky.length, 0)

    let activeSubject = 'vsetky'
    let activeSection = 'vsetky'
    let searchQuery = ''

    function buildSubjectPills() {
        const allPill = document.createElement('button')
        allPill.type = 'button'
        allPill.className = `${PILL_BASE} ${PILL_DEFAULT_ACTIVE}`
        allPill.dataset.subject = 'vsetky'
        allPill.dataset.activeClass = PILL_DEFAULT_ACTIVE
        allPill.textContent = 'Všetky'
        subjectFilters.appendChild(allPill)

        PREDMETY.forEach((predmet) => {
            const pill = document.createElement('button')
            pill.type = 'button'
            pill.className = `${PILL_BASE} ${PILL_INACTIVE}`
            pill.dataset.subject = predmet.id
            pill.dataset.activeClass = predmet.active

            const dot = document.createElement('span')
            dot.dataset.filterDot = ''
            dot.dataset.dotClass = predmet.dot
            dot.className = predmet.dot
            pill.appendChild(dot)
            pill.appendChild(document.createTextNode(predmet.nazov))

            subjectFilters.appendChild(pill)
        })
    }

    function updateSubjectPillStates() {
        subjectFilters.querySelectorAll('.filter-pill').forEach((pill) => {
            const isActive = pill.dataset.subject === activeSubject
            pill.className = `${PILL_BASE} ${isActive ? pill.dataset.activeClass : PILL_INACTIVE}`

            const dot = pill.querySelector('[data-filter-dot]')
            if (dot) {
                dot.className = isActive
                    ? 'size-1.5 rounded-full bg-white shrink-0'
                    : dot.dataset.dotClass
            }
        })
    }

    function renderSubPills() {
        subFilters.innerHTML = ''
        if (activeSubject === 'vsetky') {
            subFilters.className = 'hidden'
            return
        }

        const sekciePredmetu = SEKCIE.filter((s) => s.predmet === activeSubject)
        if (sekciePredmetu.length <= 1) {
            subFilters.className = 'hidden'
            return
        }

        subFilters.className = 'mt-3 flex gap-2 flex-wrap justify-center'

        const makeSubPill = (id, label) => {
            const btn = document.createElement('button')
            btn.type = 'button'
            btn.dataset.section = id
            const isActive = activeSection === id
            btn.className = `${SUB_PILL_BASE} ${isActive ? PILL_DEFAULT_ACTIVE : PILL_INACTIVE}`
            btn.textContent = label
            return btn
        }

        subFilters.appendChild(makeSubPill('vsetky', 'Všetko'))
        sekciePredmetu.forEach((s) => {
            subFilters.appendChild(makeSubPill(s.id, s.kratkyNazov))
        })
    }

    function renderList() {
        const dotaz = normalizujText(searchQuery)
        let visibleCount = 0
        const htmlParts = []

        SEKCIE.forEach((sekcia) => {
            if (activeSubject !== 'vsetky' && sekcia.predmet !== activeSubject) return
            if (activeSection !== 'vsetky' && sekcia.id !== activeSection) return

            const sekciaText = normalizujText(sekcia.nazov)
            const matched = sekcia.polozky.filter((item) => {
                if (!dotaz) return true
                const haystack = normalizujText(
                    `${item.nazov} ${item.popis} ${item.typ} ${sekciaText}`
                )
                return haystack.includes(dotaz)
            })

            if (matched.length === 0) return

            visibleCount += matched.length

            const kartyHtml = matched.map(renderKarta).join('')
            const comingSoonHtml = sekcia.comingSoon && !dotaz ? renderComingSoon() : ''

            htmlParts.push(`
                <section class="mb-14">
                    <div class="flex items-baseline justify-between gap-4 border-b border-slate-200 dark:border-stone-800 pb-4 mb-6">
                        <h2 class="text-2xl font-bold text-slate-900 dark:text-stone-100">${escHtml(sekcia.nazov)}</h2>
                        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-stone-400 whitespace-nowrap">
                            ${matched.length} ${sklonujMaterial(matched.length)}
                        </span>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        ${kartyHtml}
                        ${comingSoonHtml}
                    </div>
                </section>
            `)
        })

        listContainer.innerHTML = htmlParts.join('')
        emptyState.classList.toggle('hidden', visibleCount !== 0)
        countBadge.textContent =
            visibleCount === totalCount
                ? `${visibleCount} ${sklonujMaterial(visibleCount)}`
                : `${visibleCount} / ${totalCount} ${sklonujMaterial(totalCount)}`
    }

    buildSubjectPills()
    updateSubjectPillStates()
    renderSubPills()
    renderList()

    subjectFilters.addEventListener('click', (e) => {
        const pill = e.target.closest('.filter-pill')
        if (!pill) return
        activeSubject = pill.dataset.subject
        activeSection = 'vsetky'
        updateSubjectPillStates()
        renderSubPills()
        renderList()
    })

    subFilters.addEventListener('click', (e) => {
        const pill = e.target.closest('.sub-pill')
        if (!pill) return
        activeSection = pill.dataset.section
        renderSubPills()
        renderList()
    })

    searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim()
        renderList()
    })
}

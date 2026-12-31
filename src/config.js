// Sem vlož verejnú URL adresu svojho Google Formulára (Odoslať -> Odkaz)
export const FEEDBACK_FORM_URL = 'https://forms.gle/7oiUauDmoF8Cipd76'

// Voliteľný token pre manuálne vloženie Cloudflare Web Analytics.
// Ak máš Web Analytics zapnutý automaticky v Cloudflare Dashboarde pre doménu fabplay.fyi, nechaj prázdne.
export const CLOUDFLARE_ANALYTICS_TOKEN = ''

export const THEME_STORAGE_KEY = 'fabplay-theme'

export function getSavedTheme() {
    try {
        const value = localStorage.getItem(THEME_STORAGE_KEY)
        return value === 'dark' || value === 'light' ? value : null
    } catch {
        return null
    }
}

export function isDarkTheme() {
    return document.documentElement.classList.contains('dark')
}

export function applyTheme(theme) {
    const dark = theme === 'dark'
    document.documentElement.classList.toggle('dark', dark)
    try {
        localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light')
    } catch {
        // Ignoruj chybu prístupu k localStorage (napr. súkromný režim)
    }
}

export function watchSystemTheme(onChange) {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', (e) => {
        if (getSavedTheme()) return
        document.documentElement.classList.toggle('dark', e.matches)
        onChange?.()
    })
}

export function bindFeedbackLinks(root = document) {
    root.querySelectorAll('a[data-feedback-link]').forEach((link) => {
        link.href = FEEDBACK_FORM_URL
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
    })
}

export function initAnalytics() {
    const token = CLOUDFLARE_ANALYTICS_TOKEN.trim()
    if (!token || document.querySelector('script[data-cf-beacon]')) return

    const script = document.createElement('script')
    script.defer = true
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
    script.setAttribute('data-cf-beacon', JSON.stringify({ token }))
    document.head.appendChild(script)
}

export function matchesSection(pathname, slug) {
    return new RegExp(`/${slug}(?:/|$)`).test(pathname)
}

// Sem vlož verejnú URL adresu svojho Google Formulára (Odoslať -> Odkaz)
export const FEEDBACK_FORM_URL = 'https://forms.gle/7oiUauDmoF8Cipd76'

// Voliteľný token pre manuálne vloženie Cloudflare Web Analytics.
// Ak máš Web Analytics zapnutý automaticky v Cloudflare Dashboarde pre doménu fabplay.fyi, nechaj prázdne.
export const CLOUDFLARE_ANALYTICS_TOKEN = ''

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

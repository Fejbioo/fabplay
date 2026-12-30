// Sem vlož verejnú URL adresu svojho Google Formulára (Odoslať -> Odkaz)
export const FEEDBACK_FORM_URL = 'https://forms.gle/7oiUauDmoF8Cipd76'

export function bindFeedbackLinks(root = document) {
    root.querySelectorAll('a[data-feedback-link]').forEach((link) => {
        link.href = FEEDBACK_FORM_URL
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
    })
}

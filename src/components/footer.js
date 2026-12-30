import { FEEDBACK_FORM_URL } from '../config.js'

export function injectFooter() {
    const el = document.getElementById('footer')
    if (!el) return
    el.outerHTML = `
    <footer class="border-t border-slate-200 bg-white mt-10">
      <div class="max-w-7xl mx-auto px-7 py-6 flex flex-col md:flex-row items-center justify-between gap-6">
        
        <span class="text-sm text-slate-500 tracking-wide text-center md:text-left">
          Navrhol & naprogramoval 
          <span class="font-serif text-base text-slate-900 ml-1">
            Fabian <em class="text-blue-400 not-italic">Smolár</em>
          </span>
        </span>
        
        <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-400 tracking-wide">
          <a
            href="${FEEDBACK_FORM_URL}"
            data-feedback-link
            target="_blank"
            rel="noopener noreferrer"
            class="text-slate-500 hover:text-slate-900 transition-colors inline-flex items-center gap-1">
            <span>Spätná väzba / nahlásiť chybu</span>
            <span aria-hidden="true">↗</span>
          </a>
          <span aria-hidden="true" class="text-slate-300">·</span>
          <span>fabplay.fyi · 2026</span>
        </div>

      </div>
    </footer>
  `
}
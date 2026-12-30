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
        
        <div class="flex items-center gap-4">
          <span class="text-xs text-slate-400 tracking-wide">
            fabplay.site · 2026
          </span>
        </div>

      </div>
    </footer>
  `
}
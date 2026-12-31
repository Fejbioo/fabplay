import './style.css'
import { injectNavbar } from './components/navbar.js'
import { injectFooter } from './components/footer.js'
import { bindFeedbackLinks, initAnalytics, matchesSection } from './config.js'

// 1. Analytika a spoločné prvky (zobrazia sa na každej stránke)
initAnalytics()
injectNavbar()
injectFooter()
bindFeedbackLinks()

// 2. Zistíme aktuálnu cestu v URL adrese
const path = window.location.pathname

// 3. Dynamicky načítame a spustíme skript iba pre aktuálnu stránku (code-splitting)
if (matchesSection(path, 'embryologia')) {
    import('./embryologia/embryologia.js').then((m) => m.initEmbryologia())
}

if (matchesSection(path, 'fyziologia')) {
    import('./fyziologia/fyziologia.js').then((m) => m.initFyziologia())
}

if (matchesSection(path, 'materialy')) {
    import('./materialy/materialy.js').then((m) => m.initMaterialy())
}

import './style.css'
import { injectNavbar } from './components/navbar.js'
import { injectFooter } from './components/footer.js'
import { bindFeedbackLinks } from './config.js'

// 1. Vloženie spoločných prvkov (zobrazia sa na každej stránke)
injectNavbar()
injectFooter()
bindFeedbackLinks()

// 2. Zistíme aktuálnu cestu v URL adrese
const path = window.location.pathname

// 3. Dynamicky načítame a spustíme skript iba pre aktuálnu stránku (code-splitting)
if (path.includes('/embryologia/')) {
    import('./embryologia/embryologia.js').then((m) => m.initEmbryologia())
}

if (path.includes('/fyziologia/')) {
    import('./fyziologia/fyziologia.js').then((m) => m.initFyziologia())
}

if (path.includes('/materialy/')) {
    import('./materialy/materialy.js').then((m) => m.initMaterialy())
}

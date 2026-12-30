import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mammoth from 'mammoth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------
// NASTAVENIE TVOJICH DOKUMENTOV
// ---------------------------------------------------------
const dokumentyNaSpracovanie = [
    { cesta: path.resolve(__dirname, 'docs/uvod.docx'), nazovKategorie: "Úvodné informácie", zlozka: path.resolve(__dirname, 'fyziologia-html/uvod') },
    { cesta: path.resolve(__dirname, 'docs/skripta-cast1.docx'), nazovKategorie: "Časť 1", zlozka: path.resolve(__dirname, 'fyziologia-html/fyzio-cast1') },
    { cesta: path.resolve(__dirname, 'docs/skripta-cast2.docx'), nazovKategorie: "Časť 2", zlozka: path.resolve(__dirname, 'fyziologia-html/fyzio-cast2') }
];

// --- UNIVERZÁLNY A AGRESÍVNY ČISTIČ (Konečná "God-mode" verzia) ---
function vycistiHtml(html) {
    let upravene = html.replace(/&nbsp;/gi, ' ');
    upravene = upravene.replace(/&#160;/gi, ' ');
    
    // 1. Všetky najčastejšie tagy (tučné, kurzíva, podčiarknuté, indexy)
    // Vytiahneme zbytočné medzery z ich vnútra pekne von
    upravene = upravene.replace(/<(strong|em|b|i|u|sup|sub)>\s+/gi, ' <$1>');
    upravene = upravene.replace(/\s+<\/(strong|em|b|i|u|sup|sub)>/gi, '</$1> ');

    // 2. Indexy (sup, sub) potrebujeme navyše prilepiť k slovu PRED nimi (napr. Ca 2+ -> Ca2+)
    upravene = upravene.replace(/\s+<(sup|sub)>/gi, '<$1>');

    // 3. Prilepíme interpunkciu natvrdo k textu
    upravene = upravene.replace(/\s+([.,:;!?])/g, '$1');
    
    // 4. POISTKA: Prilepíme interpunkciu aj vtedy, ak ju editor VS Code odhodil na nový riadok za tagom
    upravene = upravene.replace(/(<\/strong>|<\/em>|<\/b>|<\/i>|<\/u>|<\/sup>|<\/sub>)\s+([.,:;!?])/gi, '$1$2');

    // 5. Zátvorky a viacnásobné medzery
    upravene = upravene.replace(/\(\s+/g, '(');
    upravene = upravene.replace(/\s+\)/g, ')');
    upravene = upravene.replace(/ {2,}/g, ' ');

    // 6. Spojenie rozbitých zoznamov
    upravene = upravene.replace(/<\/ol>\s*<ol[^>]*>/gi, '');
    upravene = upravene.replace(/<\/ul>\s*<ul[^>]*>/gi, '');
    
    return upravene;
}
// -------------------------------------------------------------

async function spracujVsetko() {
    let vsetkyKategoriePreWeb = [];

    for (const doc of dokumentyNaSpracovanie) {
        console.log(`\n⏳ Čítam dokument: ${doc.cesta} ...`);

        if (!fs.existsSync(doc.cesta)) {
            console.log(`⚠️ UPOZORNENIE: Dokument preskočený...`);
            continue; 
        }

        if (!fs.existsSync(doc.zlozka)) {
            fs.mkdirSync(doc.zlozka);
        }

        try {
            const options = {
                styleMap: [
                    "p[style-name='Nadpis'] => h1:fresh",
                    "p[style-name='Podnadpis'] => h2:fresh",
                    "p[style-name='Mikronadpis'] => h3:fresh"
                ]
            };

            const result = await mammoth.convertToHtml({ path: doc.cesta }, options);
            let html = result.value;

            // --- KLINICKÉ POZNÁMKY ---
            html = html.replace(/<p>\[POZNAMKA\]<\/p>/gi, `
                <div class="bg-amber-50 border border-amber-200 rounded-xl px-6 py-5 my-8 shadow-sm">
                    <div class="text-[11px] font-bold uppercase tracking-widest text-amber-600 mb-2">⚕️ Klinická poznámka</div>
                    <div class="text-[15px] text-amber-900 leading-relaxed m-0">
            `);
            html = html.replace(/<p>\[\/POZNAMKA\]<\/p>/gi, `</div></div>`);

            // --- ROZSEKANIE PODĽA ZNAČKY [KAPITOLA] ---
            html = html.replace(/\[KAPITOLA\](.*?)(?=<\/p>|<\/li>|<\/h[1-6]>|\n)/gi, '<HACK>$1</HACK>');
            const casti = html.split('<HACK>');
            
            if (casti.length <= 1) {
                continue;
            }

            console.log(`✂️ Word rozsekaný. Kontrolujem zámky v zložke ${doc.zlozka}...`);

            let kapitolyVKategorii = [];

            for (let i = 1; i < casti.length; i++) {
                const [nazovSurovy, obsahSurovy] = casti[i].split('</h1>');
                
                let nazov = nazovSurovy.replace(/<[^>]*>?/gm, '').trim();
                const id = nazov.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                
                let obsahZWordu = obsahSurovy ? obsahSurovy.trim() : '';
                obsahZWordu = obsahZWordu.replace(/<\/h2>/g, "</h2>\n");
                obsahZWordu = obsahZWordu.replace(/<\/p>/g, "</p>\n");

                const cestaKSuboru = `${doc.zlozka}/${id}.html`;
                let finalnyObsah = '';

                // 🔐 CHYTRÝ ZÁMOK
                if (fs.existsSync(cestaKSuboru)) {
                    finalnyObsah = fs.readFileSync(cestaKSuboru, 'utf-8');
                    console.log(`   🔒 ZAMKNUTÉ (čítam upravené): ${nazov}`);
                } else {
                    fs.writeFileSync(cestaKSuboru, obsahZWordu);
                    finalnyObsah = obsahZWordu;
                    console.log(`   ✨ NOVÁ KAPITOLA (generujem): ${nazov}`);
                }

                // 🧹 TOTO JE TEN TRIK! Preženieme to cez čistič AŽ TERAZ!
                finalnyObsah = vycistiHtml(finalnyObsah);

                kapitolyVKategorii.push({
                    id: id,
                    nazov: nazov,
                    obsah: finalnyObsah
                });
            }

            vsetkyKategoriePreWeb.push({
                kategoria: doc.nazovKategorie,
                kapitoly: kapitolyVKategorii
            });

        } catch (error) {
            console.error(`❌ Nastala chyba:`, error);
        }
    }

    const vyslednyKod = `// TENTO SÚBOR JE GENEROVANÝ AUTOMATICKY.\nexport const ucebnica = ${JSON.stringify(vsetkyKategoriePreWeb, null, 4)};\n`;
    fs.writeFileSync(path.resolve(__dirname, '../src/fyziologia/fyziologia-data.js'), vyslednyKod);
    console.log(`\n🎉 HOTOVO! Web je zaktualizovaný a medzery sú definitívne zničené!`);
}

spracujVsetko();
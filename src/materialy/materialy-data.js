// ============================================================
//  materialy-data.js
//  Tu pridávaš nové študijné materiály, predmety a sekcie.
// ============================================================

// ── Predmety (hlavný filter) ─────────────────────────────────
// active = Tailwind triedy pre aktívny filter pill
// dot    = Tailwind triedy pre farebný bod v pille
export const PREDMETY = [
    {
        id: 'anatomia',
        nazov: 'Anatómia',
        active: 'border-blue-500 bg-blue-500 text-white',
        dot: 'size-1.5 rounded-full bg-blue-400 shrink-0',
    },
    {
        id: 'biochemia',
        nazov: 'Biochémia',
        active: 'border-violet-500 bg-violet-500 text-white',
        dot: 'size-1.5 rounded-full bg-violet-400 shrink-0',
    },
    {
        id: 'fyziologia',
        nazov: 'Fyziológia',
        active: 'border-emerald-500 bg-emerald-500 text-white',
        dot: 'size-1.5 rounded-full bg-emerald-400 shrink-0',
    },
    {
        id: 'mikrobiologia',
        nazov: 'Mikrobiológia',
        active: 'border-rose-500 bg-rose-500 text-white',
        dot: 'size-1.5 rounded-full bg-rose-400 shrink-0',
    },
]

// ── Sekcie a položky ─────────────────────────────────────────
// predmet     = id z poľa PREDMETY vyššie
// kratkyNazov = názov v pod-filtri (ak má predmet viac sekcií)
// subor       = cesta v public/ (URL-safe bez medzier a diakritiky)
// download    = pekný názov súboru pri stiahnutí
export const SEKCIE = [
    {
        id: 'anatomia-organovky',
        predmet: 'anatomia',
        kratkyNazov: 'Orgánovky',
        nazov: 'Anatómia – orgánovky',
        polozky: [
            {
                nazov: 'Organa genitalia feminina',
                typ: 'PDF',
                velkost: '3.6 MB',
                subor: '/files/anatomia/organovky/organa-genitalia-feminina.pdf',
                download: 'Organa-genitalia-feminina.pdf',
                popis: 'Vizuálny ťahák ženskej pohlavnej sústavy. Namiesto dlhých odstavcov len ručne kreslené farebné schémy pre rýchlu priestorovú orientáciu v kocke.',
            },
            {
                nazov: 'Organa genitalia masculina',
                typ: 'PDF',
                velkost: '5.5 MB',
                subor: '/files/anatomia/organovky/organa-genitalia-masculina.pdf',
                download: 'Organa-genitalia-masculina.pdf',
                popis: 'Vizuálny ťahák mužskej pohlavnej sústavy. Namiesto dlhých odstavcov len ručne kreslené farebné schémy pre rýchlu priestorovú orientáciu v kocke.',
            },
            {
                nazov: 'Peritoneum',
                typ: 'PDF',
                velkost: '13.6 MB',
                subor: '/files/anatomia/organovky/peritoneum.pdf',
                download: 'Peritoneum.pdf',
                popis: 'Prehľad peritonea, duplikatúr, recesov a uloženia orgánov v brušnej dutine (intraperitoneálne, retroperitoneálne).',
            },
        ],
    },
    {
        id: 'anatomia-cievy',
        predmet: 'anatomia',
        kratkyNazov: 'Cievy',
        nazov: 'Anatómia – cievy',
        polozky: [
            {
                nazov: 'Fetálny obeh',
                typ: 'PDF',
                velkost: '2.2 MB',
                subor: '/files/anatomia/cievy/fetalny-obeh.pdf',
                download: 'Fetálny obeh.pdf',
                popis: 'Učebnicový chaos mením za logiku. Namiesto bifľovania vizuálne uvidíš dôležité skratky a miešanie krvi. Celý systém tak pochopíš za pár minút. – Lívia Šimeková',
            },
            {
                nazov: 'Arteria carotis externa',
                typ: 'PDF',
                velkost: '2.4 MB',
                subor: '/files/anatomia/cievy/arteria-carotis-externa.pdf',
                download: 'Arteria carotis externa.pdf',
                popis: 'Priebeh, vetvenie a zásobované oblasti vonkajšej krkavice (predné, mediálne, zadné a koncové vetvy).',
            },
            {
                nazov: 'Arteria carotis interna a Arteria vertebralis',
                typ: 'PDF',
                velkost: '1.4 MB',
                subor: '/files/anatomia/cievy/arteria-carotis-interna-a-vertebralis.pdf',
                download: 'Arteria carotis interna a Arteria vertebralis.pdf',
                popis: 'Úseky, vetvenie a priebeh vnútornej krkavice a vertebrálnej tepny vrátane vstupu do lebečnej dutiny.',
            },
            {
                nazov: 'Artérie mozgu',
                typ: 'PDF',
                velkost: '0.4 MB',
                subor: '/files/anatomia/cievy/arterie-mozgu.pdf',
                download: 'Artérie mozgu.pdf',
                popis: 'Tepenné zásobenie mozgu, Willisov okruh a hlavné povodia mozgovej kôry a hlbokých štruktúr.',
            },
            {
                nazov: 'Vena jugularis interna',
                typ: 'PDF',
                velkost: '2.7 MB',
                subor: '/files/anatomia/cievy/vena-jugularis-interna.pdf',
                download: 'Vena jugularis interna.pdf',
                popis: 'Priebeh, intrakraniálne a extrakraniálne prítoky vnútornej hrdlovej žily a odtok venóznej krvi z hlavy a krku.',
            },
            {
                nazov: 'Srdce',
                typ: 'PDF',
                velkost: '3.1 MB',
                subor: '/files/anatomia/cievy/srdce.pdf',
                download: 'Srdce.pdf',
                popis: 'Anatómia srdca, jeho dutiny, chlopne, prevodový systém a cievne zásobenie myokardu.',
            },
            {
                nazov: 'Veny trupu',
                typ: 'PDF',
                velkost: '0.6 MB',
                subor: '/files/anatomia/cievy/veny-trupu.pdf',
                download: 'Veny trupu.pdf',
                popis: 'Prehľad hornej a dolnej dutej žily, azygózneho systému a hlavných prítokov žíl trupu.',
            },
        ],
    },
    {
        id: 'anatomia-hlavove-nervy',
        predmet: 'anatomia',
        kratkyNazov: 'Hlavové nervy',
        nazov: 'Anatómia – hlavové nervy',
        polozky: [
            {
                nazov: 'N. 1, 2 - n. olfactorius et opticus',
                typ: 'PDF',
                velkost: '0.8 MB',
                subor: '/files/anatomia/hlavove-nervy/n-01-02-olfactorius-et-opticus.pdf',
                download: 'N. 1, 2 - n. olfactorius et opticus.pdf',
                popis: 'Kreslené poznámky pre N. I a N. II. Prehľadné schémy anatómie a dráh čuchového a zrakového nervu pre rýchle zopakovanie na skúšku.',
            },
            {
                nazov: 'N. 3, 4 - n. oculomotorius et trochlearis',
                typ: 'PDF',
                velkost: '1.4 MB',
                subor: '/files/anatomia/hlavove-nervy/n-03-04-oculomotorius-et-trochlearis.pdf',
                download: 'N. 3, 4 - n. oculomotorius et trochlearis.pdf',
                popis: 'Kreslené poznámky pre N. III a N. IV. Prehľadné schémy anatómie a inervácie okohybných svalov pre rýchle zopakovanie na skúšku.',
            },
            {
                nazov: 'N. 5 - n. trigeminus',
                typ: 'PDF',
                velkost: '2.8 MB',
                subor: '/files/anatomia/hlavove-nervy/n-05-trigeminus.pdf',
                download: 'N. 5 - n. trigeminus.pdf',
                popis: 'Kreslené poznámky pre N. V (trojklanný nerv). Prehľadné schémy zložitého vetvenia a inervačných oblastí pre rýchle zopakovanie.',
            },
            {
                nazov: 'N. 6 - n. abducens',
                typ: 'PDF',
                velkost: '0.6 MB',
                subor: '/files/anatomia/hlavove-nervy/n-06-abducens.pdf',
                download: 'N. 6 - n. abducens.pdf',
                popis: 'Kreslené poznámky pre N. VI (n. abducens). Prehľadná schéma anatómie a dráhy tohto okohybného nervu pre rýchle zopakovanie na skúšku.',
            },
            {
                nazov: 'N. 7 - n. intermedio facialis',
                typ: 'PDF',
                velkost: '1.8 MB',
                subor: '/files/anatomia/hlavove-nervy/n-07-intermedio-facialis.pdf',
                download: 'N. 7 - n. intermedio facialis.pdf',
                popis: 'Kreslené poznámky pre N. VII (tvárový nerv). Prehľadné schémy dráh pre mimickú, senzitívnu aj chuťovú inerváciu v kocke.',
            },
            {
                nazov: 'N. 8 - n. vestibulocochlearis',
                typ: 'PDF',
                velkost: '0.8 MB',
                subor: '/files/anatomia/hlavove-nervy/n-08-vestibulocochlearis.pdf',
                download: 'N. 8 - n. vestibulocochlearis.pdf',
                popis: 'Kreslené poznámky pre N. VIII. Prehľadné schémy anatómie a dráh pre sluch a rovnováhu (n. vestibulocochlearis) na rýchle opakovanie.',
            },
            {
                nazov: 'N. 9 - n. glossopharyngeus',
                typ: 'PDF',
                velkost: '1.4 MB',
                subor: '/files/anatomia/hlavove-nervy/n-09-glossopharyngeus.pdf',
                download: 'N. 9 - n. glossopharyngeus.pdf',
                popis: 'Kreslené poznámky pre N. IX (jazykohltanový nerv). Prehľadné schémy anatómie a dráh tohto nervu pre rýchle zopakovanie na skúšku.',
            },
            {
                nazov: 'N. 10 - n. vagus',
                typ: 'PDF',
                velkost: '1.0 MB',
                subor: '/files/anatomia/hlavove-nervy/n-10-vagus.pdf',
                download: 'N. 10 - n. vagus.pdf',
                popis: 'Kreslené poznámky pre N. X (blúdivý nerv). Prehľadné schémy zložitého vetvenia a parasympatikových dráh pre rýchle zopakovanie.',
            },
            {
                nazov: 'N. 11, 12 - n. accessorius et hypoglossus',
                typ: 'PDF',
                velkost: '0.8 MB',
                subor: '/files/anatomia/hlavove-nervy/n-11-12-accessorius-et-hypoglossus.pdf',
                download: 'N. 11, 12 - n. accessorius et hypoglossus.pdf',
                popis: 'Kreslené poznámky pre N. XI a N. XII. Prehľadné schémy anatómie a inervácie svalov krku a jazyka pre rýchle zopakovanie na skúšku.',
            },
        ],
    },
    {
        id: 'anatomia-cns',
        predmet: 'anatomia',
        kratkyNazov: 'CNS',
        nazov: 'Anatómia – CNS',
        polozky: [
            {
                nazov: 'Medulla spinalis',
                typ: 'PDF',
                velkost: '4.8 MB',
                subor: '/files/anatomia/cns/medula-spinalis.pdf',
                download: 'Medulla spinalis.pdf',
                popis: 'Vonkajšia a vnútorná stavba miechy, obaly, segmentácia a základná organizácia sivej a bielej hmoty.',
            },
            {
                nazov: 'Bazálne gangliá',
                typ: 'PDF',
                velkost: '0.5 MB',
                subor: '/files/anatomia/cns/bazalne-ganglia.pdf',
                download: 'Bazálne gangliá.pdf',
                popis: 'Štruktúry bazálnych ganglií, ich vzájomné zapojenie a hlavné funkčné okruhy v CNS.',
            },
            {
                nazov: 'Motorické dráhy',
                typ: 'PDF',
                velkost: '2.0 MB',
                subor: '/files/anatomia/cns/motoricke-drahy.pdf',
                download: 'Motorické dráhy.pdf',
                popis: 'Prehľad pyramídovej a extrapyramídových zostupných dráh, ich kríženia a zapojenia motoneurónov.',
            },
            {
                nazov: 'Senzitívne dráhy',
                typ: 'PDF',
                velkost: '1.8 MB',
                subor: '/files/anatomia/cns/senzitivne-drahy.pdf',
                download: 'Senzitívne dráhy.pdf',
                popis: 'Priebeh vzostupných dráh citlivosti (anterolaterálny systém, zadné povrazce, spinocerebelárne dráhy) a ich prepojenia.',
            },
        ],
    },
    {
        id: 'biochemia',
        predmet: 'biochemia',
        kratkyNazov: 'Biochémia',
        nazov: 'Biochémia',
        polozky: [
            {
                nazov: 'Biochémia - Full Anki balíček',
                typ: 'APKG',
                velkost: '18.2 MB',
                subor: '/files/biochemia/biochem-anki.apkg',
                download: 'biochem-anki.apkg',
                popis: 'Balíček skoro 2000 kartičiek vhodný na učenie/opakovanie na skúšku z biochémie na LF UPOL.',
            },
        ],
    },
    {
        id: 'fyziologia',
        predmet: 'fyziologia',
        kratkyNazov: 'Fyziológia',
        nazov: 'Fyziológia',
        polozky: [
            {
                nazov: 'Skriptá z Fyziológie, časť 1',
                typ: 'PDF',
                velkost: '2.3 MB',
                subor: '/files/fyziologia/skripta-fyziologia-cast-1.pdf',
                download: 'Skriptá z Fyziológie, časť 1.pdf',
                popis: 'Prehľadné skriptá (časť 1) vytvorené podľa skúškových otázok na LF UPOL. Materiály sú generované pomocou AI a následne upravené a kontrolované autormi. Cieľ: menej chaosu, viac pochopenia. Autori: Fabian Smolár & Dominik Ševček.',
            },
            {
                nazov: 'Skriptá z Fyziológie, časť 2',
                typ: 'PDF',
                velkost: '1.6 MB',
                subor: '/files/fyziologia/skripta-fyziologia-cast-2.pdf',
                download: 'Skriptá z Fyziológie, časť 2.pdf',
                popis: 'Prehľadné skriptá (časť 2) vytvorené podľa skúškových otázok na LF UPOL. Materiály sú generované pomocou AI a následne upravené a kontrolované autormi. Cieľ: menej chaosu, viac pochopenia. Autori: Fabian Smolár & Dominik Ševček.',
            },
        ],
    },
    {
        id: 'mikrobiologia',
        predmet: 'mikrobiologia',
        kratkyNazov: 'Mikrobiológia',
        nazov: 'Mikrobiológia',
        comingSoon: true,
        polozky: [
            {
                nazov: 'Skriptá – Obecná mikrobiológia',
                typ: 'PDF',
                velkost: '3.8 MB',
                subor: '/files/mikrobiologia/skripta-obecna-mikrobiologia.pdf',
                download: 'Skriptá – Obecná mikrobiológia.pdf',
                popis: 'Kompletný prehľad obecnej mikrobiológie na LF UPOL (otázky 1–45, 77 strán, 24 schém, v češtine). Vychádza z pôvodných študentských skrípt, z ktorých sa všetci učia na skúšku, len som ich cez AI aktualizoval a skrátil. Učil som sa primárne z nich (okrem antibiotík) a skúšku som dal, ale stále tam môžu byť chyby.',
            },
            {
                nazov: 'Skriptá – Vírusy, parazity a huby',
                typ: 'PDF',
                velkost: '2.4 MB',
                subor: '/files/mikrobiologia/skripta-virusy-parazity-a-huby.pdf',
                download: 'Skriptá – Vírusy, parazity a huby.pdf',
                popis: 'Špeciálna virológia, parazitológia a mykológia na LF UPOL (časť C, otázky C1–C30, 54 strán, 14 schém, v češtine). Vychádza z pôvodných študentských skrípt, z ktorých sa všetci učia na skúšku, len som ich cez AI aktualizoval a skrátil. Z týchto skrípt som najmä opakoval pred skúškou a skúšku som dal, ale stále tam môžu byť chyby.',
            },
        ],
    },
]

/* Moatfolio beta: Squire research data. EXAMPLE DATA, NOT LIVE.
   Camelot four (LMT, BRK.B, ADBE, JNJ): rounded approximations of public annual figures (company 10-K filings on SEC EDGAR;
   S&P Global Market Intelligence via StockAnalysis.com snapshot of 2 Dec 2026 for the QRC screen). Peers: rounded latest-year
   approximations for illustration only. $ in billions unless noted; per-share figures in dollars. Prices are illustrative inputs. */
window.SQ_DATA = (() => {
const FY = ['FY21', 'FY22', 'FY23', 'FY24', 'FY25'];
const T = {
 LMT: {n: 'Lockheed Martin', cik: 936468, grp: 'def', role: 'Core', real: 1, px: 600, sh: 0.233, roic: 29,
  sec: ['Aerospace & defense', 'Aeroespacial y defensa'],
  d: ['Designs and builds military aircraft (F-35), missiles, helicopters and satellites, mostly for the U.S. government and allies.', 'Diseña y fabrica aviones militares (F-35), misiles, helicópteros y satélites, sobre todo para el gobierno de EE. UU. y sus aliados.'],
  moat: ['Long, classified programs and decades of security clearances make it hard for newcomers to win the same contracts. Concentration risk: one main customer.', 'Programas largos y clasificados y décadas de autorizaciones de seguridad hacen difícil que un recién llegado gane los mismos contratos. Riesgo de concentración: un cliente principal.'],
  own: [75, 1, 24], seg: [[['Aeronautics', 'Aeronáutica'], 40], [['Missiles & Fire Control', 'Misiles y control de fuego'], 20], [['Rotary & Mission Systems', 'Sistemas rotativos y de misión'], 23], [['Space', 'Espacio'], 17]],
  rev: [67.0, 66.0, 67.6, 71.0, 75.0], ebitda: [10.4, 9.7, 10.0, 8.6, 9.0], oi: [9.1, 8.3, 8.5, 7.0, 7.4], ni: [6.3, 5.7, 6.9, 5.3, 5.0], eps: [22.76, 21.66, 27.55, 22.31, 21.50], dps: [10.60, 11.40, 12.15, 12.75, 13.35],
  cash: [3.6, 2.5, 1.4, 2.5, 4.0], debt: [11.7, 15.5, 17.5, 20.3, 21.0], eq: [11.0, 9.3, 6.8, 6.3, 6.5], ocf: [9.2, 7.8, 7.9, 7.0, 8.5], capex: [1.5, 1.7, 1.7, 1.6, 1.7], ye: [355, 486, 453, 486, 470]},
 'BRK.B': {n: 'Berkshire Hathaway (Class B)', cik: 1067983, grp: 'ins', role: 'Core', real: 1, px: 575, sh: 2.16, roic: 17,
  sec: ['Insurance & conglomerate', 'Seguros y conglomerado'],
  d: ['A holding company: insurance (GEICO, reinsurance), the BNSF railroad, energy utilities, manufacturers, retailers, and a large stock portfolio.', 'Una sociedad de cartera: seguros (GEICO, reaseguros), el ferrocarril BNSF, servicios de energía, fabricantes, minoristas y una gran cartera de acciones.'],
  moat: ['Insurance float that costs little or nothing, a railroad that would be nearly impossible to rebuild, and a reputation as a permanent home for family businesses.', 'Un float de seguros que cuesta poco o nada, un ferrocarril casi imposible de reconstruir y una reputación de hogar permanente para empresas familiares.'],
  own: [60, 15, 25], seg: [[['Insurance & investment income', 'Seguros e ingresos de inversión'], 28], [['BNSF railroad', 'Ferrocarril BNSF'], 6], [['Energy', 'Energía'], 7], [['Manufacturing', 'Manufactura'], 21], [['Service & retailing', 'Servicios y comercio'], 38]],
  rev: [276, 302, 364, 371, 372], ebitda: [27.5, 30.9, 37.4, 47.4, 44.5], oi: [27.5, 30.9, 37.4, 47.4, 44.5], ni: [89.8, -22.8, 96.2, 89.0, 67.0], eps: [39.6, -10.4, 44.3, 41.3, 31.0], dps: [0, 0, 0, 0, 0],
  cash: [147, 129, 168, 334, 380], debt: [125, 123, 128, 120, 120], eq: [506, 473, 561, 649, 700], ocf: [39.4, 37.2, 49.2, 30.6, 45.0], capex: [13.3, 15.5, 19.4, 19.0, 19.0], ye: [299, 309, 357, 453, 500],
  note: ['Net income and EPS include swings in unrealized investment gains; "EBITDA" here uses operating earnings.', 'La utilidad neta y el BPA incluyen vaivenes de ganancias de inversión no realizadas; el "EBITDA" aquí usa utilidades operativas.']},
 ADBE: {n: 'Adobe', cik: 796343, grp: 'sw', role: 'Growth', real: 1, px: 220, sh: 0.42, roic: 50,
  sec: ['Software', 'Software'],
  d: ['Makes creative and document software (Photoshop, Premiere, Acrobat) sold by subscription, plus marketing software for businesses.', 'Crea software creativo y de documentos (Photoshop, Premiere, Acrobat) vendido por suscripción, más software de marketing para empresas.'],
  moat: ['Professionals learn their craft in Adobe tools, and files, plug-ins and team workflows depend on them. AI image tools are the key thing to watch.', 'Los profesionales aprenden su oficio en herramientas de Adobe, y archivos, complementos y flujos de equipo dependen de ellas. Las herramientas de imagen con IA son lo clave a vigilar.'],
  own: [85, 1, 14], seg: [[['Digital Media', 'Medios digitales'], 74], [['Digital Experience', 'Experiencia digital'], 25], [['Publishing & Advertising', 'Publicación y publicidad'], 1]],
  rev: [15.79, 17.61, 19.41, 21.51, 23.77], ebitda: [6.6, 7.0, 7.6, 7.6, 9.6], oi: [5.80, 6.10, 6.65, 6.74, 8.71], ni: [4.82, 4.76, 5.43, 5.56, 7.13], eps: [10.02, 10.10, 11.82, 12.36, 16.70], dps: [0, 0, 0, 0, 0],
  cash: [5.84, 5.95, 7.84, 7.89, 6.6], debt: [4.12, 4.13, 3.63, 6.06, 6.2], eq: [14.8, 14.05, 16.52, 14.1, 11.6], ocf: [7.23, 7.84, 7.30, 8.06, 10.0], capex: [0.35, 0.44, 0.36, 0.18, 0.18], ye: [567, 337, 597, 445, 350]},
 JNJ: {n: 'Johnson & Johnson', cik: 200406, grp: 'hc', role: 'Income', real: 1, px: 270, sh: 2.41, roic: 22,
  sec: ['Healthcare', 'Salud'],
  d: ['Develops prescription medicines (oncology, immunology, neuroscience) and medical devices for surgery, orthopedics and heart care. Consumer health was spun off as Kenvue in 2023.', 'Desarrolla medicamentos con receta (oncología, inmunología, neurociencia) y dispositivos médicos para cirugía, ortopedia y corazón. La salud del consumidor se separó como Kenvue en 2023.'],
  moat: ['Patents, a deep drug pipeline, hospital relationships and one of the few top-rated balance sheets. Patent expirations and litigation are the risks to study.', 'Patentes, una amplia cartera de medicamentos, relaciones con hospitales y uno de los pocos balances con la máxima calificación. Los vencimientos de patentes y los litigios son los riesgos a estudiar.'],
  own: [72, 1, 27], seg: [[['Innovative Medicine', 'Medicina innovadora'], 63], [['MedTech', 'Tecnología médica'], 37]],
  rev: [78.7, 79.6, 85.2, 88.8, 94.0], ebitda: [30.0, 30.6, 30.8, 29.0, 34.0], oi: [23.0, 22.0, 22.5, 20.5, 25.0], ni: [20.9, 17.9, 35.2, 14.1, 26.0], eps: [7.81, 6.73, 13.76, 5.79, 10.80], dps: [4.19, 4.45, 4.70, 4.91, 5.14],
  cash: [31.6, 23.4, 23.1, 24.6, 20.0], debt: [33.8, 39.7, 29.3, 36.6, 47.0], eq: [74.0, 76.8, 68.8, 71.5, 78.0], ocf: [23.4, 21.2, 22.8, 24.3, 24.5], capex: [3.65, 4.0, 4.5, 4.4, 4.6], ye: [171, 177, 157, 145, 205],
  note: ['Revenue shown for continuing operations (after the Kenvue separation). FY23 net income includes a one-time gain from Kenvue.', 'Ingresos de operaciones continuas (tras la separación de Kenvue). La utilidad neta del FY23 incluye una ganancia única por Kenvue.']},
 // peers: latest fiscal year only, rounded, illustrative
 NOC: {n: 'Northrop Grumman', cik: 1133421, grp: 'def', px: 560, sh: 0.143, roic: 13, sec: ['Aerospace & defense', 'Aeroespacial y defensa'], d: ['Stealth bombers, space systems and missile defense.', 'Bombarderos furtivos, sistemas espaciales y defensa antimisiles.'], L: {rev: 42, ebitda: 6.5, ni: 4.2, eps: 29, dps: 8.8, cash: 4.0, debt: 16.5, g: 2}},
 GD: {n: 'General Dynamics', cik: 40533, grp: 'def', px: 340, sh: 0.27, roic: 12, sec: ['Aerospace & defense', 'Aeroespacial y defensa'], d: ['Gulfstream jets, submarines, combat vehicles and IT services.', 'Jets Gulfstream, submarinos, vehículos de combate y servicios de TI.'], L: {rev: 50, ebitda: 6.4, ni: 4.1, eps: 15.3, dps: 5.9, cash: 2.0, debt: 8.5, g: 5}},
 RTX: {n: 'RTX', cik: 101829, grp: 'def', px: 180, sh: 1.34, roic: 7, sec: ['Aerospace & defense', 'Aeroespacial y defensa'], d: ['Jet engines (Pratt & Whitney), avionics (Collins) and missiles (Raytheon).', 'Motores de avión (Pratt & Whitney), aviónica (Collins) y misiles (Raytheon).'], L: {rev: 87, ebitda: 14.5, ni: 6.5, eps: 4.9, dps: 2.6, cash: 6, debt: 39, g: 8}},
 MSFT: {n: 'Microsoft', cik: 789019, grp: 'sw', px: 480, sh: 7.43, roic: 28, sec: ['Software', 'Software'], d: ['Cloud (Azure), Office, Windows, LinkedIn and gaming.', 'Nube (Azure), Office, Windows, LinkedIn y videojuegos.'], L: {rev: 282, ebitda: 160, ni: 102, eps: 13.6, dps: 3.3, cash: 94, debt: 60, g: 15}},
 CRM: {n: 'Salesforce', cik: 1108524, grp: 'sw', px: 250, sh: 0.96, roic: 9, sec: ['Software', 'Software'], d: ['Customer-relationship software sold by subscription.', 'Software de gestión de clientes vendido por suscripción.'], L: {rev: 41, ebitda: 13, ni: 6.5, eps: 6.7, dps: 1.6, cash: 15, debt: 11, g: 9}},
 INTU: {n: 'Intuit', cik: 896878, grp: 'sw', px: 650, sh: 0.28, roic: 18, sec: ['Software', 'Software'], d: ['TurboTax, QuickBooks, Credit Karma and Mailchimp.', 'TurboTax, QuickBooks, Credit Karma y Mailchimp.'], L: {rev: 18.8, ebitda: 5.8, ni: 3.9, eps: 13.7, dps: 4.2, cash: 4, debt: 6, g: 16}},
 ABT: {n: 'Abbott Laboratories', cik: 1800, grp: 'hc', px: 130, sh: 1.74, roic: 12, sec: ['Healthcare', 'Salud'], d: ['Medical devices, diagnostics, nutrition and generic medicines.', 'Dispositivos médicos, diagnósticos, nutrición y medicamentos genéricos.'], L: {rev: 44, ebitda: 12, ni: 6.5, eps: 3.7, dps: 2.4, cash: 7, debt: 13, g: 6}},
 MRK: {n: 'Merck & Co.', cik: 310158, grp: 'hc', px: 100, sh: 2.5, roic: 25, sec: ['Healthcare', 'Salud'], d: ['Prescription medicines and vaccines, plus animal health.', 'Medicamentos con receta y vacunas, más salud animal.'], L: {rev: 64, ebitda: 28, ni: 18, eps: 7.2, dps: 3.2, cash: 13, debt: 35, g: 1}},
 PFE: {n: 'Pfizer', cik: 78003, grp: 'hc', px: 25, sh: 5.7, roic: 6, sec: ['Healthcare', 'Salud'], d: ['Prescription medicines and vaccines.', 'Medicamentos con receta y vacunas.'], L: {rev: 63, ebitda: 22, ni: 8, eps: 1.4, dps: 1.72, cash: 15, debt: 61, g: -1}},
 CB: {n: 'Chubb', cik: 896159, grp: 'ins', px: 300, sh: 0.40, roic: 9, sec: ['Insurance', 'Seguros'], d: ['Global property, casualty and specialty insurance.', 'Seguros globales de propiedad, responsabilidad y especialidades.'], L: {rev: 58, ebitda: 13, ni: 10, eps: 25, dps: 3.8, cash: 2, debt: 17, g: 6}},
 MKL: {n: 'Markel Group', cik: 1096343, grp: 'ins', px: 2000, sh: 0.0127, roic: 8, sec: ['Insurance & holdings', 'Seguros y participaciones'], d: ['Specialty insurance plus a group of owned businesses, often called a "baby Berkshire".', 'Seguros especializados más un grupo de negocios propios, a menudo llamado un "pequeño Berkshire".'], L: {rev: 16, ebitda: 3.5, ni: 2.5, eps: 190, dps: 0, cash: 4, debt: 4.5, g: 3}}
};
const GRP = {def: ['LMT', 'NOC', 'GD', 'RTX'], sw: ['ADBE', 'MSFT', 'CRM', 'INTU'], hc: ['JNJ', 'ABT', 'MRK', 'PFE'], ins: ['BRK.B', 'CB', 'MKL']};
/* QRC 6-factor screen snapshot (same as Arthur's Camelot in five.js). p Passes, w Watch, f Fails. */
const SCREEN = {
 LMT: [['f', '1.5x'], ['p', '$9.9B'], ['f', '+7.9%'], ['p', '+43%'], ['p', '87%'], ['f', '2.2']],
 'BRK.B': [['p', 'cash'], ['p', '$119B'], ['f', '+6.2%'], ['w', '-4%'], ['p', '96%'], ['f', 'n/m']],
 ADBE: [['p', '0.1x'], ['p', '$9.9B'], ['f', '+12%'], ['p', '+12%'], ['f', '61%'], ['p', '0.7']],
 JNJ: [['p', '0.8x'], ['p', '$34B'], ['f', '+7.8%'], ['w', '+5%'], ['p', '93%'], ['f', '5.0']]
};
return {FY, T, GRP, SCREEN};
})();

/* BRAND CONFIG: the one place to swap the product name, owl name and slogans.
   Counsel's knockout flagged all three as changeable, so every visible string uses {brand}, {owl},
   {domain}, {sloganA}, {sloganB} and {tag2} tokens that are filled from here (EN/ES).
   After editing, also update manifest.webmanifest (name, short_name) and the <title>/<meta> fallbacks in index.html,
   and replace the owl art in assets/ if the owl character changes. */
window.BRAND = {
  key: 'moatfolio',                       // localStorage prefix
  name: 'Moatfolio',
  wordmark: ['moat', 'folio', '.ai'],     // lowercase Outfit wordmark: [blue, white, blue-smaller]
  domain: 'moatfolio.ai',                 // shown as "coming soon": not registered yet
  owl: {en: 'Archimedes', es: 'Arquímedes'},
  sloganA: {en: 'Build your Moat.', es: 'Construye tu Foso.'},
  sloganB: {en: 'Defend your Legacy.', es: 'Defiende tu Legado.'},
  tag2: {en: 'Get in the Flow. Build your Moat.', es: 'Entra en el Flow. Construye tu Foso.'},
  arthur: {en: 'Arthur', es: 'Arturo'},      // the example demo user / role label (not a real person)
  lab: {en: 'Merlin\'s Lab', es: 'Laboratorio de Merlín'},   // feature name: risk, backtest and Black Belt live inside it
  company: 'Quantum Ridge Capital LLC',
  SHOW_PLUS: false                        // Plus section (Moatfolio Plus / Flow Fund Plus). Set to true to show it on the landing page and in the beta.
};

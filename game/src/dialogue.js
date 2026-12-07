// Every word in the game. Silas speaks like an old sailor: short, salted,
// suspicious at first, respectful once the lamp burns. The dialogue branches
// on the flags in state.js, so he remembers what the player has done.

export const NARRATOR = '';

// --- Silas, by beat -------------------------------------------------------

/** First meeting: suspicious, guarding his gear. */
export const SILAS_FIRST = [
  { speaker: 'Old Silas', text: "Keep yer sticky mitts off my gear, landlubber. This lamp don't light itself — an' neither do I." },
  { speaker: 'Old Silas', text: "Ye've the look of a gull after a crumb. State yer business, afore I fetch the broom." },
  { speaker: 'Old Silas', text: "Hmph. The key to my box? It's on my coat, aye — but ye'll not lift it while I'm watchin'... zzz..." },
];

/** The key, lifted while he snores. */
export const TAKE_KEY = [
  { speaker: '', text: 'His chin drops to his chest. The Brass Key swings from his coat — you lift it free, gentle as fog.' },
];

/** The toolbox, cracked open. */
export const TOOLBOX_OPENED = [
  { speaker: '', text: 'The lock clicks. Inside: oiled rags, a spanner, and the smell of old grease. You take the rags.' },
  { speaker: 'Old Silas', text: "So ye cracked my box, did ye? Ha! The rags were mine, mind — bring 'em back in one piece." },
];

/** The rags laid in the burner. */
export const BASIN_OILED = [
  { speaker: '', text: 'You lay the Oiled Rags in the basin. Dark with oil, ready. All it wants now is a spark.' },
];

/** Silas hands over the striker, once the work is shown. */
export const SILAS_FLINT = [
  { speaker: 'Old Silas', text: "Ye've got the oil in the basin, good. The lamp's waited thirty years for hands like yers." },
  { speaker: 'Old Silas', text: "Take the striker, then. One spark, mind — the dark's already halfway up the cliff." },
];

/** The lamp catches. */
export const LAMP_LIT = [
  { speaker: '', text: 'The striker kisses steel. A spark — then amber blooms, warm as a hearth in a storm.' },
  { speaker: 'Old Silas', text: "Well I'll be salted... She burns! Ye've the hands of a true keeper, lad." },
  { speaker: 'Old Silas', text: 'Pull the crank now. Let the beam cut the fog an’ tell the sea we’re still here.' },
];

/** Silas after the lamp burns: respect, and a nudge toward the crank. */
export const SILAS_AFTER_LIT = [
  { speaker: 'Old Silas', text: 'Aye, she burns bright. The crank, lad — turn it, an’ let the whole coast see.' },
];

/** Silas when the player talks to him with nothing new to show. */
export const SILAS_IDLE = [
  { speaker: 'Old Silas', text: "The lamp's the thing, lad. Key, rags, spark — in that order, like the old keepers did." },
];

/** Silas when the player has the key but has not opened the box yet. */
export const SILAS_HAS_KEY = [
  { speaker: 'Old Silas', text: 'Ye’ve got my key, aye. The box’ll open for it — the rags inside are what the burner wants.' },
];

// --- Examining things ----------------------------------------------------

/** What each hotspot says when the player looks at it first. */
export const EXAMINE = {
  toolboxLocked: { speaker: '', text: "A brass-bound toolbox, locked tight. The keyhole is shaped like a gull's wing." },
  toolboxOpen: { speaker: '', text: 'The toolbox gapes open. Oiled rags, a spanner, and the smell of old grease.' },
  burnerDry: { speaker: '', text: 'The lamp basin is dry as a sermon. No oil, no flame — just soot and regret.' },
  burnerOiled: { speaker: '', text: "The rags sit in the basin, dark with oil. One spark and she'll catch." },
  burnerLit: { speaker: '', text: 'The flame burns amber and steady, warm as a hearth in a storm.' },
  silas: { speaker: '', text: "Old Silas, keeper of Black-Tear Light. White beard, brass buttons, and a glare that could strip paint." },
  leverLocked: { speaker: '', text: "A clockwork crank, stiff with salt. The great prism turns only when the lamp burns." },
  leverReady: { speaker: '', text: 'The crank waits, brass bright in the lamplight. One good pull, and the beam will sweep the sea.' },
  logbook: { speaker: '', text: "The keeper's logbook. Last entry: 'Fog thick. Wick low. Pray the dark waits.'" },
  window: { speaker: '', text: 'Beyond the glass, the dusk swallows the cliffs. The fog is coming in thick.' },
  door: { speaker: '', text: 'The stair door, shut against the wind. It rattles like it wants in.' },
};

/** Short refusals when the wrong thing — or nothing — is used on a hotspot. */
export const REFUSALS = {
  toolboxNoKey: { speaker: '', text: 'Locked. The keyhole wants a brass key, and you have none.' },
  burnerNoRags: { speaker: '', text: 'The burner is dry. It wants oiled rags first, not whatever that is.' },
  burnerNoFlint: { speaker: '', text: 'The rags lie ready, but no spark. You need something that strikes.' },
  leverDark: { speaker: '', text: 'The crank will not budge. The prism turns only when the lamp burns.' },
  wrongItem: { speaker: '', text: 'That does nothing here.' },
};

/** The ending lines, shown on the end screen. */
export const ENDING = {
  title: 'The beam cuts the fog',
  lines: [
    'The light sweeps the sea, gold over black water.',
    'Black-Tear stands. The dark will have to wait.',
  ],
  prompt: 'Click to tend the lamp again',
};

/** The title screen. */
export const TITLE = {
  game: 'The Salt-Gilded Wick',
  sub: 'A lighthouse tale in one room',
  lines: [
    'Dusk is eating the cliffs. Light the lamp of Black-Tear',
    'before the fog swallows the coast.',
  ],
  prompt: 'Click to begin',
  hint: 'Mouse to look and use · Tab to move between things · Enter to take or talk',
};

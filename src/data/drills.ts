export type TagId = 'core' | 'singular' | 'possessive' | 'movement';

export interface DrillItem {
  id: string;
  greek: string;
  tokens: string[];
  mediaUrl: string;
  mediaAlt: string;
  actionLabel: string;
  tags: TagId[];
  formNote: string;
  tokenRoles?: Record<string, string>;
}

export const TAGS: { id: 'all' | TagId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'core', label: 'κρατάω · βάζω · τραβάω' },
  { id: 'singular', label: 'Singular / Plural' },
  { id: 'possessive', label: 'μου vs του' },
  { id: 'movement', label: 'Guard & Movement' },
];

// Photo per drill lives at public/photos/<id>.jpg (swap in a .gif by changing this path).
const media = (id: string) => `photos/${id}.jpg`;

const d = (
  id: string,
  greek: string,
  actionLabel: string,
  tags: TagId[],
  formNote: string,
  tokenRoles?: Record<string, string>,
): DrillItem => ({
  id,
  greek,
  tokens: greek.split(/\s+/),
  mediaUrl: media(id),
  mediaAlt: actionLabel,
  actionLabel,
  tags,
  formNote,
  tokenRoles,
});

export const DRILLS: DrillItem[] = [
  d('foot-on-hip', 'Βάζω το πόδι μου στο ισχίο του.', 'Foot on his hip',
    ['core', 'singular', 'possessive', 'movement'],
    'Singular: το πόδι μου (my leg) and το ισχίο του (his hip).'),
  d('keep-distance-stand', 'Κρατάω απόσταση και σηκώνομαι από το στρώμα.', 'Keep distance, stand up',
    ['core', 'movement'],
    'από το στρώμα = from the mat; σηκώνομαι = I get up / stand up.'),
  d('pull-knee-turn-hip', 'Τραβάω το γόνατό του και γυρίζω το ισχίο μου.', 'Pull knee, turn hip',
    ['core', 'possessive', 'singular', 'movement'],
    'του = his (knee) vs μου = my (hip).'),
  d('close-grip-open-angle', 'Κλείνω τη λαβή και ανοίγω τη γωνία.', 'Lock grip, open angle',
    ['movement'],
    'τη λαβή = the grip; τη γωνία = the angle.'),
  d('hold-his-arm', 'Κρατάω το χέρι του.', 'Control his arm',
    ['core', 'singular', 'possessive'],
    'το χέρι = arm AND hand, one word, singular.'),
  d('pull-sleeve', 'Τραβάω το μανίκι του.', 'Pull his sleeve',
    ['core', 'possessive'],
    'του after the noun = his. το μανίκι = the sleeve.'),
  d('hand-on-shoulder', 'Βάζω το χέρι μου στον ώμο του.', 'Hand on his shoulder',
    ['core', 'singular', 'possessive'],
    'στον = σε + τον (masc.): ο ώμος → στον ώμο.'),
  d('pass-guard', 'Περνάω το γκαρντ του.', 'Pass his guard',
    ['possessive', 'movement'],
    'γκαρντ = mat loanword, neuter, never changes form.'),
  d('close-guard', 'Κλείνω το γκαρντ.', 'Close guard',
    ['movement'],
    'No μου needed: whose guard is obvious.'),
  d('step-on-mat', 'Πατάω με το πόδι στο στρώμα.', 'Plant foot on the mat',
    ['singular', 'movement'],
    'Singular το πόδι, no possessive: Greek drops μου when obvious.'),
  d('knee-to-chest', 'Φέρνω το γόνατό μου στο στήθος.', 'Knee to chest',
    ['singular', 'possessive', 'movement'],
    'γόνατο → γόνατό μου: extra accent before μου/του.'),
  d('push-hip', 'Σπρώχνω το ισχίο του με το χέρι μου.', 'Frame on his hip',
    ['singular', 'possessive', 'movement'],
    'Two possessives: ισχίο του (his) vs χέρι μου (my).'),
  d('turn-to-side', 'Γυρίζω στο πλάι.', 'Turn on your side',
    ['movement'],
    'στο πλάι = to the side. γυρίζω = I turn.'),
  d('technical-standup', 'Σηκώνομαι με τεχνική.', 'Technical stand-up',
    ['movement'],
    'σηκώνομαι: -ομαι ending, but active meaning (I get up).'),
  d('head-up', 'Κρατάω το κεφάλι μου ψηλά.', 'Keep your head up',
    ['core', 'singular', 'possessive'],
    'κρατάω = keep, not just hold. ψηλά = up/high.'),
  d('pull-leg-to-me', 'Τραβάω το πόδι του προς εμένα.', 'Pull his leg to you',
    ['core', 'singular', 'possessive'],
    'Singular το πόδι του = his leg. προς εμένα = towards me.'),
  d('knee-on-belly', 'Βάζω το γόνατο στην κοιλιά του.', 'Knee on belly',
    ['core', 'singular', 'possessive', 'movement'],
    'No accent jump: γόνατο has no μου after it here.'),
  d('open-legs', 'Ανοίγω τα πόδια μου.', 'Open your legs',
    ['singular', 'movement'],
    'Real plural: τα πόδια = both legs. Contrast with το πόδι.'),
  d('elbows-tight', 'Κλείνω τους αγκώνες μου.', 'Elbows tight',
    ['singular', 'possessive'],
    'Plural τους αγκώνες (elbows): ο αγκώνας → οι αγκώνες.'),
];

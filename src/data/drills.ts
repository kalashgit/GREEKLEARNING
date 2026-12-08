export type TagId = 'core' | 'singular' | 'possessive' | 'movement';

export interface DrillItem {
  id: string;
  greek: string;
  tokens: string[];
  mediaUrl: string;
  mediaAlt: string;
  actionLabel: string;
  /** Model English translation. */
  english: string;
  /** Concept groups used to check a typed translation: each inner list = acceptable synonyms. */
  keys: string[][];
  /** Possessive ownership checks: [my|his, noun synonyms]. The possessive must sit right before the noun. */
  own?: [('my' | 'his'), string[]][];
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
  english: string,
  keys: string[][],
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
  english,
  keys,
  tags,
  formNote,
  tokenRoles,
});

const RAW: DrillItem[] = [
  d('foot-on-hip', 'Βάζω το πόδι μου στο ισχίο του.', 'I put my foot on his hip.', [['put','place','plant','set'],['foot','leg'],['my'],['hip'],['his']], 'Foot on his hip',
    ['core', 'singular', 'possessive', 'movement'],
    'Singular: το πόδι μου (my leg) and το ισχίο του (his hip).'),
  d('keep-distance-stand', 'Κρατάω απόσταση και σηκώνομαι από το στρώμα.', 'I keep distance and get up from the mat.', [['keep','maintain','hold'],['distance','space'],['get up','stand','rise','stand up','getting up'],['mat','floor']], 'Keep distance, stand up',
    ['core', 'movement'],
    'από το στρώμα = from the mat; σηκώνομαι = I get up / stand up.'),
  d('pull-knee-turn-hip', 'Τραβάω το γόνατό του και γυρίζω το ισχίο μου.', 'I pull his knee and turn my hip.', [['pull','drag'],['knee'],['his'],['turn','rotate','spin','swivel'],['hip'],['my']], 'Pull knee, turn hip',
    ['core', 'possessive', 'singular', 'movement'],
    'του = his (knee) vs μου = my (hip).'),
  d('close-grip-open-angle', 'Κλείνω τη λαβή και ανοίγω τη γωνία.', 'I close the grip and open the angle.', [['close','lock','tighten','shut','secure'],['grip','grasp'],['open','widen','create'],['angle']], 'Lock grip, open angle',
    ['movement'],
    'τη λαβή = the grip; τη γωνία = the angle.'),
  d('hold-his-arm', 'Κρατάω το χέρι του.', 'I hold his arm.', [['hold','keep','control','grip','grab','grasp'],['arm','hand'],['his']], 'Control his arm',
    ['core', 'singular', 'possessive'],
    'το χέρι = arm AND hand, one word, singular.'),
  d('pull-sleeve', 'Τραβάω το μανίκι του.', 'I pull his sleeve.', [['pull','drag','tug'],['sleeve'],['his']], 'Pull his sleeve',
    ['core', 'possessive'],
    'του after the noun = his. το μανίκι = the sleeve.'),
  d('hand-on-shoulder', 'Βάζω το χέρι μου στον ώμο του.', 'I put my hand on his shoulder.', [['put','place','set','rest'],['hand','arm'],['my'],['shoulder'],['his']], 'Hand on his shoulder',
    ['core', 'singular', 'possessive'],
    'στον = σε + τον (masc.): ο ώμος → στον ώμο.'),
  d('pass-guard', 'Περνάω το γκαρντ του.', 'I pass his guard.', [['pass'],['guard'],['his']], 'Pass his guard',
    ['possessive', 'movement'],
    'γκαρντ = mat loanword, neuter, never changes form.'),
  d('close-guard', 'Κλείνω το γκαρντ.', 'I close the guard.', [['close','lock','shut'],['guard']], 'Close guard',
    ['movement'],
    'No μου needed: whose guard is obvious.'),
  d('step-on-mat', 'Πατάω με το πόδι στο στρώμα.', 'I step on the mat with my foot.', [['step','plant','press','stand','tread'],['foot','leg'],['mat','floor']], 'Plant foot on the mat',
    ['singular', 'movement'],
    'Singular το πόδι, no possessive: Greek drops μου when obvious.'),
  d('knee-to-chest', 'Φέρνω το γόνατό μου στο στήθος.', 'I bring my knee to my chest.', [['bring','pull','draw','move','bring up'],['knee'],['my'],['chest']], 'Knee to chest',
    ['singular', 'possessive', 'movement'],
    'γόνατο → γόνατό μου: extra accent before μου/του.'),
  d('push-hip', 'Σπρώχνω το ισχίο του με το χέρι μου.', 'I push his hip with my hand.', [['push','frame','press','shove'],['hip'],['his'],['hand','arm'],['my']], 'Frame on his hip',
    ['singular', 'possessive', 'movement'],
    'Two possessives: ισχίο του (his) vs χέρι μου (my).'),
  d('turn-to-side', 'Γυρίζω στο πλάι.', 'I turn to the side.', [['turn','roll','rotate'],['side']], 'Turn on your side',
    ['movement'],
    'στο πλάι = to the side. γυρίζω = I turn.'),
  d('technical-standup', 'Σηκώνομαι με τεχνική.', 'I get up with technique.', [['get up','stand','rise','stand up','getting up'],['technique','technical','technically']], 'Technical stand-up',
    ['movement'],
    'σηκώνομαι: -ομαι ending, but active meaning (I get up).'),
  d('head-up', 'Κρατάω το κεφάλι μου ψηλά.', 'I keep my head up.', [['keep','hold'],['head'],['my'],['up','high','raised']], 'Keep your head up',
    ['core', 'singular', 'possessive'],
    'κρατάω = keep, not just hold. ψηλά = up/high.'),
  d('pull-leg-to-me', 'Τραβάω το πόδι του προς εμένα.', 'I pull his leg towards me.', [['pull','drag','draw'],['leg','foot'],['his'],['toward','towards','to me','closer','to myself']], 'Pull his leg to you',
    ['core', 'singular', 'possessive'],
    'Singular το πόδι του = his leg. προς εμένα = towards me.'),
  d('knee-on-belly', 'Βάζω το γόνατο στην κοιλιά του.', 'I put the knee on his belly.', [['put','place','set','drive'],['knee'],['belly','stomach','abdomen','tummy'],['his']], 'Knee on belly',
    ['core', 'singular', 'possessive', 'movement'],
    'No accent jump: γόνατο has no μου after it here.'),
  d('open-legs', 'Ανοίγω τα πόδια μου.', 'I open my legs.', [['open','spread','widen'],['legs','leg','feet'],['my']], 'Open your legs',
    ['singular', 'movement'],
    'Real plural: τα πόδια = both legs. Contrast with το πόδι.'),
  d('elbows-tight', 'Κλείνω τους αγκώνες μου.', 'I close my elbows.', [['close','tighten','tuck','shut','keep','squeeze'],['elbows','elbow'],['my']], 'Elbows tight',
    ['singular', 'possessive'],
    'Plural τους αγκώνες (elbows): ο αγκώνας → οι αγκώνες.'),
];

type Own = NonNullable<DrillItem['own']>;
const OWN: Record<string, Own> = {
  'foot-on-hip': [['my', ['foot', 'leg']], ['his', ['hip']]],
  'pull-knee-turn-hip': [['his', ['knee']], ['my', ['hip']]],
  'hold-his-arm': [['his', ['arm', 'hand']]],
  'pull-sleeve': [['his', ['sleeve']]],
  'hand-on-shoulder': [['my', ['hand', 'arm']], ['his', ['shoulder']]],
  'pass-guard': [['his', ['guard']]],
  'knee-to-chest': [['my', ['knee']]],
  'push-hip': [['his', ['hip']], ['my', ['hand', 'arm']]],
  'head-up': [['my', ['head']]],
  'pull-leg-to-me': [['his', ['leg', 'foot']]],
  'knee-on-belly': [['his', ['belly', 'stomach', 'abdomen', 'tummy']]],
  'open-legs': [['my', ['legs', 'leg', 'feet']]],
  'elbows-tight': [['my', ['elbows', 'elbow']]],
};

export const DRILLS: DrillItem[] = RAW.map(x => ({ ...x, own: OWN[x.id] }));

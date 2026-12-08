export type VocabKind = 'noun' | 'verb';

export interface VocabItem {
  id: string;
  kind: VocabKind;
  /** Word as shown: noun without article, verb in the "I" form. */
  greek: string;
  /** Nouns only: ο / η / το */
  article?: 'ο' | 'η' | 'το';
  plural?: string;
  /** Verbs only: what a coach says. */
  command?: string;
  english: string;
  /** Photo file id (public/photos/<photo>.jpg). */
  photo: string;
  /** Nouns: where to point in the photo, % from left and top. Verbs show the whole movement. */
  focus?: [number, number];
  note?: string;
  /** id of the phrase drill that uses this word in a sentence. */
  example: string;
}

const n = (
  slug: string, article: 'ο' | 'η' | 'το', greek: string, plural: string, english: string,
  photo: string, focus: [number, number], example: string, note?: string,
): VocabItem => ({ id: `w-${slug}`, kind: 'noun', article, greek, plural, english, photo, focus, example, note });

const v = (
  slug: string, greek: string, command: string, english: string, photo: string, note?: string,
): VocabItem => ({ id: `w-${slug}`, kind: 'verb', greek, command, english, photo, example: photo, note });

export const VOCAB: VocabItem[] = [
  // Nouns: body
  n('foot', 'το', 'πόδι', 'πόδια', 'foot / leg', 'step-on-mat', [27, 86], 'foot-on-hip', 'One word for both foot and leg.'),
  n('hip', 'το', 'ισχίο', 'ισχία', 'hip', 'foot-on-hip', [32, 31], 'push-hip', 'Singular in Greek where English often says “hips”.'),
  n('hand', 'το', 'χέρι', 'χέρια', 'hand / arm', 'hold-his-arm', [68, 74], 'hand-on-shoulder', 'One word for both hand and arm.'),
  n('knee', 'το', 'γόνατο', 'γόνατα', 'knee', 'knee-to-chest', [55, 13], 'knee-to-chest', 'Accent moves before μου/του: γόνατό μου.'),
  n('shoulder', 'ο', 'ώμος', 'ώμοι', 'shoulder', 'hand-on-shoulder', [62, 50], 'hand-on-shoulder', 'Masculine: στον ώμο.'),
  n('head', 'το', 'κεφάλι', 'κεφάλια', 'head', 'head-up', [74, 15], 'head-up'),
  n('chest', 'το', 'στήθος', 'στήθη', 'chest', 'knee-to-chest', [38, 58], 'knee-to-chest'),
  n('belly', 'η', 'κοιλιά', 'κοιλιές', 'belly', 'knee-on-belly', [60, 70], 'knee-on-belly', 'Feminine: στην κοιλιά.'),
  n('elbow', 'ο', 'αγκώνας', 'αγκώνες', 'elbow', 'elbows-tight', [57, 72], 'elbows-tight'),
  // Nouns: gi and mat
  n('sleeve', 'το', 'μανίκι', 'μανίκια', 'sleeve', 'pull-sleeve', [52, 52], 'pull-sleeve'),
  n('grip', 'η', 'λαβή', 'λαβές', 'grip', 'close-grip-open-angle', [43, 38], 'close-grip-open-angle'),
  n('guard', 'το', 'γκαρντ', 'γκαρντ', 'guard', 'close-guard', [54, 60], 'pass-guard', 'Loanword: never changes form.'),
  n('mat', 'το', 'στρώμα', 'στρώματα', 'mat', 'step-on-mat', [14, 24], 'keep-distance-stand'),
  n('distance', 'η', 'απόσταση', 'αποστάσεις', 'distance', 'keep-distance-stand', [61, 50], 'keep-distance-stand'),
  // Verbs (coach commands in brackets on the card)
  v('hold', 'κρατάω', 'κράτα', 'I hold / keep', 'hold-his-arm', 'Also “keep”: Κρατάω απόσταση.'),
  v('put', 'βάζω', 'βάλε', 'I put / place', 'foot-on-hip'),
  v('pull', 'τραβάω', 'τράβα', 'I pull', 'pull-sleeve'),
  v('pass', 'περνάω', 'πέρασε', 'I pass', 'pass-guard'),
  v('bring', 'φέρνω', 'φέρε', 'I bring', 'knee-to-chest'),
  v('push', 'σπρώχνω', 'σπρώξε', 'I push', 'push-hip'),
  v('turn', 'γυρίζω', 'γύρνα', 'I turn', 'turn-to-side'),
  v('close', 'κλείνω', 'κλείσε', 'I close', 'close-guard'),
  v('open', 'ανοίγω', 'άνοιξε', 'I open', 'open-legs'),
  v('step', 'πατάω', 'πάτα', 'I step / press', 'step-on-mat'),
  v('standup', 'σηκώνομαι', 'σηκώσου', 'I get up', 'technical-standup', '-ομαι ending, but the meaning is active.'),
];

export const NOUNS = VOCAB.filter(x => x.kind === 'noun');
export const VERBS = VOCAB.filter(x => x.kind === 'verb');
export const vocabLabel = (w: VocabItem) => (w.article ? `${w.article} ${w.greek}` : w.greek);

export type Role = 'verb' | 'body' | 'possessive' | 'article' | 'prep' | 'word';

export const ROLE_LABEL: Record<Role, string> = {
  verb: 'Verb',
  body: 'Body part',
  possessive: 'Possessive',
  article: 'Article',
  prep: 'Mat / preposition',
  word: 'Word',
};

// Chip colour per role (Tailwind classes, kept literal so the compiler sees them)
export const ROLE_STYLE: Record<Role, string> = {
  verb: 'bg-mat text-white border-mat',
  body: 'bg-belt text-white border-belt',
  possessive: 'bg-gold text-ink border-gold',
  article: 'bg-transparent text-ink/70 border-ink/25 dark:text-white/70 dark:border-white/25',
  prep: 'bg-ink/10 text-ink border-ink/10 dark:bg-white/10 dark:text-white dark:border-white/10',
  word: 'bg-ink/5 text-ink border-ink/10 dark:bg-white/5 dark:text-white dark:border-white/10',
};

type Entry = [Role, string];

const LEX: Record<string, Entry> = {
  // verbs
  'βάζω': ['verb', 'I put / place · core verb'],
  'κρατάω': ['verb', 'I hold / keep · core verb'],
  'τραβάω': ['verb', 'I pull · core verb'],
  'περνάω': ['verb', 'I pass'],
  'φέρνω': ['verb', 'I bring'],
  'σπρώχνω': ['verb', 'I push'],
  'γυρίζω': ['verb', 'I turn'],
  'κλείνω': ['verb', 'I close / lock'],
  'ανοίγω': ['verb', 'I open'],
  'πατάω': ['verb', 'I step / plant (foot)'],
  'σηκώνομαι': ['verb', 'I get up · -ομαι form, active meaning'],
  'σηκώνω': ['verb', 'I lift / raise (something)'],
  'παίρνω': ['verb', 'I take / grab'],
  'λύνω': ['verb', 'I untie / break (a grip)'],
  'ρίχνω': ['verb', 'I drop / throw down'],
  'χάνει': ['verb', 'he loses · χάνω → χάνει'],
  'χάνω': ['verb', 'I lose'],
  'δοκιμάζω': ['verb', 'I try'],
  'κάνω': ['verb', 'I do / make'],
  // body parts
  'πόδι': ['body', 'leg / foot · singular (one word for both)'],
  'πόδια': ['body', 'legs / feet · plural of πόδι'],
  'ισχίο': ['body', 'hip · singular, where English often says hips'],
  'χέρι': ['body', 'arm / hand · singular'],
  'γόνατο': ['body', 'knee · singular'],
  'γόνατό': ['body', 'knee · extra accent because μου/του follows'],
  'ώμο': ['body', 'shoulder · ο ώμος → τον ώμο'],
  'κεφάλι': ['body', 'head · singular'],
  'στήθος': ['body', 'chest'],
  'κοιλιά': ['body', 'belly'],
  'αγκώνες': ['body', 'elbows · plural of ο αγκώνας'],
  'αγκώνα': ['body', 'elbow · ο αγκώνας → τον αγκώνα'],
  'πέλμα': ['body', 'sole of the foot · το πέλμα'],
  'αστράγαλό': ['body', 'ankle · ο αστράγαλος, extra accent before του'],
  'καρπό': ['body', 'wrist · ο καρπός → τον καρπό'],
  'λαιμό': ['body', 'neck · ο λαιμός → τον λαιμό'],
  'λεκάνη': ['body', 'hips / pelvis · η λεκάνη'],
  'σώμα': ['body', 'body · το σώμα'],
  'πλάτη': ['body', 'back · η πλάτη'],
  // possessives
  'μου': ['possessive', 'my · comes after the noun'],
  'του': ['possessive', 'his · comes after the noun'],
  // articles
  'το': ['article', 'the · neuter singular'],
  'τα': ['article', 'the · neuter plural'],
  'τη': ['article', 'the · feminine (object)'],
  'τους': ['article', 'the · masculine plural (object)'],
  'τον': ['article', 'the · masculine (object)'],
  'την': ['article', 'the · feminine (object)'],
  // prepositions / mat words
  'στο': ['prep', 'σε + το · on / to the (neuter)'],
  'στον': ['prep', 'σε + τον · on / to the (masc.)'],
  'στην': ['prep', 'σε + την · on / to the (fem.)'],
  'από': ['prep', 'from'],
  'με': ['prep', 'with'],
  'προς': ['prep', 'towards'],
  'στρώμα': ['prep', 'mat · το στρώμα'],
  'πλάι': ['prep', 'side · στο πλάι = to the side'],
  // other
  'και': ['word', 'and'],
  'εμένα': ['word', 'me · strong form, after προς'],
  'ψηλά': ['word', 'up / high'],
  'απόσταση': ['word', 'distance · η απόσταση'],
  'λαβή': ['word', 'grip · η λαβή'],
  'γωνία': ['word', 'angle · η γωνία'],
  'μανίκι': ['word', 'sleeve · το μανίκι'],
  'γκαρντ': ['word', 'guard · loanword, never changes'],
  'τεχνική': ['word', 'technique · με τεχνική = technically'],
  'πέτο': ['word', 'lapel · το πέτο'],
  'ζώνη': ['word', 'belt · η ζώνη'],
  'δύναμη': ['word', 'strength · με δύναμη = firmly'],
  'κοντά': ['word', 'close / near · κοντά του = close to him'],
  'πίεση': ['word', 'pressure · η πίεση'],
  'ισορροπία': ['word', 'balance · η ισορροπία'],
  'βάση': ['word', 'base · η βάση'],
  'μέσα': ['word', 'inside'],
  'κάτω': ['word', 'down · opposite of ψηλά'],
  'λίγο': ['word', 'a little / slightly'],
  'χώρο': ['word', 'space · ο χώρος → χώρο'],
  'επίθεση': ['word', 'attack · η επίθεση'],
  'διαφυγή': ['word', 'escape · η διαφυγή'],
  'χωρίς': ['prep', 'without · χωρίς να + verb = without …ing'],
  'να': ['word', 'to · links two verbs'],
};

export const clean = (t: string) => t.replace(/[.,;!?·]/g, '').toLocaleLowerCase('el');

export function lookup(token: string, overrides?: Record<string, string>): { role: Role; note: string } {
  const key = clean(token);
  const hit = LEX[key];
  const role: Role = hit ? hit[0] : 'word';
  const note = overrides?.[key] ?? overrides?.[token] ?? (hit ? hit[1] : '');
  return { role, note };
}

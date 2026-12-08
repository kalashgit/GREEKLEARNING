import { useEffect, useMemo, useState } from 'react';
import { DRILLS, TAGS, type TagId } from './data/drills';
import { VOCAB, vocabLabel } from './data/vocab';
import { usePhotos } from './hooks/usePhotos';
import { useProgress } from './hooks/useProgress';
import { FOCUS } from './lib/ui';
import { store } from './lib/utils';
import { Seg } from './components/Seg';
import { QuizShell } from './components/QuizShell';
import { FlashPhrases } from './components/FlashPhrases';
import { VocabFlash } from './components/VocabFlash';
import { ProgressView, type Go } from './components/ProgressView';
import { TranslateQ } from './components/questions/TranslateQ';
import { PickQ } from './components/questions/PickQ';
import { SayQ } from './components/questions/SayQ';
import { VocabPicQ } from './components/questions/VocabPicQ';
import { VocabWordQ } from './components/questions/VocabWordQ';

type Tab = 'phrases' | 'vocab' | 'progress';
type PMode = 'flash' | 'translate' | 'pick' | 'say';
type VMode = 'flash' | 'pic' | 'word';
type Kind = 'all' | 'noun' | 'verb';
type Filter = 'all' | TagId;

interface Ui { tab: Tab; pmode: PMode; vmode: VMode; filter: Filter; kind: Kind }
const DEFAULT_UI: Ui = { tab: 'phrases', pmode: 'translate', vmode: 'pic', filter: 'all', kind: 'all' };

function loadUi(): Ui {
  try { return { ...DEFAULT_UI, ...JSON.parse(store.get('gbjj-ui', '{}')) }; } catch { return DEFAULT_UI; }
}

export default function App() {
  const [ui, setUi] = useState<Ui>(loadUi);
  const set = (patch: Partial<Ui>) => setUi(u => ({ ...u, ...patch }));
  const { photos, setPhoto, removePhoto } = usePhotos();
  const prog = useProgress();
  const { data } = prog;

  useEffect(() => { store.set('gbjj-ui', JSON.stringify(ui)); }, [ui]);
  useEffect(() => { window.scrollTo(0, 0); }, [ui.tab, ui.pmode, ui.vmode]);

  const phrasePool = useMemo(() => {
    const d = ui.filter === 'all' ? DRILLS : DRILLS.filter(x => x.tags.includes(ui.filter as TagId));
    return d.length ? d : DRILLS;
  }, [ui.filter]);
  const vocabPool = useMemo(() => (ui.kind === 'all' ? VOCAB : VOCAB.filter(w => w.kind === ui.kind)), [ui.kind]);

  const go: Go = (tab, mode, kind) => {
    if (tab === 'phrases') set({ tab, pmode: mode as PMode });
    else set({ tab, vmode: mode as VMode, kind: kind ?? 'all' });
  };

  const chip = (on: boolean) =>
    `min-h-[40px] flex-none rounded-full border-2 px-4 text-sm font-semibold transition ${FOCUS} ${on ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-ink/15 dark:border-white/20'}`;

  const describeDrill = (d: (typeof DRILLS)[number]) => ({ primary: d.greek, secondary: d.english });
  const describeWord = (w: (typeof VOCAB)[number]) => ({ primary: vocabLabel(w), secondary: w.english });

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-night dark:text-white">
      <div className="mx-auto max-w-5xl px-4 pb-20 pt-5 sm:px-6">
        <header className="flex flex-col gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Στο στρώμα <span className="font-medium text-ink/50 dark:text-white/50">Greek BJJ reps</span></h1>
          <Seg label="Section" value={ui.tab} onChange={tab => set({ tab })}
            options={[['phrases', 'Phrases'], ['vocab', 'Vocab'], ['progress', 'Progress']]} />
        </header>

        {ui.tab === 'phrases' && (
          <>
            <Seg label="Phrase mode" value={ui.pmode} onChange={pmode => set({ pmode })} className="mt-3"
              options={[['flash', 'Cards'], ['translate', 'Translate'], ['pick', 'Pick picture'], ['say', 'Say it']]} />
            <nav className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Filter phrases">
              {TAGS.map(t => <button key={t.id} onClick={() => set({ filter: t.id })} className={chip(ui.filter === t.id)}>{t.label}</button>)}
            </nav>

            {ui.pmode === 'flash' && (
              <FlashPhrases key={ui.filter} deck={phrasePool} photos={photos} stats={data.cards} onAddPhoto={setPhoto} onRemovePhoto={removePhoto} />
            )}
            {ui.pmode === 'translate' && (
              <QuizShell key={`t-${ui.filter}`} deck="phrases" modeKey="translate" title="Translate"
                intro="Read the Greek, look at the picture, type the English. Your accuracy is scored at the end."
                pool={phrasePool} prog={prog} describe={describeDrill}
                renderQuestion={(item, api) => (
                  <TranslateQ item={item} photo={photos[item.id]} onAddPhoto={f => setPhoto(item.id, f)} onRemovePhoto={() => removePhoto(item.id)} api={api} />
                )} />
            )}
            {ui.pmode === 'pick' && (
              <QuizShell key={`p-${ui.filter}`} deck="phrases" modeKey="pick" title="Pick the picture"
                intro="Read the Greek and choose the photo that matches."
                pool={phrasePool} prog={prog} describe={describeDrill}
                renderQuestion={(item, api) => <PickQ item={item} all={DRILLS} photos={photos} api={api} />} />
            )}
            {ui.pmode === 'say' && (
              <QuizShell key={`s-${ui.filter}`} deck="phrases" modeKey="say" title="Say it"
                intro="See the picture and type or say the Greek sentence."
                pool={phrasePool} prog={prog} describe={describeDrill}
                renderQuestion={(item, api) => (
                  <SayQ item={item} photo={photos[item.id]} onAddPhoto={f => setPhoto(item.id, f)} onRemovePhoto={() => removePhoto(item.id)} api={api} />
                )} />
            )}
          </>
        )}

        {ui.tab === 'vocab' && (
          <>
            <Seg label="Vocab mode" value={ui.vmode} onChange={vmode => set({ vmode })} className="mt-3"
              options={[['flash', 'Cards'], ['pic', 'Picture → Greek'], ['word', 'Greek → English']]} />
            <nav className="mt-3 flex gap-2" aria-label="Filter vocab">
              {([['all', 'All 25'], ['noun', 'Nouns 14'], ['verb', 'Verbs 11']] as [Kind, string][]).map(([k, l]) => (
                <button key={k} onClick={() => set({ kind: k })} className={chip(ui.kind === k)}>{l}</button>
              ))}
            </nav>

            {ui.vmode === 'flash' && <VocabFlash key={ui.kind} deck={vocabPool} stats={data.cards} />}
            {ui.vmode === 'pic' && (
              <QuizShell key={`vp-${ui.kind}`} deck="vocab" modeKey="pic" title="Picture → Greek"
                intro="Look at the picture and choose the Greek word. Nouns show a circle on the part being named."
                pool={vocabPool} prog={prog} describe={describeWord}
                renderQuestion={(item, api) => <VocabPicQ item={item} all={vocabPool} api={api} />} />
            )}
            {ui.vmode === 'word' && (
              <QuizShell key={`vw-${ui.kind}`} deck="vocab" modeKey="word" title="Greek → English"
                intro="Read the Greek word and choose what it means."
                pool={vocabPool} prog={prog} describe={describeWord}
                renderQuestion={(item, api) => <VocabWordQ item={item} all={vocabPool} api={api} />} />
            )}
          </>
        )}

        {ui.tab === 'progress' && <ProgressView data={data} onGo={go} onReset={prog.reset} />}
      </div>
    </div>
  );
}

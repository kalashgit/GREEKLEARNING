# Content guide

## Add a drill

In `src/data/drills.ts`, add one line to `DRILLS`:

```ts
d('my-drill-id', 'Κρατάω τη λαβή μου.', 'Keep your grip',
  ['core', 'possessive'],
  'τη λαβή μου = my grip (feminine article τη).'),
```

- **id**: lowercase-with-dashes. Also the photo file name.
- **greek**: the full sentence. It is split into word chips on spaces.
- **actionLabel**: short English label, shown only when there is no photo and after a wrong pick.
- **tags**: any of `core`, `singular`, `possessive`, `movement` (drives the filters).
- **formNote**: one line on the form/grammar point.
- **tokenRoles** (optional): per-word note overrides, e.g. `{ 'του': 'of the · article here, not his' }`.

## Add a photo

Save it as `public/photos/<drill-id>.jpg` (about 1000 px wide is plenty). The whole photo is always shown in the frame, so any aspect ratio works.
No photo? The card shows a drawn mat panel with the action label instead.

## Add a word to the lexicon

In `src/lib/lexicon.ts`, add to `LEX` (lowercase key, accents kept):

```ts
'λαβή': ['word', 'grip · η λαβή'],
```

Roles: `verb`, `body`, `possessive`, `article`, `prep`, `word`. The role sets the chip colour.

## Tags → filters

Filter buttons are defined in `TAGS` at the top of `drills.ts`. Add a tag there and to the `TagId` type to create a new filter.

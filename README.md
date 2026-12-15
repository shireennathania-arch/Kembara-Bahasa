# Kembara Bahasa

A no-build browser prototype for a Malay-learning adventure set in Singapore. Students join Aaliyah and Ahmad in Kampong Glam, complete a quick level check, and encounter short cultural fact cards between challenges. The challenge selector includes Malay, Basic Malay, Malay PSLE, O-Level Malay, and Higher Malay; the two new beginner levels currently reuse Malay PSLE lesson content. Character art lives in `assets/` and can be changed independently of the game logic.

## Run locally

Open `index.html` in a modern browser. The game has no build step or runtime dependencies.

## Prototype scope

- Three-question placement check that recommends a starting challenge level.
- First chapter with three interactive language activities and feedback.
- Challenge selector to switch levels at any point.
- Five Singapore attraction checkpoints with chapter-by-chapter unlocks.
- Two cultural fact cards woven into the chapter.
- Responsive layout and keyboard-focusable answer controls.
- Daily check-in rewards, streak bonuses, and kuih lapis treats for correct lesson answers.

Placement level, completed chapters, kuih lapis rewards, and check-in streaks are saved in the current browser using local storage; progress does not sync across devices.

This is a learning prototype, not a curriculum-validated assessment. Question wording and cultural content should be reviewed by a Malay-language educator before classroom use.

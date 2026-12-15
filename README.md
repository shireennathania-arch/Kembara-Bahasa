# Kembara Bahasa

A no-build browser prototype for a Malay-learning adventure set in Singapore. Students join Aaliyah and Ahmad in Kampong Gelam, complete a quick level check, practise Malay at a PSLE, O-Level or Higher Malay level, and encounter short cultural fact cards between challenges. The landing-page character illustrations are original SVG files in `assets/`, so they can be changed independently of the game logic and work without external image services.

## Run locally

Open `index.html` in a modern browser. The game has no build step or runtime dependencies.

## Prototype scope

- Three-question placement check that recommends a starting challenge level.
- First chapter with three interactive language activities and feedback.
- Challenge selector to switch levels at any point.
- Two cultural fact cards woven into the chapter.
- Responsive layout and keyboard-focusable answer controls.
- Daily check-in rewards, streak bonuses, and coins for correct lesson answers.

Player coins and check-in streaks are saved in the current browser using local storage; progress does not sync across devices.

This is a learning prototype, not a curriculum-validated assessment. Question wording and cultural content should be reviewed by a Malay-language educator before classroom use.

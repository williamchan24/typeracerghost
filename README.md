# Type Racer Ghost

**Play it: [williamchan24.github.io/typeracerghost](https://williamchan24.github.io/typeracerghost/)**

A typing race against a replay of your own best run. Plain HTML, CSS and JavaScript, with no framework and no build step.

![A small white ghost chasing an orange cursor along a line of text](preview.png)

## Play
Start typing the passage. You're the orange cursor, and the ghost moves along the same words. You have to type the right letter to move on.

Pick a ghost to race:

| Ghost | Speed |
|---|---|
| Slow | 25 wpm |
| Medium | 40 wpm |
| Fast | 70 wpm |
| Your best | Your own fastest run on that passage, replayed letter by letter |

**Your best** appears once you have finished a passage. Best runs and your choice of ghost are saved in your browser.

Press **Esc** to restart. The button in the corner switches between dark and light mode. Until you use it, the game follows your device.

## Challenge a friend
Finish a race, press **Challenge a friend** and send the link. They race your best run on that passage. The whole run is stored inside the link, so there is no server or database.

## How it works
- **A run is a list of times**, one for each letter. That is enough to replay it exactly.
- **Links store the gap between letters** in two characters each, to the nearest 10 ms, so a whole race fits in about 250 characters.
- **Phone keyboards** often rewrite the whole word instead of adding a letter, so the game compares the text box before and after each change.

## Files
- `passages.js`: the passages. Add your own here.
- `race.js`: speed, accuracy and replays, kept separate from the page so they can be tested.
- `link.js`: turns a run into a link, and back.
- `app.js`: draws the race and handles typing.
- `test/`: tests for the rules and links.
- `stamp.js`: gives the files a version number, so browsers never mix old and new ones. Run `npm run stamp` after changing the code, styles or passages.

## Run it locally
```
npx http-server -c-1
```

Run the tests with `npm test` (needs Node 22 or newer).

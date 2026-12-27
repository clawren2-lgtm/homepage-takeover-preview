# Homepage takeover preview

Design concept for the highpoint.edu homepage in March 2027. It shows what the page could look like if HPU wins the Big South and goes to the NCAA Tournament. The title has not been won, and this is not live on highpoint.edu.

**View it:** https://clawren2-lgtm.github.io/homepage-takeover-preview/

## What to try

- Move the mouse and the logo turns to face it. Drag to spin it all the way around.
- Grab the ball and throw it at the letters.
- Press **Shoot three in a row**. On a phone, swipe up to shoot.

## See the other versions

The page assumes both basketball teams win. These links show the wording for one team:

- Men only: https://clawren2-lgtm.github.io/homepage-takeover-preview/#men
- Women only: https://clawren2-lgtm.github.io/homepage-takeover-preview/#women

## Files

| File | What it does |
| --- | --- |
| `index.html` | Words, buttons, links and styles |
| `scene.js` | The arena, logo, ball, banners, confetti and camera |
| `game.js` | The shooting game and the win |
| `main.js` | Loads everything, runs the clock and handles mouse and touch |
| `three.hpu.min.js` | three.js, trimmed to what this page uses |
| `poster.jpg` | Still image for browsers that cannot draw 3D |

To change who won or which years show, edit `data-team` and `data-years` on the `<section>` in `index.html`.

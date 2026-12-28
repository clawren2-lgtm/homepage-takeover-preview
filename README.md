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
| `takeover.min.js` | Everything that moves, in one file. Built from `src/`, so do not edit it by hand |
| `src/scene.js` | The arena, logo, ball, banners, confetti and camera |
| `src/game.js` | The shooting game and the win |
| `src/main.js` | Starts everything, runs the clock and handles mouse and touch |
| `src/three.js` | The list of three.js parts the page uses |
| `logo-300.webp`, `logo-600.webp`, `icon.svg` | The header logo in two sizes, and the browser tab icon |
| `fonts/` | Bitter and Poppins, trimmed to plain English characters. highpoint.edu does not have Bitter 800 or Poppins 600, so those two have to come along |
| `poster.webp`, `poster.jpg` | The still picture, and the image that shows when the link is shared |

To change who won or which years show, edit `data-team` and `data-years` on the `<section>` in `index.html`.

## Making a change

Edit a file in `src/`, then run `npm install` once and `npm run build`. That rewrites `takeover.min.js`.

## How it stays fast

- One script, five font files of 4 to 9 KB each, and a logo under 4 KB. No other images load.
- The arena is built in small steps, so the page can always scroll and answer a tap. Graphics programs compile on other threads while it is being built.
- The shooting game is built after the opening has played, or the moment someone reaches for the button.
- On a 120 a second screen, it draws every other frame when nothing is happening.
- Slower devices draw fewer pixels, and fast ones step up to full resolution after the opening. Nothing draws when the page is out of sight.
- A computer without a working graphics chip gets a still picture and the headline right away. Add `?3d` to the address to force the scene.

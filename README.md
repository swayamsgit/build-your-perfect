# Build Your Perfect

A daily Reddit game for two. You get $20 and eight items come up for auction one at a time. The price climbs a dollar a bell. Stay in, or throw in the towel. Whoever is left wins the lot and pays what the other one quit at. Five items max, then the hidden scores come out and the better build wins.

Made with Devvit Web (React, Express, Redis) for the Reddit Game of the Day hackathon. It runs as an interactive post, and the whole thing is one card in the feed that opens into a full-screen ring.

## The fight

The auction is staged as a boxing match. Mr. Gavel is the ref, your rival is across the ring, and every price tick is a punch. When someone quits, the towel flies, the loser hits the canvas and a card slams in showing what was just won. Each rival has their own mouth: Hype Kyle screams, Gran Doris heckles, The Sniper says almost nothing, Tightwad Tom checks with his wife.

Everything on screen is drawn in code. The characters are SVG busts with eight moods each (blink, sweat, KO, heart eyes and so on), no image files.

Won items land in a scene of the thing you are building. In Battlestation the desk starts empty and fills up as you win: monitor, keyboard, lamp, plant, chair, router, RGB strip and so on, each drawn in SVG and animated. Other modes show your items on a themed backdrop. The results screen shows both builds as scenes.

There is also a Plain mode, a flat sticker-style version of the same game, switchable from the home screen.

## How a round works

1. Every day has one mode out of 20 (house, forever meal, garage, wardrobe, battlestation, wedding, bunker and more). Everyone gets the same eight items in the same order.
2. A lot comes up with a tier, S to D. The real score stays hidden until the end.
3. The price starts at $1 and climbs on every bell. Tap the towel button to drop out.
4. Last one in wins the item and pays the price the other player dropped at. A tie is settled by a seeded draw.
5. You can hold five items and spend $20 in total. Spend early and you will be broke when the S-tier shows up.
6. After lot eight the scores are revealed and both builds go on display shelves.

## Who you fight

The rival is the most recent human who played that day. Their drop limits were recorded, so you are bidding against their real instincts, even if they are asleep. If nobody has played yet, one of four bots steps in, each with its own style. Practice mode runs any of the 20 modes against bots. Only the daily draft counts for the leaderboard and the streak.

## Reddit side

- The finished build can be posted to the thread as a comment, as the player, with one tap.
- A daily leaderboard and streak live in Redis.
- A mod menu item creates the daily post.
- Players with sound on get small WebAudio effects. There is a mute button, and no audio files.

## Run it

```
npm install
npm run dev        # devvit playtest
npm run build
npx devvit upload
```

`src/shared` holds the 20 modes and the deterministic auction engine, `src/server` is the Express API, `src/client` is the React UI (`fight.tsx` is Fight Night, `plain.tsx` is the sticker mode, `cast.ts` draws the characters).

Fonts: Anton and Space Mono (SIL OFL), shipped through @fontsource.

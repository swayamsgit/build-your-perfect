# Devpost entry: Build Your Perfect

**Project name:** Build Your Perfect

**Tagline:** A $20 auction fight for the perfect house, meal or bunker. One daily draft, one rival, no refunds.

## What it is

Build Your Perfect turns the "$20, build your perfect ___" trend into a daily game that lives in a Reddit post.

Every day has one theme: Battlestation, Wedding, Apocalypse Bunker, Dessert Table, Heist Crew and 15 more. Eight lots come up one at a time, each with a tier from S to D and a score you can't see. You have $20 and five slots, and you bid against a rival in a real back and forth. Either of you can open at any price. The rival raises $1, or $2 to $3 when it really wants the lot. You raise, type your own number, or throw in the towel. The top bidder pays their own bid. After lot eight the hidden scores come out and the better build wins.

It's staged as a boxing match. Mr. Gavel refs, every bid is a punch, the loser hits the canvas and throws a towel, and a card slams in with whatever just got won. Each rival has a mouth on them. Hype Kyle screams, Gran Doris heckles, The Sniper barely speaks, Tightwad Tom has to ask his wife. Won items land in a little scene of the thing you're building. In Battlestation your empty desk fills up as you win: the ultrawide monitor drops in with its screen glowing, the lamp flickers on, the plant sways, the RGB strip cycles, and a standing desk lifts the whole setup. At the end both builds sit side by side so you can see who got the better room. Lots with a real-world match show a real photo from Wikimedia Commons, with credits in the README.

## Three ways to play it

- **Fight Night**, the boxing-ring look above.
- **Plain**, a clean sticker-style version of the same bidding game.
- **Custom**, where the player designs the look. Pick one of eight built-in themes (Gotham, Dream House, High Seas, Retro Arcade and more), tweak colors and font, or type an idea like "pirate ship" or "batman themed ui" and an AI designer rewrites the whole game: palette, font, rival names, auctioneer lines and button text. Everything the AI returns is checked on the server, limited per player per day, and falls back to a built-in theme if anything goes wrong.

You can also take it head to head. **Versus** lets you tap Play a friend and send a four letter room code, or find a random human in the queue (a bot stands in if nobody shows). Same eight lots, same bidding war, with a turn clock. A purse toggle shows how much the other player has left, in any mode.

## Why it works on Reddit

- **Your rival is a real person.** The daily rival is the last human who played that day. Their drop limits were recorded, so you're bidding against their actual instincts, even if they're asleep. Bots only fill in when nobody has played yet.
- **Same eight lots for everyone.** The thread can argue about who paid $16 for fibre internet.
- **One tap to the thread.** Post your build as a comment, as yourself.
- **A reason to come back.** A new theme every day from a bank of 20 modes with 14 items each (280 items), a daily leaderboard and a streak counter. Practice mode runs any theme against bots.

## How it's built

Devvit Web with React, TypeScript, Hono and Redis. The auction engine is deterministic and shared by the client and the server, so the server checks every submitted build against that day's items and the $20 budget before it touches the leaderboard. Versus rooms live in Redis and both screens poll the same match state. The characters and scenes are drawn in code as SVG, the sound effects are generated with WebAudio, and the item photos are small compressed images bundled with the app. The Custom theme designer calls the Google Gemini API from the server only (key stored as a Devvit secret). Only the short idea the player types is sent, never any Reddit data.

## Built with

Devvit Web, React, TypeScript, Hono, Redis, SVG, WebAudio, Google Gemini API, Wikimedia Commons photos

## Links

- App: https://developers.reddit.com/apps/build-your-perfect
- Demo post: https://www.reddit.com/r/BuildYourPerfect/comments/1yg48u8/build_your_perfect_todays_20_draft_5_items_one/
- Code: https://github.com/swayamsgit/build-your-perfect
- Video: (to add, under 1 min)

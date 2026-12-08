# Devpost entry: Build Your Perfect

**Project name:** Build Your Perfect

**Tagline:** A $20 auction fight for the perfect house, meal or bunker. One daily draft, one rival, no refunds.

## What it is

Build Your Perfect turns the "$20, build your perfect ___" trend into a daily game that lives in a Reddit post.

Every day has one theme: Battlestation, Wedding, Apocalypse Bunker, Dessert Table, Heist Crew and 15 more. Eight items come up one at a time and you bid against a rival in a real back and forth. Either of you can open at any price, the rival raises $1 or goes $2 to $3 when it really wants the lot, you raise or throw in the towel, and the top bidder pays their own bid.  each with a tier from S to D and a score you can't see. The price starts at $1 and climbs on every bell. Stay in, or throw in the towel. The last one in wins the item and pays what the other player quit at. You get $20 and five slots. After lot eight the hidden scores come out and the better build wins.

It's staged as a boxing match. Mr. Gavel refs, every bid is a punch, the loser hits the canvas and throws a towel, and a card slams in with whatever just got won. Each rival has a mouth on them. Hype Kyle screams, Gran Doris heckles, The Sniper barely speaks, Tightwad Tom has to ask his wife. Won items don't just sit in a list. They land in a little scene of the thing you're building. In Battlestation your empty desk fills up as you win: the ultrawide monitor drops in with its screen glowing, the lamp flickers on, the plant sways, the RGB strip cycles, and a Standing desk physically lifts the whole setup. At the end both builds sit side by side so you can see who got the better room.

## Why it works on Reddit

- **Your rival is a real person.** The opponent is the last human who played that day. Their drop limits were recorded, so you're bidding against their actual instincts, even if they're asleep. Bots only fill in when nobody has played yet.
- **Same eight items for everyone.** The thread can argue about who paid $16 for fibre internet.
- **One tap to the thread.** Post your build as a comment, as yourself.
- **A reason to come back.** A new theme every day from a bank of 20 modes with 14 items each (280 items), a daily leaderboard and a streak counter. Practice mode runs any theme against bots.

## How it's built

Devvit Web with React, TypeScript, Express and Redis. The auction engine is deterministic and shared by the client and the server, so the server checks every submitted build against that day's items and the $20 budget before it touches the leaderboard. All characters are drawn in code as SVG with eight moods each, the sound effects are generated with WebAudio, and there are no image or audio files in the game.

## Built with

Devvit Web, React, TypeScript, Express, Redis, SVG, WebAudio

## Links

- App: https://developers.reddit.com/apps/build-your-perfect
- Demo post: https://www.reddit.com/r/BuildYourPerfect/comments/1yg48u8/build_your_perfect_todays_20_draft_5_items_one/
- Code: https://github.com/swayamsgit/build-your-perfect
- Video: (under 1 min, optional)

There's also a plain sticker-style mode of the same bidding game, one tap away on the home screen.

There's also a Versus mode for a real opponent. Tap Play a friend, send them the four letter room code, and you're in the same live bidding war with the same eight lots and a turn clock. Or tap Find a random human and it pairs you with whoever else is in the queue, with a bot standing in if nobody shows.

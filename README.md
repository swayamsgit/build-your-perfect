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

## Photo credits

Item photos are from Wikimedia Commons under their open licenses (CC0, public domain, CC BY, CC BY-SA). Cropped square and resized. Items without a photo use drawn art.

- desk-cooling-pad: [Laptop cooler.JPG](https://commons.wikimedia.org/wiki/File:Laptop_cooler.JPG) by User:Littletung, CC BY-SA 3.0
- desk-cup-warmer: [Atom Editor coffee mug, 2025-05-04.jpeg](https://commons.wikimedia.org/wiki/File:Atom_Editor_coffee_mug,_2025-05-04.jpeg) by Nylki, CC BY-SA 4.0
- desk-desk-plant: [Modern workspace with a laptop, books, an apple, and a small potted plant on a bright desk.jpg](https://commons.wikimedia.org/wiki/File:Modern_workspace_with_a_laptop,_books,_an_apple,_and_a_small_potted_plant_on_a_bright_desk.jpg) by Shixart1985, CC BY 2.0
- desk-ergonomic-chair: [Buerostuhl (fcm).jpg](https://commons.wikimedia.org/wiki/File:Buerostuhl_(fcm).jpg) by Photograph:  Frank C. Müller, Baden-Baden, CC BY-SA 4.0
- desk-fibre-internet: [Optical fiber connectors-optical patch cable-01ASD.jpg](https://commons.wikimedia.org/wiki/File:Optical_fiber_connectors-optical_patch_cable-01ASD.jpg) by Asurnipal, CC BY-SA 4.0
- desk-light-up-rgb-strip: [RGB LED Strip.jpg](https://commons.wikimedia.org/wiki/File:RGB_LED_Strip.jpg) by Alexdarek, CC BY 4.0
- desk-mechanical-keyboard: [Mechanical Keyboard.jpg](https://commons.wikimedia.org/wiki/File:Mechanical_Keyboard.jpg) by SolarMainframe, CC BY-SA 4.0
- desk-noise-cancelling-headphones: [Headphones 1.jpg](https://commons.wikimedia.org/wiki/File:Headphones_1.jpg) by No machine-readable author provided. PJ assumed (based on co, CC BY-SA 3.0
- desk-old-floppy-drive: [3.5-inch floppy disk drive (3).JPG](https://commons.wikimedia.org/wiki/File:3.5-inch_floppy_disk_drive_(3).JPG) by CyberXRef, CC BY-SA 3.0
- desk-precision-mouse: [A wireless computer mouse.jpg](https://commons.wikimedia.org/wiki/File:A_wireless_computer_mouse.jpg) by Pixloom, CC BY-SA 4.0
- desk-standing-desk: [Standing desk with stool.jpeg](https://commons.wikimedia.org/wiki/File:Standing_desk_with_stool.jpeg) by Kcida10 at English Wikipedia, CC0
- desk-surge-protector: [APC SurgeArrest Surge Protector Power Strip (48968398472).jpg](https://commons.wikimedia.org/wiki/File:APC_SurgeArrest_Surge_Protector_Power_Strip_(48968398472).jpg) by Tony Webster from Minneapolis, Minnesota, United States, CC BY 2.0
- desk-ultrawide-monitor: [Monitor ultrawide 21 9.jpg](https://commons.wikimedia.org/wiki/File:Monitor_ultrawide_21_9.jpg) by Lipsbaterando, CC BY-SA 4.0
- desk-warm-desk-lamp: [A desk lamp.jpg](https://commons.wikimedia.org/wiki/File:A_desk_lamp.jpg) by AirbusA330772673, CC BY-SA 4.0

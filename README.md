# Build Your Perfect

A daily Reddit game for two. You get $20 and ten items come up for auction one at a time. Either side can open the bid at any amount, and the opener is random per lot. Then it is a real bidding war: the rival raises $1, or $2 to $3 when it badly wants the lot, and you raise by $1, by a custom amount, or throw in the towel. Whoever quits first loses the lot, and the top bidder pays their own bid. Five items max, then the hidden scores come out and the better build wins.

Made with Devvit Web (React, Express, Redis) for the Reddit Game of the Day hackathon. It runs as an interactive post, and the whole thing is one card in the feed that opens into a full-screen ring.

There is also a Plain mode, a flat sticker-style version of the same bidding game, switchable from the home screen.

## Versus (multiplayer)

Tap Versus on the home screen to play a real person in the same live bidding war. Play a friend gives you a four letter room code to share, your friend taps Join with code. Find a random human drops you in a queue and pairs you with the next person who shows up, falling back to a bot after 20 seconds. Both players get the same ten lots, bids alternate with a 20 second turn clock, and the match state lives on the server in Redis. Run out the clock or leave and the lot goes to the other side.

## The fight

The auction is staged as a boxing match. Mr. Gavel is the ref, your rival is across the ring, and every bid is a punch. When someone quits, the towel flies, the loser hits the canvas and a card slams in showing what was just won. Each rival has their own mouth: Hype Kyle screams, Gran Doris heckles, The Sniper says almost nothing, Tightwad Tom checks with his wife.

Everything on screen is drawn in code. The characters are SVG busts with eight moods each (blink, sweat, KO, heart eyes and so on), no image files.

Won items land in a scene of the thing you are building. In Battlestation the desk starts empty and fills up as you win: monitor, keyboard, lamp, plant, chair, router, RGB strip and so on, each drawn in SVG and animated. Other modes show your items on a themed backdrop. The results screen shows both builds as scenes.

## How a round works

1. Every day has one mode out of 20 (house, forever meal, garage, wardrobe, battlestation, wedding, bunker and more). Everyone gets the same ten items in the same order.
2. A lot comes up with a tier, S to D. The real score stays hidden until the end.
3. Either you or the rival opens at any price. Raise with the stepper or the +$1 / +$3 / +$5 chips, go all in, or give up to throw in the towel. Your bid can never go over your remaining budget.
4. Last one in wins the item and pays the price the other player dropped at. A tie is settled by a seeded draw.
5. You can hold five items and spend $20 in total. Spend early and you will be broke when the S-tier shows up.
6. After lot ten the scores are revealed and both builds go on display shelves.

## Who you fight

The rival is the most recent human who played that day. Their drop limits were recorded, so you are bidding against their real instincts, even if they are asleep. If nobody has played yet, one of four bots steps in, each with its own style. Practice mode runs any of the 20 modes against bots. Only the daily draft counts for the leaderboard and the streak.

## Phone and laptop

The layout is built for both. On a phone the game is one tight column. In the expanded laptop window the home screen, the bidding screen and the results split into two columns that fit without scrolling. Every screen has a Back button, and mid match there is an Exit with a confirm.

## Custom theme

Third switch on the home screen, next to Fight Night and Plain. Pick one of eight built-in looks, tweak the colors and font, or type an idea ("batman themed ui", "pirate ship") and an AI designer writes a theme: palette, font, rival names, auctioneer lines, button text and what the fighters wear. Outfits are picked from 16 hats, 10 face accessories and 8 outfit styles, so a pirate idea gets tricorn hats and eyepatches and a dark vigilante idea gets cowls and capes. Names and costumes are always original. Everything it returns is checked on the server (colors forced dark with readable text, strings trimmed to a safe character set, fonts limited to five). If the AI is busy, out of daily tries (10 per player) or the idea is not allowed, the game falls back to the closest built-in look. Fight Night and Plain are never touched by it.

## Fetch Domains

- `generativelanguage.googleapis.com`: Google Gemini API. Used only by the Custom theme designer. The server sends the short theme idea the player typed (up to 60 characters) and nothing else: no usernames, no Reddit content. The API key is stored as a Devvit app secret.

Reddit data is never sent to the model and is not used for training. See [TERMS.md](TERMS.md) and [PRIVACY.md](PRIVACY.md).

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

- band-accordion: [Blind accordion player.jpg](https://commons.wikimedia.org/wiki/File:Blind_accordion_player.jpg) by Tomascastelazo, CC BY-SA 3.0
- band-banjo-player: [1870s Tree of Life Banjo at American Banjo Museum.jpg](https://commons.wikimedia.org/wiki/File:1870s_Tree_of_Life_Banjo_at_American_Banjo_Museum.jpg) by Jacqke, CC BY-SA 4.0
- band-lead-guitarist: [Guitarra eléctrica.JPG](https://commons.wikimedia.org/wiki/File:Guitarra_el%C3%A9ctrica.JPG) by Rjcastillo, CC BY-SA 3.0
- band-powerhouse-vocalist: [Rocknroll singer amk.jpg](https://commons.wikimedia.org/wiki/File:Rocknroll_singer_amk.jpg) by user:AngMoKio, CC BY-SA 2.5
- band-saxophonist: [A Saxophone.jpg](https://commons.wikimedia.org/wiki/File:A_Saxophone.jpg) by Sally V, CC BY-SA 4.0
- band-sound-engineer: [Audio mixer close up.jpg](https://commons.wikimedia.org/wiki/File:Audio_mixer_close_up.jpg) by Lchader, CC BY-SA 4.0
- band-synth-wizard: [Electronic Dream Plant Wasp Synthesizer.jpg](https://commons.wikimedia.org/wiki/File:Electronic_Dream_Plant_Wasp_Synthesizer.jpg) by R.Bartz, CC BY-SA 2.5
- band-tight-drummer: [A drum kit made by Mapex Drums - Cacon Photos- Copyleft - Creative Commons 06.jpg](https://commons.wikimedia.org/wiki/File:A_drum_kit_made_by_Mapex_Drums_-_Cacon_Photos-_Copyleft_-_Creative_Commons_06.jpg) by Mostafameraji, CC BY 4.0
- band-trumpet: [Trompette - corps.JPG](https://commons.wikimedia.org/wiki/File:Trompette_-_corps.JPG) by Eusebius, CC BY 3.0
- bunker-compass-and-map: [Compass and map.jpg](https://commons.wikimedia.org/wiki/File:Compass_and_map.jpg) by Smorteza, CC BY-SA 4.0
- bunker-emergency-radio: [Radio Shack 20-238 Emergency Crank Radio.jpg](https://commons.wikimedia.org/wiki/File:Radio_Shack_20-238_Emergency_Crank_Radio.jpg) by Daniel X. O'Neil, CC BY 2.0
- bunker-first-aid-kit: [Erste Hilfe 003 2026 02 17.jpg](https://commons.wikimedia.org/wiki/File:Erste_Hilfe_003_2026_02_17.jpg) by Friedrich Haag, CC BY-SA 4.0
- bunker-hand-crank-torch: [Crank powered flashlight disassembled.jpg](https://commons.wikimedia.org/wiki/File:Crank_powered_flashlight_disassembled.jpg) by Chetvorno, CC0
- bunker-matches-and-a-lighter: [Streichholz.jpg](https://commons.wikimedia.org/wiki/File:Streichholz.jpg) by Sebastian Ritter (Rise0011), CC BY-SA 2.5
- bunker-solar-charger: [Solar phone charger hawaii.jpg](https://commons.wikimedia.org/wiki/File:Solar_phone_charger_hawaii.jpg) by Energypeg, CC BY-SA 4.0
- bunker-teddy-bear: [2023 Pluszowy miś.jpg](https://commons.wikimedia.org/wiki/File:2023_Pluszowy_mi%C5%9B.jpg) by Jacek Halicki, CC BY-SA 4.0
- bunker-toilet-paper-40-rolls: [Stacked rolls of toilet paper, Tunnicliff's Tavern.jpg](https://commons.wikimedia.org/wiki/File:Stacked_rolls_of_toilet_paper,_Tunnicliff%27s_Tavern.jpg) by Ser Amantio di Nicolao, CC BY-SA 4.0
- bunker-water-filter: [Neutral density filter demonstration.jpg](https://commons.wikimedia.org/wiki/File:Neutral_density_filter_demonstration.jpg) by Robert Emperley from Strasbourg, Alsace, France, CC BY-SA 2.0
- car-auto-rickshaw: [Tuk-tuk taxi sidecar in Laos.jpg](https://commons.wikimedia.org/wiki/File:Tuk-tuk_taxi_sidecar_in_Laos.jpg) by Basile Morin, CC BY-SA 4.0
- car-camper-van: [Camper van Volkswagen T2 in 2023.jpg](https://commons.wikimedia.org/wiki/File:Camper_van_Volkswagen_T2_in_2023.jpg) by JoachimKohler-HB, CC BY-SA 4.0
- car-electric-sedan: [Zeekr 007 electric sedan 04.jpg](https://commons.wikimedia.org/wiki/File:Zeekr_007_electric_sedan_04.jpg) by Nuo Nuo cars, CC0
- car-four-spare-tyres: [Stack of car tyres at Steamer Quay - geograph.org.uk - 6189086.jpg](https://commons.wikimedia.org/wiki/File:Stack_of_car_tyres_at_Steamer_Quay_-_geograph.org.uk_-_6189086.jpg) by John C, CC BY-SA 2.0
- car-helicopter: [LAPD Bell 206 Jetranger.jpg](https://commons.wikimedia.org/wiki/File:LAPD_Bell_206_Jetranger.jpg) by Mfield - Matthew Field, http://www.photography.mattfield.com, CC BY 2.5
- car-kick-scooter: [Ex scooter, Frankfurt am Main (LRM 20210815 134347).jpg](https://commons.wikimedia.org/wiki/File:Ex_scooter,_Frankfurt_am_Main_(LRM_20210815_134347).jpg) by Matti Blume, CC BY-SA 4.0
- car-motorbike: [Five children on a motorcycle.jpg](https://commons.wikimedia.org/wiki/File:Five_children_on_a_motorcycle.jpg) by Basile Morin, CC BY-SA 4.0
- car-pickup-truck: [Chevy Pickup 1956.jpg](https://commons.wikimedia.org/wiki/File:Chevy_Pickup_1956.jpg) by Palauenc05, CC BY-SA 4.0
- car-reliable-hatchback: [Paris Motor Show 2018, Paris (1Y7A1960).jpg](https://commons.wikimedia.org/wiki/File:Paris_Motor_Show_2018,_Paris_(1Y7A1960).jpg) by Matti Blume, CC BY-SA 4.0
- car-school-bus: [2026-03-27 D500-2061 Achim-Lammerts Bus-595-Rheinzabern.jpg](https://commons.wikimedia.org/wiki/File:2026-03-27_D500-2061_Achim-Lammerts_Bus-595-Rheinzabern.jpg) by Achim Lammerts (Syntaxys), CC BY-SA 4.0
- car-speedboat: [Motorboat Ryds 435DL and cloud reflections in Sämstad harbor 3.jpg](https://commons.wikimedia.org/wiki/File:Motorboat_Ryds_435DL_and_cloud_reflections_in_S%C3%A4mstad_harbor_3.jpg) by W.carter, CC BY-SA 4.0
- car-sports-coupe: [1959 Buckle Sports Coupe (20348154230).jpg](https://commons.wikimedia.org/wiki/File:1959_Buckle_Sports_Coupe_(20348154230).jpg) by Jeremy from Sydney, Australia, CC BY 2.0
- car-tractor: [Tractor New Holland T6.165 plowing (Zadobrova, Ljubljana).jpg](https://commons.wikimedia.org/wiki/File:Tractor_New_Holland_T6.165_plowing_(Zadobrova,_Ljubljana).jpg) by Petar Milošević, CC BY-SA 4.0
- car-used-police-car: [Swedish police car with lights on.jpg](https://commons.wikimedia.org/wiki/File:Swedish_police_car_with_lights_on.jpg) by ThibautRe, CC BY-SA 4.0
- crew-climber: [Summitting Island Peak.jpg](https://commons.wikimedia.org/wiki/File:Summitting_Island_Peak.jpg) by Mountaineer, CC BY 3.0
- crew-guy-on-the-phone: [Man talking on the phone in Montréal-Pierre Elliott Trudeau International Airport 006.jpg](https://commons.wikimedia.org/wiki/File:Man_talking_on_the_phone_in_Montr%C3%A9al-Pierre_Elliott_Trudeau_International_Airport_006.jpg) by Wilfredo Rodríguez (Wilfredor), CC0
- crew-hacker: [SC2012 Benoit and the Mandelbrots.jpg](https://commons.wikimedia.org/wiki/File:SC2012_Benoit_and_the_Mandelbrots.jpg) by Steve Welburn, CC BY-SA 2.0
- crew-lockpick: [Lock pick gun.jpg](https://commons.wikimedia.org/wiki/File:Lock_pick_gun.jpg) by Photograph:  wdwd, CC BY-SA 4.0
- crew-the-cook: [Chef cooking fish from Lake Malawi.jpg](https://commons.wikimedia.org/wiki/File:Chef_cooking_fish_from_Lake_Malawi.jpg) by AmyAbroad, CC BY-SA 4.0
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
- dessert-chocolate-cake: [Piece of chocolate cake on a white plate decorated with chocolate sauce.jpg](https://commons.wikimedia.org/wiki/File:Piece_of_chocolate_cake_on_a_white_plate_decorated_with_chocolate_sauce.jpg) by Daria YakovlevaMinor edits made by Subsidiary account, CC0
- dessert-chocolate-croissant: [Pain au chocolat Luc Viatour.jpg](https://commons.wikimedia.org/wiki/File:Pain_au_chocolat_Luc_Viatour.jpg) by Luc Viatour, CC BY-SA 3.0
- dessert-cr-me-caramel: [Homemade Flan.jpg](https://commons.wikimedia.org/wiki/File:Homemade_Flan.jpg) by Cary Bass, CC BY-SA 2.5
- dessert-cupcake: [Chocolate cupcakes.jpg](https://commons.wikimedia.org/wiki/File:Chocolate_cupcakes.jpg) by Pamela from DC Metro, CC BY 2.0
- dessert-doughnut: [Greggs's Yum Yums 2023-06-24.jpg](https://commons.wikimedia.org/wiki/File:Greggs%27s_Yum_Yums_2023-06-24.jpg) by Andy Li, CC0
- dessert-fresh-cookies: [Choc-Chip-Cookie.jpg](https://commons.wikimedia.org/wiki/File:Choc-Chip-Cookie.jpg) by Evan-Amos, Public domain
- dessert-fruit-salad: [Fruit Salad 4.jpg](https://commons.wikimedia.org/wiki/File:Fruit_Salad_4.jpg) by Gaurav Dhwaj Khadka, CC BY-SA 4.0
- dessert-fruitcake: [World's Best Fruitcake Katya Creates photo Don Ramey Logan.jpg](https://commons.wikimedia.org/wiki/File:World%27s_Best_Fruitcake_Katya_Creates_photo_Don_Ramey_Logan.jpg) by Don Ramey Logan, CC BY-SA 4.0
- dessert-hard-candy: [HardCandy.jpg](https://commons.wikimedia.org/wiki/File:HardCandy.jpg) by Adam Zivner, CC BY-SA 3.0
- dessert-mochi: [Mochi 002.jpg](https://commons.wikimedia.org/wiki/File:Mochi_002.jpg) by Kropsoq, CC BY-SA 3.0
- dessert-shaved-ice: [Bing guan cau mei.jpg](https://commons.wikimedia.org/wiki/File:Bing_guan_cau_mei.jpg) by ja:User:Hadge, CC BY-SA 3.0
- dessert-vanilla-ice-cream: [Crumble and ice cream at Black Horse Inn, Nuthurst, West Sussex, England.jpg](https://commons.wikimedia.org/wiki/File:Crumble_and_ice_cream_at_Black_Horse_Inn,_Nuthurst,_West_Sussex,_England.jpg) by Acabashi, CC BY-SA 4.0
- dessert-waffle: [Waffle, Baytree Waffle House, Remerton.jpg](https://commons.wikimedia.org/wiki/File:Waffle,_Baytree_Waffle_House,_Remerton.jpg) by Michael Rivera, CC BY-SA 4.0
- dessert-warm-apple-pie: [Apple cake with vanilla ice cream 2.jpg](https://commons.wikimedia.org/wiki/File:Apple_cake_with_vanilla_ice_cream_2.jpg) by W.carter, CC0
- house-balcony-with-sunset-view: [Luzern balcony sunset.jpg](https://commons.wikimedia.org/wiki/File:Luzern_balcony_sunset.jpg) by Sutski123, CC BY-SA 4.0
- house-disco-basement: [Disco ball in home.jpg](https://commons.wikimedia.org/wiki/File:Disco_ball_in_home.jpg) by Santeri Viinamäki, CC BY-SA 4.0
- house-fireplace-nook: [Fireplace-RM.jpg](https://commons.wikimedia.org/wiki/File:Fireplace-RM.jpg) by Ryan Mahle from Sherman Oaks, CA, USA, CC BY 2.0
- house-home-cinema: [Dedicated home theater.jpg](https://commons.wikimedia.org/wiki/File:Dedicated_home_theater.jpg) by Geoff Sloan, CC BY 2.0
- house-library-with-ladder: [Library ladder (40569782281).jpg](https://commons.wikimedia.org/wiki/File:Library_ladder_(40569782281).jpg) by Thomas Quine, CC BY 2.0
- house-moat: [Osaka Castle Outer Moat and Osaka Business Park, November 2016.jpg](https://commons.wikimedia.org/wiki/File:Osaka_Castle_Outer_Moat_and_Osaka_Business_Park,_November_2016.jpg) by Martin Falbisoner, CC BY-SA 4.0
- house-rooftop-infinity-pool: [Infinity Edge Pool, Mauritius.JPG](https://commons.wikimedia.org/wiki/File:Infinity_Edge_Pool,_Mauritius.JPG) by Martin Falbisoner, CC BY-SA 4.0
- house-treehouse-office: [Treehouse at Balaclava School.jpg](https://commons.wikimedia.org/wiki/File:Treehouse_at_Balaclava_School.jpg) by Batcsg1, CC BY 4.0
- island-coconut-peeler: [Coconuts - single and cracked open.jpg](https://commons.wikimedia.org/wiki/File:Coconuts_-_single_and_cracked_open.jpg) by Ivar Leidus, CC BY-SA 4.0
- island-fishing-line: [Fishing reel 2025 G1.jpg](https://commons.wikimedia.org/wiki/File:Fishing_reel_2025_G1.jpg) by George Chernilevsky, CC BY 4.0
- island-phone-no-signal: [Smartphone display screen.jpg](https://commons.wikimedia.org/wiki/File:Smartphone_display_screen.jpg) by Skitterphoto, CC0
- island-strong-rope: [Coiled rope 03235.jpg](https://commons.wikimedia.org/wiki/File:Coiled_rope_03235.jpg) by Nevit Dilmen, CC BY-SA 3.0
- island-sunscreen: [Suncademy airless bottle sunscreen citronella active ingredients.jpg](https://commons.wikimedia.org/wiki/File:Suncademy_airless_bottle_sunscreen_citronella_active_ingredients.jpg) by Alpantex, CC BY-SA 4.0
- island-volleyball-named-dave: [Beach volleyball ball.png](https://commons.wikimedia.org/wiki/File:Beach_volleyball_ball.png) by Beach_volleyball_ball.jpg: Thue
derivative work: Amada44  ta, Public domain
- island-water-bottle: [Metal Water Bottles.jpeg](https://commons.wikimedia.org/wiki/File:Metal_Water_Bottles.jpeg) by Amraepowell, CC0
- lair-dramatic-organ: [Laon Cathedral Organ 01.JPG](https://commons.wikimedia.org/wiki/File:Laon_Cathedral_Organ_01.JPG) by Uoaei1, CC BY-SA 4.0
- lair-evil-lab: [Barbara McClintock (1902-1992) shown in her laboratory in 1947.jpg](https://commons.wikimedia.org/wiki/File:Barbara_McClintock_(1902-1992)_shown_in_her_laboratory_in_1947.jpg) by Smithsonian Institution/Science Service; Restored by Adam Cu, Public domain
- lair-global-surveillance-wall: [Diagnostic monitors in the control room of Wendelstein 7-X.jpg](https://commons.wikimedia.org/wiki/File:Diagnostic_monitors_in_the_control_room_of_Wendelstein_7-X.jpg) by Siarhei Besarab, CC BY-SA 4.0
- lair-robot-butler: [Ameca Generation 1.jpg](https://commons.wikimedia.org/wiki/File:Ameca_Generation_1.jpg) by Willy Jackson, CC BY-SA 4.0
- lair-shark-tank: [Male whale shark at Georgia Aquarium.jpg](https://commons.wikimedia.org/wiki/File:Male_whale_shark_at_Georgia_Aquarium.jpg) by Zac Wolf, CC BY-SA 2.5
- lair-volcano-base: [Tavurvur volcano edit.jpg](https://commons.wikimedia.org/wiki/File:Tavurvur_volcano_edit.jpg) by Taro Taylor  edit by Richard Bartz, CC BY 2.0
- meal-avocado: [Avocado Hass - single and halved.jpg](https://commons.wikimedia.org/wiki/File:Avocado_Hass_-_single_and_halved.jpg) by Ivar Leidus, CC BY-SA 4.0
- meal-bananas: [Bunch of bananas on sale.jpg](https://commons.wikimedia.org/wiki/File:Bunch_of_bananas_on_sale.jpg) by Wilfredo Rodríguez (Wilfredor), CC0
- meal-broccoli: [Romanesco broccoli 2025 G2.jpg](https://commons.wikimedia.org/wiki/File:Romanesco_broccoli_2025_G2.jpg) by George Chernilevsky, CC BY 4.0
- meal-cheese: [Cowgirl Creamery Point Reyes - Red Hawk cheese.jpg](https://commons.wikimedia.org/wiki/File:Cowgirl_Creamery_Point_Reyes_-_Red_Hawk_cheese.jpg) by Frank Schulenburg, CC BY-SA 4.0
- meal-dark-chocolate: [Green and Black's dark chocolate bar 2.jpg](https://commons.wikimedia.org/wiki/File:Green_and_Black%27s_dark_chocolate_bar_2.jpg) by Mx. Granger, CC0
- meal-eggs: [Chicken Egg without Eggshell 5859.jpg](https://commons.wikimedia.org/wiki/File:Chicken_Egg_without_Eggshell_5859.jpg) by Biswarup Ganguly, CC BY 3.0
- meal-margherita-pizza: [Margherita Originale.JPG](https://commons.wikimedia.org/wiki/File:Margherita_Originale.JPG) by Mario56, CC BY-SA 3.0
- meal-plain-lettuce: [Lactuca sativa 'Ashbrook'.jpg](https://commons.wikimedia.org/wiki/File:Lactuca_sativa_%27Ashbrook%27.jpg) by DeFacto, CC BY-SA 4.0
- meal-potatoes-any-form: [Potato flowers 2016 G1.jpg](https://commons.wikimedia.org/wiki/File:Potato_flowers_2016_G1.jpg) by George Chernilevsky, Public domain
- meal-ramen: [Ramen Bowl 2.jpg](https://commons.wikimedia.org/wiki/File:Ramen_Bowl_2.jpg) by Shisma, CC BY 4.0
- meal-roast-chicken: [Max's Roasted Chicken - Evan Swigart.jpg](https://commons.wikimedia.org/wiki/File:Max%27s_Roasted_Chicken_-_Evan_Swigart.jpg) by Evan Swigart from Chicago, USA, CC BY 2.0
- meal-salmon: [Grilled plated salmon fillet (cropped).jpg](https://commons.wikimedia.org/wiki/File:Grilled_plated_salmon_fillet_(cropped).jpg) by DanaTentis, CC0
- meal-steamed-rice: [Steamed rice in bowl 01.jpg](https://commons.wikimedia.org/wiki/File:Steamed_rice_in_bowl_01.jpg) by Anna Frodesiak, CC0
- meal-tacos: [001 Tacos de carnitas, carne asada y al pastor.jpg](https://commons.wikimedia.org/wiki/File:001_Tacos_de_carnitas,_carne_asada_y_al_pastor.jpg) by Larry Miller, CC BY-SA 2.0
- morning-cereal: [Cereal-Fruity-Pebbles.jpg](https://commons.wikimedia.org/wiki/File:Cereal-Fruity-Pebbles.jpg) by Evan-Amos, Public domain
- morning-fresh-juice: [Orange juice 1 edit1.jpg](https://commons.wikimedia.org/wiki/File:Orange_juice_1_edit1.jpg) by Agency of the United States Department of Agriculture
Edited, Public domain
- morning-good-playlist: [Headphones 1.jpg](https://commons.wikimedia.org/wiki/File:Headphones_1.jpg) by No machine-readable author provided. PJ assumed (based on co, CC BY-SA 3.0
- morning-hot-shower: [Country Shower in LO.jpg](https://commons.wikimedia.org/wiki/File:Country_Shower_in_LO.jpg) by Florstein (Telegram:WikiPhoto.Space), CC BY-SA 4.0
- morning-pancake-breakfast: [Foodiesfeed.com pouring-honey-on-pancakes-with-walnuts.jpg](https://commons.wikimedia.org/wiki/File:Foodiesfeed.com_pouring-honey-on-pancakes-with-walnuts.jpg) by Mae Mu, CC0
- morning-perfect-coffee: [A small cup of coffee.JPG](https://commons.wikimedia.org/wiki/File:A_small_cup_of_coffee.JPG) by Julius Schorzman, CC BY-SA 2.0
- morning-quiet-reading: [Senior person reading a book indoors closeup.jpg](https://commons.wikimedia.org/wiki/File:Senior_person_reading_a_book_indoors_closeup.jpg) by Nenad Stojkovic, CC BY 4.0
- morning-short-run: [Running with a baby jogger (jogging stroller).jpg](https://commons.wikimedia.org/wiki/File:Running_with_a_baby_jogger_(jogging_stroller).jpg) by Amaury Laporte, CC BY 2.0
- morning-snooze-once: [Classic alarm clock 20180513.jpg](https://commons.wikimedia.org/wiki/File:Classic_alarm_clock_20180513.jpg) by Santeri Viinamäki, CC BY-SA 4.0
- morning-sun-on-the-balcony: [Wooden table and chairs on a balcony over the Mekong at sunrise in Don Det Si Phan Don Laos.jpg](https://commons.wikimedia.org/wiki/File:Wooden_table_and_chairs_on_a_balcony_over_the_Mekong_at_sunrise_in_Don_Det_Si_Phan_Don_Laos.jpg) by Basile Morin, CC BY-SA 4.0
- morning-ten-minutes-of-stretching: [Close-up of a woman stretching on a yoga mat.jpg](https://commons.wikimedia.org/wiki/File:Close-up_of_a_woman_stretching_on_a_yoga_mat.jpg) by Shixart1985, CC BY 2.0
- morning-walk-with-the-dog: [Autumn Oak - Broadhall Way - Stevenage.jpg](https://commons.wikimedia.org/wiki/File:Autumn_Oak_-_Broadhall_Way_-_Stevenage.jpg) by Colin, CC BY-SA 3.0
- pet-alligator: [Alligator mississippiensis 113744549.jpg](https://commons.wikimedia.org/wiki/File:Alligator_mississippiensis_113744549.jpg) by Zygy, CC0
- pet-duck: [Male mallard duck 2.jpg](https://commons.wikimedia.org/wiki/File:Male_mallard_duck_2.jpg) by Acarpentier, CC BY 3.0
- pet-fluffy-rabbit: [Lapin blanc.jpg](https://commons.wikimedia.org/wiki/File:Lapin_blanc.jpg) by Fabien1309, CC BY-SA 3.0
- pet-garden-snake: [Coast Garter Snake.jpg](https://commons.wikimedia.org/wiki/File:Coast_Garter_Snake.jpg) by Steve Jurvetson from Menlo Park, USA, CC BY 2.0
- pet-golden-retriever: [Dülmen, Hausdülmen, Golden Retriever -- 2022 -- 5945.jpg](https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Hausd%C3%BClmen,_Golden_Retriever_--_2022_--_5945.jpg) by Dietmar Rabich, CC BY-SA 4.0
- pet-hamster: [Baby Hamster - 2 Weeks Old.jpg](https://commons.wikimedia.org/wiki/File:Baby_Hamster_-_2_Weeks_Old.jpg) by Augustus Binu : flickr : Instagram, CC BY-SA 3.0
- pet-lazy-cat: [Sleeping cat on her back.jpg](https://commons.wikimedia.org/wiki/File:Sleeping_cat_on_her_back.jpg) by Umberto Salvagnin, CC BY 2.0
- pet-mini-pig: [Sus scrofa domesticus, miniature pig, juvenile.jpg](https://commons.wikimedia.org/wiki/File:Sus_scrofa_domesticus,_miniature_pig,_juvenile.jpg) by Johan Spaedtke, CC0
- pet-otter: [LutraCanadensis fullres.jpg](https://commons.wikimedia.org/wiki/File:LutraCanadensis_fullres.jpg) by Dmitry Azovtsev, CC BY-SA 3.0
- pet-owl: [Eurasian eagle-owl (44088).jpg](https://commons.wikimedia.org/wiki/File:Eurasian_eagle-owl_(44088).jpg) by Rhododendrites, CC BY-SA 4.0
- pet-pony: [IcelandicHorseInWinter.jpg](https://commons.wikimedia.org/wiki/File:IcelandicHorseInWinter.jpg) by Andreas Tille, CC BY-SA 3.0
- pet-talking-parrot: [Ara ararauna Luc Viatour.jpg](https://commons.wikimedia.org/wiki/File:Ara_ararauna_Luc_Viatour.jpg) by Luc Viatour, CC BY 2.0
- pet-tortoise: [Tortoise portrait.JPG](https://commons.wikimedia.org/wiki/File:Tortoise_portrait.JPG) by Moise Nicu, CC BY 3.0
- pizza-anchovies: [Anchovy closeup.jpg](https://commons.wikimedia.org/wiki/File:Anchovy_closeup.jpg) by unknown author, Public domain
- pizza-black-olives: [Air Olive 1.JPG](https://commons.wikimedia.org/wiki/File:Air_Olive_1.JPG) by Ввласенко, CC BY-SA 3.0
- pizza-caramelised-onion: [Caramelisation of carrots.jpg](https://commons.wikimedia.org/wiki/File:Caramelisation_of_carrots.jpg) by unknown author, CC BY-SA 2.0
- pizza-crispy-bacon: [And Bacon Strips (5859071628).jpg](https://commons.wikimedia.org/wiki/File:And_Bacon_Strips_(5859071628).jpg) by preston.rhea, CC BY-SA 2.0
- pizza-extra-mozzarella: [Mozzarella cheese.jpg](https://commons.wikimedia.org/wiki/File:Mozzarella_cheese.jpg) by Jon Sullivan, Public domain
- pizza-fresh-basil: [Basil leaves.jpg](https://commons.wikimedia.org/wiki/File:Basil_leaves.jpg) by Paul Goyette, CC BY-SA 2.0
- pizza-hot-honey-drizzle: [Runny hunny.jpg](https://commons.wikimedia.org/wiki/File:Runny_hunny.jpg) by Scott Bauer, USDA ARS, Public domain
- pizza-mushrooms: [Edible fungi in basket 2012 G1.jpg](https://commons.wikimedia.org/wiki/File:Edible_fungi_in_basket_2012_G1.jpg) by George Chernilevsky, Public domain
- pizza-pineapple: [കൈതച്ചക്ക.jpg](https://commons.wikimedia.org/wiki/File:%E0%B4%95%E0%B5%88%E0%B4%A4%E0%B4%9A%E0%B5%8D%E0%B4%9A%E0%B4%95%E0%B5%8D%E0%B4%95.jpg) by Suniltg at Malayalam Wikipedia, CC BY 3.0
- pizza-roasted-garlic: [Roasted garlic toast.jpg](https://commons.wikimedia.org/wiki/File:Roasted_garlic_toast.jpg) by Fumikas Sagisavas, CC0
- pizza-san-marzano-sauce: [Fresh Tomato Sauce (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Fresh_Tomato_Sauce_(Unsplash).jpg) by Dennis Klein klein2, CC0
- pizza-sweetcorn: [VegCorn.jpg](https://commons.wikimedia.org/wiki/File:VegCorn.jpg) by The original Uploader was wstoakLL at English Wikipedia, Public domain
- startup-fancy-office: [Modern office development in the Zabłocie district, 2026, Kraków, Poland.jpg](https://commons.wikimedia.org/wiki/File:Modern_office_development_in_the_Zab%C5%82ocie_district,_2026,_Krak%C3%B3w,_Poland.jpg) by Igor123121, CC BY 4.0
- startup-free-coffee-machine: [Coffee machine 2022.jpg](https://commons.wikimedia.org/wiki/File:Coffee_machine_2022.jpg) by Abdulla Al Muhairi, CC0
- startup-great-engineer: [Alper Koçer.jpg](https://commons.wikimedia.org/wiki/File:Alper_Ko%C3%A7er.jpg) by Alper Koçer, CC BY-SA 4.0
- startup-sharp-designer: [Logo designer using pen and paper.jpg](https://commons.wikimedia.org/wiki/File:Logo_designer_using_pen_and_paper.jpg) by Claireneon, CC BY-SA 4.0
- trip-camping-by-a-lake: [Charles William Jefferys - In the YMCA Tent at the Camp, Niagara on the Lake (CWM 19710261-0207).jpeg](https://commons.wikimedia.org/wiki/File:Charles_William_Jefferys_-_In_the_YMCA_Tent_at_the_Camp,_Niagara_on_the_Lake_(CWM_19710261-0207).jpeg) by Charles William Jefferys, Public domain
- trip-iceland-road-trip: [Cap Vestrahorn from Vikurfjall Ring Road.JPG](https://commons.wikimedia.org/wiki/File:Cap_Vestrahorn_from_Vikurfjall_Ring_Road.JPG) by Borvan53, CC BY-SA 3.0
- trip-kyoto-temple-week: [Sunlight through clouds and view of Ginkaku-ji Temple from above, Kyoto, Japan.jpg](https://commons.wikimedia.org/wiki/File:Sunlight_through_clouds_and_view_of_Ginkaku-ji_Temple_from_above,_Kyoto,_Japan.jpg) by Basile Morin, CC BY-SA 4.0
- trip-layover-at-a-mall: [Berlin Brandenburg Airport Terminal 1.jpg](https://commons.wikimedia.org/wiki/File:Berlin_Brandenburg_Airport_Terminal_1.jpg) by Arne Müseler, CC BY-SA 3.0 de
- trip-maldives-overwater-villa: [Rock breakwater and overwater bungalows on a white beach, Maldives (DSC05427).jpg](https://commons.wikimedia.org/wiki/File:Rock_breakwater_and_overwater_bungalows_on_a_white_beach,_Maldives_(DSC05427).jpg) by Tetiana Stepanets, CC BY-SA 4.0
- trip-new-york-in-winter: [Battery Park City New York January 2018 002.jpg](https://commons.wikimedia.org/wiki/File:Battery_Park_City_New_York_January_2018_002.jpg) by King of Hearts, CC BY-SA 4.0
- trip-paris-in-spring: [Paris - The Eiffel Tower in spring - 2307.jpg](https://commons.wikimedia.org/wiki/File:Paris_-_The_Eiffel_Tower_in_spring_-_2307.jpg) by Jorge Royan, CC BY-SA 3.0
- trip-staycation: [Reception lounge at Amantaka luxury Resort & Hotel at blue hour in Luang Prabang Laos.jpg](https://commons.wikimedia.org/wiki/File:Reception_lounge_at_Amantaka_luxury_Resort_%26_Hotel_at_blue_hour_in_Luang_Prabang_Laos.jpg) by Basile Morin, CC BY-SA 4.0
- trip-swiss-alps-cabin: [Champéry Principal Street Valais Alps of Switzerland.jpg](https://commons.wikimedia.org/wiki/File:Champ%C3%A9ry_Principal_Street_Valais_Alps_of_Switzerland.jpg) by Snapshots Of  The Past, CC BY-SA 2.0
- trip-theme-park-trip: [Roller coaster, MandDs Theme Park, Strathclyde Country Park - geograph.org.uk - 1027304.jpg](https://commons.wikimedia.org/wiki/File:Roller_coaster,_MandDs_Theme_Park,_Strathclyde_Country_Park_-_geograph.org.uk_-_1027304.jpg) by Mike Pennington, CC BY-SA 2.0
- trip-week-long-cruise: [Cruise ship in the Port of Nagasaki, 20240814 0829 3199.jpg](https://commons.wikimedia.org/wiki/File:Cruise_ship_in_the_Port_of_Nagasaki,_20240814_0829_3199.jpg) by Jakub Hałun, CC BY 4.0
- wardrobe-cargo-shorts: [Cargo shorts.jpg](https://commons.wikimedia.org/wiki/File:Cargo_shorts.jpg) by Punker1999, CC0
- wardrobe-comfy-white-sneakers: [Converse Jack Purcell sneakers on white canvas.jpg](https://commons.wikimedia.org/wiki/File:Converse_Jack_Purcell_sneakers_on_white_canvas.jpg) by Mizael Contreras, CC BY-SA 4.0
- wardrobe-flip-flops: [Flip Flops on feet.jpg](https://commons.wikimedia.org/wiki/File:Flip_Flops_on_feet.jpg) by Dandro08, CC BY-SA 4.0
- wardrobe-leather-jacket: [Black worn leather jacket detail 1.jpg](https://commons.wikimedia.org/wiki/File:Black_worn_leather_jacket_detail_1.jpg) by W.carter, CC0
- wardrobe-lucky-cap: [Baseball cap.png](https://commons.wikimedia.org/wiki/File:Baseball_cap.png) by Original photograph by TexasRebelDerivative version by Renee, CC BY 4.0
- wardrobe-perfect-fit-jeans: [Max Giesinger - 2021-09-12 - Mannheim - Sven Mandel - 1D X MK II - 0229 - B70I3683 (re-developed).jpg](https://commons.wikimedia.org/wiki/File:Max_Giesinger_-_2021-09-12_-_Mannheim_-_Sven_Mandel_-_1D_X_MK_II_-_0229_-_B70I3683_(re-developed).jpg) by Original:  Sven Mandel
Derivative work:  Radomianin, CC BY-SA 4.0
- wardrobe-plain-black-tee: [Yerevan armenia black t-shirt.webp](https://commons.wikimedia.org/wiki/File:Yerevan_armenia_black_t-shirt.webp) by Schwittshot, CC0
- wardrobe-sunglasses: [2 الحداد.jpg](https://commons.wikimedia.org/wiki/File:2_%D8%A7%D9%84%D8%AD%D8%AF%D8%A7%D8%AF.jpg) by Sofiane mohammed amri, CC BY-SA 4.0
- wardrobe-top-hat: [Constantin Hansen, Et selskab af danske kunstnere i Rom, 1837, KMS3236, SMK.jpg](https://commons.wikimedia.org/wiki/File:Constantin_Hansen,_Et_selskab_af_danske_kunstnere_i_Rom,_1837,_KMS3236,_SMK.jpg) by Constantin Hansen, CC0
- wardrobe-tracksuit: [Tracksuit pants (AM 2017.66.26-15).jpg](https://commons.wikimedia.org/wiki/File:Tracksuit_pants_(AM_2017.66.26-15).jpg) by Adidas, CC BY 4.0
- wardrobe-waterproof-boots: [Old friends.jpg](https://commons.wikimedia.org/wiki/File:Old_friends.jpg) by Herbythyme, CC BY-SA 4.0
- wardrobe-wool-scarf: [Dura-Europos archival photograph, YUAG negative number 1933'510c-a~01 -object-id-3285.jpg](https://commons.wikimedia.org/wiki/File:Dura-Europos_archival_photograph,_YUAG_negative_number_1933%27510c-a~01_-object-id-3285.jpg) by anonymous, CC0
- wedding-amazing-food: [A wedding banquet in buffet style.jpg](https://commons.wikimedia.org/wiki/File:A_wedding_banquet_in_buffet_style.jpg) by Pauloleong2002, CC BY-SA 4.0
- wedding-castle-venue: [Schloss Neuschwanstein 2013.jpg](https://commons.wikimedia.org/wiki/File:Schloss_Neuschwanstein_2013.jpg) by Thomas Wolf, www.foto-tw.de, CC BY-SA 3.0 de
- wedding-drone-video: [2019-07-31-Lough Hyne-0828.jpg](https://commons.wikimedia.org/wiki/File:2019-07-31-Lough_Hyne-0828.jpg) by Superbass, CC BY-SA 4.0
- wedding-fireworks-finale: [Фейерверк в морском порту Сочи 9 мая 2015 года.jpg](https://commons.wikimedia.org/wiki/File:%D0%A4%D0%B5%D0%B9%D0%B5%D1%80%D0%B2%D0%B5%D1%80%D0%BA_%D0%B2_%D0%BC%D0%BE%D1%80%D1%81%D0%BA%D0%BE%D0%BC_%D0%BF%D0%BE%D1%80%D1%82%D1%83_%D0%A1%D0%BE%D1%87%D0%B8_9_%D0%BC%D0%B0%D1%8F_2015_%D0%B3%D0%BE%D0%B4%D0%B0.jpg) by Илья Бунин, CC BY-SA 4.0
- wedding-great-photographer: [Female Russian photographer with the Antonov An-225 overhead.jpg](https://commons.wikimedia.org/wiki/File:Female_Russian_photographer_with_the_Antonov_An-225_overhead.jpg) by Dmitry Terekhov from Odintsovo, Russian Federation, CC BY-SA 2.0
- wedding-live-band: [James Hetfield with Metallica -- 7 October 2004.jpg](https://commons.wikimedia.org/wiki/File:James_Hetfield_with_Metallica_--_7_October_2004.jpg) by DallasFletcher, CC BY-SA 4.0
- wedding-open-bar: [Bartender at Sylvarum cocktail bar, Alicante.jpg](https://commons.wikimedia.org/wiki/File:Bartender_at_Sylvarum_cocktail_bar,_Alicante.jpg) by Kartoman, CC0
- wedding-plated-dessert-course: [Dessert Plate MET 66654.jpg](https://commons.wikimedia.org/wiki/File:Dessert_Plate_MET_66654.jpg) by Bow Porcelain Factory, CC0
- wedding-wildflower-arches: [Abingdon OurLady&StEdmund SouthPorch.jpg](https://commons.wikimedia.org/wiki/File:Abingdon_OurLady%26StEdmund_SouthPorch.jpg) by Motacilla, CC BY-SA 4.0
- weekend-bakery-trip: [Bread Ahead Vanilla Doughnuts.jpg](https://commons.wikimedia.org/wiki/File:Bread_Ahead_Vanilla_Doughnuts.jpg) by Catherine Sharman, CC BY 2.0
- weekend-board-game-night: [Board game pieces.jpg](https://commons.wikimedia.org/wiki/File:Board_game_pieces.jpg) by Mshuang2, CC0
- weekend-call-an-old-friend: [Telephone in the Botanical Garden of Sao Paulo.jpg](https://commons.wikimedia.org/wiki/File:Telephone_in_the_Botanical_Garden_of_Sao_Paulo.jpg) by Wilfredo Rodríguez (Wilfredor), CC0
- weekend-day-hike: [Landscape during Laugavegur hiking trail 2-CA reduced.jpg](https://commons.wikimedia.org/wiki/File:Landscape_during_Laugavegur_hiking_trail_2-CA_reduced.jpg) by Chmee2/Valtameri, CC BY 3.0
- weekend-game-marathon: [Xbox-360-Wireless-Controller-White.jpg](https://commons.wikimedia.org/wiki/File:Xbox-360-Wireless-Controller-White.jpg) by Evan-Amos, Public domain
- weekend-long-bath: [Bathtub of Khan Pool Suite in Amantaka luxury Resort & Hotel in Luang Prabang Laos.jpg](https://commons.wikimedia.org/wiki/File:Bathtub_of_Khan_Pool_Suite_in_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg) by Basile Morin, CC BY-SA 4.0
- weekend-movie-night: [Popcorn for movie night.jpg](https://commons.wikimedia.org/wiki/File:Popcorn_for_movie_night.jpg) by Lauren Stephan, CC BY-SA 4.0
- weekend-read-a-book-outdoors: [Me reading a book on a park.jpg](https://commons.wikimedia.org/wiki/File:Me_reading_a_book_on_a_park.jpg) by Anne C, CC BY 4.0
- weekend-sleep-until-noon: [Mother and newborn sleeping on a bamboo bed near a campfire in a house in Don Det Laos.jpg](https://commons.wikimedia.org/wiki/File:Mother_and_newborn_sleeping_on_a_bamboo_bed_near_a_campfire_in_a_house_in_Don_Det_Laos.jpg) by Basile Morin, CC BY-SA 4.0
- weekend-slow-home-cooked-lunch: [Home cooked meal with a beverage.jpg](https://commons.wikimedia.org/wiki/File:Home_cooked_meal_with_a_beverage.jpg) by Midget Skeeter, CC BY-SA 4.0

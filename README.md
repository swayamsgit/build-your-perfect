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

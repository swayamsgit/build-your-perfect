export type Mode = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  ink: string;
  tagline: string;
  items: Item[];
};
export type Item = { id: string; emoji: string; name: string; score: number };

type Raw = [id: string, name: string, emoji: string, color: string, ink: string, tagline: string, body: string];

const RAW: Raw[] = [
  ['house', 'House', '🏠', '#f2c14e', '#2b1d00', 'Five features. One mortgage-free dream.',
`🏊|Rooftop infinity pool|91
🔥|Fireplace nook|78
🍳|Chef kitchen|88
🛋️|Sunken living room|72
📚|Library with ladder|80
🎬|Home cinema|85
🌳|Treehouse office|69
🛁|Heated bathroom floors|83
🚪|Secret door|60
🧺|Laundry on the 1st floor|74
🐊|Moat|35
🪩|Disco basement|52
🛗|Elevator for no reason|41
🌅|Balcony with sunset view|93`],
  ['meal', 'Forever Meal', '🍜', '#e4572e', '#fff4ea', 'Five foods. Every single day. Forever.',
`🍕|Margherita pizza|90
🍚|Steamed rice|82
🥑|Avocado|70
🍗|Roast chicken|86
🍫|Dark chocolate|68
🍜|Ramen|92
🥔|Potatoes, any form|88
🧀|Cheese|84
🍌|Bananas|60
🥦|Broccoli|55
🍣|Salmon|77
🌮|Tacos|89
🥚|Eggs|87
🥬|Plain lettuce|22`],
  ['car', 'Garage', '🚗', '#3a86ff', '#ffffff', 'Park five. Insurance not included.',
`🏎️|Sports coupe|82
🚙|Reliable hatchback|79
🛻|Pickup truck|76
🚐|Camper van|85
⚡|Electric sedan|83
🏍️|Motorbike|66
🚌|School bus|40
🛺|Auto-rickshaw|45
🚜|Tractor|48
🛴|Kick scooter|38
🚓|Used police car|52
🚤|Speedboat|74
🚁|Helicopter|93
🛞|Four spare tyres|58`],
  ['wardrobe', 'Wardrobe', '👕', '#b5179e', '#fff0fb', 'Five pieces. This is your whole closet.',
`👖|Perfect-fit jeans|90
🧥|Leather jacket|84
👟|Comfy white sneakers|92
🧣|Wool scarf|52
🩳|Cargo shorts|57
🧦|Good socks|80
🥾|Waterproof boots|78
🕶️|Sunglasses|66
🎩|Top hat|18
👕|Plain black tee|86
🧤|Mismatched gloves|24
🥋|Tracksuit|60
🩴|Flip-flops|50
🧢|Lucky cap|63`],
  ['power', 'Superpower Set', '⚡', '#7209b7', '#f6e8ff', 'Five powers. The universe is watching.',
`🕰️|Stop time|96
🪽|Flight|90
👁️|Read minds|70
🫥|Invisibility|78
🩹|Instant healing|88
🌀|Teleportation|94
🐦|Talk to birds|20
🧊|Ice hands|44
💪|Super strength|74
🧠|Perfect memory|82
🌡️|Never feel too hot|40
🪞|Clone yourself|86
🍟|Summon fries|30
🌊|Breathe underwater|58`],
  ['pet', 'Pet Crew', '🐕', '#2a9d8f', '#ecfffb', 'Five companions. One very loud apartment.',
`🐕|Golden retriever|94
🐈|Lazy cat|85
🐇|Fluffy rabbit|68
🦜|Talking parrot|62
🐢|Tortoise|56
🐹|Hamster|40
🦉|Owl|50
🐴|Pony|75
🐍|Garden snake|34
🐖|Mini pig|72
🦆|Duck|66
🐟|Single goldfish|30
🦦|Otter|88
🐊|Alligator|28`],
  ['trip', 'Vacation', '🏝️', '#00b4d8', '#00232e', 'Five stops. Seven days. Go.',
`🗼|Paris in spring|82
🏔️|Swiss alps cabin|90
🏖️|Maldives overwater villa|94
🏯|Kyoto temple week|88
🎡|Theme park trip|70
⛺|Camping by a lake|72
🚢|Week-long cruise|76
🏙️|Layover at a mall|18
🛶|Amazon river tour|66
🌋|Iceland road trip|89
🏜️|Desert camp stargazing|71
🛌|Staycation|42
🗽|New York in winter|80
🏕️|Camp at a crowded car park|20`],
  ['desk', 'Battlestation', '🖥️', '#06d6a0', '#00261c', 'Five upgrades. Zero cable mess (hopefully).',
`🖥️|Ultrawide monitor|88
⌨️|Mechanical keyboard|80
🪑|Ergonomic chair|93
🖱️|Precision mouse|76
🎧|Noise-cancelling headphones|90
💡|Warm desk lamp|66
🔌|Surge protector|58
🪴|Desk plant|48
📡|Fibre internet|96
🧊|Cooling pad|35
🕹️|Light-up RGB strip|44
💾|Old floppy drive|14
🪟|Standing desk|82
☕|Cup warmer|40`],
  ['morning', 'Morning', '☀️', '#ff9e00', '#2d1a00', 'Five rituals. Mornings stay undefeated.',
`☕|Perfect coffee|90
🛏️|Snooze, once|60
🚿|Hot shower|88
🏃|Short run|70
📰|Quiet reading|58
🥞|Pancake breakfast|84
🧘|Ten minutes of stretching|66
🎶|Good playlist|78
📱|Doomscrolling|15
🌤️|Sun on the balcony|80
🐕|Walk with the dog|86
📋|Check email first|22
🥣|Cereal|56
🧃|Fresh juice|62`],
  ['bunker', 'Apocalypse Bunker', '☢️', '#6c757d', '#ffffff', 'Five supplies. The world ended at lunch.',
`💧|Water filter|96
🥫|Canned food crate|90
🔦|Hand-crank torch|74
📻|Emergency radio|70
🩺|First aid kit|88
🔥|Matches and a lighter|80
🪓|Axe|64
🧭|Compass and map|56
🎸|Acoustic guitar|34
🧸|Teddy bear|20
🔋|Solar charger|76
🚽|Toilet paper, 40 rolls|82
🕶️|Cool sunglasses|12
🏹|Bow and arrows|50`],
  ['island', 'Island Kit', '🏝️', '#43aa8b', '#02261c', 'Five items on a deserted island. No wifi.',
`🔪|Sharp knife|92
🧴|Sunscreen|66
🪢|Strong rope|84
🥥|Coconut peeler|40
🔥|Fire starter|94
🛶|Inflatable raft|88
🎣|Fishing line|82
📖|One long book|44
🪞|Signal mirror|78
⛺|Tarp|86
📱|Phone, no signal|10
🧂|Salt|58
🎾|Volleyball named Dave|28
🥤|Water bottle|90`],
  ['band', 'Band', '🎸', '#d00000', '#ffffff', 'Five members. One tour bus. Zero egos.',
`🎤|Powerhouse vocalist|92
🎸|Lead guitarist|88
🥁|Tight drummer|90
🎹|Synth wizard|76
🎷|Saxophonist|60
🎻|Violinist|54
🪕|Banjo player|34
🎺|Trumpet|50
🪗|Accordion|26
🎚️|Sound engineer|84
🧑‍🎤|Charismatic frontperson|82
🧑‍💼|Honest manager|70
🔔|Cowbell guy|38
🥁|Drum machine|45`],
  ['weekend', 'Weekend', '🛋️', '#ff6b9d', '#2a0014', 'Five plans. Two days. No alarms.',
`😴|Sleep until noon|86
🥘|Slow home-cooked lunch|80
🎮|Game marathon|68
🏞️|Day hike|82
🎬|Movie night|78
📚|Read a book outdoors|64
🧹|Deep clean the flat|14
📞|Call an old friend|72
🛍️|Window shopping|40
🏓|Sport with friends|79
🛁|Long bath|60
💼|Catch up on work|8
🍰|Bakery trip|74
🎲|Board game night|70`],
  ['dessert', 'Dessert Table', '🍰', '#ff8fab', '#3a0016', 'Five sweets. Sugar crash sold separately.',
`🍨|Vanilla ice cream|90
🍫|Chocolate cake|92
🥧|Warm apple pie|86
🍪|Fresh cookies|88
🍮|Crème caramel|66
🍩|Doughnut|74
🧁|Cupcake|68
🍡|Mochi|64
🍬|Hard candy|32
🍓|Fruit salad|50
🥜|Fruitcake|12
🍧|Shaved ice|58
🥐|Chocolate croissant|82
🧇|Waffle|76`],
  ['pizza', 'Pizza', '🍕', '#fb8500', '#2a1500', 'Five toppings. Every slice. Forever.',
`🧀|Extra mozzarella|93
🍄|Mushrooms|74
🌶️|Pepperoni|90
🌿|Fresh basil|78
🧅|Caramelised onion|64
🥓|Crispy bacon|82
🫒|Black olives|58
🍍|Pineapple|50
🐟|Anchovies|30
🌽|Sweetcorn|52
🧄|Roasted garlic|70
🍅|San Marzano sauce|88
🥬|Raw kale|14
🍯|Hot honey drizzle|80`],
  ['crew', 'Heist Crew', '🕶️', '#212529', '#f8f9fa', 'Five specialists. One very big vault.',
`🧠|The mastermind|92
🔓|Lockpick|86
💻|Hacker|90
🚗|Getaway driver|88
🎭|Master of disguise|70
💪|Muscle|62
🧗|Climber|66
🧪|Demolitions expert|74
🐈|Distraction cat|30
🧑‍🍳|The cook|20
🕵️|Inside man|80
🧙|Magician|44
📞|Guy on the phone|54
🍀|Lucky one|58`],
  ['lair', 'Villain Lair', '🌋', '#9d0208', '#fff1e6', 'Five features. World domination, finally.',
`🌋|Volcano base|82
🦈|Shark tank|60
🪑|Spinning chair|50
🛰️|Orbital laser|94
🤖|Robot butler|85
🕳️|Trapdoor hallway|66
📡|Global surveillance wall|78
🐈|White fluffy cat|58
🧪|Evil lab|88
🚪|Hidden elevator|72
🎻|Dramatic organ|36
🔔|Doorbell that says hello|12
🚀|Escape rocket|90
🧊|Freeze ray|74`],
  ['wedding', 'Wedding', '💒', '#f4acb7', '#3a0b1a', 'Five touches. Everyone cries (happily).',
`🎶|Live band|88
🍰|Amazing food|94
📸|Great photographer|86
💐|Wildflower arches|66
🥂|Open bar|82
🏰|Castle venue|78
🕊️|Release doves|24
🎆|Fireworks finale|72
🧑‍🎤|Uncle's karaoke|30
🌦️|Rain plan|60
🪑|Comfy chairs|74
🍽️|Plated dessert course|58
📹|Drone video|52
💍|Right person|99`],
  ['startup', 'Startup', '🚀', '#4361ee', '#f0f3ff', 'Five assets. Zero funding. Ship it.',
`💡|A real customer problem|96
👩‍💻|Great engineer|92
🎨|Sharp designer|82
💵|Six months runway|88
🤝|Honest co-founder|90
🏢|Fancy office|30
📣|Loud launch video|56
📈|Fake growth chart|10
☕|Free coffee machine|44
🧑‍⚖️|Good lawyer|64
🌐|Clean domain name|60
🐕|Office dog|48
🧾|Accountant|68
🪧|Branded hoodies|36`],
  ['party', 'Fantasy Party', '🛡️', '#6a4c93', '#f6efff', 'Five heroes. One dragon. Good luck.',
`🛡️|Knight|80
🧙|Wizard|92
🏹|Ranger|84
🗡️|Rogue|76
⛑️|Healer|94
🐉|Pet dragon|98
🧝|Bard|58
🪓|Barbarian|70
🧌|Friendly troll|50
🧑‍🌾|Farmer|22
📜|Scribe|34
🐇|Cursed rabbit|18
🍺|Dwarf blacksmith|72
🔮|Fortune teller|46`],
];

const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const MODES: Mode[] = RAW.map(([id, name, emoji, color, ink, tagline, body]) => ({
  id,
  name,
  emoji,
  color,
  ink,
  tagline,
  items: body.split('\n').map((line, i) => {
    const [e, n, s] = line.split('|');
    return { id: `${id}-${i}-${slug(n ?? '')}`, emoji: e ?? '', name: n ?? '', score: Number(s) };
  }),
}));

export const tierOf = (score: number): 'S' | 'A' | 'B' | 'C' | 'D' =>
  score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : score >= 30 ? 'C' : 'D';

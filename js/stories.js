/* SNUGGAROOS — the characters' backstories, shown on story.html?who=<id>.
   Edit the words here. Each character has:
     tag     the line under the name        quote   something they'd say
     story   the backstory, one string per paragraph
     facts   [emoji, label, text]          game    the game the button opens */
(() => {
  const PLAY = {
    dream: ["dream-maker.html", "Make a dream together 💭"],
    peekaboo: ["peekaboo.html", "Play Peek-a-Boo 🫧"],
    midnight: ["midnight-mischief.html", "Play Midnight Mischief 🌙"],
  };

  const CHARACTERS = [
    {
      id: "baby-blanky", name: "Baby Blanky", w: 560, h: 645, glow: "rgba(255,205,150,.5)", game: "dream",
      alt: "Baby Blanky, a sleepy pastel Snuggaroo wrapped in a heap of soft blankets",
      tag: "The ultimate comfort creature",
      quote: "There's always room for one more under here.",
      story: [
        "On the very first night in the Pillow Patch, a chilly little breeze came over the hills. Everyone shivered. Everyone except one small, sleepy Snuggaroo, rolled up in a blanket like a burrito.",
        "“Come in,” said Baby Blanky, lifting up one corner. In came Peek. In came Boo. In came Snack Attack, with crumbs. The blanket should have been much too small, but every time somebody new snuggled in, it grew a little bit bigger.",
        "That's when Baby Blanky reached into the pouch and found another blanket. And another. And another! There was a fluffy one for cold toes, a heavy one for wobbly days, and a tiny one just the right size for a worry.",
        "Nobody has ever found the bottom of that pouch. Baby Blanky isn't in a hurry to look, because looking would mean getting out of bed.",
      ],
      facts: [["👝", "In the pouch", "Endless soft blankets"], ["💛", "Loves", "Group cuddles and slow mornings"], ["😴", "Falls asleep", "Almost instantly, usually mid-hug"]],
    },
    {
      id: "snack-attack", name: "Snack Attack", w: 560, h: 856, glow: "rgba(255,150,80,.5)", game: "dream",
      alt: "Snack Attack, an orange Snuggaroo mid-bite with a cookie, a cupcake and a pouch overflowing with treats",
      tag: "Always mid-bite, always a little bit chaotic",
      quote: "I'm not hungry. I'm just… *munch* …checking!",
      story: [
        "One night, the whole Pillow Patch woke up to a terrible noise. GRRRRUMBLE! Was it thunder? Was it a monster? They followed the sound over three pillow hills and found… Snack Attack's tummy.",
        "“Sorry,” said Snack Attack. “I skipped second supper.” Then out of the pouch came a cookie, then a cupcake, then a whole bowl of popcorn, and the scary night turned into the very first Midnight Picnic.",
        "Ever since, Snack Attack has kept the pouch packed with every snack you could ever want. It's a messy system. There was once a missing sandwich that turned out to be a hat.",
        "But here's the secret: Snack Attack always saves the last bite for somebody else. Well… nearly always. The last waffle belongs to whoever gets there first, and Zippy is very, very fast.",
      ],
      facts: [["👝", "In the pouch", "Every snack you could ever want"], ["💛", "Loves", "Midnight Picnics and sharing (mostly)"], ["🧇", "Best friend and rival", "Zippy, in the Great Waffle Race"]],
    },
    {
      id: "peek", name: "Peek", w: 560, h: 1009, glow: "rgba(190,150,255,.5)", game: "peekaboo",
      alt: "Peek, a lavender Snuggaroo peering shyly over a little pillow, with a telescope and a tiny bunny in the pouch",
      tag: "Shy, curious and always watching",
      quote: "Psst… I saw that.",
      story: [
        "When Peek first came to the Pillow Patch, nobody knew. Peek was hiding behind a pillow, and stayed there for three whole days, just watching.",
        "From behind that pillow, Peek noticed everything. Which hill the moon likes best. Where Boo hides the bubbles. And one evening, a tiny stuffed bunny, lost and all alone in the tall blankets, that everyone else had walked right past.",
        "Peek tiptoed out to rescue it. “You found Bunny!” cheered the others. And they weren't scary at all. They were lovely.",
        "Now Bunny rides in Peek's pouch, next to a telescope for seeing far-away things. Peek still feels shy sometimes, and that's all right. Quiet friends notice the things that loud friends miss.",
      ],
      facts: [["👝", "In the pouch", "A telescope and a tiny stuffed bunny"], ["💛", "Loves", "Secrets, stars and good hiding places"], ["🫧", "Always looking for", "Boo, who is always hiding"]],
    },
    {
      id: "story-roary", name: "Story Roary", w: 560, h: 752, glow: "rgba(110,215,255,.45)", game: "dream",
      alt: "Story Roary, a sky-blue Snuggaroo holding open a storybook with castles and dragons spilling out",
      tag: "One book, 47 adventures",
      quote: "That reminds me of a story! Everything reminds me of a story.",
      story: [
        "Once upon a time (that's how Story Roary likes to start), a little blue Snuggaroo found a dusty old scroll tucked inside a pillowcase. It was completely blank.",
        "“What a shame,” said Story Roary. “I wonder what it was about. Maybe a dragon.” And a dragon appeared on the page! “A dragon who's scared of the dark?” And the dragon lit a tiny lantern.",
        "Story Roary read until the moon went down, and the scroll never ran out. Every time it was rolled up and opened again, there was a brand-new adventure inside.",
        "Story Roary used to ROAR the exciting parts, until the night it woke up the entire Pillow Patch. Now the roars are whisper-roars. They sound like this: *roar*.",
      ],
      facts: [["👝", "In the pouch", "A magical scroll with new stories every time"], ["💛", "Loves", "Dragons, castles and “just one more chapter”"], ["📖", "Adventures so far", "47. No, wait, 48!"]],
    },
    {
      id: "jumpin-jammies", name: "Jumpin Jammies", w: 560, h: 897, glow: "rgba(180,255,100,.4)", game: "dream",
      alt: "Jumpin Jammies, a lime-green Snuggaroo leaping off a little moon-and-star trampoline",
      tag: "Boing! Boing! Boing! …zzz",
      quote: "I'm not even tir— zzzzz.",
      story: [
        "Most Snuggaroos walked into the Pillow Patch. Jumpin Jammies bounced in, went straight over the top, and had to bounce all the way back.",
        "With so many pillows to jump on, it was the best place in the universe! Jumpin Jammies bounced at breakfast. Jumpin Jammies bounced at bathtime (very splashy). Jumpin Jammies wanted to bounce high enough to touch the moon.",
        "So one night, out came the mini trampoline. Boing! Over the pillows. Boing! Over the trees. BOING! Right up to the moon, close enough to give it a tiny pat. “Goodnight, Moon,” said Jumpin Jammies, with a great big yawn.",
        "The others looked up and saw something floating softly back down, fast asleep. Baby Blanky held out a blanket and caught Jumpin Jammies just in time. It's happened every night since.",
      ],
      facts: [["👝", "In the pouch", "A mini trampoline with a moon and star design"], ["💛", "Loves", "Bouncing, dancing and more bouncing"], ["😴", "Falls asleep", "In the middle of a jump"]],
    },
    {
      id: "nighty-light", name: "Nighty Light", w: 560, h: 803, glow: "rgba(150,175,255,.5)", game: "midnight",
      alt: "Nighty Light, a calm periwinkle Snuggaroo holding up a glowing star, with more stars in the pouch",
      tag: "The calm at the end of the day",
      quote: "Breathe in… and out. There. Isn't that better?",
      story: [
        "Long ago, the nights in the Pillow Patch were very, very dark. One evening a little star got sleepy, slipped out of the sky, and landed with a soft *plip* right beside Nighty Light.",
        "The star was frightened, so Nighty Light held it gently and hummed until it stopped trembling. And as it grew calm, it began to glow.",
        "“Would you like to go home?” asked Nighty Light. The star thought about it. The pouch was warm, and the humming was nice. It decided to stay for a while, and the next night it brought its friends.",
        "Now Nighty Light walks through the Pillow Patch at bedtime and leaves a star beside anybody who needs one. Even the Bed Heads settle down for Nighty Light… in the end.",
      ],
      facts: [["👝", "In the pouch", "Glowing stars pulled straight from the sky"], ["💛", "Loves", "Quiet walks, humming and slow breaths"], ["⭐", "Special talent", "Getting the Bed Heads back to bed"]],
    },
    {
      id: "boo", name: "Boo", w: 560, h: 687, glow: "rgba(255,120,200,.48)", game: "peekaboo",
      alt: "Boo, a pink Snuggaroo blowing a big bubble that says BOO",
      tag: "The sweetest little prankster",
      quote: "Hee hee… wait for it… BOO!",
      story: [
        "Boo used to be scared of surprises. A creaky door? Eek! A falling leaf? Eek! Even Boo's own sneeze was a bit much.",
        "Then one day Boo was blowing bubbles, and a really big one wobbled, stretched, and popped. “BOO!” it said. Boo jumped! And then Boo laughed, and laughed, and laughed. The surprise wasn't scary at all. It was funny!",
        "So Boo blew another one for Peek, who jumped, then giggled. And one for Story Roary, who whisper-roared. Soon the whole Pillow Patch was rolling about laughing.",
        "That's why Boo loves a good BOO Bubble. But Boo has one rule: a prank is only finished when everybody's laughing. And if somebody isn't, Boo has a hug ready instead.",
      ],
      facts: [["👝", "In the pouch", "Endless bubble solution"], ["💛", "Loves", "Giggles, hiding and jumping out"], ["🤝", "Partners in pranks", "Zap and Zippy"]],
    },
    {
      id: "zap", name: "Zap", w: 560, h: 900, glow: "rgba(255,140,130,.5)", game: "midnight", bedHead: true,
      alt: "Zap, a fluffy coral-pink Bed Head with wild hair, a lavender hair curler and heart pyjamas, grinning",
      tag: "The Bed Head with a plan",
      quote: "Shhh… it's a surprise!",
      story: [
        "Under the biggest bed in the Pillow Patch, past the dust bunnies and one lost slipper, there's a secret headquarters. On the wall is a map. On the map is a plan. And it was all drawn by Zap.",
        "One bedtime, Zap was lying wide awake while everyone else snored. “It's so quiet,” thought Zap. “Somebody ought to do something about that.” So Zap swapped all the slippers, left ones for right ones.",
        "In the morning, everybody waddled about like ducks, and laughed so hard they forgot to be grumpy. Zap was delighted. The Bed Heads were in business!",
        "As for the hair curler, nobody knows how it got there. Not even Zap. It was probably part of a plan.",
      ],
      facts: [["🗺️", "Keeps under the bed", "Maps, plans and one sock from every pair"], ["💛", "Loves", "Secrets, schemes and tiptoeing"], ["🙈", "Can never sneak past", "Peek"]],
    },
    {
      id: "zippy", name: "Zippy", w: 560, h: 880, glow: "rgba(70,220,210,.45)", game: "midnight", bedHead: true,
      alt: "Zippy, a fluffy teal Bed Head with zig-zag hair and lightning-bolt pyjamas, grinning",
      tag: "The fastest fluff in the Pillow Patch",
      quote: "Zip zip zoom! Who wants waffles?",
      story: [
        "Zippy wasn't always this fast. Zippy used to be the slowest fluff in the whole Pillow Patch, always last to breakfast, when there was nothing left but the syrup.",
        "Then one morning, the smell of warm waffles came floating under the bed. Zippy's nose twitched. Zippy's toes tingled. Zippy's fur stood straight up, and ZOOM! Zippy was first in line, with smoking slippers and a waffle in each hand.",
        "The fur never went back down, and Zippy never slowed down either. When Zap needed somebody quick for a midnight plan, there was only one fluff for the job.",
        "There's just one little problem with having Zippy on a secret mission. You can always tell who did it. Just follow the crumbs.",
      ],
      facts: [["🧇", "Always carrying", "A waffle for the road"], ["💛", "Loves", "Racing, zooming and breakfast at midnight"], ["⚡", "The only one who can keep up", "Jumpin Jammies"]],
    },
  ];

  const who = new URLSearchParams(location.search).get("who");
  const index = CHARACTERS.findIndex((c) => c.id === who);
  if (index < 0) { location.replace("characters.html"); return; }
  const c = CHARACTERS[index];
  const img = (ch) => `images/characters/web/${ch.id}.webp`;
  const em = (text) => text.replace(/\*(.+?)\*/g, "<em>$1</em>");   // *word* = italics
  const $ = (id) => document.getElementById(id);

  document.title = `${c.name}'s Story — SNUGGAROOS`;
  $("st-art").style.setProperty("--glow", c.glow);
  Object.assign($("st-img"), { src: img(c), width: c.w, height: c.h, alt: c.alt });
  $("st-kind").textContent = c.bedHead ? "Bed Head" : "Snuggaroo";
  $("st-name").textContent = c.name;
  $("st-tag").textContent = c.tag;
  $("st-quote").innerHTML = `“${em(c.quote)}”`;
  $("st-title").textContent = `${c.name}'s story`;
  for (const text of c.story) {
    const p = document.createElement("p");
    p.innerHTML = em(text);
    $("st-story").append(p);
  }
  $("st-facts").innerHTML = c.facts.map(([icon, label, text]) =>
    `<li><span class="story-fact-icon" aria-hidden="true">${icon}</span><b>${label}</b><span>${text}</span></li>`).join("");
  const [href, label] = PLAY[c.game];
  $("st-play").href = href;
  $("st-play").textContent = label;
  const next = CHARACTERS[(index + 1) % CHARACTERS.length];
  $("st-next").href = `story.html?who=${next.id}`;
  $("st-next").textContent = `Next: ${next.name} ➜`;
  $("st-friends").innerHTML = CHARACTERS.filter((o) => o !== c).map((o) =>
    `<li><a href="story.html?who=${o.id}" style="--glow:${o.glow}"><img src="${img(o)}" width="${o.w}" height="${o.h}" alt="" loading="lazy"><span>${o.name}</span></a></li>`).join("");
})();

// One-off: builds src/site/seed-data.json from the static draft (Hebrew) plus the English
// texts taken from the old Lovable site. Kept for the record; the JSON is the source now.
// Do not re-run: since 2026-11-29 the images live in Vercel Blob and public/art is gone,
// so the /art/... addresses this script writes would point at nothing.
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {}, localStorage: { getItem: () => null } };
vm.runInNewContext(fs.readFileSync('C:/Projects/studio72/art/data.js', 'utf8'), ctx);
const D = ctx.window.DEFAULT_DATA;

const EN = {
  tree: 'An ancient, magnificent tree painted against a deep black background, its trunk and branches rendered in a full spectrum of color: purple, blue, green, orange and pink, with bursting paint splashes throughout. A spiritual and moving painting of deep symbolic richness, perfect for any home.',
  crown: "A noble stag's head with impressive antlers against a warm golden-butter background, with colorful paint drips cascading down from the antlers like liquid pigment. A charming blend of elegance and wildness, unique and unforgettable.",
  souls: "A massive lion's face filling the entire canvas: one half in precise black-and-white, the other half in vibrant, explosive color. A powerful conceptual painting about duality, between the hidden and the revealed, between wildness and discipline.",
  journey: 'An enchanting panoramic landscape where two seasons merge: lush summer green on one side and a golden autumn field on the other, with small figures standing at the center near water. An emotional, poetic work that invites deep reflection.',
  seasons: 'A lone, magnificent tree whose canopy is split between golden-yellow and purple-red, set against an abstract landscape of vivid sky and earth tones. A painting that radiates peace, change and resilience. Perfect for a living room or bedroom.',
  breaking: 'A double portrait in pop-art style of two iconic characters from the TV series "Breaking Bad": one in a black suit and hat, the other in a vivid light-blue suit, face to face. A conversation-starting piece, ideal for modern spaces and pop culture enthusiasts.',
  rock: 'A charming pop-art painting: a lion dressed in a green suit plays a red electric guitar as splashes of color burst from the instrument. A joyful, energetic and personality-filled work that brings a smile to any space.',
  rav: 'An impressive portrait of Rabbi Ovadia Yosef in a black robe with magnificent gold embroidery, against a background exploding with gold, silver and red. The painting combines majestic dignity with artistic energy, creating a powerful spiritual work that commands attention.',
  elephant: 'A majestic elephant gazes directly from the canvas in deep shades of gray, with white tusks and shimmering gold brushstrokes woven through the background. The gold-and-gray combination gives the painting a regal elegance and a sense of quiet power.',
  gallop: 'Two horses side by side with golden manes flowing in the wind, painted in rich layers of green, brown, red and purple in a bold expressionist style. The painting radiates energy, freedom and a deep connection between two souls.',
  lion: "A bold pop-art lion portrait with a mane bursting in every direction in full rainbow hues: red, blue, green, purple and yellow. The lion's cool blue gaze creates a captivating contrast against the vibrant explosion of color.",
  parrot: 'A rich and magnificent macaw in blue, red, green and orange against a soft gray background. The feathers are painted with thick texture and physical relief, with expressive paint splatters that give the piece movement and vitality.',
  royal: 'A striking painting of a lion family, a male, a female and four cubs, rendered in a soft palette of white, brown and gray with warm ochre accents. Each figure gazes directly at the viewer with uniquely colored eyes, evoking deep family bonds and quiet strength.',
  four: "Four colorful trees, pink, golden, blue and green, stand side by side and peacefully reflect in the river below, as leaves drift in the breeze. A magical and cheerful painting, full of optimism and charm, ideal for a children's room, a hallway or any corner that needs a touch of light.",
  city: 'A pair of complementary abstract paintings depicting an imaginary cityscape reflected on still water. Layers of gray, mint green, soft blue and brilliant gold accents create a quiet, elegant visual richness. The pair is perfect for a designed living room or an upscale workspace.',
};

const CATS = [
  ['animals', 'בעלי חיים', 'Animals'], ['portrait', 'דיוקן', 'Portrait'], ['landscapes', 'נוף', 'Landscapes'],
  ['abstract', 'אבסטרקט', 'Abstract'], ['flowers', 'פרחים', 'Flowers'], ['other', 'אחר', 'Other'],
];
const catKey = (heName) => CATS.find((c) => c[1] === heName)?.[0] ?? 'other';
const img = (p) => ({ url: p.replace(/^img\//, '/art/'), type: 'image' });
const VIDEOS = { souls: ['/art/video/souls.mp4'], gallop: ['/art/video/gallop.mp4'] };

const FAQ_EN = [
  ['How do I buy a painting on the website?', 'Choose a painting, add it to your cart and send the order on WhatsApp. We then settle payment and delivery together in a personal chat.'],
  ['Where do you ship?', "We currently ship within Israel only. If you are outside Israel and interested in a painting, write to me and we'll find a solution."],
  ['Can I pick up the painting myself?', 'Yes. Pickup from the Gedera, Rehovot, Nes Ziona and Rishon LeZion area is available at no charge.'],
  ['Why do prices vary between paintings?', 'The price is set by the size of the painting, the technique, the materials and the time invested. Larger paintings, or ones made in many layers of paint, cost more.'],
  ['What materials do you work with?', "Acrylic paint on canvas, sometimes with added materials such as gold leaf. Exact dimensions appear on each painting's page."],
  ['Does the painting come framed?', "The default is a stretched canvas, unframed and ready to hang. If you'd like a frame, it can be arranged for an additional fee."],
  ['Is there a certificate of authenticity?', "Yes. Every original painting comes with a signed certificate of authenticity, with the work's title and year."],
  ['Can I commission a custom painting?', 'Absolutely. You choose the subject, style, size and colors. The process includes a first conversation, a sketch for approval, photo updates during the work and delivery.'],
  ['How long does a commissioned painting take?', 'Between two and eight weeks, depending on size, technique and workload. We set the exact timeline together at the start.'],
  ['Can I ask for changes during the work?', 'Yes, there are two checkpoints: approving the sketch and approving the first color stage. Major changes after them may cost extra.'],
];

const seed = {
  categories: CATS.map(([slug, he, en]) => ({ slug, name: { he, en } })),
  artworks: D.artworks.map((a) => ({
    slug: a.id,
    title: { he: a.title, en: a.en },
    description: { he: a.desc, en: EN[a.id] ?? '' },
    category: catKey(a.cat),
    dimensions: a.dim,
    year: a.year,
    price: a.price,
    salePrice: a.sale,
    originalAvailable: a.status === 'available',
    printsAvailable: false,
    featured: a.featured,
    hidden: false,
    media: [...a.images.map(img), ...(VIDEOS[a.id] ?? []).map((url) => ({ url, type: 'video' }))],
  })),
  hero: [
    { media: { url: '/art/hero-studio.jpg', type: 'image' }, focalX: 50, focalY: 42, hidden: false },
    { media: { url: '/art/me-2.jpg', type: 'image' }, focalX: 50, focalY: 40, hidden: false },
    { media: { url: '/art/me-3.jpg', type: 'image' }, focalX: 50, focalY: 30, hidden: false },
  ],
  lifestyle: D.homes.map((u) => ({ image: img(u), caption: { he: '', en: '' } })),
  reviews: [
    { name: 'רויטל אזולאי', text: { he: D.reviews[0].text, en: 'Wow, the painting is simply wow. I am amazed every time I look at it.' }, rating: '5', active: true },
    { name: 'שלי', text: { he: D.reviews[1].text, en: 'Simply perfect, the painting is exactly what I was missing in the living room. No one enters the house without looking at it.' }, rating: '5', photo: { url: '/art/home-1.jpg', type: 'image' }, active: true },
  ],
  faq: [
    ...D.faq.map((f, i) => ({ question: { he: f.q, en: FAQ_EN[i]?.[0] ?? '' }, answer: { he: f.a, en: FAQ_EN[i]?.[1] ?? '' } })),
    { question: { he: 'איך יוצרים קשר לשאלות נוספות?', en: 'How can I reach you with more questions?' }, answer: { he: 'בוואטסאפ, בכפתור שמופיע בכל עמוד באתר. אני משתדל לחזור תוך יום או יומיים.', en: 'On WhatsApp, using the button on every page. I aim to reply within a day or two.' } },
  ],
  orders: [],
  subscribers: [],
  settings: [
    {
      siteName: { he: D.settings.name, en: 'Or Haim Sabag' },
      heroSubtitle: { he: D.settings.tagline, en: 'Art with soul' },
      lead: { he: D.settings.lead, en: 'Original acrylic paintings, one of each. A programmer by day, a painter every other free moment.' },
      aboutTeaser: { he: D.settings.teaser, en: "Hi, I'm Or, a programmer by day and a painter every other free moment. Welcome to my gallery of original acrylic art, where logic makes way for absolute freedom of color." },
      commissionTitle: { he: 'יש לכם ציור בראש? אני אצייר אותו.', en: 'Have a painting in mind? I will paint it.' },
      commissionText: { he: 'בוחרים נושא, גודל וצבעים, ומקבלים יצירה אחת ויחידה שנעשתה במיוחד בשבילכם. בין שבועיים לשמונה שבועות, עם סקיצה לאישור לפני שמתחילים.', en: 'You choose the subject, size and colors, and receive a one-of-a-kind piece made just for you. Two to eight weeks, with a sketch for your approval before I start.' },
      bio: { he: D.settings.bio, en: "Hi, I'm Or, a programmer by day and a painter every other free moment. For me, painting is where logic makes way for absolute freedom of color, emotion and self-expression on canvas. Art is my way of expressing what words or pure logic can't always capture.\n\nAlongside the canvas and the keyboard, I'm married and a proud dad of four, who are the greatest source of inspiration and color in my life. I invite you to dive into my gallery, explore the worlds I create, and find the piece that will bring energy, character and soul into your space." },
      storyMain: { url: '/art/me-1.jpg', type: 'image' },
      storyImage2: { url: '/art/me-2.jpg', type: 'image' },
      storyImage3: { url: '/art/me-3.jpg', type: 'image' },
      commissionPageTitle: { he: 'ציור שנעשה רק בשבילכם', en: 'A painting made just for you' },
      commissionMedia: { url: '/art/me-3.jpg', type: 'image' },
      whatsapp: D.settings.whatsapp,
      instagram: D.settings.instagram,
      facebook: D.settings.facebook,
      delivery: { he: D.settings.delivery, en: 'Delivery to your door anywhere in Israel, or free pickup from the Gedera, Rehovot, Nes Ziona and Rishon LeZion area.' },
    },
  ],
};

fs.writeFileSync('src/site/seed-data.json', JSON.stringify(seed, null, 2) + '\n');
console.log(Object.entries(seed).map(([k, v]) => `${k}:${v.length}`).join(' '));

import type { Lang } from '@/core/content/types';

/** Fixed interface wording. Everything the owner edits lives in the admin, not here. */
const he = {
  nav: { gallery: 'גלריה', commission: 'ציור בהזמנה', about: 'הסיפור שלי', faq: 'שאלות נפוצות', menu: 'תפריט', closeMenu: 'סגירת התפריט', main: 'ניווט ראשי', skip: 'דילוג לתוכן הראשי' },
  a11y: {
    title: 'תפריט נגישות', text: 'גודל הטקסט', letter: 'א', sizes: ['טקסט רגיל', 'טקסט גדול', 'טקסט גדול מאוד'],
    contrast: 'ניגודיות גבוהה', links: 'הדגשת קישורים', motion: 'עצירת תנועה', reset: 'איפוס', statement: 'הצהרת נגישות',
  },
  cart: {
    button: 'הסל שלי', title: 'הסל שלי', close: 'סגירת הסל', empty: 'הסל ריק. בחרו ציור מהגלריה והוא יחכה לכם כאן.',
    remove: 'להסיר מהסל', total: 'סה״כ', name: 'שם מלא', phone: 'טלפון', note: 'הערה (לא חובה)',
    send: 'לשליחת ההזמנה בוואטסאפ', sending: 'שולח…',
    hint: 'ההזמנה נשלחת אליי בוואטסאפ, ומשם סוגרים יחד תשלום ואספקה.',
    done: 'ההזמנה נשמרה ונפתחה בוואטסאפ. אם החלון לא נפתח, לחצו כאן.',
    needName: 'כתבו את השם המלא שלכם.', needPhone: 'כתבו מספר טלפון תקין, למשל 050-1234567.', failed: 'ההזמנה לא נשלחה. נסו שוב, או כתבו לי בוואטסאפ.',
  },
  home: {
    what: 'ציורי אקריליק מקוריים למכירה', homePhoto: 'ציור של אור חיים סבג תלוי בבית של לקוח',
    // Short lines that appear one at a time while the opening film plays.
    film: ['כל ציור מתחיל בתנועה אחת של מכחול.', 'מכל ציור יש רק אחד. אולי הוא מחכה בדיוק לקיר שלכם.', 'ציור מקורי משנה את כל החדר.'],
    toGallery: 'לגלריה', toCommission: 'להזמין ציור אישי', featuredEyebrow: 'יצירות נבחרות', featuredTitle: 'ציור אחד משנה חדר שלם.',
    all: 'לכל היצירות', commissionEyebrow: 'ציור בהזמנה אישית', commissionCta: 'איך זה עובד',
    homesEyebrow: 'בבתים שלכם', homesTitle: 'ככה זה נראה אצלכם.', homesText: 'תמונות שלקוחות שלחו אחרי שתלו את הציור.',
    reviewsEyebrow: 'לקוחות מספרים', reviewsTitle: 'מה אומרים מי שכבר תלו.',
    aboutEyebrow: 'מי אני', aboutTitle: 'נעים להכיר, אני אור.', aboutMore: 'לסיפור המלא',
    write: 'לכתוב לי בוואטסאפ',
  },
  review: {
    title: 'קניתם ציור? אשמח לשמוע.', text: 'הביקורת תופיע באתר אחרי שאאשר אותה.',
    stars: 'דירוג', star: (n: number) => `${n} מתוך 5 כוכבים`, name: 'השם שלכם', body: 'מה תרצו לספר?', send: 'שליחת ביקורת', sending: 'שולח…',
    done: 'תודה! הביקורת התקבלה ותופיע באתר אחרי אישור.', needName: 'כתבו את השם שלכם.', needText: 'כתבו כמה מילים על הציור.', needRating: 'בחרו דירוג בכוכבים.', failed: 'הביקורת לא נשמרה. נסו שוב בעוד רגע.', preview: 'זו תצוגה מקומית בלי מסד נתונים, ולכן הביקורת לא נשמרה. באתר החי היא תישמר.',
  },
  gallery: { eyebrow: 'גלריה', title: 'ציורים מקוריים למכירה', text: 'ציורי אקריליק מקוריים על קנבס. מכל ציור יש אחד בלבד.',
    guide: {
      title: 'לפני שקונים ציור מקורי', original: 'מה זה ציור מקורי?', originalText: 'ציור שנצבע ביד, ישר על הקנבס, וקיים ממנו אחד בלבד. הדפס הוא העתק של ציור, ואפשר לייצר ממנו כמה שרוצים.',
      price: 'כמה עולה ציור מקורי?', priceText: (min: string, max: string) => `הציורים שזמינים עכשיו עולים בין ${min} ל־${max}. המחיר נקבע לפי הגודל, הטכניקה, החומרים וזמן העבודה.`,
      includes: 'מה מקבלים?', delivery: 'איך הציור מגיע?', none: 'לא מצאתם את הציור המתאים?', noneText: 'אפשר להזמין ציור אישי לפי נושא, גודל וצבעים.',
    }, all: 'הכול', none: 'אין כרגע ציורים בקטגוריה הזו.' ,
    museum: {
      view: 'תצוגה', grid: 'גלריה', museum: 'מוזיאון', eyebrow: 'סיור במוזיאון', loading: 'נכנסים למוזיאון…',
      prev: 'לציור הקודם', next: 'לציור הבא', closer: 'להתקרב', open: 'לעמוד הציור', back: 'חזרה',
      hint: ['גלגלו או גררו כדי ללכת לאורך הקיר', 'לחצו על ציור כדי להתקרב'],
      hintTouch: ['החליקו הצידה כדי ללכת לאורך הקיר', 'הקישו על ציור כדי להתקרב'],
      list: 'כל הציורים במוזיאון',
    },
  },
  art: {
    back: 'חזרה לגלריה', cm: 'ס״מ', medium: 'אקריליק על קנבס · ציור מקורי, יחיד', sold: 'הציור נמכר', sale: 'מבצע', soldFlag: 'נמכר', was: 'המחיר הקודם', now: 'מחיר מבצע', photo: 'תמונה', video: 'סרטון',
    add: 'הוספה לסל', inCart: 'הציור בסל שלכם', similar: 'להזמין ציור דומה', ask: 'לשאול על הציור בוואטסאפ', prints: 'אפשר להזמין הדפס של הציור. כתבו לי בוואטסאפ.',
    cert: 'תעודת מקוריות חתומה מצורפת לכל ציור', frame: 'קנבס מתוח, מוכן לתלייה. אפשר להוסיף מסגרת בתיאום', more: 'עוד יצירות', notFound: 'הציור לא נמצא',
    askText: (t: string) => `שלום אור, יש לי שאלה על הציור "${t}"`,
  },
  commission: {
    eyebrow: 'ציור בהזמנה אישית', lead: 'דיוקן של אדם אהוב, חיה, נוף שיש לו משמעות או משהו שעוד אין לו שם. אתם מביאים את הרעיון, ואני הופך אותו לציור.',
    steps: [
      ['שיחת אפיון', 'מספרים לי על הנושא, הגודל, הצבעים והקיר שעליו הציור ייתלה.'],
      ['סקיצה לאישור', 'אני שולח סקיצה. רק אחרי שאישרתם אני מתחיל לצייר.'],
      ['עדכונים בדרך', 'תמונות מהעבודה בשלבים, עם אפשרות לבקש שינויים.'],
      ['הציור אצלכם', 'משלוח עד הבית או איסוף עצמי, עם תעודת מקוריות חתומה.'],
    ],
    timeEyebrow: 'כמה זמן וכמה עולה', timeTitle: 'בין שבועיים לשמונה שבועות.',
    timeText: 'המחיר והזמן תלויים בגודל, בטכניקה ובמורכבות. אחרי שיחה קצרה תקבלו הצעת מחיר מסודרת ולוח זמנים, ורק אז מחליטים.',
    cta: 'לדבר איתי על ציור אישי', waText: 'שלום אור, אני רוצה להזמין ציור אישי',
  },
  about: { eyebrow: 'הסיפור שלי', title: 'מתכנת ביום, צייר בכל רגע אחר' },
  faq: { eyebrow: 'שאלות נפוצות', title: 'לפני שקונים ציור', more: 'לא מצאתם תשובה? כתבו לי', waText: 'שלום אור, יש לי שאלה' },
  footer: {
    tagline: 'ציורי אקריליק מקוריים וציורים בהזמנה אישית.', site: 'באתר', subjects: 'ציורים לפי נושא', contact: 'יצירת קשר', whatsapp: 'וואטסאפ', instagram: 'אינסטגרם', facebook: 'פייסבוק',
    newsTitle: 'ציורים חדשים, ישר למייל', newsText: 'מייל קצר כשציור חדש עולה לגלריה. בלי ספאם.', email: 'כתובת המייל שלכם', join: 'הרשמה',
    joined: 'נרשמתם. תודה!', badEmail: 'כתובת המייל לא נראית תקינה. בדקו אותה ונסו שוב.', joinFailed: 'ההרשמה לא נשמרה. נסו שוב בעוד רגע.',
  },
  wa: { float: 'שאלה? כתבו לי בוואטסאפ', hello: 'שלום אור, אשמח לקבל מידע על הציורים שלך' },
  order: { hello: 'שלום אור, אני רוצה להזמין:', total: 'סה״כ', name: 'שם', phone: 'טלפון', note: 'הערה', number: 'מספר הזמנה' },
  langSwitch: 'English',
};

const en: typeof he = {
  nav: { gallery: 'Gallery', commission: 'Commissions', about: 'My story', faq: 'FAQ', menu: 'Menu', closeMenu: 'Close menu', main: 'Main', skip: 'Skip to main content' },
  a11y: {
    title: 'Accessibility menu', text: 'Text size', letter: 'A', sizes: ['Normal text', 'Large text', 'Very large text'],
    contrast: 'High contrast', links: 'Underline links', motion: 'Stop motion', reset: 'Reset', statement: 'Accessibility statement',
  },
  cart: {
    button: 'My cart', title: 'My cart', close: 'Close cart', empty: 'Your cart is empty. Pick a painting from the gallery and it will wait for you here.',
    remove: 'Remove', total: 'Total', name: 'Full name', phone: 'Phone', note: 'Note (optional)',
    send: 'Send the order on WhatsApp', sending: 'Sending…',
    hint: 'The order is sent to me on WhatsApp, where we settle payment and delivery together.',
    done: 'Your order was saved and opened in WhatsApp. If the window did not open, tap here.',
    needName: 'Please enter your full name.', needPhone: 'Please enter a valid phone number.', failed: 'The order was not sent. Try again, or write to me on WhatsApp.',
  },
  home: {
    what: 'Original acrylic paintings for sale', homePhoto: "A painting by Or Haim Sabag hanging in a customer's home",
    film: ['Every painting starts with a single stroke.', 'There is only one of each painting. Maybe this one is waiting for your wall.', 'An original painting changes the whole room.'],
    toGallery: 'View the gallery', toCommission: 'Commission a painting', featuredEyebrow: 'Selected works', featuredTitle: 'One painting changes a whole room.',
    all: 'All works', commissionEyebrow: 'Custom commissions', commissionCta: 'How it works',
    homesEyebrow: 'In your homes', homesTitle: 'How it looks in your home.', homesText: 'Photos customers sent after hanging their painting.',
    reviewsEyebrow: 'Customers say', reviewsTitle: 'From people who already hung one.',
    aboutEyebrow: 'About me', aboutTitle: "Nice to meet you, I'm Or.", aboutMore: 'Read the full story',
    write: 'Write to me on WhatsApp',
  },
  review: {
    title: 'Bought a painting? I would love to hear.', text: 'Your review appears on the site after I approve it.',
    stars: 'Rating', star: (n: number) => `${n} out of 5 stars`, name: 'Your name', body: 'What would you like to share?', send: 'Send review', sending: 'Sending…',
    done: 'Thank you! Your review was received and will appear after approval.', needName: 'Please enter your name.', needText: 'Please write a few words about the painting.', needRating: 'Please choose a star rating.', failed: 'The review was not saved. Try again in a moment.', preview: 'This is a local preview with no database, so the review was not saved. On the live site it will be.',
  },
  gallery: { eyebrow: 'Gallery', title: 'Original paintings for sale', text: 'Original acrylic paintings on canvas. There is only one of each.',
    guide: {
      title: 'Before you buy an original painting', original: 'What is an original painting?', originalText: 'A painting made by hand, directly on the canvas, and the only one of its kind. A print is a copy of a painting, and any number of them can be made.',
      price: 'How much does an original painting cost?', priceText: (min: string, max: string) => `The paintings available now cost between ${min} and ${max}. The price is set by the size, the technique, the materials and the time invested.`,
      includes: 'What do you get?', delivery: 'How does the painting arrive?', none: "Didn't find the right painting?", noneText: 'You can commission one by subject, size and colors.',
    }, all: 'All', none: 'No paintings in this category right now.' ,
    museum: {
      view: 'View', grid: 'Grid', museum: 'Museum', eyebrow: 'Museum walk', loading: 'Entering the museum…',
      prev: 'Previous painting', next: 'Next painting', closer: 'Look closer', open: 'View painting', back: 'Back',
      hint: ['Scroll or drag to walk along the wall', 'Click a painting to look closer'],
      hintTouch: ['Swipe sideways to walk along the wall', 'Tap a painting to look closer'],
      list: 'All paintings in the museum',
    },
  },
  art: {
    back: 'Back to the gallery', cm: 'cm', medium: 'Acrylic on canvas · original, one of a kind', sold: 'This painting is sold', sale: 'Sale', soldFlag: 'Sold', was: 'Previous price', now: 'Sale price', photo: 'Photo', video: 'Video',
    add: 'Add to cart', inCart: 'In your cart', similar: 'Commission a similar painting', ask: 'Ask about this painting on WhatsApp', prints: 'Prints of this painting can be ordered. Write to me on WhatsApp.',
    cert: 'A signed certificate of authenticity comes with every painting', frame: 'Stretched canvas, ready to hang. A frame can be added on request', more: 'More works', notFound: 'Painting not found',
    askText: (t: string) => `Hi Or, I have a question about the painting "${t}"`,
  },
  commission: {
    eyebrow: 'Custom commissions', lead: 'A portrait of someone you love, an animal, a landscape that means something to you, or something that has no name yet. You bring the idea and I turn it into a painting.',
    steps: [
      ['First conversation', 'Tell me about the subject, size, colors and the wall it will hang on.'],
      ['Sketch for approval', 'I send a sketch. I start painting only after you approve it.'],
      ['Updates along the way', 'Photos of the work in stages, with room to ask for changes.'],
      ['The painting arrives', 'Delivery to your door or pickup, with a signed certificate of authenticity.'],
    ],
    timeEyebrow: 'How long and how much', timeTitle: 'Two to eight weeks.',
    timeText: 'Price and timing depend on size, technique and complexity. After a short conversation you get a clear quote and timeline, and only then decide.',
    cta: 'Talk to me about a commission', waText: 'Hi Or, I would like to commission a painting',
  },
  about: { eyebrow: 'My story', title: 'A programmer by day, a painter every other moment' },
  faq: { eyebrow: 'FAQ', title: 'Before you buy a painting', more: "Didn't find an answer? Write to me", waText: 'Hi Or, I have a question' },
  footer: {
    tagline: 'Original acrylic paintings and custom commissions.', site: 'Site', subjects: 'Paintings by subject', contact: 'Contact', whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook',
    newsTitle: 'New paintings, straight to your inbox', newsText: 'A short email when a new painting joins the gallery. No spam.', email: 'Your email address', join: 'Subscribe',
    joined: "You're subscribed. Thank you!", badEmail: "That email address doesn't look right. Check it and try again.", joinFailed: 'The subscription was not saved. Try again in a moment.',
  },
  wa: { float: 'Questions? Write to me on WhatsApp', hello: 'Hi Or, I would like to hear more about your paintings' },
  order: { hello: 'Hi Or, I would like to order:', total: 'Total', name: 'Name', phone: 'Phone', note: 'Note', number: 'Order number' },
  langSwitch: 'עברית',
};

export const dict = { he, en };
export type Dict = typeof he;
export const t = (lang: Lang): Dict => dict[lang];
export const nis = (n: number) => '₪' + Number(n).toLocaleString('en-US');
export const waLink = (number: string, text?: string) => `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

import type { Metadata } from 'next';
import type { Lang } from '@/core/content/types';
import { getSettings } from '@/site/content';
import { waLink } from '@/site/dict';
import { pageMeta } from '@/site/seo';

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMeta((await params).lang as Lang, '/accessibility', 'accessibility');
}

/** Update the date and the lists whenever accessibility is checked again. */
const copy = {
  he: {
    title: 'הצהרת נגישות',
    intro: 'חשוב לי שכל אחד ואחת יוכלו לראות את הציורים, לקרוא עליהם ולהזמין. האתר נבנה לפי דרישות רמה AA של התקן הישראלי לנגישות אתרים, ת״י 5568, המבוסס על הנחיות WCAG.',
    doneTitle: 'מה הותאם באתר',
    done: [
      'אפשר להפעיל את התפריטים, הסל, הטפסים והגלריה מהמקלדת, והמקום הנוכחי מסומן.',
      'קישור בתחילת כל עמוד מדלג ישר לתוכן הראשי.',
      'לציורים יש תיאור בטקסט, ולכפתורים ולשדות יש שמות לקוראי מסך.',
      'הודעות שגיאה בטפסים כתובות במילים ומוקראות.',
      'אפשר לעצור את התמונות המתחלפות. מי שביקש במכשיר שלו פחות תנועה מקבל פתיחה בלי הסרטון.',
      'תפריט הנגישות שבראש העמוד מגדיל את הטקסט, מחזק את הניגודיות, מדגיש קישורים ועוצר תנועה. הבחירה נשמרת במכשיר שלכם בלבד.',
    ],
    limitsTitle: 'מה עדיין לא נגיש במלואו',
    limits: [
      'הסיור התלת־ממדי במוזיאון לא מוצג לקוראי מסך. אותם ציורים מופיעים שם כרשימת קישורים, וגם בגלריה הרגילה.',
      'לסרטונים של הציורים אין תיאור קולי. מה שרואים בציור כתוב בעמוד שלו.',
    ],
    checkTitle: 'איך זה נבדק',
    check: 'האתר נבדק בכלי בדיקה אוטומטי ובמעבר עם מקלדת, בדפדפן כרום. הוא לא נבדק על ידי מורשה נגישות.',
    contactTitle: 'נתקלתם בבעיה?',
    contact: 'כתבו לי מה ניסיתם לעשות ובאיזה עמוד, ואתקן. אפשר גם להזמין ציור או לשאול כל שאלה ישירות בשיחה.',
    cta: 'לכתוב לי בוואטסאפ', wa: 'שלום אור, נתקלתי בבעיית נגישות באתר',
    updated: 'ההצהרה עודכנה ב־27 בדצמבר 2026.',
  },
  en: {
    title: 'Accessibility statement',
    intro: 'I want everyone to be able to see the paintings, read about them and order one. The site is built to the level AA requirements of the Israeli web accessibility standard, SI 5568, which is based on WCAG.',
    doneTitle: 'What has been done',
    done: [
      'The menus, cart, forms and gallery work from the keyboard, and the current position is marked.',
      'A link at the top of every page skips straight to the main content.',
      'Paintings have text descriptions, and buttons and fields have names for screen readers.',
      'Form errors are written in words and announced.',
      'Images that change by themselves can be stopped. Visitors whose device asks for less motion get an opening without the film.',
      'The accessibility menu at the top of the page enlarges text, strengthens contrast, underlines links and stops motion. Your choice is kept on your device only.',
    ],
    limitsTitle: 'What is not fully accessible yet',
    limits: [
      'The 3D museum walk is not presented to screen readers. The same paintings appear there as a list of links, and in the regular gallery.',
      'Videos of the paintings have no audio description. What the painting shows is written on its page.',
    ],
    checkTitle: 'How it was checked',
    check: 'The site was checked with an automated tool and by keyboard, in Chrome. It has not been checked by a licensed accessibility consultant.',
    contactTitle: 'Ran into a problem?',
    contact: 'Tell me what you tried to do and on which page, and I will fix it. You can also order a painting or ask anything directly in the chat.',
    cta: 'Write to me on WhatsApp', wa: 'Hi Or, I ran into an accessibility problem on the site',
    updated: 'This statement was updated on 27 December 2026.',
  },
};

export default async function Accessibility({ params }: Props) {
  const lang = (await params).lang as Lang;
  const d = copy[lang];
  const settings = await getSettings();
  const h2 = 'serif mb-3 mt-10 text-[30px]';
  const list = 'grid max-w-[40em] list-disc gap-2 ps-6 text-mute';
  return (
    <div className="wrap pt-[clamp(36px,5vw,72px)]">
      <h1 className="serif text-[clamp(40px,6vw,80px)] font-bold">{d.title}</h1>
      <p className="mt-6 max-w-[40em]">{d.intro}</p>
      <h2 className={h2}>{d.doneTitle}</h2>
      <ul className={list}>{d.done.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2 className={h2}>{d.limitsTitle}</h2>
      <ul className={list}>{d.limits.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2 className={h2}>{d.checkTitle}</h2>
      <p className="max-w-[40em] text-mute">{d.check}</p>
      <h2 className={h2}>{d.contactTitle}</h2>
      <p className="mb-6 max-w-[40em] text-mute">{d.contact}</p>
      <a className="btn" target="_blank" rel="noopener" href={waLink(settings.whatsapp, d.wa)}>{d.cta}</a>
      <p className="mt-10 text-[15px] text-mute">{d.updated}</p>
    </div>
  );
}

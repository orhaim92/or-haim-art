import type { Localized } from '@/core/content/types';

/**
 * What each painting shows, in the words people search for ("a lion painting") rather than its name
 * ("Color Explosion"). Used until the "what is in the painting" field is filled in the admin.
 */
export const SUBJECTS: Record<string, Localized> = {
  tree: { he: 'ציור עץ צבעוני על רקע שחור', en: 'Colorful tree painting on a black background' },
  crown: { he: 'ציור אייל עם קרניים צבעוניות', en: 'Stag painting with colorful antlers' },
  souls: { he: 'ציור אריה, חצי שחור־לבן וחצי צבעוני', en: 'Lion painting, half black and white, half color' },
  journey: { he: 'ציור נוף של קיץ וסתיו', en: 'Landscape painting of summer and autumn' },
  seasons: { he: 'ציור עץ בזהב ובסגול', en: 'Tree painting in gold and purple' },
  breaking: { he: 'ציור דיוקן כפול בסגנון פופ־ארט', en: 'Pop art double portrait painting' },
  rock: { he: 'ציור אריה מנגן בגיטרה', en: 'Painting of a lion playing the guitar' },
  rav: { he: 'ציור דיוקן בשחור וזהב', en: 'Portrait painting in black and gold' },
  elephant: { he: 'ציור פיל באפור וזהב', en: 'Elephant painting in gray and gold' },
  gallop: { he: 'ציור סוסים דוהרים', en: 'Painting of galloping horses' },
  lion: { he: 'ציור אריה צבעוני בסגנון פופ־ארט', en: 'Colorful pop art lion painting' },
  parrot: { he: 'ציור תוכי מקאו צבעוני', en: 'Colorful macaw parrot painting' },
  royal: { he: 'ציור משפחת אריות', en: 'Lion family painting' },
  four: { he: 'ציור ארבעה עצים צבעוניים', en: 'Painting of four colorful trees' },
  city: { he: 'זוג ציורי אבסטרקט של קו רקיע', en: 'Pair of abstract skyline paintings' },
  swans: { he: 'ציור זוג ברבורים בצורת לב', en: 'Painting of two swans forming a heart' },
  'lubavitcher-rebbe': { he: 'ציור דיוקן על רקע מופשט', en: 'Portrait painting on an abstract background' },
};

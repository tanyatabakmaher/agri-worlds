/*
  רשימת העולמות. כדי להוסיף עולם או לשנות שם, עורכים רק את הקובץ הזה.

  id        מזהה באנגלית, ייחודי לכל עולם
  name      השם שמופיע בכרטיס
  about     משפט התיאור
  art       איור הכרטיס          backdrop  הרקע כשאין מצלמה
  color     צבע העולם (כהה, טקסט לבן מופיע עליו)
  tint      גוון בהיר לרקע הכרטיס

  layer     השכבה הקסומה:
    path      furrows | ice-fire | wind | vessel | bubbles | folds | helix | paws
    colors    צבעי השביל, מהקרוב לרחוק
    glow      צבע הנקודות הזוהרות
    elements  מה עומד לצד השביל, לפי הסדר. kind הוא קובץ ב-assets/elements, name השם שמופיע עליו מקרוב,
              size גובה במטרים, float: מרחף, zone: cold או hot, לחלק הקר או החם של השביל (לא חובה)
    tube      צבעי הדופן השקופה, בעולמות שהולכים בתוך צינור (לא חובה)
    particles kind: leaf | spark | snow | feather | wind | redcell | cell | antibody |
                    air | bubble | grain | drop | egg | swimmer | star | paw
              count: כמה,  move: fall | rise | drift | side,  colors: צבעים,
              from/to: טווח גובה במסך (לא חובה)
*/

const WORLDS = [
  {
    id: 'intro',
    name: 'מבוא לחקלאות',
    about: 'מהי חקלאות, תיאוריית מלתוס, המהפכה הירוקה, שיפורים טכנולוגיים והקשר בין ייצור מזון, כלכלה וסביבה.',
    art: 'assets/intro.svg', backdrop: 'assets/bg-intro.svg',
    color: '#2f7a3c', tint: '#d5efc4',
    layer: {
      path: 'furrows', colors: ['#7a4a26', '#5fa845', '#c6e86a'], glow: '#ffd84a',
      elements: [
        { kind: 'malthus', name: 'תאוריית מלתוס', size: .7 },
        { kind: 'wheat', name: 'זן משופר', size: .7 },
        { kind: 'tractor', name: 'מיכון חקלאי', size: .95 },
        { kind: 'npk', name: 'דשן NPK', size: .55 },
        { kind: 'drip', name: 'השקיה מתקדמת', size: .65 },
        { kind: 'pest', name: 'הדברת מזיקים', size: .6 },
        { kind: 'layer', name: 'תרנגולת מטילה', size: .6 },
        { kind: 'animalfood', name: 'מזון מן החי', size: .55 },
        { kind: 'truck', name: 'הובלה בקירור', size: .9 },
        { kind: 'methane', name: 'פליטת מתאן מהעיכול', size: 1.1 },
        { kind: 'greenhouse', name: 'אפקט החממה', size: .65, float: true }
      ],
      particles: [
        { kind: 'leaf', count: 14, move: 'fall', colors: ['#8fd44f', '#4fa544', '#d6ec6c'] },
        { kind: 'spark', count: 22, move: 'rise', colors: ['#ffe27a', '#fff6c8'] }
      ]
    }
  },
  {
    id: 'heat-animals',
    name: 'ויסות חום בעלי חיים',
    about: 'הומאותרמיים ופויקילותרמיים, מנגנוני ויסות חום, מעבר חום, חילוף חומרים ועומס חום בסביבה.',
    art: 'assets/heat-animals.svg', backdrop: 'assets/bg-heat-animals.svg',
    color: '#bf4d16', tint: '#ffe0b5',
    layer: {
      path: 'ice-fire', colors: ['#7fd4ff', '#d6f3ff', '#ffc36b', '#ff6a1f'], glow: '#ffb347',
      elements: [
        { kind: 'hen-fluff', name: 'סימור נוצות', size: .6, zone: 'cold' },
        { kind: 'thermo-cold', name: 'טמפרטורה נמוכה', size: .6, zone: 'cold' },
        { kind: 'dog-curl', name: 'התכרבלות', size: .7, zone: 'cold' },
        { kind: 'vessel-narrow', name: 'כיווץ כלי דם בעור', size: .55, float: true, zone: 'cold' },
        { kind: 'huddle', name: 'הצטופפות', size: .6, zone: 'cold' },
        { kind: 'frog', name: 'פויקילותרמי: צפרדע', size: .45, zone: 'cold' },
        { kind: 'dog-pant', name: 'הלחתה', size: .8, zone: 'hot' },
        { kind: 'thermo-hot', name: 'טמפרטורה גבוהה', size: .6, zone: 'hot' },
        { kind: 'cow-sweat', name: 'הזעה', size: 1.1, zone: 'hot' },
        { kind: 'vessel-wide', name: 'הרחבת כלי דם בעור', size: .55, float: true, zone: 'hot' },
        { kind: 'hen-wings', name: 'פריסת כנפיים', size: .65, zone: 'hot' },
        { kind: 'lizard', name: 'פויקילותרמי: לטאה', size: .65, zone: 'hot' },
        { kind: 'drink', name: 'שתיית מים', size: .8, zone: 'hot' }
      ],
      particles: [
        { kind: 'snow', count: 30, move: 'fall', colors: ['#ffffff', '#cdefff'], from: .4, to: 1 },
        { kind: 'spark', count: 30, move: 'rise', colors: ['#ff8a2a', '#ffd35c', '#ff5a2a'], from: 0, to: .58 }
      ]
    }
  },
  {
    id: 'heat-farmer',
    name: 'ויסות חום על ידי החקלאי',
    about: 'תנאי ממשק, ויסות חום בעוף, תכנון הלול, אוורור, קירור, חימום ומבנים מבוקרי אקלים.',
    art: 'assets/heat-farmer.svg', backdrop: 'assets/bg-heat-farmer.svg',
    color: '#1f6f93', tint: '#cdeaf6',
    layer: {
      path: 'wind', colors: ['#bff0ff', '#4fc0ea', '#ffc36b'], glow: '#7fe3ff',
      elements: [
        { kind: 'coop-open', name: 'לול קונבנציונלי', size: 1.3 },
        { kind: 'fan', name: 'מאוורר', size: .7 },
        { kind: 'shade-net', name: 'רשת צל', size: 1 },
        { kind: 'drinker', name: 'מים קרים', size: .5 },
        { kind: 'neutral', name: 'טמפרטורה תרמונטרלית', size: .6 },
        { kind: 'coop-closed', name: 'לול מבוקר אקלים', size: 1.35 },
        { kind: 'pad', name: 'מזרון לח', size: .8 },
        { kind: 'light', name: 'תאורה', size: .45, float: true },
        { kind: 'roof-spray', name: 'המטרה עקיפה', size: 1.1 },
        { kind: 'heater', name: 'חימום אפרוחים', size: .75 },
        { kind: 'shade-tree', name: 'עץ צל', size: 1.4 },
        { kind: 'feeder', name: 'תזונה מותאמת', size: .5 }
      ],
      particles: [
        { kind: 'wind', count: 9, move: 'side', colors: ['#ffffff', '#a8e6fb'] },
        { kind: 'feather', count: 13, move: 'fall', colors: ['#ffffff', '#ffe3b0', '#f3b06a'] }
      ]
    }
  },
  {
    id: 'immune',
    name: 'מערכת החיסון',
    about: 'מחלות ודרכי הדבקה, קווי ההגנה של הגוף, מערכת החיסון וההבדל בין חיסון פעיל לחיסון סביל.',
    art: 'assets/immune.svg', backdrop: 'assets/bg-immune.svg',
    color: '#13735c', tint: '#d0f0e2',
    layer: {
      path: 'vessel', colors: ['#c4203c', '#e8415a', '#ff8d93'], glow: '#7dffd4',
      elements: [
        { kind: 'skin', name: 'העור: קו הגנה ראשון', size: .6, float: true },
        { kind: 'redcell', name: 'כדורית דם אדומה', size: .36, float: true },
        { kind: 'bacteria', name: 'חיידק', size: .42, float: true },
        { kind: 'neutrophil', name: 'נויטרופיל', size: .5, float: true },
        { kind: 'macrophage', name: 'מאקרופאג בולע חיידק', size: .68, float: true },
        { kind: 'virus', name: 'וירוס', size: .36, float: true },
        { kind: 'bcell', name: 'תא B מייצר נוגדנים', size: .6, float: true },
        { kind: 'antibody', name: 'נוגדן נקשר לאנטיגן', size: .48, float: true },
        { kind: 'tcell', name: 'תא T משמיד תא נגוע', size: .62, float: true },
        { kind: 'vax-active', name: 'חיסון פעיל', size: .5, float: true },
        { kind: 'vax-passive', name: 'חיסון סביל', size: .5, float: true }
      ],
      tube: ['#a81d35', '#ff8a94'],
      particles: [
        { kind: 'cell', count: 9, move: 'drift', colors: ['#c9fff0', '#e8f4ff', '#8ff0cf'] },
        { kind: 'antibody', count: 15, move: 'drift', colors: ['#ffd35c', '#7dffd4'] }
      ]
    }
  },
  {
    id: 'breathing',
    name: 'מערכת הנשימה',
    about: 'תפקידי מערכת הנשימה, חילוף גזים ודיפוזיה, מבנה הנשימה ביונקים, עופות, דבורים וכלבים.',
    art: 'assets/breathing.svg', backdrop: 'assets/bg-breathing.svg',
    color: '#4150a3', tint: '#dde2fb',
    layer: {
      path: 'bubbles', colors: ['#ff9ea6', '#c9b6ff', '#8fd8ff'], glow: '#9fe8ff',
      elements: [
        { kind: 'nose', name: 'נחיריים', size: .55, float: true },
        { kind: 'oxygen', name: 'חמצן', size: .34, float: true },
        { kind: 'trachea', name: 'קנה הנשימה והסמפונות', size: .65, float: true },
        { kind: 'lungs', name: 'ריאות וסרעפת', size: .72, float: true },
        { kind: 'inhale', name: 'שאיפה: הסרעפת יורדת', size: .65, float: true },
        { kind: 'alveoli', name: 'נאדיות עטופות נימי דם', size: .68, float: true },
        { kind: 'exchange', name: 'חילוף גזים', size: .65, float: true },
        { kind: 'co2', name: 'פחמן דו-חמצני', size: .38, float: true },
        { kind: 'exhale', name: 'נשיפה: הסרעפת עולה', size: .65, float: true }
      ],
      tube: ['#d9808e', '#ffffff'],
      particles: [
        { kind: 'air', count: 16, move: 'rise', colors: ['#4db4f0', '#a3b3bd', '#4db4f0'] },
        { kind: 'bubble', count: 14, move: 'rise', colors: ['#ffffff', '#c9f0ff'] }
      ]
    }
  },
  {
    id: 'digestion',
    name: 'מערכת העיכול',
    about: 'מבנה מערכת העיכול, פירוק מכני וכימי של המזון, מים ומינרלים, ואבות המזון שהגוף צריך לתפקוד תקין.',
    art: 'assets/digestion.svg', backdrop: 'assets/bg-digestion.svg',
    color: '#9c5410', tint: '#fbe6bd',
    layer: {
      path: 'folds', colors: ['#d9646c', '#f58f8c', '#ffc2a3'], glow: '#ffe066',
      elements: [
        { kind: 'mouth', name: 'פה: לעיסה ורוק', size: .6, float: true },
        { kind: 'esophagus', name: 'ושט', size: .6, float: true },
        { kind: 'stomach', name: 'קיבה', size: .65, float: true },
        { kind: 'acid', name: 'חומצת קיבה', size: .32, float: true },
        { kind: 'enzyme', name: 'אנזים מפרק מזון', size: .45, float: true },
        { kind: 'liver', name: 'כבד', size: .6, float: true },
        { kind: 'pancreas', name: 'לבלב', size: .58, float: true },
        { kind: 'villi', name: 'מעי דק', size: .7 },
        { kind: 'protein', name: 'חלבון וחומצות אמינו', size: .52, float: true },
        { kind: 'starch', name: 'עמילן וגלוקוז', size: .52, float: true },
        { kind: 'lipid', name: 'טריגליצריד', size: .48, float: true },
        { kind: 'minerals', name: 'מים ומינרלים', size: .46, float: true },
        { kind: 'colon', name: 'מעי גס', size: .62, float: true }
      ],
      tube: ['#b04a4a', '#ffc2b0'],
      particles: [
        { kind: 'grain', count: 20, move: 'fall', colors: ['#f2b440', '#e58a3a', '#8fc95a'] },
        { kind: 'drop', count: 10, move: 'fall', colors: ['#5fbdf0', '#8fd8ff'] }
      ]
    }
  },
  {
    id: 'reproduction',
    name: 'מערכת הרבייה',
    about: 'מבנה מערכת הרבייה, ביוץ והפריה, מחזורי רבייה, הורמונים והתערבות האדם ברבייה חקלאית.',
    art: 'assets/reproduction.svg', backdrop: 'assets/bg-reproduction.svg',
    color: '#a93360', tint: '#ffdbe2',
    layer: {
      path: 'helix', colors: ['#ff5f8f', '#ffd06b', '#c79bff'], glow: '#ffb3cf',
      elements: [
        { kind: 'hormones', name: 'היפותלמוס והיפופיזה', size: .6, float: true },
        { kind: 'ovary', name: 'שחלה: זקיקים וגופיף צהוב', size: .55, float: true },
        { kind: 'ovum', name: 'ביצית', size: .45, float: true },
        { kind: 'testis', name: 'אשך', size: .52, float: true },
        { kind: 'sperm', name: 'תא זרע', size: .42, float: true },
        { kind: 'fertilize', name: 'הפריה', size: .56, float: true },
        { kind: 'division', name: 'ביצית מופרית מתחלקת', size: .55, float: true },
        { kind: 'uterus', name: 'קרני הרחם אצל הכלבה', size: .65, float: true },
        { kind: 'fetus', name: 'עובר ברחם', size: .55, float: true },
        { kind: 'puppy', name: 'גור שזה עתה נולד', size: .55 },
        { kind: 'ivf', name: 'הפריה חוץ גופית', size: .5 }
      ],
      particles: [
        { kind: 'egg', count: 7, move: 'drift', colors: ['#ffd98a', '#ffb7c8'] },
        { kind: 'swimmer', count: 13, move: 'side', colors: ['#ffffff', '#ffe3ee'] },
        { kind: 'star', count: 14, move: 'rise', colors: ['#fff3c0', '#ffc2dc'] }
      ]
    }
  },
  {
    id: 'dogs',
    name: 'כלבים',
    about: 'עור ופרווה, ייחום והמלטה, התפתחות הגור, יצרי התנהגות, מחלות וחיסונים ותנאי גידול נאותים.',
    art: 'assets/dogs.svg', backdrop: 'assets/bg-dogs.svg',
    color: '#6a3d8f', tint: '#ecdffa',
    layer: {
      path: 'paws', colors: ['#e3bd84', '#f0d9ae', '#d9a86a'], glow: '#ffd98a',
      elements: [
        { kind: 'coat', name: 'פרווה כפולה', size: .8 },
        { kind: 'dog-skin', name: 'שכבות העור', size: .6, float: true },
        { kind: 'estrus', name: 'מחזור הייחום', size: .6, float: true },
        { kind: 'nursing', name: 'המלטה והנקה', size: .7 },
        { kind: 'stages', name: 'שלבי ההתפתחות', size: .75 },
        { kind: 'social', name: 'חיברות', size: .9 },
        { kind: 'sniff', name: 'יצר הרחה', size: .75 },
        { kind: 'guard', name: 'יצר הגנה ושמירה', size: .85 },
        { kind: 'play', name: 'יצר משחק', size: .8 },
        { kind: 'rabies', name: 'כלבת', size: .75 },
        { kind: 'tick', name: 'קרצייה', size: .45, float: true },
        { kind: 'dog-vax', name: 'חיסונים לכלב', size: .55, float: true },
        { kind: 'kennel', name: 'תנאי גידול נאותים', size: .9 },
        { kind: 'law', name: 'חוק צער בעלי חיים', size: .55, float: true }
      ],
      particles: [
        { kind: 'paw', count: 12, move: 'rise', colors: ['#b98be0', '#ffd98a', '#ffffff'] },
        { kind: 'leaf', count: 9, move: 'fall', colors: ['#8fd44f', '#d6ec6c'] }
      ]
    }
  }
];

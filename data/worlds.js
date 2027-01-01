/*
  רשימת העולמות. כדי להוסיף עולם או לשנות שם, עורכים רק את הקובץ הזה.

  id        מזהה באנגלית, ייחודי לכל עולם
  name      השם שמופיע בכרטיס
  about     משפט התיאור
  art       איור הכרטיס
  color     צבע העולם (כהה, טקסט לבן מופיע עליו)
  tint      גוון בהיר לרקע הכרטיס

  layer.elements  האלמנטים לפי הסדר שבו פוגשים אותם במסע. kind הוא הציור ב-assets/elements וההסבר ב-data/cards.js,
                  name השם שמופיע מעליו. המקום שלו בעולם נקבע בקובץ של העולם ב-js/worlds
*/

const WORLDS = [
  {
    id: 'intro',
    name: 'מבוא לחקלאות',
    about: 'מהי חקלאות, תיאוריית מלתוס, המהפכה הירוקה, שיפורים טכנולוגיים והקשר בין ייצור מזון, כלכלה וסביבה.',
    art: 'assets/intro.svg',
    color: '#2f7a3c', tint: '#d5efc4',
    layer: {
      elements: [
        { kind: 'malthus', name: 'תאוריית מלתוס' },
        { kind: 'wheat', name: 'זן משופר' },
        { kind: 'npk', name: 'דשן NPK' },
        { kind: 'drip', name: 'השקיה מתקדמת' },
        { kind: 'pest', name: 'הדברת מזיקים' },
        { kind: 'tractor', name: 'מיכון חקלאי' },
        { kind: 'layer', name: 'תרנגולת מטילה' },
        { kind: 'animalfood', name: 'מזון מן החי' },
        { kind: 'truck', name: 'הובלה בקירור' },
        { kind: 'methane', name: 'פליטת מתאן מהעיכול' },
        { kind: 'greenhouse', name: 'אפקט החממה' }
      ]
    }
  },
  {
    id: 'heat-animals',
    name: 'ויסות חום בעלי חיים',
    about: 'הומאותרמיים ופויקילותרמיים, מנגנוני ויסות חום, מעבר חום, חילוף חומרים ועומס חום בסביבה.',
    art: 'assets/heat-animals.svg',
    color: '#bf4d16', tint: '#ffe0b5',
    layer: {
      elements: [
        { kind: 'thermo-cold', name: 'טמפרטורה נמוכה' },
        { kind: 'hen-fluff', name: 'סימור נוצות' },
        { kind: 'dog-curl', name: 'התכרבלות' },
        { kind: 'vessel-narrow', name: 'כיווץ כלי דם בעור' },
        { kind: 'huddle', name: 'הצטופפות' },
        { kind: 'frog', name: 'פויקילותרמי: צפרדע' },
        { kind: 'drink', name: 'שתיית מים' },
        { kind: 'thermo-hot', name: 'טמפרטורה גבוהה' },
        { kind: 'dog-pant', name: 'הלחתה' },
        { kind: 'cow-sweat', name: 'הזעה' },
        { kind: 'vessel-wide', name: 'הרחבת כלי דם בעור' },
        { kind: 'hen-wings', name: 'פריסת כנפיים' },
        { kind: 'lizard', name: 'פויקילותרמי: לטאה' }
      ]
    }
  },
  {
    id: 'heat-farmer',
    name: 'ויסות חום על ידי החקלאי',
    about: 'תנאי ממשק, ויסות חום בעוף, תכנון הלול, אוורור, קירור, חימום ומבנים מבוקרי אקלים.',
    art: 'assets/heat-farmer.svg',
    color: '#1f6f93', tint: '#cdeaf6',
    layer: {
      elements: [
        { kind: 'neutral', name: 'טמפרטורה תרמונטרלית' },
        { kind: 'coop-open', name: 'לול קונבנציונלי' },
        { kind: 'fan', name: 'מאוורר' },
        { kind: 'drinker', name: 'מים קרים' },
        { kind: 'feeder', name: 'תזונה מותאמת' },
        { kind: 'heater', name: 'חימום אפרוחים' },
        { kind: 'shade-net', name: 'רשת צל' },
        { kind: 'shade-tree', name: 'עץ צל' },
        { kind: 'stable', name: 'אורווה' },
        { kind: 'dairy', name: 'רפת חלב' },
        { kind: 'roof-spray', name: 'המטרה עקיפה' },
        { kind: 'coop-closed', name: 'לול מבוקר אקלים' },
        { kind: 'pad', name: 'מזרון לח' },
        { kind: 'light', name: 'תאורה' }
      ]
    }
  },
  {
    id: 'immune',
    name: 'מערכת החיסון',
    about: 'מחלות ודרכי הדבקה, קווי ההגנה של הגוף, מערכת החיסון וההבדל בין חיסון פעיל לחיסון סביל.',
    art: 'assets/immune.svg',
    color: '#13735c', tint: '#d0f0e2',
    layer: {
      elements: [
        { kind: 'skin', name: 'העור: קו הגנה ראשון' },
        { kind: 'saliva', name: 'רוק וריריות' },
        { kind: 'bacteria', name: 'חיידק' },
        { kind: 'inflammation', name: 'תגובה דלקתית' },
        { kind: 'neutrophil', name: 'נויטרופיל' },
        { kind: 'macrophage', name: 'מאקרופאג בולע חיידק' },
        { kind: 'redcell', name: 'כדורית דם אדומה' },
        { kind: 'virus', name: 'וירוס' },
        { kind: 'bcell', name: 'תא B מייצר נוגדנים' },
        { kind: 'antibody', name: 'נוגדן נקשר לאנטיגן' },
        { kind: 'tcell', name: 'תא T משמיד תא נגוע' },
        { kind: 'memory', name: 'תא זיכרון' },
        { kind: 'vax-active', name: 'חיסון פעיל' },
        { kind: 'vax-passive', name: 'חיסון סביל' }
      ]
    }
  },
  {
    id: 'breathing',
    name: 'מערכת הנשימה',
    about: 'תפקידי מערכת הנשימה, חילוף גזים ודיפוזיה, מבנה הנשימה ביונקים, עופות, דבורים וכלבים.',
    art: 'assets/breathing.svg',
    color: '#4150a3', tint: '#dde2fb',
    layer: {
      elements: [
        { kind: 'nose', name: 'נחיריים' },
        { kind: 'oxygen', name: 'חמצן' },
        { kind: 'trachea', name: 'קנה הנשימה והסמפונות' },
        { kind: 'lungs', name: 'ריאות וסרעפת' },
        { kind: 'inhale', name: 'שאיפה: הסרעפת יורדת' },
        { kind: 'alveoli', name: 'נאדיות עטופות נימי דם' },
        { kind: 'exchange', name: 'חילוף גזים' },
        { kind: 'redcell', name: 'כדורית דם אדומה' },
        { kind: 'bodycell', name: 'תא הגוף: הפקת אנרגיה' },
        { kind: 'co2', name: 'פחמן דו-חמצני' },
        { kind: 'exhale', name: 'נשיפה: הסרעפת עולה' }
      ]
    }
  },
  {
    id: 'digestion',
    name: 'מערכת העיכול',
    about: 'מבנה מערכת העיכול, פירוק מכני וכימי של המזון, מים ומינרלים, ואבות המזון שהגוף צריך לתפקוד תקין.',
    art: 'assets/digestion.svg',
    color: '#9c5410', tint: '#fbe6bd',
    layer: {
      elements: [
        { kind: 'mouth', name: 'פה: לעיסה ורוק' },
        { kind: 'esophagus', name: 'ושט' },
        { kind: 'stomach', name: 'קיבה' },
        { kind: 'acid', name: 'חומצת קיבה' },
        { kind: 'enzyme', name: 'אנזים מפרק מזון' },
        { kind: 'protein', name: 'חלבון וחומצות אמינו' },
        { kind: 'liver', name: 'כבד' },
        { kind: 'pancreas', name: 'לבלב' },
        { kind: 'lipid', name: 'טריגליצריד' },
        { kind: 'starch', name: 'עמילן וגלוקוז' },
        { kind: 'villi', name: 'מעי דק' },
        { kind: 'vitamins', name: 'ויטמינים' },
        { kind: 'minerals', name: 'מים ומינרלים' },
        { kind: 'colon', name: 'מעי גס' },
        { kind: 'out', name: 'פי הטבעת' }
      ]
    }
  },
  {
    id: 'reproduction',
    name: 'מערכת הרבייה',
    about: 'מבנה מערכת הרבייה, ביוץ והפריה, מחזורי רבייה, הורמונים והתערבות האדם ברבייה חקלאית.',
    art: 'assets/reproduction.svg',
    color: '#a93360', tint: '#ffdbe2',
    layer: {
      elements: [
        { kind: 'hormones', name: 'היפותלמוס והיפופיזה' },
        { kind: 'testis', name: 'אשך' },
        { kind: 'ovary', name: 'שחלה: זקיקים וגופיף צהוב' },
        { kind: 'ovum', name: 'ביצית' },
        { kind: 'sperm', name: 'תא זרע' },
        { kind: 'fertilize', name: 'הפריה' },
        { kind: 'division', name: 'ביצית מופרית מתחלקת' },
        { kind: 'uterus', name: 'קרני הרחם אצל הכלבה' },
        { kind: 'implant', name: 'השרשה ברחם' },
        { kind: 'fetus', name: 'עובר ברחם' },
        { kind: 'puppy', name: 'גור שזה עתה נולד' },
        { kind: 'ivf', name: 'הפריה חוץ גופית' }
      ]
    }
  },
  {
    id: 'dogs',
    name: 'כלבים',
    about: 'עור ופרווה, ייחום והמלטה, התפתחות הגור, יצרי התנהגות, מחלות וחיסונים ותנאי גידול נאותים.',
    art: 'assets/dogs.svg',
    color: '#6a3d8f', tint: '#ecdffa',
    layer: {
      elements: [
        { kind: 'estrus', name: 'מחזור הייחום' },
        { kind: 'pregnant', name: 'כלבה בהיריון' },
        { kind: 'nursing', name: 'המלטה והנקה' },
        { kind: 'stages', name: 'שלבי ההתפתחות' },
        { kind: 'social', name: 'חיברות' },
        { kind: 'play', name: 'יצר משחק' },
        { kind: 'sniff', name: 'יצר הרחה' },
        { kind: 'guard', name: 'יצר הגנה ושמירה' },
        { kind: 'kennel', name: 'תנאי גידול נאותים' },
        { kind: 'law', name: 'חוק צער בעלי חיים' },
        { kind: 'rabies', name: 'כלבת' },
        { kind: 'dog-vax', name: 'חיסונים לכלב' },
        { kind: 'coat', name: 'פרווה כפולה' },
        { kind: 'tick', name: 'קרצייה' },
        { kind: 'dog-skin', name: 'שכבות העור' }
      ]
    }
  }
];

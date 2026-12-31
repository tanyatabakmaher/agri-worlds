/*
  רשימת העולמות. כדי להוסיף עולם או לשנות שם, עורכים רק את הקובץ הזה.

  id        מזהה באנגלית, ייחודי לכל עולם
  name      השם שמופיע בכרטיס
  about     משפט התיאור
  art       איור הכרטיס          backdrop  הרקע כשאין מצלמה
  color     צבע העולם (כהה, טקסט לבן מופיע עליו)
  tint      גוון בהיר לרקע הכרטיס

  layer     השכבה הקסומה:
    path      furrows | ice-fire | wind | vessel | bubbles | folds | helix
    colors    צבעי השביל, מהקרוב לרחוק
    glow      צבע הנקודות הזוהרות
    elements  מה עומד לצד השביל, לפי הסדר. kind הוא קובץ ב-assets/elements, size גובה במטרים, float: מרחף
    tube      צבעי הדופן השקופה, בעולמות שהולכים בתוך צינור (לא חובה)
    particles kind: leaf | spark | snow | feather | wind | redcell | cell | antibody |
                    air | bubble | grain | drop | egg | swimmer | star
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
      elements: [{ kind: 'tree', size: 1.5 }, { kind: 'sunflower', size: .6 }, { kind: 'wheat', size: .65 }, { kind: 'tractor', size: .95 }, { kind: 'sprout', size: .4 }, { kind: 'basket', size: .45 }, { kind: 'sunflower', size: .7 }, { kind: 'tree', size: 1.3 }, { kind: 'wheat', size: .55 }],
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
      elements: [{ kind: 'cow', size: 1.05 }, { kind: 'ice', size: .7 }, { kind: 'thermo-cold', size: .6 }, { kind: 'lizard', size: .6 }, { kind: 'flame', size: .55 }, { kind: 'hen', size: .5 }, { kind: 'thermo-hot', size: .6 }, { kind: 'ice', size: .5 }, { kind: 'lizard', size: .5 }, { kind: 'flame', size: .7 }],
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
      elements: [{ kind: 'barn', size: 1.4 }, { kind: 'fan', size: .8 }, { kind: 'hen', size: .45 }, { kind: 'sprinkler', size: .75 }, { kind: 'shade', size: 1.2 }, { kind: 'trough', size: .65 }, { kind: 'cow', size: 1.0 }, { kind: 'fan', size: .65 }],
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
      elements: [{ kind: 'redcell', size: .42, float: true }, { kind: 'whitecell', size: .62, float: true }, { kind: 'virus', size: .42, float: true }, { kind: 'antibody', size: .4, float: true }, { kind: 'redcell', size: .5, float: true }, { kind: 'bacteria', size: .46, float: true }, { kind: 'platelet', size: .3, float: true }, { kind: 'redcell', size: .36, float: true }, { kind: 'antibody', size: .34, float: true }],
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
      elements: [{ kind: 'alveoli', size: .85 }, { kind: 'oxygen', size: .36, float: true }, { kind: 'co2', size: .4, float: true }, { kind: 'lungs', size: .7, float: true }, { kind: 'oxygen', size: .3, float: true }, { kind: 'breeze', size: .6, float: true }, { kind: 'alveoli', size: .65 }, { kind: 'co2', size: .34, float: true }, { kind: 'oxygen', size: .4, float: true }],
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
      elements: [{ kind: 'villi', size: .75 }, { kind: 'corn', size: .5, float: true }, { kind: 'enzyme', size: .42, float: true }, { kind: 'acid', size: .3, float: true }, { kind: 'stomach', size: .7, float: true }, { kind: 'apple', size: .4, float: true }, { kind: 'villi', size: .6 }, { kind: 'bacteria', size: .36, float: true }, { kind: 'enzyme', size: .34, float: true }],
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
      elements: [{ kind: 'egg', size: .5 }, { kind: 'chromosome', size: .55, float: true }, { kind: 'sperm', size: .42, float: true }, { kind: 'chick', size: .45 }, { kind: 'ovum', size: .5, float: true }, { kind: 'embryo', size: .6 }, { kind: 'sperm', size: .36, float: true }, { kind: 'chromosome', size: .45, float: true }, { kind: 'chick', size: .4 }],
      particles: [
        { kind: 'egg', count: 7, move: 'drift', colors: ['#ffd98a', '#ffb7c8'] },
        { kind: 'swimmer', count: 13, move: 'side', colors: ['#ffffff', '#ffe3ee'] },
        { kind: 'star', count: 14, move: 'rise', colors: ['#fff3c0', '#ffc2dc'] }
      ]
    }
  }
];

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
    map       מפת השבילים, מתוך MAPS שלמטה. flip: true הופך ימין ושמאל
    particles kind: leaf | spark | snow | feather | wind | redcell | cell | antibody |
                    air | bubble | grain | drop | egg | swimmer | star
              count: כמה,  move: fall | rise | drift | side,  colors: צבעים,
              from/to: טווח גובה במסך (לא חובה)
*/

/*
  מפות השבילים. places: מקומות במטרים אמיתיים, [ימינה, קדימה]. כל מפה נכנסת בשטח של כ-2.5 על 3 מטרים בחדר. start היא ההתחלה, מספר הוא תחנה, אות היא פיצול בלי תחנה.
  trails: שבילים בין מקומות, [מ, אל, כמה מתעקל]. אפשר להוסיף מקומות ושבילים בלי לשנות קוד.
*/
const MAPS = {
  delta: {
    places: { start: [0, .2], a: [0, .9], 1: [-.95, 1.3], 2: [.95, 1.25], 3: [-1.2, 2.2], 4: [0, 1.9], 5: [1.2, 2.15], 6: [0, 2.8] },
    trails: [['start', 'a', .03], ['a', 1, .1], ['a', 2, -.1], [1, 3, .08], [1, 4, -.1], [2, 4, .1], [2, 5, -.08], [3, 6, .15], [4, 6, .06], [5, 6, -.15]]
  },
  river: {
    places: { start: [0, .2], 1: [.05, .9], 2: [-1, 1.4], b: [.8, 1.5], 3: [1.25, 2.25], 4: [-.05, 1.95], 5: [-1.1, 2.4], 6: [.45, 2.8] },
    trails: [['start', 1, -.03], [1, 2, .1], [1, 'b', -.1], ['b', 3, -.07], ['b', 4, .09], [2, 4, -.1], [2, 5, .12], [4, 5, .08], [4, 6, -.08], [3, 6, -.12]]
  },
  islands: {
    places: { start: [0, .2], a: [0, .85], 1: [-1.1, 1.2], 2: [0, 1.7], 3: [1.1, 1.15], 4: [-.95, 2.2], 5: [.95, 2.25], 6: [0, 2.85] },
    trails: [['start', 'a', .02], ['a', 1, -.09], ['a', 2, .08], ['a', 3, .09], [1, 4, .12], [2, 4, -.09], [2, 5, .09], [3, 5, -.12], [4, 6, .1], [5, 6, -.1]]
  }
};

const WORLDS = [
  {
    id: 'intro',
    name: 'מבוא לחקלאות',
    about: 'מהי חקלאות, תיאוריית מלתוס, המהפכה הירוקה, שיפורים טכנולוגיים והקשר בין ייצור מזון, כלכלה וסביבה.',
    art: 'assets/intro.svg', backdrop: 'assets/bg-intro.svg',
    color: '#2f7a3c', tint: '#d5efc4',
    layer: {
      path: 'furrows', colors: ['#7a4a26', '#5fa845', '#c6e86a'], glow: '#ffd84a',
      map: 'delta',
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
      map: 'islands',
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
      map: 'river',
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
      map: 'delta', flip: true,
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
      map: 'islands', flip: true,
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
      map: 'river', flip: true,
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
      map: 'delta',
      particles: [
        { kind: 'egg', count: 7, move: 'drift', colors: ['#ffd98a', '#ffb7c8'] },
        { kind: 'swimmer', count: 13, move: 'side', colors: ['#ffffff', '#ffe3ee'] },
        { kind: 'star', count: 14, move: 'rise', colors: ['#fff3c0', '#ffc2dc'] }
      ]
    }
  }
];

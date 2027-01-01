# עולמות החקלאות

משחק לתלמידים שלומדים חקלאות לבגרות, 5 יחידות. פותחים קישור בטלפון, בוחרים אחד משמונה עולמות ויוצאים למסע בתוך עולם תלת-ממדי. התחנות מופיעות לאורך השביל לפי סדר החומר, ולחיצה על כל אלמנט פותחת הסבר. מסמך הדרישות הראשון נמצא ב-[docs/PRD.md](docs/PRD.md). מאז הוחלט להוסיף תוכן לימודי, ולהחליף את המצלמה בעולמות תלת-ממדיים.

HTML, CSS ו-JavaScript רגילים, בלי שלב בנייה. הספרייה היחידה היא three.js, והיא נמצאת כאן בתיקייה `js/lib`.

## המסעות

| עולם | המסלול |
|---|---|
| מבוא לחקלאות | מהתיאוריה של מלתוס אל המהפכה הירוקה, הטכנולוגיה והחקלאות של היום |
| ויסות חום של בעלי חיים | אזור קר, אזור ממוזג ומדבר |
| ויסות חום על ידי החקלאי | לולים, אורוות, רפת ומחלבה |
| מערכת החיסון | חווה שבה לומדים על מחלות והדבקה, כניסה דרך הפה של כלב, ומשם לאורך הגוף ובתוך הדם |
| מערכת הנשימה | חווה עם חיות וכוורות, כניסה דרך הנחיר של כלב, קנה הנשימה, בחירה בין ריאה ימנית לשמאלית, נאדיות, ואז רכיבה על כדורית דם אל תאי הגוף ובחזרה |
| מערכת העיכול | אזור האכלה במשק, כניסה דרך הפה של כלב, ומשם דרך הוושט, הקיבה והמעיים עד פי הטבעת |
| מערכת הרבייה | הרחם, קרני הרחם והחצוצרות, הפריה והשתרשות |
| כלבים | כלבה בהיריון, גורים, גזעים שונים והליכה על הפרווה |

## איך זה עובד

- **השביל קבוע.** קדימה תמיד נשארים עליו. ימינה ושמאלה נדלקים רק לפני פיצול (`js/trail.js`).
- **הליכה** בצעדים אמיתיים או בכפתור. **מבט חופשי** בסיבוב הטלפון או בגרירה באצבע (`js/steps.js`).
- **המנוע** ב-`js/engine.js`: תאורה, מצלמה, תוויות ולחיצה על אלמנטים.
- **ארגז הכלים** ב-`js/kit.js` (קרקע, דופן של צינור, צמחים, חיות, אלמנטים) וב-`js/parts.js` (תאים, מולקולות ואיברים).
- **כל עולם** בקובץ משלו ב-`js/worlds`. הדגמים ב-`assets/models`.
- **תחנות הלימוד**: שער זהב זהה בכל העולמות, ובפנים דגם שמתקדם בצעדים ושאלה בסוף. המנגנון ב-`js/station.js`, הטקסטים ב-`data/stations.js`, והדגמים ב-`js/stages`. במערכת החיסון יש 13 תחנות: שבע על מחלות והדבקה בחווה שבתחילת המסע, ושש על קווי ההגנה והחיסונים בתוך הגוף. במערכת העיכול יש 16 תחנות: שתיים באזור ההאכלה, ו-14 לאורך הגוף. במערכת הנשימה יש 15 תחנות: שש בחווה שבתחילת המסע, על תפקידי הנשימה, חום הגוף, עופות, דבורים וכלבים, ותשע לאורך דרכי הנשימה והדם. בעולמות האחרים עדיין אין תחנות.
- **ההסברים** ב-`data/cards.js`, והתצוגה שלהם ב-`js/card.js`. הציורים ב-`assets/elements` וב-`assets/extras`.
- **שורת מצב** בתחתית המסך מציגה את מספר הגרסה. לחיצה עליה פותחת יומן קצר של מה שעבד ומה שנכשל בטלפון הזה. היומן לא נשמר ולא נשלח.

## שינוי עולם

- שם, תיאור ורשימת האלמנטים לפי הסדר: [data/worlds.js](data/worlds.js).
- המקום של כל אלמנט: הקריאה `element('שם', מטרים לאורך השביל, מטרים הצידה, גובה, דגם)` בקובץ של העולם ב-`js/worlds`.
- הטקסט של כל הסבר: [data/cards.js](data/cards.js).
- התחנות: [data/stations.js](data/stations.js). בראש הקובץ יש הסבר על כל שדה.
- אחרי כל שינוי מעלים את המספר `?v=` בכל השורות של `index.html` ואת `VERSION` בראש `js/app.js`, כדי שהטלפונים יטענו את הגרסה החדשה.

## מקורות לתוכן

לא כותבים כאן שום דבר בלי מקור. המקור של כל הסבר מופיע בתחתית החלון שלו.

- חוברת הסיכום לבגרות בחקלאות, ותוכנית הלימודים בחקלאות תשפ"ה. הן לא נמצאות כאן, והטקסטים נכתבו במילים שלנו.
- [תשובות לבגרות בבעלי חיים, קיץ תשפ"ה](https://meyda.education.gov.il/files/Pop/0files/agriculture/animals-tashpah.pdf), משרד החינוך.
- [מסמך על תכנון ובנייה של אורוות](https://www.gov.il/BlobFolder/reports/tichnun-bnia-urvot/he/animals_health_tichnun_bnia_urvot.pdf), משרד החקלאות. טיוטה.
- [משק הבקר והחלב, גיליון 408](https://akol.co.il/icbaapp/articles/0408/408.2020.33.pdf), 2020.
- [השליה של הכלבה](https://placentation.ucsd.edu/dog.html), University of California San Diego.
- לומדת מערכת החיסון, שעליה מבוססות רוב התחנות בעולם מערכת החיסון. הטקסטים במילים שלנו.
- המספרים בתחנות: [דוח השירותים הווטרינריים 2024](https://www.gov.il/BlobFolder/guide/dohot-shnatim-vet/he/annual_report_of_eterinary_ervices_and_livestock_health_2024.pdf), [שאלות ותשובות על כלבת](https://www.gov.il/BlobFolder/guide/rabies_kills/he/questions_and_answers_about_rabies.pdf), [כלבת ב-2025](https://www.israelhayom.co.il/health/article/21075673), [מקרי המוות ב-1996 וב-1997](https://wwwnc.cdc.gov/eid/article/5/2/99-0227), [מקרה המוות ב-2026](https://www.ice.co.il/health/news/article/1140002), [שטיפת פצע, WHO](https://www.who.int/News-Room/Fact-Sheets/Detail/Rabies), [חיסון 70% מהכלבים, WOAH](https://www.woah.org/en/article/stepping-up-dog-population-management-to-achieve-rabies-elimination/), [משקל כלבים, APOP](https://petobesityprevention.org/2022-state-of-pet-obesity-report-summary), [זמן ההדבקה מקרצייה](https://pmc.ncbi.nlm.nih.gov/articles/PMC12093681/), [תקנות ההסגר](https://faolex.fao.org/docs/pdf/isr21083.pdf).
- לומדת מערכת העיכול, שעליה מבוססות התחנות בעולם מערכת העיכול. הטקסטים במילים שלנו.
- הבדיקות בתחנות העיכול: [הרוק של הכלב](https://pmc.ncbi.nlm.nih.gov/articles/PMC5969230/), [ספיגת המים במעיים](https://openstax.org/books/anatomy-and-physiology/pages/23-5-the-small-and-large-intestines), [פירוק וספיגה של רכיבי המזון](https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look), [האנרגיה בשומן ובפחמימות](https://openstax.org/books/nutrition/pages/2-2-fats), [העיכול של מעלי גירה](https://extension.umn.edu/dairy-nutrition/ruminant-digestive-system) מאוניברסיטת מינסוטה, ו[ויטמינים אצל כלבים](https://purinainstitute.com/sites/default/files/2024-02/HOT-TOPIC-Vitamins-in-pet-food.pdf) מ-Purina Institute.
- לומדת מערכת הנשימה, שעליה מבוססות התחנות בעולם מערכת הנשימה. הטקסטים במילים שלנו.
- הבדיקות בתחנות הנשימה: [הנשימה של עופות](https://pmc.ncbi.nlm.nih.gov/articles/PMC3763801) ו[שקי האוויר](https://faculty.weber.edu/jcavitt/OrnLect/Lecture%2010.%20Avian%20Respiration.pdf), [אונות הריאה של הכלב](https://open.lib.umn.edu/dogcatanatomylabguide/chapter/part-2-lungs-and-bronchi/) מאוניברסיטת מינסוטה, [קצבי נשימה במנוחה](https://www.merckvetmanual.com/multimedia/table/resting-respiratory-rates) מהמדריך של מרק, [עקת חום בפרות](https://extension.msstate.edu/publications/recognizing-heat-stress-dairy-cattle-how-visually-record-respiration-rate), [הנשימה של הסוס](https://ker.com/?p=15922), [מצוקה נשימתית בכלבים](https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/recognizing-and-responding-canine-respiratory-distress) מאוניברסיטת קורנל, [זיעה אצל כלבים](https://www.akc.org/expert-advice/health/do-dogs-sweat/), [מנגנון הנשימה והבקרה שלו](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing), [הנשימה של חרקים](https://genent.cals.ncsu.edu/bug-bytes/respiratory-system/), [הנשימה של דבורים](https://www.honeybeesuite.com/respiration-and-circulation-in-honey-bees/), [ויסות החום בכוורת](https://pmc.ncbi.nlm.nih.gov/articles/PMC8079341) ו[קירור אצל עופות](https://extension.psu.edu/hot-weather-management-of-poultry).
- [OpenStax Anatomy and Physiology 2e](https://openstax.org/details/books/anatomy-and-physiology-2e), לבדיקת הצורה של איברים ותאים. הספר עוסק באדם.

העולמות הם הדמיה ולא צילום. הגדלים, המרחקים והצבעים בתוך הגוף הותאמו כדי שיהיה אפשר ללכת ולראות.

## הפעלת הקישור ב-GitHub Pages

ב-**Settings**, תחת **Pages**, בוחרים **Deploy from a branch**, את הענף `main` ואת התיקייה `/ (root)`, ולוחצים **Save**.

## הרצה במחשב

`python3 -m http.server 8000` ואז `http://localhost:8000`.

## פרטיות

אין שימוש במצלמה. נתוני התנועה מעובדים במכשיר בלבד, לא נשמרים ולא נשלחים, ואין באתר מעקב או שרת. לא שומרים כאן סיסמאות, מפתחות או פרטי תלמידים.

## קרדיטים

הדגמים, הקוד והגופנים מפורטים ב-[CREDITS.md](CREDITS.md).

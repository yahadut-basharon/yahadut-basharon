// התוכן ההתחלתי של העיתון: מדורים, כתבות וגיליונות.
// אפשר להוסיף, לערוך ולמחוק כתבות וגיליונות מאזור הניהול (index.html?admin), בלי לגעת בקובץ הזה.
window.PAPER = {
  // שמות ישנים של מדורים, שמומרים לשם החדש בכתבות ששמורות מאזור הניהול
  renamedCats: { 'פרסומים': 'מזל טוב', 'משפחה ופנאי': 'טיפטופים' },
  categories: ['חדשות נתניה והשרון', 'יהדות ופרשת שבוע', 'קהילה ואירועים', 'טיפטופים', 'מזל טוב', 'קוראים וכותבים'],

  articles: [
    {
      id: 'a729-14', cat: 'חדשות נתניה והשרון', featured: true,
      title: 'סערה במועצת העיר: טלי מולנר דורשת לעצור את הפטור לבתי הכנסת',
      teaser: 'בדיון על התמיכות העירוניות לשנת 2027 דרשה יו"ר האופוזיציה טלי מולנר לעצור את הפטור מארנונה לבתי הכנסת, ופנתה למשרד הפנים. ראש העיר אבי סלמה עמד בתוקף על המשך התמיכה בבתי הכנסת ובמוסדות הדת.',
      issue: 729, page: 14, date: '3.12.2026', img: 'articles/a729-14.jpg', clip: 'articles/a729-14.jpg'
    },
    {
      id: 'a729-16', cat: 'חדשות נתניה והשרון',
      title: 'ממשלה שתישען על המפלגות הערביות? הציבור החרדי מול הכרעה',
      teaser: 'גדי איזנקוט מנסה להקים ממשלה חלופית, ואחת האפשרויות היא תמיכה של המפלגות הערביות. המפלגות החרדיות צריכות להחליט אם להישאר בגוש הימין או להצטרף למהלך החדש, ובעולם התורה שואלים מה זה אומר לעתיד.',
      issue: 729, page: 16, date: '3.12.2026', img: 'articles/a729-16.jpg', clip: 'articles/a729-16.jpg'
    },
    {
      id: 'a729-34', cat: 'קהילה ואירועים',
      title: 'ראש העיר אבי סלמה חזר לבית הכנסת הגדול שבו ישב כילד',
      teaser: 'בית הכנסת הגדול "שונה הלכות" בנתניה חגג 90 שנה, בהשתתפות הרב הראשי הרב קלמן בר. ראש העיר אבי סלמה סיפר שהגיע לשם כתלמיד עם כיתתו, וזוכר עד היום את המקום שבו ישב.',
      issue: 729, page: 34, date: '3.12.2026', img: 'articles/a729-34.jpg', clip: 'articles/a729-34.jpg'
    },
    {
      id: 'a729-40', cat: 'קהילה ואירועים',
      title: 'המונים חגגו את י"ט כסלו בהתוועדות של "מטה משיח" בנתניה',
      teaser: 'מאות תושבים מכל גווני הקהילה הגיעו להתוועדות המרכזית של חג הגאולה, שארגן "מטה משיח – נתניה" עם המועצה הדתית והעירייה. השתתפו רבנים, ראש העיר וחברי מועצה, והזמר יוני שלמה ליווה את הערב בניגונים.',
      issue: 729, page: 40, date: '3.12.2026', img: 'articles/a729-40.jpg', clip: 'articles/a729-40.jpg'
    },
    {
      id: 'a729-26', cat: 'קהילה ואירועים',
      title: 'התוועדות י"ט כסלו בבית המדרש "קול יעקב" מילאה את היכל רפאל',
      teaser: 'בית המדרש "קול יעקב" בראשות הרב יהודה גבאי ערך התוועדות גדולה לכבוד ראש השנה לחסידות. תושבים רבים גדשו את האולם, ובאירוע השתתפו ראש העיר אבי סלמה, סגנו שליו אלגלי ואישי ציבור.',
      issue: 729, page: 26, date: '3.12.2026', img: 'articles/a729-26.jpg', clip: 'articles/a729-26.jpg'
    },
    {
      id: 'a729-20', cat: 'חדשות נתניה והשרון',
      title: 'הנהלת רשת "בני יוסף" ביקרה במוסדות "פני מאיר" בכפר יונה',
      teaser: 'מנכ"ל הרשת, הסמנכ"לים וצוות הפיקוח סיירו בתלמוד התורה ובבית הספר, צפו בשיעורים ושוחחו עם התלמידים. האורחים שיבחו את הרמה הלימודית ואת דרך הארץ של התלמידים.',
      issue: 729, page: 20, date: '3.12.2026', img: 'articles/a729-20.jpg', clip: 'articles/a729-20.jpg'
    },
    {
      id: 'a729-38', cat: 'חדשות נתניה והשרון',
      title: 'נתניה התורנית מתרחבת: מקריית צאנז ועד השכונות המבוקשות',
      teaser: 'סקירה של אזורי המגורים של הציבור החרדי בעיר: קריית צאנז הוותיקה, המרכז הליטאי והספרדי בלב העיר, ורמת אפרים שמושכת משפחות צעירות. מה מאפיין כל אזור, ואיפה מחפשים היום דירות.',
      issue: 729, page: 38, date: '3.12.2026', img: 'articles/a729-38.jpg', clip: 'articles/a729-38.jpg'
    },
    {
      id: 'a728-14', cat: 'חדשות נתניה והשרון', featured: true,
      title: 'סערת חנוכה במועצת העיר: מי מתנגד לאירועי החג לתושבים?',
      teaser: 'בישיבת מועצת העיר נתניה התפתח ויכוח סוער סביב תוספת של 400 אלף שקל לאירועי חנוכה למגזר החרדי. האופוזיציה דרשה פירוט של התקציב, והקואליציה, בגיבוי ראש העיר, דחתה את הטענות.',
      issue: 728, page: 14, date: '26.11.2026', img: 'articles/a728-14.jpg', clip: 'articles/a728-14.jpg'
    },
    {
      id: 'a728-20', cat: 'יהדות ופרשת שבוע',
      title: 'שירת הבקשות כובשת את נתניה',
      teaser: 'מדי ליל שבת בשעה 20:00 מתכנסים תושבים בשכונות העיר לשירת הבקשות, עם מיטב הפייטנים. המיזם של סיעת ש"ס יוצא לדרך בשיתוף העירייה, המועצה הדתית ועמותת "רגעים".',
      issue: 728, page: 20, date: '26.11.2026', img: 'articles/a728-20.jpg', clip: 'articles/a728-20.jpg'
    },
    {
      id: 'a728-22', cat: 'חדשות נתניה והשרון',
      title: 'גל פריצות ברחוב אברהם שפירא: התושבים דורשים יותר סיורים',
      teaser: 'ציוד יקר של מיזם התהילים לילדים נגנב, ונעשה ניסיון פריצה לבית רב השכונה. חבר המועצה רפאל נמני סייר בשכונה עם התושבים ופנה למשטרה.',
      issue: 728, page: 22, date: '26.11.2026', img: 'articles/a728-22.jpg', clip: 'articles/a728-22.jpg'
    },
    {
      id: 'a728-38', cat: 'יהדות ופרשת שבוע',
      title: 'חנוכה: פנינים ומושגים',
      teaser: 'למה לחנוכייה שמונה קנים ולמנורה שבעה, מה מסתתר בשם "חנוכה", ומה לומדים מנר שמאיר לאחרים. מדור מיוחד לקראת החג.',
      issue: 728, page: 38, date: '26.11.2026', img: 'articles/a728-38.jpg', clip: 'articles/a728-38.jpg'
    },
    {
      id: 'a728-30', cat: 'קהילה ואירועים',
      title: 'התוועדות י"ט כסלו במלון "שלמה המלך"',
      teaser: 'עיריית נתניה והמועצה הדתית הזמינו את הציבור להתוועדות חג הגאולה, במרכז האירועים של מלון שלמה המלך ברחוב המעפילים 18, בהשתתפות רבני העיר.',
      issue: 728, page: 30, date: '26.11.2026', img: 'articles/a728-30.jpg', clip: 'articles/a728-30.jpg'
    },
    {
      id: 'a728-34', cat: 'קהילה ואירועים',
      title: 'נוף השרון חוגגת הכנסת ספר תורה',
      teaser: 'ספר תורה באדיבות משפחת עמרם, תהלוכה ברחבי השכונה, הקפות בבית משיח נוף השרון, והתוועדות חג הגאולה במתנ"ס רמת חן.',
      issue: 728, page: 34, date: '26.11.2026', img: 'articles/a728-34.jpg', clip: 'articles/a728-34.jpg'
    },
    {
      id: 'a728-34b', cat: 'טיפטופים',
      title: 'תהילים ונהנים: מאות ילדים במסיבת חנוכה',
      teaser: 'המיזם של ר\' אהרון עזרא, שמאחד מדי שבת מאות ילדים והורים סביב תורה ושמחה, נערך למסיבת חנוכה חגיגית ביום שלישי, כ"ח בכסלו (8.12).',
      issue: 728, page: 34, date: '26.11.2026', img: 'articles/a728-34b.jpg', clip: 'articles/a728-34b.jpg'
    },
    {
      id: 'a728-36', cat: 'חדשות נתניה והשרון',
      title: 'האם חילופי השלטון בירושלים ישנו את מועצת העיר?',
      teaser: 'הבחירות לכנסת ה-26 מעוררות שאלות גם במסדרונות הפוליטיים של נתניה: מה יקרה לנציגי המפלגות הארציות במועצה, ומה אומרים המספרים מהקלפי בעיר.',
      issue: 728, page: 36, date: '26.11.2026', img: 'articles/a728-36.jpg', clip: 'articles/a728-36.jpg'
    },
    {
      id: 'a728-46', cat: 'טיפטופים',
      title: 'טיפטופים: כל מה שמעניין השבוע',
      teaser: 'אירוע השיא בבני עקיבא עין התכלת, סיום הש"ס בישיבת תומכי תמימים, דברי התעוררות של הרב קלמן מאיר בר, ועוד שמחות ואירועים מהקהילה.',
      issue: 728, page: 46, date: '26.11.2026', img: 'articles/a728-46.jpg', clip: 'articles/a728-46.jpg'
    },
    {
      id: 'a728-10b', cat: 'חדשות נתניה והשרון',
      title: 'ראש העיר בביקור בבית הילדים "צבע אלעזרקי"',
      teaser: 'ראש העיר אבי סלמה ביקר לראשונה בבית הילדים אמונה "צבע אלעזרקי", שבו מתחנכים 174 ילדים, וכינה את המקום "פנינה של גאווה וכבוד לנתניה".',
      issue: 728, page: 10, date: '26.11.2026', img: 'articles/a728-10b.jpg', clip: 'articles/a728-10b.jpg'
    },
    {
      id: 'a728-16', cat: 'יהדות ופרשת שבוע',
      title: 'המונים משתתפים בשירת הבקשות בבתי הכנסת',
      teaser: 'בכל ליל שבת מגיעים תושבים רבים לשירת הבקשות בבתי הכנסת ברחבי העיר, עם פייטנים רבים. היוזמה של סיעת ש"ס בעיריית נתניה חוזרת גם השנה.',
      issue: 728, page: 16, date: '26.11.2026', img: 'articles/a728-16.jpg', clip: 'articles/a728-16.jpg'
    },
    {
      id: 'a728-10c', cat: 'קהילה ואירועים',
      title: 'היכונו! מסיבת חנוכה המרכזית לילדי נתניה',
      teaser: 'ביום חמישי, ל\' בכסלו (10.12), בשעה 12:00 בהיכל התרבות: ההצגה "נעולים – תעלומה במוזיאון", מופע קסמים והגרלת אופניים. כרטיס במכירה מוקדמת: 9 שקלים.',
      issue: 728, page: 10, date: '26.11.2026', img: 'articles/a728-10c.jpg', clip: 'articles/a728-10c.jpg'
    },
    {
      id: 'a728-28', cat: 'קהילה ואירועים',
      title: 'מראות ממעמד השבע ברכות בצאנז',
      teaser: 'אלפי חסידים השתתפו במעמד השבע ברכות לרגל נישואי נכדת האדמו"ר מצאנז. צילום: מוישי גולדשטיין.',
      issue: 728, page: 28, date: '26.11.2026', img: 'articles/a728-28.jpg', clip: 'articles/a728-28.jpg'
    },
    {
      id: 'a728-42', cat: 'קוראים וכותבים',
      title: 'מכתב למערכת: לקבל את הילדים באהבה, כמו שהם',
      teaser: 'אחד מרבני נתניה כותב למערכת על חינוך הילדים בדור ה-AI: ההורים שהצליחו לא ניסו לשנות את ילדיהם, אלא קיבלו אותם באהבה, עם היתרונות והחסרונות.',
      issue: 728, page: 42, date: '26.11.2026', img: 'articles/a728-42.jpg', clip: 'articles/a728-42.jpg'
    },
    {
      id: 'a728-10', cat: 'מזל טוב',
      title: 'מזל טוב לשמחות הקהילה',
      teaser: 'הולדות, אירוסין ושמחות של משפחות הקהילה, כמו בכל שבוע. רוצים לברך גם אתם? שלחו לנו את הברכה בוואטסאפ, והיא תיכנס לגיליון הבא.',
      issue: 728, page: 10, date: '26.11.2026', img: 'articles/a728-10.jpg', clip: 'articles/a728-10.jpg'
    }
  ],

  // הלקוחות שלנו: לוגואים של מפרסמים בעיתון
  clients: [
    { name: "זיו אור נתניה", logo: 'assets/clients/01.png' },
    { name: "אילה", logo: 'assets/clients/02.png' },
    { name: "בנה דוד", logo: 'assets/clients/03.png' },
    { name: "24/6 פתוח", logo: 'assets/clients/04.png' },
    { name: "יראנו ניסים", logo: 'assets/clients/05.png' },
    { name: "תהילים ונהנים", logo: 'assets/clients/06.png' },
    { name: "שלומקה", logo: 'assets/clients/07.png' },
    { name: "מוסדות אור יצחק", logo: 'assets/clients/08.png' },
    { name: "רגעים", logo: 'assets/clients/09.png' },
    { name: "Rebecca", logo: 'assets/clients/10.png' },
    { name: "NEST", logo: 'assets/clients/11.png' },
    { name: "Ilanit Dery", logo: 'assets/clients/12.png' },
    { name: "Medi Terre", logo: 'assets/clients/13.png' },
    { name: "Island", logo: 'assets/clients/14.png' },
    { name: "Luna", logo: 'assets/clients/15.png' },
    { name: "R", logo: 'assets/clients/16.png' },
    { name: "Play", logo: 'assets/clients/17.png' },
    { name: "עיריית נתניה", logo: 'assets/clients/18.png' },
    { name: "לאומית", logo: 'assets/clients/19.png' },
    { name: "פסיפס", logo: 'assets/clients/20.png' },
    { name: "לפמ", logo: 'assets/clients/21.png' },
    { name: "ערכים", logo: 'assets/clients/22.png' },
    { name: "ש\"ס", logo: 'assets/clients/23.png' },
    { name: "נטו חיסכון", logo: 'assets/clients/24.png' },
    { name: "חשמל הקרן", logo: 'assets/clients/25.png' },
    { name: "Secret Forest", logo: 'assets/clients/26.png' },
    { name: "מרכז קהילתי מזרח נתניה", logo: 'assets/clients/27.png' },
    { name: "כללית", logo: 'assets/clients/28.png' },
    { name: "אנאל", logo: 'assets/clients/29.png' },
    { name: "יהדות התורה", logo: 'assets/clients/30.png' },
    { name: "המועצה הדתית נתניה", logo: 'assets/clients/31.png' },
    { name: "Yishai Cohen", logo: 'assets/clients/32.png' },
    { name: "נתיב החסד", logo: 'assets/clients/33.png' },
    { name: "אושר עד", logo: 'assets/clients/34.png' },
    { name: "Beef Bar", logo: 'assets/clients/35.png' },
    { name: "נתניה", logo: 'assets/clients/36.png' },
    { name: "מכון וינגייט", logo: 'assets/clients/37.png' },
    { name: "מאוחדת", logo: 'assets/clients/38.png' },
    { name: "תפארת פנחס", logo: 'assets/clients/39.png' }
  ],

  // סרטונים: סרטון קצר על כל גיליון. src = קובץ הסרטון, poster = תמונת השער שלו.
  videos: [
    { num: 728, title: 'פרשת וישלח', date: '26.11.2026' },
    { num: 727, title: 'פרשת ויצא', date: '19.11.2026' },
    { num: 726, title: 'פרשת תולדות', date: '12.11.2026' },
    { num: 725, title: 'פרשת חיי שרה', date: '5.11.2026' },
    { num: 724, title: 'פרשת וירא', date: '29.10.2026' },
    { num: 723, title: 'פרשת לך לך', date: '22.10.2026' },
    { num: 722, title: 'פרשת נח', date: '14.10.2026' },
    { num: 721, title: 'פרשת בראשית', date: '8.10.2026' }
  ].map(v => ({ ...v, src: 'videos/' + v.num + '.mp4', poster: 'videos/' + v.num + '.jpg' })),

  // גיליונות: folder = תיקייה עם תמונות העמודים (01.jpg, 02.jpg...) לדפדוף. pdf = הקובץ להורדה.
  issues: [
    { num: 729, title: 'פרשת וישב', date: '3.12.2026', pages: 48 },
    { num: 728, title: 'פרשת וישלח', date: '26.11.2026', pages: 48 },
    { num: 727, title: 'פרשת ויצא', date: '19.11.2026', pages: 32 },
    { num: 726, title: 'פרשת תולדות', date: '12.11.2026', pages: 32 },
    { num: 725, title: 'פרשת חיי שרה', date: '5.11.2026', pages: 33 },
    { num: 724, title: 'פרשת וירא', date: '29.10.2026', pages: 32 },
    { num: 723, title: 'פרשת לך לך', date: '22.10.2026', pages: 32 },
    { num: 722, title: 'פרשת נח', date: '14.10.2026', pages: 32 },
    { num: 721, title: 'פרשת בראשית', date: '8.10.2026', pages: 32 },
    { num: 720, title: 'גיליון חג הסוכות', date: '24.9.2026', pages: 33 },
    { num: 719, title: 'פרשת האזינו', date: '17.9.2026', pages: 33 },
    { num: 718.5, label: 'מוסף', title: 'משפיעים 2026 · קובעי הטון', date: '9.9.2026', pages: 6 },
    { num: 718, title: 'מגזין ראש השנה', date: '9.9.2026', pages: 49 },
    { num: 717, title: 'פרשת נצבים וילך', date: '3.9.2026', pages: 48 },
    { num: 716, title: 'פרשת כי תבוא', date: '27.8.2026', pages: 36 },
    { num: 715, title: 'פרשת כי תצא', date: '20.8.2026', pages: 33 },
    { num: 714, title: 'פרשת שופטים', date: '13.8.2026', pages: 32 },
    { num: 713, title: 'פרשת ראה', date: '6.8.2026', pages: 48 },
    { num: 712, title: 'פרשת עקב', date: '30.7.2026', pages: 34 },
    { num: 711, title: 'פרשת ואתחנן', date: '22.7.2026', pages: 35 },
    { num: 710, title: 'פרשת דברים', date: '16.7.2026', pages: 34 },
    { num: 709, title: 'פרשת מטות מסעי', date: '9.7.2026', pages: 48 },
    { num: 708, title: 'פרשת פנחס', date: '2.7.2026', pages: 49 },
    { num: 707, title: 'פרשת בלק', date: '24.6.2026', pages: 32 },
    { num: 706, title: 'פרשת חוקת', date: '18.6.2026', pages: 32 },
    { num: 705, title: 'פרשת קרח', date: '11.6.2026', pages: 32 },
    { num: 704, title: 'פרשת שלח', date: '4.6.2026', pages: 32 },
    { num: 703, title: 'פרשת בהעלותך', date: '28.5.2026', pages: 33 },
    { num: 702, title: 'גליון חג השבועות', date: '20.5.2026', pages: 32 },
    { num: 701, title: 'פרשת במדבר', date: '14.5.2026', pages: 32 },
    { num: 700, title: 'פרשת בהר בחוקותי', date: '7.5.2026', pages: 34 },
    { num: 699, title: 'פרשת אמור', date: '30.4.2026', pages: 49 },
    { num: 698, title: 'פרשת אחרי מות קדושים', date: '23.4.2026', pages: 32 },
    { num: 697, title: 'פרשת תזריע מצורע', date: '16.4.2026', pages: 32 },
    { num: 696, title: 'גליון חג הפסח', date: '31.3.2026', pages: 32 },
    { num: 695, title: 'פרשת צו', date: '26.3.2026', pages: 34 },
    { num: 694, title: 'פרשת ויקרא', date: '19.3.2026', pages: 49 },
    { num: 693, title: 'פרשת ויקהל פקודי', date: '12.3.2026', pages: 34 },
    { num: 691, title: 'פרשת תצווה · גליון חג הפורים', date: '26.2.2026', pages: 41 },
    { num: 690, title: 'פרשת תרומה', date: '19.2.2026', pages: 34 },
    { num: 689, title: 'פרשת משפטים', date: '12.2.2026', pages: 32 },
    { num: 688, title: 'פרשת יתרו', date: '5.2.2026', pages: 33 },
    { num: 687, title: 'פרשת בשלח', date: '29.1.2026', pages: 33 },
    { num: 686, title: 'פרשת בא', date: '22.1.2026', pages: 48 },
    { num: 685, title: 'פרשת וארא', date: '15.1.2026', pages: 49 },
    { num: 684, title: 'פרשת שמות', date: '8.1.2026', pages: 42 },
    { num: 683, title: 'פרשת ויחי', date: '31.12.2025', pages: 33 },
    { num: 682, title: 'פרשת ויגש', date: '25.12.2025', pages: 34 },
    { num: 681, title: 'פרשת מיקץ', date: '18.12.2025', pages: 32 },
    { num: 680, title: 'פרשת וישב', date: '11.12.2025', pages: 48 },
    { num: 679, title: 'פרשת וישלח', date: '4.12.2025', pages: 48 },
    { num: 678, title: 'פרשת ויצא', date: '27.11.2025', pages: 48 },
    { num: 677, title: 'פרשת תולדות', date: '20.11.2025', pages: 32 },
    { num: 676, title: 'פרשת חיי שרה', date: '13.11.2025', pages: 32 },
    { num: 675, title: 'פרשת וירא', date: '6.11.2025', pages: 32 },
    { num: 668, title: 'פרשת כי תבוא', date: '11.9.2025', pages: 51 },
    { num: 663, title: 'פרשת ואתחנן', date: '7.8.2025', pages: 35 },
    { num: 660, title: 'פרשת פנחס', date: '17.7.2025', pages: 35 },
    { num: 634, title: 'פרשת ויגש', date: '2.1.2025', pages: 32 },
    { num: 632, title: 'פרשת וישב', date: '19.12.2024', pages: 48 },
    { num: 628, title: 'פרשת חיי שרה', date: '21.11.2024', pages: 32 },
    { num: 625, title: 'פרשת נח', date: '30.10.2024', pages: 32 }
  ].map(i => ({ ...i, folder: 'issues/' + i.num, pdf: 'issues/' + i.num + '.pdf' }))
};

// מחברים את הכתבות ששמורות מאזור הניהול עם הכתבות שבקובץ הזה:
// כתבה חדשה מהקובץ נוספת (אלא אם נמחקה בניהול), ותמונת עמוד מהעיתון מוחלפת בתמונת הכתבה.
window.PAPER.mergeArticles = function (list, deleted) {
  const P = window.PAPER;
  const ren = P.renamedCats || {};
  const gone = new Set(deleted || []);
  const base = Object.fromEntries(P.articles.map(a => [a.id, a]));
  const have = new Set(list.map(a => a.id));
  const fixed = list.map(a => {
    const d = base[a.id];
    let x = ren[a.cat] ? { ...a, cat: ren[a.cat] } : a;
    if (d && d.clip && !x.clip && (!x.img || String(x.img).startsWith('issues/'))) x = { ...x, img: d.img, clip: d.clip };
    return x;
  });
  const added = P.articles.filter(a => !have.has(a.id) && !gone.has(a.id));
  return [...added, ...fixed];
};

// גיליונות: גיליון שנוסף לקובץ הזה מצטרף לרשימה ששמורה מאזור הניהול (אלא אם הוסר שם)
window.PAPER.mergeIssues = function (list, deleted) {
  const gone = new Set((deleted || []).map(String));
  const have = new Set(list.map(i => String(i.num)));
  // גיליון שהועלה מאזור הניהול כקובץ בלבד מקבל את הדפדוף והשער, אם הם כבר נוספו לקובץ הזה
  const base = Object.fromEntries(window.PAPER.issues.map(i => [String(i.num), i]));
  const fixed = list.map(i => (!i.folder && base[i.num] ? base[i.num] : i));
  return [...fixed, ...window.PAPER.issues.filter(i => !have.has(String(i.num)) && !gone.has(String(i.num)))];
};

// התוכן ההתחלתי של העיתון: מדורים, כתבות וגיליונות.
// אפשר להוסיף, לערוך ולמחוק כתבות וגיליונות מאזור הניהול (index.html?admin), בלי לגעת בקובץ הזה.
window.PAPER = {
  // שמות ישנים של מדורים, שמומרים לשם החדש בכתבות ששמורות מאזור הניהול
  renamedCats: { 'פרסומים': 'מזל טוב', 'משפחה ופנאי': 'טיפטופים' },
  categories: ['חדשות נתניה והשרון', 'יהדות ופרשת שבוע', 'קהילה ואירועים', 'טיפטופים', 'מזל טוב', 'קוראים וכותבים'],

  // גיליונות שהכתבות שלהם הוסרו מהאתר
  retiredIssues: [728, 729],

  articles: [
    {
      id: 'a730-12', cat: 'חדשות נתניה והשרון', featured: true,
      title: 'חבר המועצה אדיר בנימיני נגד התמיכה בעמותות תורניות: "צריך ללמוד שפינוזה"',
      teaser: 'בדיון על התמיכות העירוניות לשנת 2027 יצא יו"ר סיעת יש עתיד, עו"ד אדיר בנימיני, נגד התמיכה בבתי כנסת ובעמותות תורניות, וביקש להצביע בנפרד על הסיוע לבתי כנסת. ראש העיר אבי סלמה עומד על המשך התמיכה בקהילות ובמוסדות הדת.',
      issue: 730, page: 12, date: '10.12.2026', img: 'articles/a730-12.jpg', clip: 'articles/a730-12.jpg'
    },
    {
      id: 'a730-28', cat: 'חדשות נתניה והשרון',
      title: 'המרכז הרפואי של לאומית בקריית צאנז מרחיב את השירותים',
      teaser: 'רפואת ילדים פתוחה עכשיו בימי חמישי ברצף עד 16:00. במרכז יש רפואת ילדים, רפואת משפחה ורפואת נשים, מעבדה, חדר אחיות, וגם טיפולי נטורופתיה ורפלקסולוגיה. לפרטים: יעל נחום, 052-6525260.',
      issue: 730, page: 28, date: '10.12.2026', img: 'articles/a730-28.jpg', clip: 'articles/a730-28.jpg'
    },
    {
      id: 'a730-14', cat: 'קהילה ואירועים',
      title: 'ישיבת "אור דניאל" חגגה חנוכה עם מבחן הלכה וחלוקת תעודות',
      teaser: 'הורים, בני משפחה ואוהבי תורה מילאו את היכל הישיבה בערב חנוכה. התלמידים נבחנו על הלכות חנוכה, נערך חידון, וראש הישיבה הרב יוסף ימיני חילק תעודות הוקרה. ההרשמה לשנת תשפ"ח לתלמידי ט׳–י״ב נפתחה, והמקומות מוגבלים.',
      issue: 730, page: 14, date: '10.12.2026', img: 'articles/a730-14.jpg', clip: 'articles/a730-14.jpg'
    },
    {
      id: 'a730-22', cat: 'קהילה ואירועים',
      title: 'בית הספר ת"ת "חורב" חגג חנוכה וסיום מבצע "אוצר הברכות"',
      teaser: 'תלמידי "חורב" ובני משפחותיהם חגגו בהיכל התרבות העירוני, עם ראש העיר אבי סלמה ורבנים. התלמידים הדליקו נר שלישי, שרו הלל והופיעו בהצגה. חתני מבצע "אוצר הברכות" עלו לבמה וקיבלו פרסים.',
      issue: 730, page: 22, date: '10.12.2026', img: 'articles/a730-22.jpg', clip: 'articles/a730-22.jpg'
    },
    {
      id: 'a730-26', cat: 'קהילה ואירועים',
      title: '"מטה משיח" הדליקו חנוכה עם אלפי תושבי נתניה',
      teaser: 'החנוכייה המרכזית בפינת הרצל־דיזינגוף נדלקה בכל ערב בידי נבחרי ציבור, לצד הדלקות בעשרות מקומות בעיר: כינוסי ילדים, קשישים, ניצולי שואה וחיילים. ראש העיר אבי סלמה בירך את הפעילים.',
      issue: 730, page: 26, date: '10.12.2026', img: 'articles/a730-26.jpg', clip: 'articles/a730-26.jpg'
    },
    {
      id: 'a730-18', cat: 'קהילה ואירועים',
      title: 'מסיבת חנוכה בת"ת וגני הילדים "אורחות יצחק"',
      teaser: 'מאות תלמידים ובני משפחות הגיעו למסיבה בהשתתפות הרב פנחס שקד. הנושא השנה היה "בכבוד רב", והתלמידים הכינו חנוכיות מרשימות לתחרות. האבות והבנים למדו יחד, התלמידים הופיעו במקהלות, והערב נחתם במופע קסמים.',
      issue: 730, page: 18, date: '10.12.2026', img: 'articles/a730-18.jpg', clip: 'articles/a730-18.jpg'
    },
    {
      id: 'a730-10', cat: 'קהילה ואירועים',
      title: '"סיירת אור ושמחה" הדליקה נרות עם דיירים בבתי אבות ומסגרות',
      teaser: 'זו השנה השלישית שמתנדבים מגיעים עם נרות, שירים וריקודים לבתי אבות ולמסגרות לאנשים עם צרכים מיוחדים בנתניה. השנה הגיעו לעשרה מקומות. בבית האבות "בית גיל הזהב" הדליק ראש העיר אבי סלמה נר יחד עם הדייר מאיר.',
      issue: 730, page: 10, date: '10.12.2026', img: 'articles/a730-10.jpg', clip: 'articles/a730-10.jpg'
    },
    {
      id: 'a730-20', cat: 'קהילה ואירועים',
      title: '"מאירות ויוצרות": ערב של אור ויצירה לנשות נתניה',
      teaser: 'כ־200 נשים הגיעו לערב חנוכה עם ציור, בלונאות, גילוף חנוכיות מפירות וירקות ושירה, וגם שיעור קצר בהלכות החג. הערב נערך ביוזמת עמותה לחינוך בלתי פורמלי, עם סטודיו פסיפס ובתמיכת עיריית נתניה.',
      issue: 730, page: 20, date: '10.12.2026', img: 'articles/a730-20.jpg', clip: 'articles/a730-20.jpg'
    },
    {
      id: 'a730-28b', cat: 'קהילה ואירועים',
      title: 'ראש העיר ביקר בישיבת "נחלת שמואל" לכבוד חנוכה',
      teaser: 'ראש העיר אבי סלמה נפגש עם התלמידים ועם הנהלת הישיבה, שייסד הגאון הרב שמעון גבאי זצ"ל. הוא בירך לכבוד החג, הביע הערכה לפעילות התורנית והחינוכית, ואיחל לתלמידים הצלחה.',
      issue: 730, page: 28, date: '10.12.2026', img: 'articles/a730-28b.jpg', clip: 'articles/a730-28b.jpg'
    },
    {
      id: 'a730-24', cat: 'קהילה ואירועים',
      title: 'מראות מימי החנוכה בחצר הקודש צאנז',
      teaser: 'האדמו"ר מצאנז מדליק נרות חנוכה, והמוני חסידים ממלאים את בית המדרש. גלריית תמונות מימי החג. צילום: משה גולדשטיין.',
      issue: 730, page: 24, date: '10.12.2026', img: 'articles/a730-24.jpg', clip: 'articles/a730-24.jpg'
    },
    {
      id: 'a730-10b', cat: 'מזל טוב',
      title: 'מזל טוב לשמחות הקהילה',
      teaser: 'אירוסין, נישואין והולדות של משפחות הקהילה, כמו בכל שבוע. רוצים לברך גם אתם? שלחו לנו את הברכה בוואטסאפ, והיא תיכנס לגיליון הבא.',
      issue: 730, page: 10, date: '10.12.2026', img: 'articles/a730-10b.jpg', clip: 'articles/a730-10b.jpg'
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
    { num: 730, title: 'פרשת מקץ', date: '10.12.2026' },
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
    { num: 730, title: 'פרשת מקץ', date: '10.12.2026', pages: 32 },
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
  // כתבות של גיליונות ישנים שהוסרו מהאתר לא חוזרות, גם אם נשמרו קודם מאזור הניהול
  const retired = new Set((P.retiredIssues || []).map(Number));
  list = list.filter(a => !retired.has(Number(a.issue)));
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

// סרטונים: סרטון שנוסף לקובץ הזה מצטרף לרשימה ששמורה מאזור הניהול (אלא אם הוסר שם)
window.PAPER.mergeVideos = function (list, deleted) {
  const gone = new Set((deleted || []).map(String));
  const have = new Set(list.map(v => String(v.num)));
  return [...window.PAPER.videos.filter(v => !have.has(String(v.num)) && !gone.has(String(v.num))), ...list];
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

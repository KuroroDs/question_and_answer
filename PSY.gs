// ملف جديد في Apps Script: يحفظ استبيان النفسانيين في ورقة Psy
const PSY_TITLES = [
 "سنوات الخبرة",
 "كيف تتابع المستفيدين حاليًا؟",
 "ما مدى صعوبة التنسيق مع التخصصات الأخرى؟",
 "مكان الممارسة",
 "كم مريضًا تتابع أسبوعيًا؟",
 "كم مرة يفوّت المرضى جلسات أو يتوقفون قبل تحقيق الأهداف؟",
 "أسباب الانقطاع الأكثر شيوعًا",
 "هل تقدّم جلسات عن بُعد حاليًا؟",
 "الفئات التي تعمل معها",
 "ما حالات المتابعة عن بُعد التي تقبلها؟ وما التي تحتاج حضورًا أو خطة أمان؟",
 "ما أكبر مخاوفك؟",
 "أهم وظائف المنصة بالنسبة لك (اختر حتى 3)",
 "حدّدت المنصة سعرًا أدنى للحصة بين 800 و1000 دج. ما رأيك؟",
 "ما سعر الحصة (30–45 د) الذي تراه عادلًا لتخصصك؟",
 "أي نموذج تفضّل؟",
 "هل ترغب في تقديم دورات توعوية للأولياء عبر المنصة؟",
 "هل تود المشاركة في تجربة أولية؟",
 "ما أكبر عائق يمنعك من استخدام المنصة؟ أو أي اقتراح؟"
];

function savePsy_(data) {
  if (data.consent !== true || !Array.isArray(data.answers) || data.answers.length !== PSY_TITLES.length) return json_({ok:false});
  const row = data.answers.map(v => {
    const t = (Array.isArray(v) ? v.join(' | ') : String(v)).slice(0, 500);
    return /^[=+\-@]/.test(t) ? "'" + t : t;
  });
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
    let sheet = ss.getSheetByName('Psy');
    if (!sheet) {
      sheet = ss.insertSheet('Psy');
      sheet.appendRow(['Timestamp', 'Consent', ...PSY_TITLES]);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), 'Yes', ...row]);
  } finally { lock.releaseLock(); }
  return json_({ok:true});
}

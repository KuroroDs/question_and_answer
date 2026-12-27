// ملف جديد في Apps Script: يحفظ استبيان الأساتذة في ورقة Teachers
const TEACHER_TITLES = [
 "التخصص",
 "صفتك",
 "هل قدّمت دورات عن بُعد من قبل؟",
 "المواضيع الأكثر طلبًا برأيك",
 "الصيغة التي تفضّل تقديمها",
 "السعر المناسب لدورة تخصصية قصيرة",
 "هل تقبل الإشراف على خريجين جدد؟",
 "ساعات الإشراف الشهرية الممكنة",
 "نموذج المقابل المفضّل",
 "هل تقبل تقديم دورات توعوية للأولياء؟ وبأي سعر للمشارك؟",
 "هل تهمّك منصة لإدارة التسجيل والدفع والشهادات والحضور؟",
 "ما الذي قد يجعلك ترفض نشر دورة أو الإشراف عبر المنصة؟"
];

function saveTeachers_(data) {
  if (data.consent !== true || !Array.isArray(data.answers) || data.answers.length !== TEACHER_TITLES.length) return json_({ok:false});
  const row = data.answers.map(v => {
    const t = (Array.isArray(v) ? v.join(' | ') : String(v)).slice(0, 500);
    return /^[=+\-@]/.test(t) ? "'" + t : t;
  });
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
    let sheet = ss.getSheetByName('Teachers');
    if (!sheet) {
      sheet = ss.insertSheet('Teachers');
      sheet.appendRow(['Timestamp', 'Consent', ...TEACHER_TITLES]);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), 'Yes', ...row]);
  } finally { lock.releaseLock(); }
  return json_({ok:true});
}

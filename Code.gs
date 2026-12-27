/** RehaLink questionnaire backend — Google Apps Script.
 * Run setup() once from the Apps Script editor, then deploy as a Web App.
 * Public endpoint only accepts the fixed parents form and validates answer shape.
 */
const FORM_ID = 'parents';
const FORM_TITLE = 'استبيان الأولياء';
const HEADERS = ['Timestamp', 'Consent', ...getQuestionTitles()];
const OPTIONS = [
 ['الأم','الأب','قريب/ولي','أعتني بنفسي (بالغ)'],
 ['أقل من 3 سنوات','3–5','6–10','11–17','18 فأكثر'],
 ['أرطفونيا','علاج طبيعي/كينيزيتيرابي','دعم نفسي','دعم تعلّمي','أخرى'],
 ['نعم بانتظام','نعم لكن متقطع','توقّف','لم يبدأ بعد'],
 ['المسافة/المواصلات','التكلفة','توقيت الجلسات','صعوبة حجز موعد','رفض الطفل','لا نعرف كيف نطبّق التمارين في البيت','لم نلاحظ تقدمًا','لا توجد صعوبة'],
 ['نعم وكانت مفيدة','نعم لكنها لم تناسبنا','لا لكن مستعد للتجربة','لا أفضّلها'],
 ['نعم','إلى حد ما','لا'],
 ['أقل من 800 دج','800–1000 دج','1001–1500 دج','1501–2500 دج','أكثر من 2500 دج'],
 ['مختص مؤهل ومتحقق من شهاداته','تقييم أولي واضح','متابعة مكتوبة للتقدم','حماية خصوصية الطفل','سعر واضح','إمكانية الحصة الحضورية'],
 ['نعم','لا، أفضّل كل تخصص منفصلًا','لا أدري'],
 ['شرح مبسّط للتمارين','فيديوهات توضيحية','متابعة المختص بين الجلسات','وقت كافٍ','لا ينقصنا شيء'],
 ['نعم جدًا','نعم نوعًا ما','لا'],
 ['مراحل النمو الطبيعي (لغة، حركة، سلوك)','علامات الإنذار المبكر','اضطرابات اللغة والنطق','التوحد وفرط الحركة','الشلل الدماغي والإعاقة الحركية','الصعوبات الدراسية','التعامل مع السلوك والانفعالات','التمارين المنزلية'],
 ['مباشر عبر الإنترنت','مسجّلة أشاهدها متى شئت','لقاء حضوري','مجموعة أسئلة وأجوبة مع مختص'],
 ['مجانية فقط','أقل من 500 دج','500–1000 دج','1001–2000 دج','أكثر من 2000 دج'],
 null, null
];
const REQUIRED = [true,true,true,true,true,true,true,true,true,true,false,true,true,true,true,false,false];
const MAX_CHOICES = {8:3,12:3};

function getQuestionTitles() {
  return [
    'صلتك بالشخص المعني','الفئة العمرية للشخص المعني','الخدمة التي تحتاجونها','هل يتلقى حاليًا جلسات؟',
    'ما الذي يصعّب الاستمرار في الجلسات؟','هل جرّبتم جلسة علاجية عبر الفيديو؟','هل يتوفر لديكم إنترنت وجهاز ومكان هادئ؟',
    'ما السعر الذي تقبلون دفعه لحصة عن بُعد (30–45 د)؟','ما الذي يجعلك تثق في خدمة عن بُعد؟ (حتى 3)',
    'هل تفضّلون منصة واحدة تجمع الأرطفوني والنفساني والمعالج الطبيعي؟','ما الذي ينقصكم لمتابعة الأنشطة المنزلية؟ (اختياري)',
    'هل تهمّكم دورات توعوية للأولياء حول النمو الطبيعي للطفل والاضطرابات وأساليب المرافقة؟',
    'المواضيع التي تهمّكم في الدورات (حتى 3)','الصيغة المفضلة للدورة',
    'السعر المناسب لدورة توعوية واحدة (ساعة إلى ساعتين)','ما أهم مشكلة تتمنى أن تحلّها خدمة مثل RehaLink؟','الولاية (اختياري)'
  ];
}

function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SPREADSHEET_ID');
  if (!id) {
    const ss = SpreadsheetApp.create('RehaLink — استبيان الأولياء');
    const sheet = ss.getSheets()[0]; sheet.setName('Responses');
    sheet.appendRow(HEADERS); sheet.setFrozenRows(1);
    sheet.getRange(1,1,1,HEADERS.length).setFontWeight('bold').setBackground('#dff2ec');
    props.setProperty('SPREADSHEET_ID', ss.getId()); id = ss.getId();
  }
  const salt = Utilities.getUuid();
  const password = Utilities.getUuid() + '-' + Utilities.getUuid();
  props.setProperty('ADMIN_SALT', salt);
  props.setProperty('ADMIN_HASH', hashPassword_(password, salt));
  Logger.log('Spreadsheet: ' + SpreadsheetApp.openById(id).getUrl());
  Logger.log('ONE-TIME DASHBOARD PASSWORD (copy it now and store it safely): ' + password);
  Logger.log('Setup complete. The password is not stored in plaintext in Script Properties.');
}

function doGet(e) {
  if (e && e.parameter && e.parameter.page === 'admin') {
    return HtmlService.createHtmlOutputFromFile('Admin').setTitle('RehaLink — لوحة النتائج').addMetaTag('viewport','width=device-width, initial-scale=1');
  }
  return ContentService.createTextOutput('RehaLink questionnaire service is running.');
}

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.formId !== FORM_ID || data.consent !== true || !Array.isArray(data.answers) || data.answers.length !== REQUIRED.length) throw new Error('Invalid submission.');
    const answers = data.answers.map((v,i) => validateAnswer_(v,i));
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
      if (!id) throw new Error('Storage is not configured.');
      const sheet = SpreadsheetApp.openById(id).getSheetByName('Responses');
      if (!sheet) throw new Error('Responses sheet not found.');
      sheet.appendRow([new Date(), 'Yes'].concat(answers.map(v => Array.isArray(v) ? v.join(' | ') : v)));
    } finally { lock.releaseLock(); }
    return json_({ok:true});
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return json_({ok:false});
  }
}

function validateAnswer_(value, index) {
  const allowed = OPTIONS[index];
  if (allowed === null) {
    if (typeof value !== 'string' || value.length > (index === 16 ? 80 : 500)) throw new Error('Invalid text answer.');
    return value.trim();
  }
  if (index === 10 && (value === '' || (Array.isArray(value) && value.length === 0))) return '';
  if (index === 15 || index === 16) return String(value || '').slice(0, index === 16 ? 80 : 500);
  if (index === 8 || index === 10 || index === 12) {
    const max = MAX_CHOICES[index] || allowed.length;
    if (!Array.isArray(value) || (REQUIRED[index] && value.length === 0) || value.length > max) throw new Error('Invalid selection count.');
    if (value.some(v => !allowed.includes(v))) throw new Error('Invalid option.');
    return value;
  }
  if (Array.isArray(value) || typeof value !== 'string' || (REQUIRED[index] && !value) || (value && !allowed.includes(value))) throw new Error('Invalid answer.');
  return value;
}

function adminLogin(password) {
  const props = PropertiesService.getScriptProperties();
  const salt = props.getProperty('ADMIN_SALT'), expected = props.getProperty('ADMIN_HASH');
  if (!salt || !expected || typeof password !== 'string' || password.length > 200 || hashPassword_(password,salt) !== expected) throw new Error('كلمة المرور غير صحيحة.');
  return {ok:true, title:FORM_TITLE};
}

function getAdminData(password) {
  adminLogin(password);
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  const sheet = SpreadsheetApp.openById(id).getSheetByName('Responses');
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return {count:0, headers:HEADERS, rows:[]};
  const rows = values.slice(1).map(row => ({timestamp: row[0] instanceof Date ? row[0].toISOString() : String(row[0]), answers: row.slice(2).map(v => String(v == null ? '' : v))}));
  return {count:rows.length, headers:HEADERS, rows:rows};
}

function hashPassword_(password, salt) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + password, Utilities.Charset.UTF_8);
  return bytes.map(b => ('0' + ((b + 256) % 256).toString(16)).slice(-2)).join('');
}
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function createPages() {
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
  [['SLP', SLP_TITLES], ['Teachers', TEACHER_TITLES]].forEach(([name, titles]) => {
    if (ss.getSheetByName(name)) return;
    const sheet = ss.insertSheet(name);
    sheet.appendRow(['Timestamp', 'Consent', ...titles]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, titles.length + 2).setFontWeight('bold').setBackground('#dff2ec');
  });
}
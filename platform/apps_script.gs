/**
 * منصة إدارة المساجد — خادم الحفظ في Google Sheets
 * 1) أنشئ ملف Google Sheets جديدًا، ثم: الإضافات (Extensions) ← Apps Script.
 * 2) احذف المحتوى والصق هذا الملف كاملًا، ثم احفظ.
 * 3) (اختياري، موصى به) إعدادات المشروع ← خصائص النص البرمجي ← أضف PIN بقيمة رمز التعديل.
 * 4) نشر (Deploy) ← نشر جديد ← النوع: تطبيق ويب ← التنفيذ باسم: أنا ← من يمكنه الوصول: أي شخص ← نشر.
 * 5) انسخ رابط تطبيق الويب (ينتهي بـ /exec) وأرسله.
 */
const CF = ['id','m','el','cat','item','place','count','type','brand','spec','ident','cond','note','at'];
const PF = ['k','built','capM','capW','floors','land','super','visit','deed','at'];

function sheet_(name, head) {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name);
    s.getRange(1, 1, 1000, head.length).setNumberFormat('@');
    s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    s.setFrozenRows(1);
    s.setRightToLeft(true);
  }
  return s;
}
function rows_(s) {
  const v = s.getDataRange().getDisplayValues();
  const h = v.shift();
  return v.filter(r => r[0] !== '').map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function upsert_(s, head, key, obj) {
  const col = s.getRange(1, 1, Math.max(s.getLastRow(), 1), 1).getDisplayValues().map(r => r[0]);
  const row = head.map(k => obj[k] == null ? '' : String(obj[k]));
  let i = col.indexOf(String(key));
  if (i < 1) { i = s.getLastRow(); }
  s.getRange(i + 1, 1, 1, head.length).setNumberFormat('@').setValues([row]);
}
function remove_(s, key) {
  const col = s.getRange(1, 1, Math.max(s.getLastRow(), 1), 1).getDisplayValues().map(r => r[0]);
  const i = col.indexOf(String(key));
  if (i > 0) s.deleteRow(i + 1);
}

function doGet() {
  const comps = rows_(sheet_('components', CF));
  const profiles = {};
  rows_(sheet_('profiles', PF)).forEach(r => { const k = r.k; delete r.k; profiles[k] = r; });
  return out_({ ok: true, components: comps, profiles: profiles });
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'bad' }); }
  const pin = PropertiesService.getScriptProperties().getProperty('PIN');
  if (pin && String(b.pin || '') !== String(pin)) return out_({ ok: false, error: 'pin' });
  if (b.op === 'ping') return out_({ ok: true });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const cs = sheet_('components', CF), ps = sheet_('profiles', PF);
    if (b.op === 'set') upsert_(cs, CF, b.data.id, b.data);
    else if (b.op === 'del') remove_(cs, b.id);
    else if (b.op === 'bulk') (b.items || []).forEach(d => upsert_(cs, CF, d.id, d));
    else if (b.op === 'profile') upsert_(ps, PF, b.k, Object.assign({}, b.data, { k: b.k }));
    else return out_({ ok: false, error: 'op' });
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

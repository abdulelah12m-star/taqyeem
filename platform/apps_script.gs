/**
 * منصة إدارة المساجد — خادم الحفظ في Google Sheets
 * 1) أنشئ ملف Google Sheets جديدًا، ثم: Extensions ← Apps Script.
 * 2) احذف المحتوى والصق هذا الملف كاملًا، ثم احفظ.
 * 3) Project Settings ← Script Properties ← أضف خاصية PIN بقيمة رمز التعديل (يحمي الحفظ وبيانات الكادر).
 * 4) Deploy ← New deployment ← Web app ← Execute as: Me ← Who has access: Anyone ← Deploy.
 * 5) انسخ رابط تطبيق الويب (ينتهي بـ /exec) وضعه في SHEETS_URL داخل index.html.
 * كل نوع بيانات في ورقة مستقلة. الحقول المتعددة (مثل المساجد المشمولة بالعقد) تُحفظ كنص JSON.
 */
const COLLS = ['components', 'profiles', 'visits', 'requests', 'staff', 'activities', 'contracts', 'initiatives', 'dues', 'programs', 'partners'];
const PRIVATE = ['staff', 'dues'];   // لا تُقرأ إلا برمز التعديل
const okColl_ = c => /^[a-z]{2,24}$/.test(String(c || ''));   // يقبل أي مجموعة جديدة دون نشر نسخة أخرى

function sheet_(name) {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name);
    s.getRange('A:AZ').setNumberFormat('@');
    s.getRange(1, 1).setValue('id').setFontWeight('bold');
    s.setFrozenRows(1);
    s.setRightToLeft(true);
  }
  return s;
}
function head_(s) { return s.getRange(1, 1, 1, Math.max(s.getLastColumn(), 1)).getDisplayValues()[0]; }
function rows_(s) {
  const v = s.getDataRange().getDisplayValues(), h = v.shift();
  return v.filter(r => r[0] !== '').map(r => {
    const o = {};
    h.forEach((k, i) => { if (!k) return; let x = r[i]; if (/^\[.*\]$|^\{.*\}$/.test(x)) { try { x = JSON.parse(x); } catch (e) {} } o[k] = x; });
    return o;
  });
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function upsert_(s, obj) {
  let h = head_(s);
  Object.keys(obj).forEach(k => { if (h.indexOf(k) < 0) { h.push(k); s.getRange(1, h.length).setValue(k).setFontWeight('bold'); } });
  const row = h.map(k => obj[k] == null ? '' : (typeof obj[k] === 'object' ? JSON.stringify(obj[k]) : String(obj[k])));
  const ids = s.getRange(1, 1, Math.max(s.getLastRow(), 1), 1).getDisplayValues().map(r => r[0]);
  let i = ids.indexOf(String(obj.id));
  if (i < 1) i = s.getLastRow();
  s.getRange(i + 1, 1, 1, h.length).setNumberFormat('@').setValues([row]);
}
function remove_(s, id) {
  const ids = s.getRange(1, 1, Math.max(s.getLastRow(), 1), 1).getDisplayValues().map(r => r[0]);
  const i = ids.indexOf(String(id));
  if (i > 0) s.deleteRow(i + 1);
}

function doGet() {
  const data = {}, names = COLLS.slice();
  SpreadsheetApp.getActive().getSheets().forEach(s => { const n = s.getName(); if (okColl_(n) && names.indexOf(n) < 0) names.push(n); });
  names.filter(c => PRIVATE.indexOf(c) < 0).forEach(c => data[c] = rows_(sheet_(c)));
  return out_({ ok: true, data: data });
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'bad' }); }
  const pin = PropertiesService.getScriptProperties().getProperty('PIN');
  if (pin && String(b.pin || '') !== String(pin)) return out_({ ok: false, error: 'pin' });
  if (b.coll && !okColl_(b.coll)) return out_({ ok: false, error: 'coll' });
  if (b.op === 'list') return out_({ ok: true, rows: rows_(sheet_(b.coll)) });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = sheet_(b.coll);
    if (b.op === 'set' && b.data && b.data.id) upsert_(s, b.data);
    else if (b.op === 'del') remove_(s, b.id);
    else return out_({ ok: false, error: 'op' });
    return out_({ ok: true });
  } finally { lock.releaseLock(); }
}

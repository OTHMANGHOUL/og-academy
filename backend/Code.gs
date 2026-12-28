/**
 * O.G ACADEMY: website registrations (Google Apps Script)
 * Each submission is saved to a Google Sheet (tabs "المسجّلون" and "المهتمون")
 * and an alert goes to the academy inbox only. Nothing is ever emailed to the registrant.
 * Setup: run setup() once, then Deploy > New deployment > Web app
 *        (Execute as: Me, Who has access: Anyone) and paste the /exec URL into config.js.
 */
const REPORT_EMAIL = "o.g.8.academy@gmail.com";
const TZ = "Asia/Hebron";
const COLS = [
  ["at", "التاريخ"], ["name", "الاسم"], ["whatsapp", "واتساب"], ["email", "البريد"],
  ["country", "الدولة"], ["city", "المدينة"], ["role", "الصفة"], ["org", "الجامعة أو جهة العمل"],
  ["program", "البرنامج"], ["intent", "النية"], ["note", "ملاحظات"], ["status", "حالة المتابعة"]
];
const TABS = { ready: "المسجّلون", thinking: "المهتمون" };

function setup() {
  const ss = book_();
  Object.keys(TABS).forEach((k) => tab_(ss, TABS[k]));
  Logger.log("Sheet: " + ss.getUrl());
  Logger.log("Mail quota left: " + MailApp.getRemainingDailyQuota());
}

function doGet() { return json_({ ok: true, service: "O.G ACADEMY" }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return json_({ ok: true });
    const phone = String(d.whatsapp || "").replace(/[^\d]/g, "");
    if (String(d.name || "").trim().length < 3 || phone.length < 8 || d.consent !== true) return json_({ ok: false, error: "invalid" });
    const cache = CacheService.getScriptCache(), key = "r-" + phone, n = Number(cache.get(key) || 0);
    if (n >= 5) return json_({ ok: false, error: "rate" });
    cache.put(key, String(n + 1), 3600);
    lock.waitLock(20000);
    const ss = book_(), name = TABS[d.intent] || TABS.thinking;
    d.at = Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd HH:mm");
    d.status = "جديد";
    d.intent = d.intent === "ready" ? "جاهز للتسجيل" : "مهتم ويفكر";
    tab_(ss, name).appendRow(COLS.map(([k]) => clean_(d[k])));
    SpreadsheetApp.flush();
    lock.releaseLock();
    alert_(ss, d);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: "server" });
  }
}

function alert_(ss, d) {
  try {
    if (MailApp.getRemainingDailyQuota() < 5) return;
    const rows = COLS.filter(([k]) => d[k]).map(([k, h]) => `<tr><td style="padding:6px 12px;color:#666">${h}</td><td style="padding:6px 12px"><b>${esc_(d[k])}</b></td></tr>`).join("");
    const wa = String(d.whatsapp).replace(/[^\d]/g, "").replace(/^00/, "").replace(/^0/, "970");
    MailApp.sendEmail({
      to: REPORT_EMAIL, name: "موقع O.G ACADEMY",
      subject: `${d.intent}: ${String(d.name).slice(0, 60)} | ${String(d.program || "").slice(0, 60)}`,
      htmlBody: `<div dir="rtl" style="font-family:Tahoma,Arial"><table>${rows}</table><p><a href="https://wa.me/${wa}">راسله على واتساب</a> | <a href="${ss.getUrl()}">افتح جدول التسجيل</a></p></div>`
    });
  } catch (err) { console.error(err); }
}

function book_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty("sheetId");
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) { console.error(e); } }
  const ss = SpreadsheetApp.create("O.G ACADEMY - تسجيلات الموقع");
  p.setProperty("sheetId", ss.getId());
  ss.getSheets()[0].setName(TABS.ready);
  return ss;
}
function tab_(ss, name) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLS.map(([, h]) => h));
    sh.getRange(1, 1, 1, COLS.length).setFontWeight("bold").setBackground("#0b1b2b").setFontColor("#ffffff");
    sh.setFrozenRows(1); sh.setRightToLeft(true);
    sh.getRange("C2:C5000").setNumberFormat("@");
  }
  return sh;
}
function clean_(v) {
  const s = v == null ? "" : String(v).slice(0, 1500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function esc_(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

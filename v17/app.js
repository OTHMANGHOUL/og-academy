(() => {
const C = window.V17, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, end = new Date(C.closesAt).getTime(), closed = () => Date.now() > end;
/* countdown: a real date from config.js */
const count = $("#count");
function tick() {
  if (closed()) { count.textContent = "تسجيل هالمجموعة سكّر. سجّل لقائمة المجموعة الجاية."; return; }
  let s = Math.floor((end - Date.now()) / 1000); const p = [[86400, "يوم"], [3600, "ساعة"], [60, "دقيقة"], [1, "ثانية"]].map(([n, l]) => { const v = Math.floor(s / n); s %= n; return [v, l]; });
  count.innerHTML = "<span>التسجيل بيسكّر بعد</span>" + p.map(([v, l]) => `<span><b>${String(v).padStart(2, "0")}</b><span>${l}</span></span>`).join("");
  setTimeout(tick, 1000);
}
tick();
/* films */
if (calm) $$("video[autoplay]").forEach(v => { v.pause(); v.removeAttribute("autoplay"); });
new IntersectionObserver(es => es.forEach(e => { if (calm) return; e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .25 }).observe($("[data-lazy]"));
/* compare */
const cmp = $("#cmp"), rg = $("input", cmp); rg.addEventListener("input", () => cmp.style.setProperty("--x", rg.value + "%"));
/* sessions */
const SS = [["السكتش والاتجاهات", "sketch", "من كلام العميل لبريف واضح، ومنه لثلاث اتجاهات بإيدك.", "بتطلع بـ: بريف وثلاث سكتشات"], ["النمذجة والسكربتات", "wire", "مشهد مرتّب وأبعاد صح، وسكربتات صغيرة بتعمل عنك الشغل المكرر.", "بتطلع بـ: موديل نظيف جاهز للخامات"], ["الخامة والضو والكاميرا", "macro", "خشب إله ملمس، ضو إله سبب، وكاميرا بتعرف وين توقف.", "بتطلع بـ: مشهد مضوّي وكوادر مختارة"], ["الرندر والفيديو", "lights", "صورة نهائية وتعديلها، ومنها فيديو 15 ثانية لمشروعك.", "بتطلع بـ: صور نهائية وريل"], ["الاستوديو والعميل", "w08_01", "معرض أعمال، موقع باسمك، تسعير، وخطة 30 يوم.", "بتطلع بـ: عرض سعر بتبعته وإنت واثق"]];
const tabs = $("#tabs"), pane = $("#pane"); tabs.innerHTML = SS.map((s, i) => `<button type="button" role="tab" id="t${i}" aria-controls="pane" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><b>${i + 1}</b><span>${s[0]}</span></button>`).join("");
function show(i, f) { $$("button", tabs).forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; if (f && k === i) b.focus(); }); const s = SS[i]; pane.setAttribute("aria-labelledby", "t" + i); $("img", pane).src = `m/${s[1]}.webp`; $("div", pane).innerHTML = `<h3>${s[0]}</h3><p>${s[2]}</p><strong>${s[3]}</strong>`; }
tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(+b.id.slice(1)); });
tabs.addEventListener("keydown", e => { const k = { ArrowDown: 1, ArrowLeft: 1, ArrowUp: -1, ArrowRight: -1 }[e.key]; if (!k) return; e.preventDefault(); show((+document.activeElement.id.slice(1) + k + 5) % 5, 1); });
show(0);
/* survey */
const form = $("#form"), steps = $$(".st"), N = steps.length, KEY = "v17-draft", room = $("#room"), err = $("#err"), next = $("#next"), back = $("#back");
$$(".chips").forEach(c => { const n = c.dataset.n, m = "m" in c.dataset; c.innerHTML = c.textContent.split("|").map(v => `<label><input type="${m ? "checkbox" : "radio"}" name="${n}" value="${v}"><span dir="auto">${v}</span></label>`).join(""); });
const CCS = [["فلسطين", "970"], ["الأردن", "962"], ["السعودية", "966"], ["الإمارات", "971"], ["الكويت", "965"], ["قطر", "974"], ["البحرين", "973"], ["عُمان", "968"], ["العراق", "964"], ["سوريا", "963"], ["لبنان", "961"], ["مصر", "20"], ["ليبيا", "218"], ["تونس", "216"], ["الجزائر", "213"], ["المغرب", "212"], ["السودان", "249"], ["اليمن", "967"], ["تركيا", "90"], ["ألمانيا", "49"], ["أمريكا أو كندا", "1"], ["بلد ثاني", ""]];
form.cc.innerHTML = CCS.map(([a, b]) => `<option value="${a}|${b}">${a}${b ? " +" + b : ""}</option>`).join("");
const STAGE = ["ورقة فاضية. جاوب، وبتنبني.", "أول خطوط الشبكة طلعت.", "الحيطان واقفة.", "الموديل اكتمل.", "الخامات عم تنزل.", "الخشب والحجر بمكانهم.", "الضو وصل.", "باقي لمسة.", "الغرفة جاهزة."];
let cur = 0, stop = 0;
const val = n => { const f = form.elements[n]; if (!f) return ""; if (f instanceof RadioNodeList || f.type === "checkbox" || f.type === "radio") return $$(`[name="${n}"]:checked`, form).map(x => x.value).join("، "); return f.value.trim(); };
const digits = s => s.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d+]/g, "");
function phone() { const cc = form.cc.value.split("|")[1]; let p = digits(form.phone.value); if (p.startsWith("+")) return p.slice(1); if (p.startsWith("00")) return p.slice(2); if (cc && p.startsWith(cc) && p.length > cc.length + 7) return p; return cc + p.replace(/^0+/, ""); }
/* the room is a scrubbed film: every answer plays the next eighth */
function build(k) { $("#stage").textContent = STAGE[k]; const t = Math.min(7.95, k * 1); stop = t; if (calm || t <= room.currentTime) { room.pause(); try { room.currentTime = t; } catch (e) {} return; } room.playbackRate = 1; room.play().catch(() => { room.currentTime = t; }); }
room.addEventListener("timeupdate", () => { if (room.currentTime >= stop) room.pause(); });
function go(i, focus = true) { cur = i; steps.forEach((s, k) => s.classList.toggle("on", k === i)); const b = $("#bar"); b.style.setProperty("--p", i / N); b.setAttribute("aria-valuenow", i); back.hidden = !i; next.textContent = i === N - 1 ? "خلّص الغرفة" : "كمّل"; err.textContent = ""; build(i); if (focus) { const f = $("input,select", steps[i]); f && f.focus({ preventScroll: true }); const y = form.getBoundingClientRect().top; if (Math.abs(y) > 60) form.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); } }
const RULE = [() => val("name").length >= 3 || ["اكتب اسمك الكامل.", "name"], () => val("age") || ["اختار عمرك."], () => !val("role") ? ["اختار وضعك."] : (val("role") === "طالب جامعة" && val("org").length < 3 ? ["اكتب جامعتك وتخصصك.", "org"] : 1), () => val("tools") || ["اختار أداة وحدة على الأقل."], () => val("level") || ["اختار الأقرب إلك."], () => val("goal") || val("expect") || ["اختار إشي واحد على الأقل."], () => !val("pay") ? ["اختار طريقة الدفع الأقرب إلك."] : (val("when") || ["اختار إيمتى جاهز."]), () => { const p = phone(); if (p.length < 10 || p.length > 15) return ["الرقم ناقص. تأكد منه ومن البلد.", "phone"]; if (val("email") && !/^\S+@\S+\.\S+$/.test(val("email"))) return ["الإيميل مش مكتوب صح.", "email"]; return form.consent.checked || ["لازم توافق عشان نقدر نحكي معك.", "consent"]; }];
function check() { $$("[aria-invalid]", form).forEach(x => x.removeAttribute("aria-invalid")); const r = RULE[cur](); if (Array.isArray(r)) { err.textContent = r[0]; const f = r[1] && form.elements[r[1]]; if (f) { f.setAttribute("aria-invalid", "true"); f.focus(); } return false; } err.textContent = ""; return true; }
function save() { const o = {}; new FormData(form).forEach((v, k) => { if (k !== "website") (o[k] = o[k] || []).push(v); }); try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
function load() { try { const o = JSON.parse(sessionStorage.getItem(KEY) || "{}"); Object.entries(o).forEach(([k, a]) => { const f = $$(`[name="${k}"]`, form); f.forEach(x => /checkbox|radio/.test(x.type) ? (x.checked = a.includes(x.value)) : (x.value = a[0])); }); } catch (e) {} side(); }
function side() { const r = val("role"), F = $("#orgF"); F.hidden = !r || r === "غير هيك"; $("#orgL").textContent = { "طالب جامعة": "الجامعة والتخصص", "خريج جديد": "شو تخصصك؟", "مصمم حر": "شو نوع شغلك؟" }[r] || "وين بتشتغل، وشو وظيفتك؟"; $("#lvT").hidden = val("level") !== "ما فتحته قبل"; }
form.addEventListener("change", e => { side(); save(); if (e.target.type === "radio" && ["age"].includes(e.target.name)) setTimeout(() => cur === 1 && next.click(), 260); });
form.addEventListener("input", save);
form.addEventListener("submit", e => { e.preventDefault(); next.click(); });
form.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT" && !next.hidden) { e.preventDefault(); next.click(); } });
back.onclick = () => go(cur - 1); next.onclick = () => { if (!check()) return; cur < N - 1 ? go(cur + 1) : send(); };
function data() { const stu = val("role") === "طالب جامعة", late = closed(); return { form: "v17", website: form.website.value, name: val("name"), age: val("age"), role: val("role"), org: val("org"), tools: val("tools"), level: val("level"), goal: val("goal"), expect: val("expect"), pay: val("pay"), when: val("when"), country: form.cc.value.split("|")[0], city: val("city"), whatsapp: "+" + phone(), email: val("email"), price: (stu ? C.studentPrice : C.price) + " شيقل", program: "المصمم الذكي V.17", intent: val("when") === "لسا بفكّر" ? "thinking" : "ready", list: late ? "قائمة المجموعة الجاية" : "مجموعة V.17", source: new URLSearchParams(location.search).get("s") || "مباشر", consent: form.consent.checked }; }
function message(d) { return [`مرحبا O.G Academy، سجّلت بـ${d.list === "مجموعة V.17" ? "دورة المصمم الذكي V.17" : "قائمة المجموعة الجاية من المصمم الذكي"}.`, "", `الاسم: ${d.name}`, `العمر: ${d.age}`, `الوضع: ${d.role}${d.org ? "، " + d.org : ""}`, `البلد: ${d.country}${d.city ? "، " + d.city : ""}`, `بستعمل: ${d.tools}`, `3ds Max: ${d.level}`, `بدي: ${[d.goal, d.expect].filter(Boolean).join("، ")}`, `الدفع: ${d.pay}، ${d.when}`, `السعر: ${d.price}${d.role === "طالب جامعة" ? " (رح أبعت إثبات الطالب)" : ""}`, "", d.level === "ما فتحته قبل" ? "بدي أتأكد إذا المجموعة مناسبة إلي قبل الدفع." : "شو الخطوة الجاية عشان أثبّت مقعدي؟"].join("\n"); }
let busy = false;
async function send() {
  if (busy) return; busy = true; next.disabled = true; next.textContent = "عم نحفظ";
  const d = data(), m = message(d); d.note = `العمر ${d.age} | الأدوات: ${d.tools} | الماكس: ${d.level} | الهدف: ${[d.goal, d.expect].filter(Boolean).join("، ")} | الدفع: ${d.pay}، ${d.when} | ${d.list} | المصدر: ${d.source}`;
  let ok = false; const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000);
  try { const r = await fetch(C.endpoint, { method: "POST", body: JSON.stringify(d), signal: ac.signal }); ok = (await r.json()).ok === true; } catch (e) {} clearTimeout(to);
  build(8); $("#bar").style.setProperty("--p", 1); $("#bar").setAttribute("aria-valuenow", 8);
  steps.forEach(s => s.classList.remove("on")); $("#nav").hidden = true; $("#done").hidden = false;
  $("#dt").textContent = `غرفتك جاهزة يا ${d.name.split(/\s+/)[0]}.`;
  $("#dp").textContent = ok ? "وصلت معلوماتك. ضل خطوة: ابعت هالرسالة، وبنكمّل الدفع عالواتساب." : "ما قدرنا نحفظ معلوماتك تلقائياً. ابعت الرسالة عالواتساب وهي كافية، فيها كل إشي.";
  $("#msg").textContent = m; $("#wa").href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(m)}`; $("#dt").focus({ preventScroll: true }); form.scrollIntoView({ behavior: "auto" });
  $("#copy").onclick = async e => { try { await navigator.clipboard.writeText(m); e.target.textContent = "انتسخت"; } catch (x) { const r = document.createRange(); r.selectNodeContents($("#msg")); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent = "محددة، انسخها"; } };
  if (ok) try { sessionStorage.removeItem(KEY); } catch (e) {}
}
load(); go(0, false);
new IntersectionObserver(es => document.body.classList.toggle("in-join", es[0].isIntersecting), { threshold: .35 }).observe($("#join"));
/* chat */
const chat = $("#chat"), cb = $("#cb"), log = $("#log"), wa = q => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent("مرحبا، عندي سؤال عن دورة المصمم الذكي V.17: " + q)}`;
const say = (t, w, link) => { const p = document.createElement("p"); p.className = w; p.textContent = t; if (link) { p.append(document.createElement("br")); const a = document.createElement("a"); a.href = link[1]; a.textContent = link[0]; if (/^http/.test(link[1])) { a.target = "_blank"; a.rel = "noopener"; } else a.onclick = () => open_(false); p.append(a); } log.append(p); log.scrollTop = log.scrollHeight; };
function open_(v) { chat.hidden = !v; cb.setAttribute("aria-expanded", v); if (v) { if (!log.children.length) { say("أهلا! أنا مساعد آلي، بعرف كل إشي منشور عن الدورة. شو بدك تعرف؟", "b"); sug(BOT.start); } $("#ci").focus(); } }
const sug = a => { $("#sug").innerHTML = ""; a.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => ask(t); $("#sug").append(b); }); };
function ask(q) { say(q, "u"); const r = BOT.reply(q, { closed: closed(), C }); setTimeout(() => { say(r.t, "b", r.wa ? ["اسأل الأكاديمية عالواتساب", wa(q)] : r.go ? ["ابدأ التسجيل", "#join"] : null); sug(r.s || BOT.start); }, calm ? 0 : 350); }
cb.onclick = () => open_(chat.hidden); $("#cx").onclick = () => { open_(false); cb.focus(); }; addEventListener("keydown", e => { if (e.key === "Escape" && !chat.hidden) { open_(false); cb.focus(); } });
$("#cf").onsubmit = e => { e.preventDefault(); const i = $("#ci"), q = i.value.trim(); if (!q) return; i.value = ""; ask(q); };
})();

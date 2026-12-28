// Built by @frenkiofficial — https://github.com/frenkiofficial
const U_FIELDS = ["tutor","student","subject","level","goal","minutes","sessions","price","discount","focus","homework"];
let uSelected = 0, uCopies = 0, uPreset = 0;
function uMoney(n){ return "$" + Number(n || 0).toFixed(2); }
function uSessionsPerMonth(d){ return Math.max(1, Number(d.sessions || 1)) * 4; }
function uMonthly(d){
  const gross = Math.max(0, Number(d.price || 0)) * uSessionsPerMonth(d);
  return gross * (1 - Math.min(100, Math.max(0, Number(d.discount || 0))) / 100);
}
function uHours(d){ return Math.max(0, Number(d.minutes || 0)) * uSessionsPerMonth(d) / 60; }
function uChecks(d){
  return [
    ["Tutor named", !!d.tutor.trim()], ["Student greeted by name", !!d.student.trim()],
    ["Subject clear", !!d.subject.trim()], ["Level stated", !!d.level.trim()],
    ["Goal stated", !!d.goal.trim()], ["Session length set", Number(d.minutes) > 0],
    ["Weekly rhythm set", Number(d.sessions) > 0], ["Price shown", Number(d.price) > 0],
    ["First-month focus set", !!d.focus.trim()], ["Homework plan included", !!d.homework.trim()]
  ];
}
function uScore(d){ return uChecks(d).filter(c => c[1]).length * 10; }
function uVariants(d){
  const monthly = uMoney(uMonthly(d));
  const deal = Number(d.discount) > 0 ? " (" + d.discount + "% monthly discount applied)" : "";
  const rhythm = d.sessions + " × " + d.minutes + "-minute session(s) a week";
  const weeks = TUTOR_DATA.weeks.map((w, i) => "Week " + (i + 1) + " — " + w).join("\n");
  const head = "Hi " + d.student + "! I am " + d.tutor + ", your " + d.subject + " tutor.";
  const body = "\n\nWhere you are: " + d.level + ".\nWhere we are heading: " + d.goal + ".\nFirst-month focus: " + d.focus + ".\n\n" + weeks + "\n\nBetween sessions: " + d.homework + ".";
  const cost = "\n\nPlan: " + rhythm + " (" + uSessionsPerMonth(d) + " sessions / " + uHours(d).toFixed(1) + " hours a month).\nMonthly cost: " + monthly + deal + ".";
  return [
    head + body + cost + "\n\nReply YES and I will book your first session this week.",
    head + " Here is the honest plan, no fluff." + body + cost + "\n\nFirst session is a trial — if it is not a fit, you pay nothing for it.",
    "📚 " + d.subject + " plan for " + d.student + " (" + d.level + ")\nGoal: " + d.goal + "\n\n" + weeks + "\n\nHomework: " + d.homework + "." + cost
  ];
}
function uRead(){ const d = {}; U_FIELDS.forEach(id => { d[id] = document.getElementById(id).value; }); return d; }
function uRender(){
  const d = uRead(), variants = uVariants(d), text = variants[uSelected];
  document.getElementById("statScore").textContent = uScore(d) + " / 100";
  document.getElementById("statPrice").textContent = uMoney(uMonthly(d));
  document.getElementById("statHours").textContent = uHours(d).toFixed(1);
  document.getElementById("statCopies").textContent = uCopies;
  document.getElementById("previewTitle").textContent = "Preview — variant " + (uSelected + 1) + " of 3";
  document.getElementById("previewText").textContent = text;
  document.getElementById("previewMeta").textContent = d.subject + " · " + d.sessions + "×/week · " + text.length + " characters";
  document.getElementById("checklist").innerHTML = uChecks(d).map(c => `<li class="${c[1] ? "ok" : ""}">${c[1] ? "✓" : "○"} ${c[0]}</li>`).join("");
  document.getElementById("variants").innerHTML = variants.map((v, i) => `<button class="variant ${i === uSelected ? "active" : ""}" data-variant="${i}"><b>Variant ${i + 1} · ${v.length} characters</b>${v.replace(/</g, "&lt;")}</button>`).join("");
  document.querySelectorAll("[data-variant]").forEach(btn => btn.addEventListener("click", () => { uSelected = Number(btn.dataset.variant); uRender(); }));
  document.querySelectorAll("#presets button").forEach((btn, i) => btn.classList.toggle("active", i === uPreset));
}
function uApplyPreset(i){
  uPreset = i; uSelected = 0;
  const p = TUTOR_DATA.presets[i];
  U_FIELDS.forEach(id => { document.getElementById(id).value = p[id]; });
  document.getElementById("copyNote").textContent = "";
  uRender();
}
if (typeof document !== "undefined") {
  document.getElementById("presets").innerHTML = TUTOR_DATA.presets.map((p, i) => `<button data-preset="${i}">${p.label}</button>`).join("");
  document.querySelectorAll("[data-preset]").forEach(btn => btn.addEventListener("click", () => uApplyPreset(Number(btn.dataset.preset))));
  U_FIELDS.forEach(id => document.getElementById(id).addEventListener("input", uRender));
  document.getElementById("copyBtn").addEventListener("click", async () => {
    const text = uVariants(uRead())[uSelected];
    try { await navigator.clipboard.writeText(text); } catch (e) {}
    uCopies++; uRender();
    document.getElementById("copyNote").textContent = "Copied ✓ — ready to send to " + uRead().student + ".";
  });
  document.getElementById("resetBtn").addEventListener("click", () => { uCopies = 0; uApplyPreset(0); });
  uApplyPreset(0);
}
if (typeof module !== "undefined") module.exports = { uMoney, uSessionsPerMonth, uMonthly, uHours, uChecks, uScore, uVariants };

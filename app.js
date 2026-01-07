/* ======================================================
   MulaFuel app.js (v7.2)
   - Drink timing card
   - Human-friendly ingredients
   - Blend timer + countdown voice
   - Language toggle + Voice accent dropdown
====================================================== */

const SETTINGS_KEY = "mulafuel_settings_v72";

const defaultSettings = {
  lang: "en",
  sounds: true,
  autoScale: true,
  bottleMl: 500,
  voiceAccent: "ms-MY"
};

const I18N = {
  en: {
    homeTitle: "Fresh, natural smoothies for training days.",
    homeSubtitle: "Pre + Post workout. No protein powders. Just real ingredients.",
    stepByStep: "Step-by-step",
    bigButtons: "Big buttons + GIF guidance",
    start: "Start Step-by-Step",
    previous: "Previous",
    next: "Next",
    finish: "Finish",
    back: "Back",
    time: "Time",
    blend: "Blend",
    prep: "Prep",
    metaPre: "Pre-workout • Energy & stamina",
    metaPost: "Post-workout • Recovery",
    drinkTimingTitle: "Drink timing",
    drinkPre: "Finish 20–30 min before training. Sip steadily (don’t chug).",
    drinkPost: "Finish within 30–45 min after training. Sip steadily.",
    timerTitle: "Blend timer",
    timerStart: "Start",
    timerPause: "Pause",
    timerReset: "Reset",
    timerAuto: "Auto-start on Blend step",
    voiceAccentLabel: "Voice accent",
    installTip: "Tip: iPhone Safari → Share → Add to Home Screen",
    steps: [
      { title: "Prepare ingredients", text: "Wash fruit. Cut into small chunks. Prepare everything based on the ingredient list.", gif: "assets/gifs/prep_cut.gif" },
      { title: "Add liquids first", text: "Pour milk, water, or coconut water first so blending is smoother.", gif: "assets/gifs/add_liquid.gif" },
      { title: "Add fruit and the rest", text: "Add fruit, yogurt, oats or nuts. Close the lid tightly.", gif: "assets/gifs/add_fruit.gif" },
      { title: "Blend", text: (r) => `Blend for ${r.blendSecs} seconds. If too thick, add 20 to 30 milliliters liquid.`, gif: "assets/gifs/blend.gif" },
      { title: "Pour and drink", text: "Pour into your bottle. Sip steadily — no need to rush.", gif: "assets/gifs/pour.gif" },
      { title: "Rinse blender", text: "Add water, blend 5 to 8 seconds, rinse. Easy clean.", gif: "assets/gifs/rinse.gif" }
    ]
  },
  bm: {
    homeTitle: "Smoothie hari training, segar dan semulajadi.",
    homeSubtitle: "Pre + Post workout. Tanpa serbuk protein. Hanya bahan sebenar.",
    stepByStep: "Langkah demi langkah",
    bigButtons: "Butang besar + panduan GIF",
    start: "Mula langkah demi langkah",
    previous: "Sebelumnya",
    next: "Seterusnya",
    finish: "Selesai",
    back: "Kembali",
    time: "Masa",
    blend: "Blend",
    prep: "Sedia",
    metaPre: "Pre-workout • Tenaga & stamina",
    metaPost: "Post-workout • Recovery",
    drinkTimingTitle: "Bila nak minum",
    drinkPre: "Habiskan 20–30 min sebelum workout. Minum perlahan-lahan (jangan bedal).",
    drinkPost: "Habiskan dalam 30–45 min selepas workout. Minum perlahan-lahan.",
    timerTitle: "Timer kisar",
    timerStart: "Mula",
    timerPause: "Pause",
    timerReset: "Reset",
    timerAuto: "Auto mula bila step Blend",
    voiceAccentLabel: "Aksen suara",
    installTip: "Tip: iPhone Safari → Share → Add to Home Screen",
    steps: [
      { title: "Sediakan bahan", text: "Basuh buah. Potong kecil. Sediakan semua ikut senarai bahan.", gif: "assets/gifs/prep_cut.gif" },
      { title: "Masukkan cecair dulu", text: "Tuang susu, air atau air kelapa dahulu supaya senang dikisar.", gif: "assets/gifs/add_liquid.gif" },
      { title: "Tambah buah dan bahan lain", text: "Masukkan buah, yogurt, oat atau kacang. Tutup penutup blender.", gif: "assets/gifs/add_fruit.gif" },
      { title: "Blend", text: (r) => `Blend selama ${r.blendSecs} saat. Jika pekat, tambah 20 hingga 30 mililiter cecair.`, gif: "assets/gifs/blend.gif" },
      { title: "Tuang dan minum", text: "Tuang ke dalam botol. Minum perlahan-lahan — tak perlu rush.", gif: "assets/gifs/pour.gif" },
      { title: "Bilas blender", text: "Masukkan air, blend 5 hingga 8 saat, bilas. Mudah cuci.", gif: "assets/gifs/rinse.gif" }
    ]
  }
};

function loadSettings(){
  try { return { ...defaultSettings, ...(JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}) }; }
  catch { return { ...defaultSettings }; }
}
function saveSettings(s){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); }

let settings = loadSettings();
function tr(k){ return I18N[settings.lang]?.[k] ?? I18N.en[k] ?? k; }
function tLabel(obj){ return obj?.[settings.lang] || obj?.en || ""; }

/* ========= Voice (TTS) ========= */
let speechReady = false;
let voicesCache = [];
let preferredVoice = null;

function loadVoices(){
  try { voicesCache = window.speechSynthesis.getVoices() || []; }
  catch { voicesCache = []; }
}
function normalizeAccentToLang(accent){
  if(accent === "ms-MY") return /ms/i;
  if(accent === "id-ID") return /id/i;
  return /en/i;
}
function pickVoice(){
  loadVoices();
  if(!voicesCache.length){ preferredVoice = null; return; }
  const re = normalizeAccentToLang(settings.voiceAccent || "ms-MY");
  preferredVoice =
    voicesCache.find(v => re.test(v.lang) && /natural|premium|enhanced/i.test(v.name)) ||
    voicesCache.find(v => re.test(v.lang)) ||
    voicesCache[0] || null;
}
function initSpeech(){
  if(!("speechSynthesis" in window)) return;
  speechReady = true;
  pickVoice();
  window.speechSynthesis.onvoiceschanged = pickVoice;
}
document.body.addEventListener("click", initSpeech, { once:true });

function voiceCleanBM(text){
  return (text || "").replace(/\bblend\b/gi, "kisar");
}
function speak(text){
  if(!speechReady || !settings.sounds) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(settings.lang === "bm" ? voiceCleanBM(text) : text);
  pickVoice();
  if(preferredVoice) u.voice = preferredVoice;
  u.lang = settings.voiceAccent || (settings.lang === "bm" ? "ms-MY" : "en-US");
  u.rate = settings.lang === "bm" ? 0.98 : 0.95;
  window.speechSynthesis.speak(u);
}

/* ========= Human-friendly amounts ========= */
function scaleValue(v,f){ return v*f; }
function roundSmart(v,t){
  if(t==="ml") return Math.round(v/10)*10;
  if(t==="tbsp"||t==="tsp") return Math.round(v*2)/2;
  if(t==="cup") return Math.round(v*4)/4;
  if(t==="count") return Math.round(v*2)/2;
  return v;
}
function toPrettyFraction(n){
  const map = new Map([[0.25,"¼"],[0.5,"½"],[0.75,"¾"],[1.25,"1¼"],[1.5,"1½"],[1.75,"1¾"],[2.25,"2¼"],[2.5,"2½"],[2.75,"2¾"]]);
  const key = Math.round(n*100)/100;
  if(map.has(key)) return map.get(key);
  return String(key).replace(/\.0+$/,"").replace(/(\.\d*[1-9])0+$/,"$1");
}
function unitLabel(type){
  if(settings.lang==="bm"){
    if(type==="tbsp") return "sudu besar";
    if(type==="tsp") return "sudu kecil";
    if(type==="cup") return "cawan";
    if(type==="count") return "biji";
    return "ml";
  }
  if(type==="tbsp") return "tbsp";
  if(type==="tsp") return "tsp";
  if(type==="cup") return "cup";
  if(type==="count") return "";
  return "ml";
}
function fmtAmount(a,f=1){
  if(a.type==="pinch") return settings.lang==="bm" ? "secubit" : "a pinch";
  const raw = scaleValue(a.value,f);
  const v = roundSmart(raw,a.type);
  if(a.type==="ml") return `${toPrettyFraction(v)}ml`;
  const num = toPrettyFraction(v);
  const unit = unitLabel(a.type);
  if(a.type==="count"){
    return settings.lang==="bm" ? `${num} ${unit}`.trim() : `${num}`.trim();
  }
  return `${num} ${unit}`.trim();
}

/* ========= DOM ========= */
const homePanel = document.getElementById("homePanel");
const recipePanel = document.getElementById("recipePanel");
const recipeGrid = document.getElementById("recipeGrid");
const searchInput = document.getElementById("search");

const langSelect = document.getElementById("langSelect");
const toggleSounds = document.getElementById("toggleSounds");
const toggleScale = document.getElementById("toggleScale");
const customBottle = document.getElementById("customBottle");
const bottleBtns = Array.from(document.querySelectorAll(".pillBtn"));

const btnBack = document.getElementById("btnBack");
const recipeTitle = document.getElementById("recipeTitle");
const recipeMeta = document.getElementById("recipeMeta");
const ingredientList = document.getElementById("ingredientList");
const goalPill = document.getElementById("goalPill");
const timePill = document.getElementById("timePill");
const yieldPill = document.getElementById("yieldPill");
const blendTime = document.getElementById("blendTime");
const prepTime = document.getElementById("prepTime");

const btnStart = document.getElementById("btnStart");
const stepCount = document.getElementById("stepCount");
const stepTitle = document.getElementById("stepTitle");
const stepText = document.getElementById("stepText");
const stepGif = document.getElementById("stepGif");
const btnPrev = document.getElementById("btnPrev");
const btnDone = document.getElementById("btnDone");

/* ========= State ========= */
let currentRecipe=null;
let stepIndex=0;
let filterGoal="all";
let filterTime="all";

/* ========= Panels ========= */
function showPanel(which){
  if(which==="home"){
    homePanel.classList.remove("hidden");
    recipePanel.classList.add("hidden");
    currentRecipe=null;
    stopBlendTimer();
  }else{
    homePanel.classList.add("hidden");
    recipePanel.classList.remove("hidden");
  }
}

/* ========= Drink timing ========= */
function ensureDrinkTimingBlock(){
  if(document.getElementById("mfDrinkTiming")) return;
  const target = document.getElementById("metaPills");
  if(!target || !target.parentElement) return;

  const box = document.createElement("div");
  box.id="mfDrinkTiming";
  box.className="card mfInfoCard";
  box.innerHTML = `<div class="mfInfoTitle">⏱️ ${tr("drinkTimingTitle")}</div><div class="mfInfoText" id="mfDrinkTimingText"></div>`;
  target.parentElement.insertBefore(box, target.nextSibling);
}
function setDrinkTimingForRecipe(r){
  ensureDrinkTimingBlock();
  const el = document.getElementById("mfDrinkTimingText");
  if(el) el.textContent = (r.goal==="pre") ? tr("drinkPre") : tr("drinkPost");
}

/* ========= Timer ========= */
let timerInterval=null, timerRemaining=0, timerTotal=0, timerActive=false;

function ensureTimerUI(){
  if(document.getElementById("mfTimer")) return;
  const stepsCard=document.getElementById("stepsCard");
  if(!stepsCard) return;

  const timer=document.createElement("div");
  timer.id="mfTimer";
  timer.className="card mfTimerCard";
  timer.innerHTML=`
    <div class="mfTimerTop">
      <div class="mfTimerTitle">🔔 ${tr("timerTitle")}</div>
      <label class="mfTimerAuto">
        <input type="checkbox" id="mfTimerAuto" checked />
        <span>${tr("timerAuto")}</span>
      </label>
    </div>
    <div class="mfTimerRing">
      <div class="mfTimerTime" id="mfTimerTime">00:00</div>
      <div class="mfTimerSub" id="mfTimerSub">—</div>
    </div>
    <div class="mfTimerBtns">
      <button class="btn mfBtn" id="mfTimerStart" type="button">${tr("timerStart")}</button>
      <button class="btn mfBtn ghost" id="mfTimerPause" type="button">${tr("timerPause")}</button>
      <button class="btn mfBtn ghost" id="mfTimerReset" type="button">${tr("timerReset")}</button>
    </div>
  `;
  stepsCard.appendChild(timer);

  document.getElementById("mfTimerStart").onclick=()=>startBlendTimer(timerTotal||0);
  document.getElementById("mfTimerPause").onclick=()=>pauseBlendTimer();
  document.getElementById("mfTimerReset").onclick=()=>resetBlendTimer();
}
function formatMMSS(sec){
  const m=Math.floor(sec/60), s=sec%60;
  return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}
function updateTimerUI(){
  const t=document.getElementById("mfTimerTime");
  const sub=document.getElementById("mfTimerSub");
  if(t) t.textContent=formatMMSS(timerRemaining);
  if(sub){
    sub.textContent = timerActive ? (settings.lang==="bm"?"Sedang kisar…":"Blending…")
      : (timerRemaining===0 ? "—" : (settings.lang==="bm"?"Sedia":"Ready"));
  }
}
function startBlendTimer(totalSec){
  if(!totalSec || totalSec<=0 || timerActive) return;
  if(timerRemaining===0) timerRemaining=totalSec;
  timerTotal=totalSec;
  timerActive=true;
  updateTimerUI();

  speak(settings.lang==="bm" ? `Mula kisar selama ${totalSec} saat.` : `Start blending for ${totalSec} seconds.`);

  timerInterval=setInterval(()=>{
    timerRemaining=Math.max(0,timerRemaining-1);
    updateTimerUI();

    if(timerRemaining===10) speak(settings.lang==="bm"?"10 saat lagi.":"10 seconds left.");
    if(timerRemaining===5) speak(settings.lang==="bm"?"Lima.":"Five.");
    if(timerRemaining===4) speak(settings.lang==="bm"?"Empat.":"Four.");
    if(timerRemaining===3) speak(settings.lang==="bm"?"Tiga.":"Three.");
    if(timerRemaining===2) speak(settings.lang==="bm"?"Dua.":"Two.");
    if(timerRemaining===1) speak(settings.lang==="bm"?"Satu.":"One.");

    if(timerRemaining===0){
      stopBlendTimer();
      speak(settings.lang==="bm"?"Selesai. Hentikan blender.":"Done. Stop the blender.");
    }
  },1000);
}
function pauseBlendTimer(){
  if(!timerActive) return;
  timerActive=false;
  if(timerInterval) clearInterval(timerInterval);
  timerInterval=null;
  updateTimerUI();
}
function resetBlendTimer(){
  pauseBlendTimer();
  timerRemaining=0;
  updateTimerUI();
}
function stopBlendTimer(){
  timerActive=false;
  if(timerInterval) clearInterval(timerInterval);
  timerInterval=null;
  timerRemaining=0;
  updateTimerUI();
}

/* ========= Voice accent + iPhone tip injected ========= */
function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent); }
function isStandalone(){ return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone===true; }

function ensureVoiceAccentRow(){
  const modalCard=document.querySelector(".modalCard");
  if(!modalCard) return;
  if(document.getElementById("voiceAccentSelect")) return;

  const langRow = modalCard.querySelector("#langSelect")?.closest(".rowSetting");

  const row=document.createElement("div");
  row.className="rowSetting";
  row.innerHTML=`
    <span id="voiceAccentLabelText">${tr("voiceAccentLabel")}</span>
    <select id="voiceAccentSelect" class="select" style="min-width:160px">
      <option value="ms-MY">Malay (ms-MY)</option>
      <option value="id-ID">Indo (id-ID)</option>
      <option value="en-US">English</option>
    </select>
  `;
  (langRow?.parentNode || modalCard).insertBefore(row, langRow ? langRow.nextSibling : null);

  if(isIOS() && !isStandalone() && !document.getElementById("mfInstallTip")){
    const tip=document.createElement("div");
    tip.id="mfInstallTip";
    tip.className="mfInstallTip";
    tip.innerHTML=`<div id="mfInstallTipText">${tr("installTip")}</div>`;
    modalCard.appendChild(tip);
  }
}

/* ========= UI language ========= */
function applyLanguageStaticUI(){
  const h1=document.getElementById("homeTitle");
  const sub=document.getElementById("homeSubtitle");
  if(h1) h1.textContent=tr("homeTitle");
  if(sub) sub.textContent=tr("homeSubtitle");

  btnStart.textContent=tr("start");
  btnPrev.textContent=tr("previous");
  btnBack.textContent=`← ${tr("back")}`;

  const stepsCard=document.getElementById("stepsCard");
  if(stepsCard){
    const h3=stepsCard.querySelector("h3");
    const hint=stepsCard.querySelector(".muted");
    if(h3) h3.textContent=tr("stepByStep");
    if(hint) hint.textContent=tr("bigButtons");
  }

  const voiceLabel=document.getElementById("voiceAccentLabelText");
  if(voiceLabel) voiceLabel.textContent=tr("voiceAccentLabel");

  const installTip=document.getElementById("mfInstallTipText");
  if(installTip) installTip.textContent=tr("installTip");
}

function updateSettingsUI(){
  if(langSelect) langSelect.value=settings.lang;
  if(toggleSounds) toggleSounds.checked=settings.sounds;
  if(toggleScale) toggleScale.checked=settings.autoScale;

  const isCustom = ![300,500].includes(settings.bottleMl);
  if(customBottle){
    customBottle.style.display=isCustom ? "block":"none";
    if(isCustom) customBottle.value=settings.bottleMl;
  }

  bottleBtns.forEach(btn=>{
    btn.classList.remove("active");
    const v=btn.dataset.bottle;
    if((v==="300" && settings.bottleMl===300) ||
       (v==="500" && settings.bottleMl===500) ||
       (v==="custom" && isCustom)) btn.classList.add("active");
  });

  const voiceSelect=document.getElementById("voiceAccentSelect");
  if(voiceSelect) voiceSelect.value=settings.voiceAccent;
}

function bindSettings(){
  langSelect?.addEventListener("change", ()=>{
    settings.lang=langSelect.value;
    saveSettings(settings);
    applyLanguageStaticUI();
    updateSettingsUI();
    currentRecipe ? openRecipe(currentRecipe.id) : renderHome();
  });

  toggleSounds?.addEventListener("change", ()=>{
    settings.sounds=toggleSounds.checked;
    saveSettings(settings);
  });

  toggleScale?.addEventListener("change", ()=>{
    settings.autoScale=toggleScale.checked;
    saveSettings(settings);
    if(currentRecipe) openRecipe(currentRecipe.id);
  });

  bottleBtns.forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const v=btn.dataset.bottle;
      if(v==="300") settings.bottleMl=300;
      if(v==="500") settings.bottleMl=500;
      if(v==="custom"){
        const val=Number(customBottle?.value || 400);
        settings.bottleMl=Math.min(1200, Math.max(150, val));
      }
      saveSettings(settings);
      updateSettingsUI();
      if(currentRecipe) openRecipe(currentRecipe.id);
    });
  });

  customBottle?.addEventListener("input", ()=>{
    const val=Number(customBottle.value);
    if(Number.isFinite(val) && val>=150 && val<=1200){
      settings.bottleMl=val;
      saveSettings(settings);
      updateSettingsUI();
      if(currentRecipe) openRecipe(currentRecipe.id);
    }
  });

  document.addEventListener("change",(e)=>{
    if(e.target?.id==="voiceAccentSelect"){
      settings.voiceAccent=e.target.value;
      saveSettings(settings);
      speak(settings.lang==="bm" ? "Aksen suara ditukar." : "Voice accent updated.");
    }
  });
}

/* ========= Home rendering ========= */
function recipeMatches(r){
  if(filterGoal!=="all" && r.goal!==filterGoal) return false;
  if(filterTime!=="all" && !r.time.includes(filterTime)) return false;

  const q=(searchInput?.value||"").trim().toLowerCase();
  if(!q) return true;

  const name=tLabel(r.name).toLowerCase();
  const ing=r.ingredients.map(x=>tLabel(x.label).toLowerCase()).join(" ");
  return name.includes(q) || ing.includes(q);
}

function renderHome(){
  recipeGrid.innerHTML="";
  window.MULA_RECIPES.filter(recipeMatches).forEach(r=>{
    const card=document.createElement("div");
    card.className="card recipeCard";
    card.innerHTML=`
      <div class="recipeTitle">${tLabel(r.name)}</div>
      <div class="metaRow">
        <span class="badge">${r.goal.toUpperCase()}</span>
        <span class="badge">~${r.baseYieldMl}ml</span>
      </div>
      <div class="muted" style="margin-top:8px">
        ${r.prepMins}m ${tr("prep")} • ${r.blendSecs}s ${tr("blend")}
      </div>
    `;
    card.addEventListener("click",()=>openRecipe(r.id));
    recipeGrid.appendChild(card);
  });
}

function bindFilters(){
  document.querySelectorAll(".segBtn").forEach(btn=>{
    btn.addEventListener("click",()=>{
      document.querySelectorAll(".segBtn").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      filterGoal=btn.dataset.goal;
      renderHome();
    });
  });
  document.querySelectorAll(".segBtn2").forEach(btn=>{
    btn.addEventListener("click",()=>{
      document.querySelectorAll(".segBtn2").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      filterTime=btn.dataset.time;
      renderHome();
    });
  });
  searchInput?.addEventListener("input",renderHome);
}

/* ========= Recipe open + steps ========= */
function openRecipe(id){
  const r=window.MULA_RECIPES.find(x=>x.id===id);
  if(!r) return;

  currentRecipe=r;
  stepIndex=0;

  recipeTitle.textContent=tLabel(r.name);
  recipeMeta.textContent=(r.goal==="pre") ? tr("metaPre") : tr("metaPost");

  goalPill.textContent=r.goal.toUpperCase();
  timePill.textContent=`${tr("time")}: ${r.time.join(", ")}`;

  const factor=settings.autoScale ? (settings.bottleMl / r.baseYieldMl) : 1;
  yieldPill.textContent=`~${Math.round(r.baseYieldMl*factor)}ml`;

  blendTime.textContent=`${r.blendSecs}s`;
  prepTime.textContent=`${r.prepMins}m`;

  ingredientList.innerHTML="";
  r.ingredients.forEach(i=>{
    const li=document.createElement("li");
    li.textContent=`${fmtAmount(i.amount,factor)} ${tLabel(i.label)}`;
    ingredientList.appendChild(li);
  });

  setDrinkTimingForRecipe(r);

  showPanel("recipe");
  renderStep();
}

function setGif(src){
  if(stepGif.dataset.src!==src){
    stepGif.src=src;
    stepGif.dataset.src=src;
  }
}

function renderStep(){
  if(!currentRecipe) return;

  ensureTimerUI();

  const steps=I18N[settings.lang].steps;
  const s=steps[stepIndex];

  stepCount.textContent=`${stepIndex+1} / ${steps.length}`;
  stepTitle.textContent=s.title;

  const msg=(typeof s.text==="function") ? s.text(currentRecipe) : s.text;
  stepText.textContent=msg;

  setGif(s.gif);

  btnPrev.disabled=(stepIndex===0);
  btnDone.textContent=(stepIndex===steps.length-1) ? tr("finish") : tr("next");

  speak(`${s.title}. ${msg}`);

  const auto=document.getElementById("mfTimerAuto")?.checked;
  if(stepIndex===3 && auto){
    resetBlendTimer();
    timerTotal=currentRecipe.blendSecs;
    const t=document.getElementById("mfTimerTime");
    const sub=document.getElementById("mfTimerSub");
    if(t) t.textContent=formatMMSS(timerTotal);
    if(sub) sub.textContent=settings.lang==="bm" ? "Sedia" : "Ready";
    startBlendTimer(timerTotal);
  }else{
    stopBlendTimer();
  }
}

/* ========= Buttons ========= */
btnBack.addEventListener("click",()=>showPanel("home"));
btnStart.addEventListener("click",()=>{
  document.getElementById("stepsCard")?.scrollIntoView({behavior:"smooth",block:"start"});
  renderStep();
});
btnPrev.addEventListener("click",()=>{
  stepIndex=Math.max(0,stepIndex-1);
  renderStep();
});
btnDone.addEventListener("click",()=>{
  const steps=I18N[settings.lang].steps;
  if(stepIndex<steps.length-1){ stepIndex++; renderStep(); }
  else { showPanel("home"); }
});

/* ========= INIT ========= */
ensureVoiceAccentRow();
applyLanguageStaticUI();
updateSettingsUI();
bindFilters();
bindSettings();
showPanel("home");
renderHome();

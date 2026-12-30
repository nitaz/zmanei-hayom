// זמני היום, לאייפון ולכל דפדפן. Everything is worked out on the phone; settings stay in this browser.
"use strict";
const $ = id => document.getElementById(id);
const KEY = "zmanim";
const CONTACT = "nitayzehavi04" + "@" + "gmail.com";   // for reports of mistakes; the person asked for it to be shown
const S = Object.assign({ follow: true, town: null, spot: null, favorites: [], candles: {}, rt: false, hidden: [], weather: false, glass: true, fix: null }, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
let offset = 0, shownPlace = null, shownAlong = null, look = null;

// ---------- THE PLACE
function bare() {
  if (!S.follow && S.town) return byName(S.town) || byName("ירושלים");
  if (!S.follow && S.spot) return placeAt(S.spot.lat, S.spot.lon);
  if (S.fix) return placeAt(S.fix.lat, S.fix.lon);
  return byName("ירושלים");
}
function place() {
  const p = Object.assign({}, bare());
  if (S.candles[p.name] > 0) p.candles = S.candles[p.name];
  p.rt = S.rt;
  HIDDEN = new Set(S.hidden);
  return p;
}
function locate(loud) {
  if (!S.follow || !navigator.geolocation) return;
  if (loud) toast("מחפש מיקום…");
  navigator.geolocation.getCurrentPosition(pos => {
    const c = pos.coords, f = S.fix, now = Date.now();
    // a rough fix does not replace a sharp one taken lately at the same spot
    if (f && c.accuracy > f.acc * 1.5 + 50 && now - f.at < 20 * MIN && km(f.lat, f.lon, c.latitude, c.longitude) * 1000 < f.acc + c.accuracy + 2000) return;
    const before = bare().name;
    S.fix = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, at: now };
    save();
    if (bare().name !== before) change(); else render();
    fetchWeather();
  }, err => { if (loud) toast(err.code === 1 ? "אין הרשאת מיקום. אפשר לבחור יישוב ברשימה." : "לא נמצא מיקום"); render(); },
  { enableHighAccuracy: true, timeout: 15000, maximumAge: 5 * MIN });
}

// ---------- WEATHER (Open-Meteo; only the rounded spot of the town is sent)
function weatherNow(p) {
  const w = JSON.parse(localStorage.getItem("weather") || "null");
  if (!S.weather || !w || Date.now() - w.at > 3 * 3600000 || km(p.lat, p.lon, w.lat, w.lon) > 15) return null;
  return w;
}
async function fetchWeather() {
  if (!S.weather) return;
  const p = place(), w = JSON.parse(localStorage.getItem("weather") || "null");
  if (w && Date.now() - w.at < 40 * MIN && km(p.lat, p.lon, w.lat, w.lon) <= 15) return;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(2)}&longitude=${p.lon.toFixed(2)}&current=temperature_2m,weather_code&timezone=auto`);
    const c = (await r.json()).current;
    localStorage.setItem("weather", JSON.stringify({ code: c.weather_code, temp: c.temperature_2m, lat: p.lat, lon: p.lon, at: Date.now() }));
    render();
  } catch (e) { /* no network: the sky of the hour */ }
}

// ---------- THE SCREEN
const H = 3600000;
function left(ms) {
  const m = Math.max(1, Math.ceil(ms / MIN));
  return m < 60 ? `בעוד ${m} דק׳` : `בעוד ${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} שעות`;
}
function moment(at, zone) {
  const d = dayOf(at, zone), date = new Date(d * DAY);
  return `יום ${letters(weekday(d) + 1)} ${date.getUTCDate()}.${date.getUTCMonth() + 1} ${clockAt(at, zone)}`;
}
function paint(L) {
  const root = document.documentElement.style;
  for (const [k, v] of [["--ink", L.ink], ["--soft", L.soft], ["--line", L.line], ["--accent", L.accent], ["--on", L.onAccent], ["--sheet", L.sheet], ["--chip", L.chip]]) root.setProperty(k, v);
  document.querySelector('meta[name="theme-color"]').content = L.top;
  document.body.style.background = L.bottom;
  document.body.classList.toggle("flat", !S.glass);
  const cv = $("sky"), w = innerWidth, h = innerHeight, d = devicePixelRatio || 2;
  cv.width = w * d; cv.height = h * d;
  const c = cv.getContext("2d"); c.scale(d, d);
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, L.top); g.addColorStop(.45, L.middle); g.addColorStop(1, L.bottom);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  fall(c, w, h, L);
}
function drawSky(L, along) {
  const cv = $("arc"), s = sunAt(cv.clientWidth, cv.clientHeight, along);
  drawArc(cv, L, along);
  // the light around the sun: a soft disc of its own, free of the arc's edges, so it is never cut square
  const glow = $("glow"), on = L.glow && (L.daytime || L.phase === DAWN || L.phase === DUSK);
  glow.style.display = on ? "" : "none";
  if (on) {
    glow.style.left = (cv.offsetLeft + s.x - 150) + "px";
    glow.style.top = (cv.offsetTop + s.y - 150) + "px";
    glow.style.background = `radial-gradient(circle closest-side, ${L.glow}, transparent)`;
  }
}
function glide(L) {   // the sun glides along its arc to its place
  const from = shownAlong == null ? 0 : shownAlong, to = L.along, t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
    shownAlong = from + (to - from) * e;
    drawSky(L, shownAlong);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function setText(id, text, roll) {
  const el = $(id);
  if (el.textContent === text) return;
  el.textContent = text;
  if (roll) { el.classList.remove("roll"); void el.offsetWidth; el.classList.add("roll"); }
}

function render() {
  const p = place(), now = Date.now(), s = snapshot(p, now), w = weatherNow(p);
  const L = lookOf(p, now, w ? weatherKind(w.code) : -1);
  const newSky = !look || look.top !== L.top || look.sheet !== L.sheet;
  look = L;
  if (newSky) paint(L);
  if (shownPlace !== p.name) glide(L); else drawSky(L, (shownAlong = L.along));
  shownPlace = p.name;
  setText("placeName", p.name);
  $("source").textContent = (S.follow ? (S.fix ? "לפי המיקום · " + clockAt(S.fix.at, p.zone) : "מחפש מיקום…") : "מקום קבוע")
    + (S.follow && S.fix && S.fix.acc >= 1000 ? ` · משוער ±${Math.round(S.fix.acc / 1000)} ק״מ` : "") + (p.checked ? "" : " · זמן משוער");
  $("weather").textContent = w ? `${Math.round(w.temp)}° · ${WEATHER_NAMES[weatherKind(w.code)]}` : "";
  const fav = S.favorites.some(f => f.name === p.name);
  $("star").setAttribute("fill", fav ? "currentColor" : "none");
  if (s.next) {
    setText("time", clock(s.next), true);
    setText("nextName", s.next.name, true);
    $("left").textContent = left(s.next.at - now);
  }
  // the day
  const day = s.today + offset, civil = new Date(day * DAY), special = dayName(day, p.israel);
  $("dayName").textContent = (offset === 0 ? "היום, " : "יום ") + WEEK[weekday(day)] + ", " + shortDate(day) + " " + letters(hebrew(day).year % 1000);
  $("daySub").textContent = `${civil.getUTCDate()}.${civil.getUTCMonth() + 1}.${civil.getUTCFullYear()}` + (special ? " · " + special : "");
  const extra = ["דף יומי: " + daf(day)], tonight = offset === 0 && s.weekday.startsWith("ליל"), n = omer(tonight ? day + 1 : day);
  if (n) extra.push((tonight ? "הלילה: היום " : "היום ") + omerText(n) + " לעומר");
  const z = times(day, p), dark = find(z, NIGHT), evening = dark ? dark.at : day * DAY + 17 * H;
  for (const d of [day, day + 20]) {
    const l = levana(d);
    if (evening >= l[0] && evening <= l[2]) { extra.push("קידוש לבנה: אפשר עד " + moment(l[2], p.zone)); break; }
    if (l[0] > evening && l[0] - evening < 2 * DAY) { extra.push(`קידוש לבנה: מ־${moment(l[0], p.zone)} (או מ־${moment(l[1], p.zone)} למחכים 7 ימים) עד ${moment(l[2], p.zone)}`); break; }
  }
  $("dayExtra").textContent = extra.join("\n");
  const list = z.filter(shows), rows = $("rows");
  const nextAt = offset === 0 ? list.findIndex(x => x.at > now) : -1;
  let html = "";
  list.forEach((x, i) => {
    if (i === nextAt) html += `<div class="now"><hr><span>עכשיו ${clockAt(now, p.zone)}</span></div>`;
    const past = offset < 0 || (offset === 0 && x.at <= now), next = i === nextAt;
    const dot = next ? "width:14px;height:14px;background:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb, var(--accent) 35%, transparent)"
      : past ? "width:8px;height:8px;background:var(--line)" : "width:10px;height:10px;border:2px solid var(--soft)";
    html += `<div class="row${past ? " past" : ""}${next ? " next glass" : ""}"${next ? ' style="background-color:color-mix(in srgb, var(--accent) 14%, transparent)"' : ""}>
      <div class="rail"><i class="u" style="${i ? "" : "visibility:hidden"}"></i><i class="d" style="${i < list.length - 1 ? "" : "visibility:hidden"}"></i><b style="${dot}"></b></div>
      <span class="n">${x.name}</span><span class="t">${clock(x)}</span></div>`;
  });
  rows.innerHTML = html;
  // Shabbat and fasts
  if (s.candles && s.out) {
    const par = parasha(dayOf(s.out.at, p.zone), p.israel), shabbat = s.rest === "שבת";
    $("parasha").textContent = shabbat && par ? "שבת פרשת " + par : s.rest;
    $("inLabel").textContent = shabbat ? "כניסת שבת" : "כניסת " + s.rest;
    $("outLabel").textContent = shabbat ? "צאת שבת" : "צאת " + s.rest;
    $("inTime").textContent = clock(s.candles);
    $("outTime").textContent = clock(s.out);
  }
  const f = s.fast, showFast = f && f.from && f.to;
  $("fastChip").style.display = showFast ? "" : "none";
  if (showFast) { $("fastName").textContent = f.name + " · " + WEEK[weekday(f.day)]; $("fastTimes").textContent = clock(f.from) + "–" + clock(f.to); }
}

/** A new place: the screen fades into the new one, the sun glides, the times rise. */
function change() {
  const page = $("page");
  page.style.transition = "opacity .25s"; page.style.opacity = "0";
  setTimeout(() => {
    offset = 0;
    render();
    page.style.opacity = "1";
    $("sheet").classList.remove("rise"); void $("sheet").offsetWidth; $("sheet").classList.add("rise");
  }, 220);
}
function toDay(o) {
  if (o === offset) return;
  const side = o < offset ? "r" : "l", sheet = $("sheet");
  sheet.classList.remove("slide-in", "rise");
  sheet.classList.add("slide-out-" + side);
  setTimeout(() => {
    offset = o; render();
    sheet.classList.remove("slide-out-" + side);
    sheet.style.transition = "none";
    sheet.style.transform = `translateX(${side === "l" ? 48 : -48}px)`; sheet.style.opacity = "0";
    void sheet.offsetWidth;
    sheet.style.transition = ""; sheet.classList.add("slide-in");
    sheet.style.transform = ""; sheet.style.opacity = "";
  }, 120);
}
function toast(t) {
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = t;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
function modal(html) {
  const m = document.createElement("div");
  m.className = "modal";
  m.innerHTML = `<div class="panel">${html}</div>`;
  m.addEventListener("click", e => { if (e.target === m) m.remove(); });
  document.body.appendChild(m);
  return m;
}

// ---------- PLACES AND FAVORITES
function choosePlace() {
  const names = TOWNS.map(t => t.name).sort((a, b) => a.localeCompare(b, "he"));
  const m = modal(`<h2>בחירת מקום</h2><button class="primary" id="follow">לפי המיקום שלי</button>
    <input type="search" id="q" placeholder="חיפוש יישוב"><div class="list" id="list"></div>
    <p style="opacity:.6;font-size:12px">לחיצה ארוכה על מועדף (★) מסירה אותו.</p>`);
  const draw = q => {
    q = (q || "").replace("קריית", "קרית").trim();
    const favs = S.favorites.filter(f => !q || f.name.includes(q)).map(f => `<button data-fav="${f.name}">★ ${f.name}</button>`);
    const all = names.filter(n => !q || n.includes(q)).map(n => `<button data-town="${n}">${n}</button>`);
    m.querySelector("#list").innerHTML = favs.join("") + all.join("");
  };
  draw();
  m.querySelector("#q").addEventListener("input", e => draw(e.target.value));
  m.querySelector("#follow").onclick = () => { S.follow = true; S.town = null; S.spot = null; save(); m.remove(); change(); locate(true); };
  let pressTimer = null;
  const list = m.querySelector("#list");
  list.addEventListener("pointerdown", e => {
    const b = e.target.closest("[data-fav]");
    if (!b) return;
    pressTimer = setTimeout(() => { S.favorites = S.favorites.filter(f => f.name !== b.dataset.fav); save(); toast(b.dataset.fav + " הוסר מהמועדפים"); draw(m.querySelector("#q").value); pressTimer = "done"; }, 600);
  });
  list.addEventListener("pointerup", () => { if (pressTimer !== "done") clearTimeout(pressTimer); });
  list.addEventListener("click", e => {
    if (pressTimer === "done") { pressTimer = null; return; }
    const b = e.target.closest("button");
    if (!b) return;
    S.follow = false;
    if (b.dataset.town) { S.town = b.dataset.town; S.spot = null; }
    else {
      const f = S.favorites.find(x => x.name === b.dataset.fav);
      if (byName(f.name)) { S.town = f.name; S.spot = null; } else { S.town = null; S.spot = { lat: f.lat, lon: f.lon }; }
    }
    save(); m.remove(); change(); fetchWeather();
  });
}
function toggleFavorite() {
  const p = bare(), i = S.favorites.findIndex(f => f.name === p.name);
  if (i >= 0) { S.favorites.splice(i, 1); toast(p.name + " הוסר מהמועדפים"); }
  else { S.favorites.push({ name: p.name, lat: p.lat, lon: p.lon }); toast(p.name + " נשמר במועדפים"); }
  save(); render();
  $("favBtn").animate([{ transform: "scale(.6)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
}

// ---------- SHARE
function shareShabbat() {
  const p = place(), s = snapshot(p, Date.now());
  if (!s.candles || !s.out) return;
  const shabbat = s.rest === "שבת", outDay = dayOf(s.out.at, p.zone), par = parasha(outDay, p.israel);
  const rt = times(outDay, p).find(z => z.short === "צאת לר״ת");
  const text = `${shabbat && par ? "שבת פרשת " + par : s.rest} · ${p.name}\n${shortDate(dayOf(s.candles.at, p.zone) + 1)}\n\n`
    + `🕯️ ${shabbat ? "כניסת שבת" : "כניסת החג"}: ${clock(s.candles)}\n✨ ${shabbat ? "צאת שבת" : "צאת החג"}: ${clock(s.out)}\n`
    + (rt && !p.rt ? `רבנו תם: ${clock(rt)}\n` : "") + `\n${shabbat ? "שבת שלום!" : "חג שמח!"}`;
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else navigator.clipboard.writeText(text).then(() => toast("הועתק, אפשר להדביק בוואטסאפ"));
}

// ---------- CALENDAR
function calendar() {
  const p = place(), today = snapshot(p, Date.now()).today;
  let first = today + offset - hebrew(today + offset).d + 1;
  const m = modal(`<div class="calhead"><button id="back" aria-label="החודש הקודם">›</button><h2 id="ct" style="margin:0"></h2><button id="fwd" aria-label="החודש הבא">‹</button></div><div class="cal" id="grid"></div>
    <button class="close" id="todayBtn">היום</button>`);
  const draw = () => {
    const h = hebrew(first), len = monthLengths(h.year)[monthIndex(first)], lead = weekday(first);
    m.querySelector("#ct").textContent = h.month + " " + letters(h.year % 1000);
    let html = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"].map(x => `<div class="wd">${x}</div>`).join("");
    for (let i = 0; i < lead; i++) html += "<div></div>";
    for (let i = 0; i < len; i++) {
      const d = first + i, c = new Date(d * DAY), sp = dayName(d, p.israel);
      html += `<div data-d="${d}" class="${d === today ? "today" : sp ? "special" : holy(d, p.israel) ? "holy" : ""}" title="${sp || ""}">${letters(i + 1).replace(/[׳״]/g, "")}<small>${c.getUTCDate()}/${c.getUTCMonth() + 1}</small></div>`;
    }
    m.querySelector("#grid").innerHTML = html;
  };
  draw();
  m.querySelector("#back").onclick = () => { first = first - hebrew(first - 1).d; draw(); };
  m.querySelector("#fwd").onclick = () => { first += monthLengths(hebrew(first).year)[monthIndex(first)]; draw(); };
  m.querySelector("#grid").onclick = e => { const c = e.target.closest("[data-d]"); if (c) { m.remove(); toDay(+c.dataset.d - today); } };
  m.querySelector("#todayBtn").onclick = () => { m.remove(); toDay(0); };
}

// ---------- SETTINGS AND ABOUT
function settings() {
  const p = bare(), listed = [...new Set(times(dayOf(Date.now(), p.zone), p).filter(z => z.kind === PLAIN).map(z => z.short))];
  const m = modal(`<h2>הגדרות</h2>
    <label>מראה זכוכית (glossy)<input type="checkbox" id="glass" ${S.glass ? "checked" : ""}></label>
    <label>שמיים לפי מזג האוויר<input type="checkbox" id="wx" ${S.weather ? "checked" : ""}></label>
    <h4>הדלקת נרות ב${p.name}</h4>
    <label>דקות לפני השקיעה<select id="cand"><option value="0">כמו המקום (${p.candles})</option>${[18, 20, 22, 30, 40].map(n => `<option ${S.candles[p.name] === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <h4>צאת שבת וחג</h4>
    <label>רבנו תם (72 דק׳ אחרי השקיעה)<input type="checkbox" id="rt" ${S.rt ? "checked" : ""}></label>
    <h4>זמנים שמוצגים</h4>
    ${listed.map(n => `<label>${n}<input type="checkbox" data-z="${n}" ${S.hidden.includes(n) ? "" : "checked"}></label>`).join("")}
    <h4>אודות</h4>
    <p><b>זמני היום</b> · פותח על ידי נתאי זהבי</p>
    <p><b>דיוק:</b> הזמנים מחושבים בטלפון ועלולים לסטות בדקה. ביישובים שמסומנים "זמן משוער" ייתכן יותר. בזמנים שנוגעים להלכה כדאי להשאיר מרווח.</p>
    <p><b>מקורות:</b> הזמנים כוילו מול הלוחות של אתר ישיבה (yeshiva.org.il). האפליקציה אינה של האתר ואינה מאושרת על ידו. נתוני מזג אוויר: Open-Meteo.com. פרשת השבוע לפי שיטת Irv Bromberg (כמו בספריית pyluach).</p>
    <p><b>פרטיות:</b> המיקום וההגדרות נשארים בטלפון. למזג האוויר נשלחות רק קואורדינטות מעוגלות של היישוב, ורק אם הפעלת את האפשרות.</p>
    <p>מצאת טעות? כתבו ל־<span id="contact" dir="ltr"></span> <button id="copy" style="color:#2B6FD6">העתקה</button></p>
    <button class="close" id="done">סגירה</button>`);
  m.querySelector("#contact").textContent = CONTACT;
  m.querySelector("#copy").onclick = () => navigator.clipboard.writeText(CONTACT).then(() => toast("הכתובת הועתקה"));
  const apply = () => {
    S.glass = m.querySelector("#glass").checked;
    const wx = m.querySelector("#wx").checked, turned = wx && !S.weather;
    S.weather = wx;
    const c = +m.querySelector("#cand").value;
    if (c) S.candles[p.name] = c; else delete S.candles[p.name];
    S.rt = m.querySelector("#rt").checked;
    S.hidden = [...m.querySelectorAll("[data-z]")].filter(x => !x.checked).map(x => x.dataset.z);
    save(); look = null; render();
    if (turned) fetchWeather();
  };
  m.querySelector(".panel").addEventListener("change", apply);
  m.querySelector("#done").onclick = () => m.remove();
}

// ---------- COMPASS: a dial that a spring moves, toward the Temple Mount
function bearing(lat, lon) {
  const r = x => x * R, f1 = r(lat), f2 = r(31.7781), dl = r(35.2354 - lon);
  const y = Math.sin(dl) * Math.cos(f2), x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
  return (Math.atan2(y, x) / R + 360) % 360;
}
/** The magnetic declination, roughly (2026), where people of this app are: Israel, the north-east of the US. */
function declination(lat, lon) {
  if (lon > 25 && lon < 45 && lat > 25 && lat < 40) return 5;    // Israel and around: 4.5 to 5.5 east
  if (lon > -80 && lon < -66 && lat > 36 && lat < 46) return -13; // New York, New Jersey: about 13 west
  if (lon > -10 && lon < 30 && lat > 35 && lat < 60) return 3;    // Europe, roughly
  return 0;
}
function farKm(lat, lon) {
  const r = x => x * R, f1 = r(lat), f2 = r(31.7781), dl = r(35.2354 - lon);
  return 6371 * Math.acos(Math.min(1, Math.sin(f1) * Math.sin(f2) + Math.cos(f1) * Math.cos(f2) * Math.cos(dl)));
}
async function compass() {
  // from where the phone stands now (its fix of the last six hours), not the place chosen for the times
  const p = place(), here = S.fix && Date.now() - S.fix.at < 6 * H ? S.fix : p;
  const target = bearing(here.lat, here.lon), far = farKm(here.lat, here.lon), L = look, decl = declination(here.lat, here.lon);
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") {
    try { if (await DeviceOrientationEvent.requestPermission() !== "granted") { toast("צריך לאשר גישה לחיישני התנועה"); return; } } catch (e) { /* asked already */ }
  }
  const box = document.createElement("div");
  box.className = "compass";
  box.style.background = `linear-gradient(${L.top}, ${L.middle} 45%, ${L.bottom})`;
  box.innerHTML = `<h2>כיוון לירושלים</h2><div class="sub">${far < 2 ? "אתה בירושלים" : (far < 100 ? far.toFixed(1) : Math.round(far)) + " ק״מ להר הבית"} · ${Math.round(target)}°</div>
    <canvas id="dial"></canvas><div class="state" id="state">מחפש כיוון…</div><div class="nums" id="nums"></div><div class="grow"></div>
    <div class="nums">אפשר להחזיק שטוח או זקוף מולך. הרחק ממתכת, מגנטים ורמקולים.</div><button class="closebtn glass" id="cclose">סגירה</button>`;
  document.body.appendChild(box);
  const cv = box.querySelector("#dial"), ctx = cv.getContext("2d");
  let want = NaN, shown = NaN, speed = 0, aligned = false, last = 0, running = true, buzzed = 0;
  const wrap = d => ((d % 360) + 540) % 360 - 180;
  const onTurn = e => {
    let h = null;
    if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading + decl;   // iPhone: from magnetic north, so the local declination is added
    else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    if (isNaN(shown)) shown = h + 120;
    want = (h + 360) % 360;
    const off = wrap(target - want), was = aligned;
    aligned = was ? Math.abs(off) <= 9 : Math.abs(off) <= 4;   // in at 4 degrees, out past 9: no flicker at the edge
    if (aligned && !was && performance.now() - buzzed > 2500) { if (navigator.vibrate) navigator.vibrate(30); buzzed = performance.now(); }
    box.querySelector("#state").textContent = aligned ? "✓ אתה מכוון לירושלים" : (off > 0 ? "סובב ימינה " : "סובב שמאלה ") + Math.round(Math.abs(off)) + "°";
    box.querySelector("#nums").textContent = `הטלפון פונה ל־${Math.round(want)}° · ירושלים ב־${Math.round(target)}°`;
  };
  addEventListener("deviceorientationabsolute", onTurn);
  addEventListener("deviceorientation", onTurn);
  box.querySelector("#cclose").onclick = () => { running = false; removeEventListener("deviceorientationabsolute", onTurn); removeEventListener("deviceorientation", onTurn); box.remove(); };
  const frame = t => {
    if (!running) return;
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t;
    if (!isNaN(want)) { const k = 38, damp = 2 * Math.sqrt(k) * .85, diff = wrap(want - shown); speed += (k * diff - damp * speed) * dt; shown = (shown + speed * dt + 360) % 360; }
    drawDial(cv, ctx, isNaN(shown) ? 0 : shown, target, aligned, t);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function drawDial(cv, c, heading, target, aligned, now) {
  c.direction = "ltr";
  const W = cv.clientWidth, d = devicePixelRatio || 2;
  if (cv.width !== W * d) { cv.width = W * d; cv.height = W * d; }
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, W);
  const cx = W / 2, cy = W / 2, r = W / 2 - 22, rad = x => x * R, good = "#5BE39A", acc = "#FFE08A";
  if (aligned) {
    const pulse = .55 + .45 * Math.sin(now / 260), g = c.createRadialGradient(cx, cy, r * .78, cx, cy, r + 22);
    g.addColorStop(0, "rgba(91,227,154,0)"); g.addColorStop(.6, `rgba(91,227,154,${.45 * pulse})`); g.addColorStop(1, "rgba(91,227,154,0)");
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r + 22, 0, 7); c.fill();
  }
  let g = c.createRadialGradient(cx, cy - r * .4, 0, cx, cy, r * 1.3); g.addColorStop(0, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,.04)");
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,.1)");
  c.strokeStyle = g; c.lineWidth = 1.2; c.stroke();
  c.save(); c.translate(cx, cy); c.rotate(rad(-heading));
  for (let a = 0; a < 360; a += 5) { const m = a % 30 === 0; c.save(); c.rotate(rad(a)); c.strokeStyle = m ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.33)"; c.lineWidth = m ? 2 : 1; c.beginPath(); c.moveTo(0, -r + 3); c.lineTo(0, -r + (m ? 14 : 8)); c.stroke(); c.restore(); }
  c.textAlign = "center";
  ["צ", "מז", "ד", "מע"].forEach((t, i) => { c.save(); c.rotate(rad(i * 90)); c.font = "bold 17px -apple-system, system-ui, sans-serif"; c.fillStyle = i ? "#fff" : "#FF6B6B"; c.fillText(t, 0, -r + 40); c.restore(); });
  c.font = "10px -apple-system, system-ui, sans-serif"; c.fillStyle = "rgba(255,255,255,.6)";
  for (let a = 30; a < 360; a += 30) { if (a % 90 === 0) continue; c.save(); c.rotate(rad(a)); c.fillText(a, 0, -r + 27); c.restore(); }
  c.save(); c.rotate(rad(target));
  const jg = c.createRadialGradient(0, -r, 0, 0, -r, 12); jg.addColorStop(0, acc); jg.addColorStop(1, "rgba(255,224,138,0)");
  c.fillStyle = jg; c.beginPath(); c.arc(0, -r, 12, 0, 7); c.fill(); c.fillStyle = acc; c.beginPath(); c.arc(0, -r, 4.5, 0, 7); c.fill();
  c.restore(); c.restore();
  c.save(); c.translate(cx, cy); c.rotate(rad(target - heading));
  const tip = aligned ? good : acc, ng = c.createLinearGradient(0, -r * .72, 0, r * .2); ng.addColorStop(0, tip); ng.addColorStop(1, "rgba(255,255,255,.15)");
  c.fillStyle = ng; c.beginPath(); c.moveTo(0, -r * .72); c.quadraticCurveTo(9, -r * .1, 6, r * .2); c.lineTo(-6, r * .2); c.quadraticCurveTo(-9, -r * .1, 0, -r * .72); c.fill();
  c.restore();
  const hg = c.createRadialGradient(cx - 3, cy - 4, 0, cx, cy, 14); hg.addColorStop(0, "rgba(255,255,255,.93)"); hg.addColorStop(1, "rgba(255,255,255,.33)");
  c.fillStyle = hg; c.beginPath(); c.arc(cx, cy, 11, 0, 7); c.fill();
  c.fillStyle = aligned ? good : "#fff"; c.beginPath(); c.moveTo(cx, cy - r - 4); c.lineTo(cx - 8, cy - r - 17); c.lineTo(cx + 8, cy - r - 17); c.fill();
}

// ---------- WIRING
$("placeBtn").onclick = choosePlace;
$("favBtn").onclick = toggleFavorite;
$("refresh").onclick = () => { $("refresh").animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 600, easing: "cubic-bezier(.2,0,0,1)" }); if (S.follow) locate(true); else choosePlace(); };
$("prevDay").onclick = () => toDay(offset - 1);
$("nextDay").onclick = () => toDay(offset + 1);
$("dayTitle").onclick = () => toDay(0);
$("shareBtn").onclick = shareShabbat;
$("compassBtn").onclick = compass;
$("calBtn").onclick = calendar;
$("setBtn").onclick = settings;
{
  let x0 = null, y0 = null;
  $("sheet").addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  $("sheet").addEventListener("touchend", e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 64 && Math.abs(dx) > 2 * Math.abs(dy)) toDay(offset + (dx > 0 ? 1 : -1));   // RTL: a swipe to the right brings the next day
    x0 = null;
  });
}
// how to put it on the home screen, on an iPhone in Safari
const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !standalone) {
  $("installHint").style.display = "";
  $("installHint").innerHTML = "<b>להתקנה כאפליקציה:</b> לוחצים על כפתור השיתוף בתחתית ספארי, ואז <b>„הוספה למסך הבית”</b>. מאותו רגע זה נפתח כמו אפליקציה, גם בלי אינטרנט.";
}
addEventListener("resize", () => { look = null; render(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { render(); locate(false); fetchWeather(); } });
render();
locate(false);
fetchWeather();
setInterval(render, 15000);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

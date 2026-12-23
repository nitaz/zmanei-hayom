// ---------- THE SKY OF THE MOMENT (as Look.java)
const NIGHT_P = 0, DAWN = 1, DAY_P = 2, DUSK = 3;
const CLEAR = 0, PARTLY = 1, CLOUDY = 2, FOG = 3, RAIN = 4, SNOW = 5, STORM = 6;
const WEATHER_NAMES = ["בהיר", "מעונן חלקית", "מעונן", "ערפל", "גשם", "שלג", "סופת רעמים"];
const SKIES = [   // top, bottom, middle, sun, glow
  ["#0B1026", "#26306A", "#172055", "#E9ECF8", null],
  ["#2E3A78", "#E89A72", "#8A6A9A", "#FFD98A", "rgba(255,201,138,.4)"],
  ["#1460D2", "#5FA8EE", "#3A8BE3", "#FFF1BF", "rgba(255,246,224,.45)"],
  ["#2A3570", "#E07D50", "#8A5A80", "#FFC27A", "rgba(255,176,112,.4)"],
];
const DAY_W = [null, ["#2C72CC", "#86BCE8", "#5596DC"], ["#566E8B", "#9AABBE", "#7A8FA7"], ["#7C8897", "#A9B3BE", "#939EAB"],
  ["#3B4C63", "#8496AB", "#5D6F86"], ["#6E86A4", "#A9BBD0", "#8EA2BC"], ["#262D3E", "#5D6779", "#3D4558"]];
const NIGHT_W = [null, ["#101633", "#2D3766", "#1C2448"], ["#1A2133", "#3A4560", "#283149"], ["#272D3C", "#4B5466", "#394151"],
  ["#121826", "#2D394F", "#1F283A"], ["#222D45", "#52607C", "#384560"], ["#0C0F17", "#262B3B", "#181C28"]];
const DAY_SHEET = { sheet: "rgba(0,36,87,.2)", ink: "#FFFFFF", soft: "rgba(255,255,255,.88)", line: "rgba(255,255,255,.35)", accent: "#FFE08A", onAccent: "#3A2A00", chip: "rgba(255,255,255,.16)" };
const NIGHT_SHEET = { sheet: "rgba(255,255,255,.09)", ink: "#EEEFF6", soft: "rgba(233,234,242,.72)", line: "rgba(255,255,255,.25)", accent: "#F2B66D", onAccent: "#1A1300", chip: "rgba(255,255,255,.12)" };

function weatherKind(code) {
  if (code <= 1) return CLEAR;
  if (code === 2) return PARTLY;
  if (code === 3) return CLOUDY;
  if (code === 45 || code === 48) return FOG;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return SNOW;
  if (code >= 95) return STORM;
  return RAIN;
}

function lookOf(p, now, weather) {
  const today = dayOf(now, p.zone), z = times(today, p);
  const rise = find(z, SUNRISE), set = find(z, SUNSET), dark = find(z, NIGHT);
  const starsAt = dark ? dark.at : set.at + 20 * MIN;
  const phase = now < rise.at - 72 * MIN ? NIGHT_P : now < rise.at + 30 * MIN ? DAWN : now < set.at - 45 * MIN ? DAY_P : now < starsAt + 30 * MIN ? DUSK : NIGHT_P;
  const daytime = now >= rise.at && now < set.at;
  let along, start, end;
  if (daytime) { along = (now - rise.at) / (set.at - rise.at); start = clockAt(rise.at, p.zone); end = clockAt(set.at, p.zone); }
  else {
    const from = now < rise.at ? find(times(today - 1, p), SUNSET) : set, to = now < rise.at ? rise : find(times(today + 1, p), SUNRISE);
    along = (now - from.at) / Math.max(1, to.at - from.at); start = clockAt(from.at, p.zone); end = clockAt(to.at, p.zone);
  }
  let [top, bottom, middle, sun, glow] = SKIES[phase];
  const w = weather > CLEAR ? (daytime ? DAY_W : NIGHT_W)[weather] : null;
  if (w && (weather !== PARTLY || phase === DAY_P || phase === NIGHT_P)) { [top, bottom, middle] = w; glow = weather === PARTLY && daytime ? "rgba(255,246,224,.3)" : null; }
  return Object.assign({ phase, daytime, along: Math.max(0, Math.min(1, along)), start, end, top, bottom, middle, sun, glow, weather }, daytime ? DAY_SHEET : NIGHT_SHEET);
}

// ---------- DRAWING THE SKY (as Sky.java)
const STARS = [[.12, .18], [.28, .45], [.66, .12], [.84, .52], [.42, .66], [.94, .22], [.05, .6], [.55, .35]];
function sunAt(w, h, along) {
  const pad = 10, base = h - 4, top = 18, x0 = w - pad, x1 = pad, cx = w / 2, cy = top - (base - top), t = along, u = 1 - t;
  return { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * base + 2 * u * t * cy + t * t * base, x0, x1, cx, cy, base };
}
function cloud(c, x, y, s, col) {
  c.fillStyle = col; c.beginPath();
  for (const [a, b, r] of [[-.55, -.32, .32], [0, -.5, .45], [.55, -.3, .3], [-.55, -.16, .16], [.55, -.15, .15]]) { c.moveTo(x + a * s + r * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, 7); }
  c.rect(x - .55 * s, y - .32 * s, 1.1 * s, .32 * s); c.fill();
}
function fall(c, w, h, L) {
  let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  if (L.weather === RAIN || L.weather === STORM) {
    c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 1.2; c.lineCap = "round";
    for (let i = 0; i < w * h / 260; i++) { const x = rnd() * w, y = rnd() * h, l = 6 + rnd() * 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * .25, y + l); c.stroke(); }
  } else if (L.weather === SNOW) {
    c.fillStyle = "rgba(255,255,255,.6)";
    for (let i = 0; i < w * h / 420; i++) { c.beginPath(); c.arc(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 0, 7); c.fill(); }
  } else if (L.weather === FOG) {
    for (let i = 0; i < 4; i++) { const y = h * (.35 + i * .17), g = c.createLinearGradient(0, y - 6, 0, y + 6); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,255,.19)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, y - 6, w, 12); }
  }
}
function drawArc(cv, L, along) {
  const w = cv.clientWidth, h = cv.clientHeight, d = devicePixelRatio || 2;
  cv.width = w * d; cv.height = h * d;
  const c = cv.getContext("2d"); c.scale(d, d);
  const s = sunAt(w, h, along), r = 11, heavy = L.weather >= CLOUDY;
  if (!L.daytime && L.weather < CLOUDY) { c.fillStyle = L.weather === PARTLY ? "rgba(255,255,255,.33)" : "rgba(255,255,255,.6)"; for (const [a, b] of STARS) { c.beginPath(); c.arc(a * w, b * s.base, 1.1, 0, 7); c.fill(); } }
  c.strokeStyle = "rgba(255,255,255,.33)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, s.base); c.lineTo(w, s.base); c.stroke();
  c.strokeStyle = L.daytime ? "rgba(255,255,255,.6)" : "rgba(255,255,255,.33)"; c.lineWidth = 2; c.setLineDash([3, 5]);
  c.beginPath(); c.moveTo(s.x0, s.base); c.quadraticCurveTo(s.cx, s.cy, s.x1, s.base); c.stroke(); c.setLineDash([]);
  c.globalAlpha = heavy ? .55 : 1;
  if (L.daytime) { c.fillStyle = L.sun + (heavy ? "22" : "55"); c.beginPath(); c.arc(s.x, s.y, r * 1.8, 0, 7); c.fill(); c.fillStyle = L.sun; c.beginPath(); c.arc(s.x, s.y, r, 0, 7); c.fill(); }
  else {   // the crescent: the moon with a bite taken out, so the sky shows through
    c.fillStyle = L.sun; c.beginPath(); c.arc(s.x, s.y, r, 0, 7); c.fill();
    c.globalAlpha = 1; c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(s.x + 5, s.y - 4, r * .92, 0, 7); c.fill(); c.globalCompositeOperation = "source-over";
  }
  c.globalAlpha = 1;
  if (L.weather >= PARTLY) {
    let light = L.weather >= RAIN ? "rgba(201,210,220,.85)" : L.daytime ? "rgba(255,255,255,.95)" : "rgba(185,194,216,.7)";
    let back = L.weather >= RAIN ? "rgba(142,154,168,.7)" : L.daytime ? "rgba(255,255,255,.75)" : "rgba(163,172,196,.5)";
    if (L.weather === STORM) { light = "rgba(100,110,128,.9)"; back = "rgba(74,82,98,.8)"; }
    if (L.weather >= CLOUDY) { cloud(c, w * .78, s.base * .55, 27, back); cloud(c, w * .22, s.base * .62, 24, back); }
    cloud(c, s.x + r * 1.4, s.y + r * 1.2, 30, light);
  }
  c.direction = "ltr";   // the page is RTL; left and right here are the canvas's own
  c.fillStyle = "rgba(255,255,255,.9)"; c.font = "11px -apple-system, system-ui, sans-serif";
  c.textAlign = "right"; c.fillText(L.start, w, s.base - 6); c.textAlign = "left"; c.fillText(L.end, 0, s.base - 6);
  return s;
}
function mix(a, b, f) {
  const p = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16)), A = p(a), B = p(b);
  return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(",") + ")";
}

const DAY = 86400000, MIN = 60000, R = Math.PI / 180;
const PLAIN = 0, SUNRISE = 1, SUNSET = 2, NIGHT = 3, CANDLES = 4, OUT = 5, FAST_IN = 6, FAST_OUT = 7;

// ---------- PLACES: name|lat|lon|height for sunset|minutes of candles|~ if it is not on the site
const TOWNS = `
קרית שמונה|33.207|35.570|5|30
מטולה|33.279|35.578|520|30|~
צפת|32.966|35.496|900|30
ראש פינה|32.969|35.542|519|30
חצור הגלילית|32.981|35.543|240|30|~
קצרין|32.992|35.690|313|21
מג׳דל שמס|33.270|35.770|1150|30|~
מרום גולן|33.132|35.777|950|30|~
אל רום|33.180|35.768|1050|30|~
נווה אטי״ב|33.262|35.741|970|30|~
אלוני הבשן|33.043|35.836|930|30
רמת מגשימים|32.846|35.816|453|30
חספין|32.846|35.793|6|30
אבני איתן|32.822|35.765|400|30|~
נוב|32.830|35.786|430|30|~
יונתן|32.940|35.797|690|30|~
קשת|32.980|35.807|720|30|~
מרכז חרמון|33.306|35.770|1608|30
דן|33.239|35.652|180|30|~
משגב עם|33.248|35.549|840|30|~
מנרה|33.196|35.544|880|30|~
מלכיה|33.099|35.512|690|30|~
אביבים|33.090|35.471|680|30|~
דוב״ב|33.052|35.408|770|30|~
סאסא|33.028|35.395|860|30|~
זרעית|33.099|35.285|650|30|~
שתולה|33.085|35.316|650|30|~
שלומי|33.076|35.145|130|30|~
ראש הנקרה|33.087|35.113|5|30|~
נהריה|33.006|35.095|6|30
מעלות תרשיחא|33.017|35.272|550|30
כרמיאל|32.917|35.295|11|30
עכו|32.928|35.082|2|30
חיפה|32.794|34.990|300|30
קרית אתא|32.806|35.106|50|30
קרית ים|32.848|35.068|5|30
קרית מוצקין|32.838|35.076|20|30
נשר|32.771|35.040|2|30
טירת כרמל|32.760|34.972|50|30
טבריה|32.792|35.523|225|30
נצרת|32.700|35.303|350|30|~
נוף הגליל|32.708|35.327|480|21
מגדל העמק|32.676|35.240|2|30
עפולה|32.608|35.289|60|30
יקנעם|32.659|35.110|110|30
בית שאן|32.497|35.497|-137|30
שדה אליהו|32.442|35.512|-140|30|~
טירת צבי|32.421|35.527|-140|30|~
מחולה|32.364|35.515|3|30
שדמות מחולה|32.345|35.540|5|30|~
רותם|32.337|35.519|5|30|~
משכיות|32.318|35.481|5|30|~
חמדת|32.252|35.520|5|30|~
ארגמן|32.171|35.521|5|30|~
מעלה אפרים|32.071|35.403|272|30
פצאל|32.045|35.443|5|30|~
גלגל|32.000|35.443|5|30|~
יריחו|31.857|35.460|7|21
ורד יריחו|31.826|35.433|5|30|~
זכרון יעקב|32.571|34.954|159|30
חדרה|32.434|34.919|4|30
פרדס חנה|32.473|34.974|2|30
חריש|32.460|35.043|119|30
נתניה|32.322|34.853|35|22
כפר סבא|32.178|34.907|60|21
רעננה|32.184|34.871|73|20
הוד השרון|32.150|34.888|34|21
הרצליה|32.164|34.844|5|30
רמת השרון|32.146|34.849|71|30
תל אביב|32.080|34.781|24|21
רמת גן|32.082|34.811|60|21
גבעתיים|32.071|34.812|11|21
בני ברק|32.084|34.834|56|21
פתח תקווה|32.089|34.886|4|40
ראש העין|32.095|34.957|86|30
חולון|32.011|34.775|3|21
בת ים|32.017|34.750|2|21
ראשון לציון|31.973|34.789|2|21
נס ציונה|31.930|34.799|40|21
רחובות|31.894|34.812|79|21
יבנה|31.878|34.739|40|21
לוד|31.951|34.888|1|30
רמלה|31.929|34.866|6|30
מודיעין|31.899|35.010|290|22
מודיעין עילית|31.932|35.042|1|30
אלעד|32.052|34.951|8|30
שוהם|31.999|34.946|108|22
אשדוד|31.804|34.655|-3|21
אשקלון|31.669|34.563|1|30
קרית גת|31.610|34.764|125|30
קרית מלאכי|31.729|34.746|7|30
שדרות|31.525|34.596|96|21
נתיבות|31.422|34.589|130|30
אופקים|31.314|34.620|150|30
באר שבע|31.252|34.791|280|22
דימונה|31.069|35.033|7|30
ירוחם|30.988|34.929|6|30
ערד|31.259|35.213|635|30
צאלים|31.203|34.537|150|21
מצפה רמון|30.610|34.801|860|30
אילת|29.557|34.952|1|30
ירושלים|31.778|35.220|780|40
בית שמש|31.747|34.988|8|30
מבשרת ציון|31.802|35.150|740|30
מעלה אדומים|31.777|35.298|2|30
אפרת|31.653|35.150|920|21
אלון שבות|31.654|35.128|950|30|~
ביתר עילית|31.698|35.116|750|30
קרית ארבע|31.527|35.117|940|21
חברון|31.532|35.095|930|21
בית אל|31.943|35.223|880|40
עפרה|31.955|35.258|820|21
שילה|32.052|35.295|761|30
עלי|32.077|35.265|700|21
אריאל|32.106|35.172|0|30
קדומים|32.213|35.160|458|30
קרני שומרון|32.172|35.097|345|21
אלון מורה|32.232|35.330|640|30
איתמר|32.174|35.307|750|30|~
יצהר|32.168|35.237|800|30
עמנואל|32.161|35.136|372|21
שכם|32.221|35.260|559|30
ג׳נין|32.461|35.300|180|30|~
עין גדי|31.452|35.383|-268|30
ניו יורק סיטי|40.7128|-74.0060|0|18|America/New_York
מנהטן|40.7831|-73.9712|0|18|America/New_York
אפר ווסט סייד, מנהטן|40.7870|-73.9754|0|18|America/New_York
אפר איסט סייד, מנהטן|40.7736|-73.9566|0|18|America/New_York
וושינגטון הייטס, מנהטן|40.8417|-73.9394|0|18|America/New_York
לואר איסט סייד, מנהטן|40.7150|-73.9843|0|18|America/New_York
ברוקלין|40.6500|-73.9500|0|18|America/New_York
בורו פארק, ברוקלין|40.6337|-73.9965|0|18|America/New_York
קראון הייטס, ברוקלין|40.6694|-73.9422|0|18|America/New_York
פלטבוש, ברוקלין|40.6409|-73.9590|0|18|America/New_York
מידווד, ברוקלין|40.6204|-73.9599|0|18|America/New_York
וויליאמסבורג, ברוקלין|40.7081|-73.9571|0|18|America/New_York
קווינס|40.7282|-73.7949|0|18|America/New_York
קיו גרדנס הילס, קווינס|40.7300|-73.8235|0|18|America/New_York
פאר רוקאווי, קווינס|40.6050|-73.7550|0|18|America/New_York
ריברדייל, ברונקס|40.8990|-73.9122|0|18|America/New_York
סטטן איילנד|40.5795|-74.1502|0|18|America/New_York
פייב טאונס, לונג איילנד|40.6326|-73.7129|0|18|America/New_York
ווסט המפסטד, לונג איילנד|40.6923|-73.6496|0|18|America/New_York
מונסי, ניו יורק|41.1112|-74.0685|0|18|America/New_York
ניו סקוור, ניו יורק|41.1393|-74.0326|0|18|America/New_York
קרית יואל, ניו יורק|41.3420|-74.1676|0|18|America/New_York
לייקווד, ניו ג׳רזי|40.0960|-74.2177|0|18|America/New_York
טינק, ניו ג׳רזי|40.8976|-74.0160|0|18|America/New_York
אנגלווד, ניו ג׳רזי|40.8929|-73.9726|0|18|America/New_York
פייר לון, ניו ג׳רזי|40.9404|-74.1318|0|18|America/New_York
פסאיק, ניו ג׳רזי|40.8568|-74.1285|0|18|America/New_York
ליווינגסטון, ניו ג׳רזי|40.7959|-74.3149|0|18|America/New_York
ווסט אורנג׳, ניו ג׳רזי|40.7987|-74.2390|0|18|America/New_York
אליזבת, ניו ג׳רזי|40.6640|-74.2107|0|18|America/New_York
היילנד פארק, ניו ג׳רזי|40.4959|-74.4243|0|18|America/New_York
אדיסון, ניו ג׳רזי|40.5187|-74.4121|0|18|America/New_York
ג׳רזי סיטי, ניו ג׳רזי|40.7178|-74.0431|0|18|America/New_York
הובוקן, ניו ג׳רזי|40.7440|-74.0324|0|18|America/New_York
דיל, ניו ג׳רזי|40.2537|-74.0007|0|18|America/New_York
`.trim().split("\n").map(r => {
  const p = r.split("|");
  const abroad = p.length > 5 && p[5].includes("/");
  return { name: p[0], lat: +p[1], lon: +p[2], height: +p[3], candles: +p[4], israel: !abroad, checked: p.length < 6 || abroad, zone: abroad ? p[5] : "Asia/Jerusalem" };
});
const byName = name => TOWNS.find(t => t.name === name) || null;
const km = (a, b, c, d) => Math.hypot((a - c) * 111, (b - d) * 111 * Math.cos(a * R));

function placeAt(lat, lon) {
  let near = TOWNS[0];
  for (const t of TOWNS) if (km(lat, lon, t.lat, t.lon) < km(lat, lon, near.lat, near.lon)) near = t;
  const d = km(lat, lon, near.lat, near.lon);
  if (d <= (["ירושלים", "חיפה", "תל אביב"].includes(near.name) ? 6 : 3)) return near;
  if (d <= 60) return { name: "ליד " + near.name, lat, lon, height: near.height, candles: near.candles, israel: near.israel, checked: false, zone: near.zone };
  return { name: lat.toFixed(2) + ", " + lon.toFixed(2), lat, lon, height: 5, candles: 18, israel: false, checked: false, zone: Intl.DateTimeFormat().resolvedOptions().timeZone };
}

// ---------- HEBREW DATE. A day is the number of days since 1 Jan 1970.
const PLAIN_YEAR = ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר", "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"];
const LEAP_YEAR = ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר א׳", "אדר ב׳", "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"];
const WEEK = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
const EPOCH = -2092590;
const weekday = day => ((day % 7) + 11) % 7;

function elapsed(y) {
  const months = Math.floor((235 * y - 234) / 19), parts = 12084 + 13753 * months, d = 29 * months + Math.floor(parts / 25920);
  return (3 * (d + 1)) % 7 < 3 ? d + 1 : d;
}
function newYear(y) {
  const before = elapsed(y - 1), at = elapsed(y), after = elapsed(y + 1);
  return EPOCH + at + (after - at === 356 ? 2 : at - before === 382 ? 1 : 0);
}
const known = new Map();
function hebrew(day) {
  if (known.has(day)) return known.get(day);
  let y = Math.floor((day - EPOCH) / 365.2468) + 2;
  while (newYear(y) > day) y--;
  const length = newYear(y + 1) - newYear(y), leap = length > 360;
  const second = length % 10 === 5 ? 30 : 29, third = length % 10 === 3 ? 29 : 30;
  const months = leap ? [30, second, third, 29, 30, 30, 29, 30, 29, 30, 29, 30, 29] : [30, second, third, 29, 30, 29, 30, 29, 30, 29, 30, 29];
  let left = day - newYear(y), m = 0;
  while (left >= months[m]) left -= months[m++];
  const h = { year: y, d: left + 1, month: (leap ? LEAP_YEAR : PLAIN_YEAR)[m] };
  known.set(day, h);
  return h;
}
function letters(n) {
  const values = [400, 300, 200, 100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], signs = "תשרקצפעסנמלכיטחזוהדגבא";
  let t = "";
  values.forEach((v, i) => { while (n >= v) { t += signs[i]; n -= v; } });
  t = t.replace(/יה$/, "טו").replace(/יו$/, "טז");
  return t.length === 1 ? t + "׳" : t.slice(0, -1) + "״" + t.slice(-1);
}
const shortDate = day => letters(hebrew(day).d) + " ב" + hebrew(day).month;

// ---------- FESTIVALS AND FASTS
function festival(day, israel) {
  const { d, month: m } = hebrew(day);
  if (m === "תשרי") {
    if (d <= 2) return "ראש השנה";
    if (d === 10) return "יום כיפור";
    if (d === 15 || (d === 16 && !israel)) return "סוכות";
    if (d === 22) return israel ? "שמחת תורה" : "שמיני עצרת";
    if (d === 23 && !israel) return "שמחת תורה";
  } else if (m === "ניסן") {
    if (d === 15 || (d === 16 && !israel)) return "פסח";
    if (d === 21) return "שביעי של פסח";
    if (d === 22 && !israel) return "אחרון של פסח";
  } else if (m === "סיוון" && (d === 6 || (d === 7 && !israel))) return "שבועות";
  return null;
}
const holy = (day, israel) => weekday(day) === 6 || festival(day, israel) !== null;
function fastOf({ d, month: m }) {
  if (m === "תשרי" && d === 3) return "צום גדליה";
  if (m === "טבת" && d === 10) return "עשרה בטבת";
  if ((m === "אדר" || m === "אדר ב׳") && d === 13) return "תענית אסתר";
  if (m === "תמוז" && d === 17) return "י״ז בתמוז";
  if (m === "אב" && d === 9) return "תשעה באב";
  return null;
}
function fast(day) {
  const week = weekday(day);
  if (week === 6) return null;
  const own = fastOf(hebrew(day));
  if (own) return own;
  if (week === 0) {
    const late = fastOf(hebrew(day - 1));
    return late === "תענית אסתר" ? null : late;
  }
  return week === 4 && fastOf(hebrew(day + 2)) === "תענית אסתר" ? "תענית אסתר" : null;
}
const isAv = day => fast(day) === "תשעה באב";
function dayName(day, israel) {
  const special = festival(day, israel) || fast(day);
  if (special) return special;
  const { d, month: m } = hebrew(day), k = hebrew(day - 7);
  if (m === "תשרי" && d > 15 && d < 22) return d === 21 ? "הושענא רבה" : "חול המועד סוכות";
  if (m === "ניסן" && d > 15 && d < 21) return "חול המועד פסח";
  if ((m === "כסלו" && d >= 25) || (m === "טבת" && d <= 3 && k.month === "כסלו" && k.d <= 25)) return "חנוכה";
  if (m === "אדר" || m === "אדר ב׳") {
    if (d === 14) return "פורים";
    if (d === 15) return "שושן פורים";
  }
  return d === 1 || d === 30 ? "ראש חודש" : null;
}

// ---------- THE SUN. Minutes are counted from 00:00 UTC of the day.
function sun(day, min) {
  const t = (day + min / 1440 - 10957.5) / 36525;
  const l = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360;
  const g = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * R, e = 0.016708634 - t * 0.000042037;
  const c = Math.sin(g) * (1.914602 - t * 0.004817) + Math.sin(2 * g) * (0.019993 - 0.000101 * t) + Math.sin(3 * g) * 0.000289;
  const om = (125.04 - 1934.136 * t) * R, lam = (l + c - 0.00569 - 0.00478 * Math.sin(om)) * R;
  const eps = (23.4392911 - 0.0130042 * t + 0.00256 * Math.cos(om)) * R, y = Math.tan(eps / 2) ** 2, q = l * R;
  const eot = (4 / R) * (y * Math.sin(2 * q) - 2 * e * Math.sin(g) + 4 * e * y * Math.sin(g) * Math.cos(2 * q)
    - ((y * y) / 2) * Math.sin(4 * q) - 1.25 * e * e * Math.sin(2 * g));
  return [Math.asin(Math.sin(eps) * Math.sin(lam)), eot];
}
function when(day, p, altitude, side) {
  let t = 720 - 4 * p.lon;
  for (let i = 0; i < 5; i++) {
    const [dec, eot] = sun(day, t);
    const h = side === 0 ? 0 : Math.acos((Math.sin(altitude * R) - Math.sin(p.lat * R) * Math.sin(dec)) / (Math.cos(p.lat * R) * Math.cos(dec))) / R;
    t = 720 - 4 * p.lon - eot + side * 4 * h;
  }
  return t;
}

/** All times of a day, in order. Rounding goes to the strict side, as on the site. */
function times(day, p) {
  const { floor, ceil } = Math, z = [];
  const add = (name, short, min, kind = PLAIN) => { if (!isNaN(min)) z.push({ name, short: short || name, at: day * DAY + Math.round(min) * MIN, kind }); };
  const rise = when(day, p, -0.833, -1), set = when(day, p, -0.833, 1), noon = when(day, p, 0, 0);
  const high = when(day, p, -0.833 - 0.0353 * Math.sign(p.height) * Math.sqrt(Math.abs(p.height)), 1);
  const hour = (set - rise) / 12, mga = hour + 12, season = Math.max(1, hour / 60);
  const rest = holy(day, p.israel), restNext = holy(day + 1, p.israel), friday = weekday(day) === 5, fasting = fast(day);
  const out = p.rt ? ceil(high + 72) : ceil(when(day, p, -8.5, 1));
  if (fasting && !isAv(day)) add("תחילת הצום", "", floor(rise - 72), FAST_IN);
  add("עלות השחר (90 דקות במעלות)", "עלות 90 דק׳", ceil(when(day, p, -19.75, -1)));
  add("עלות השחר (72 דקות)", "עלות 72 דק׳", ceil(rise - 72));
  add("זמן טלית ותפילין", "טלית ותפילין", floor(rise - 45));
  add("הנץ החמה", "", floor(rise), SUNRISE);
  add("סוף זמן קריאת שמע למג״א", "סוף ק״ש מג״א", floor(rise - 72 + 3 * mga));
  add("סוף זמן קריאת שמע לגר״א", "סוף ק״ש גר״א", floor(rise + 3 * hour));
  add("סוף זמן תפילה למג״א", "סוף תפילה מג״א", floor(rise - 72 + 4 * mga));
  add("סוף זמן תפילה לגר״א", "סוף תפילה גר״א", floor(rise + 4 * hour));
  add("חצות היום", "", floor(noon));
  add("מנחה גדולה", "", floor(noon + 30 * season));
  add("מנחה קטנה", "", floor(rise + 9.5 * hour));
  add("פלג המנחה", "", ceil(rise + 10.75 * hour));
  if (restNext && (!rest || friday)) add(friday ? "כניסת שבת" : "כניסת החג", "", floor(high) - p.candles, CANDLES);
  add("שקיעה", "", floor(high), SUNSET);
  if (isAv(day + 1)) add("תחילת הצום", "", floor(high), FAST_IN);
  add("צאת הכוכבים", "", ceil(high + 18 * season), NIGHT);
  if (fasting) add("סוף הצום", "", isAv(day) ? ceil(when(day, p, -6.5, 1)) : ceil(high + 18 * season), FAST_OUT);
  if (rest && !restNext) add(festival(day, p.israel) ? "צאת החג" : "צאת שבת", "", out, OUT);
  else if (rest && festival(day + 1, p.israel)) add("הדלקת נרות לחג", "נרות לחג", out);
  add("צאת הכוכבים לרבנו תם", "צאת לר״ת", ceil(high + 72));
  add("חצות הלילה", "", floor(noon + 720));
  return z.map((x, i) => [x, i]).sort((a, b) => a[0].at - b[0].at || a[1] - b[1]).map(x => x[0]);
}
let HIDDEN = new Set();
const shows = z => z.kind !== PLAIN || !HIDDEN.has(z.short);
const find = (z, kind) => z.find(x => x.kind === kind) || null;
// Times are shown in the place's own zone (Israel, or New York for the towns there).
const fmts = new Map();
function parts(ms, zone) {
  if (!fmts.has(zone)) fmts.set(zone, new Intl.DateTimeFormat("en-GB", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }));
  const o = {};
  for (const x of fmts.get(zone).formatToParts(new Date(ms))) o[x.type] = +x.value;
  return o;
}
let ZONE = "Asia/Jerusalem";
const dayOf = (ms, zone = ZONE) => { const o = parts(ms, zone); return Math.floor(Date.UTC(o.year, o.month - 1, o.day) / DAY); };
const clockAt = (ms, zone = ZONE) => { const o = parts(ms, zone); return o.hour + ":" + String(o.minute).padStart(2, "0"); };
const clock = z => clockAt(z.at);

/** All that is shown at one moment. */
function snapshot(p, now) {
  ZONE = p.zone || "Asia/Jerusalem";
  const today = dayOf(now), s = { place: p, now, today, coming: [], next: null };
  for (let i = -1; i <= 2; i++) for (const z of times(today + i, p)) {
    if (!shows(z)) continue;
    if (!s.next) { if (z.at > now) s.next = z; }
    else if (z.at > s.next.at && z.at <= s.next.at + DAY) s.coming.push(z);
  }
  const todays = times(today, p), dark = find(todays, NIGHT), night = dark && now >= dark.at, hebrewDay = today + (night ? 1 : 0);
  s.date = shortDate(hebrewDay);
  s.weekday = (night ? "ליל " : "יום ") + WEEK[weekday(hebrewDay)];
  s.sunset = find(todays, SUNSET);
  if (s.sunset && s.sunset.at <= now) s.sunset = find(times(today + 1, p), SUNSET);
  for (let eve = today - 4; eve <= today + 10; eve++) {   // the next rest, or the one that is on
    if (!holy(eve + 1, p.israel) || holy(eve, p.israel)) continue;
    let last = eve + 1;
    while (holy(last + 1, p.israel)) last++;
    const end = find(times(last, p), OUT);
    if (!end || end.at <= now) continue;
    s.candles = find(times(eve, p), CANDLES);
    s.out = end;
    s.rest = "שבת";
    for (let d = last; d > eve; d--) s.rest = festival(d, p.israel) || s.rest;
    break;
  }
  for (let d = today; d <= today + 7; d++) {
    const off = fast(d) && find(times(d, p), FAST_OUT);
    if (!off || off.at <= now) continue;
    s.fast = { name: fast(d), day: d, from: find(times(isAv(d) ? d - 1 : d, p), FAST_IN), to: off };
    break;
  }
  return s;
}


// ---------- HEBREW DATES BY NUMBERS, THE MOLAD
const isLeap = y => (7 * y + 1) % 19 < 7;
function monthLengths(y) {
  const length = newYear(y + 1) - newYear(y), second = length % 10 === 5 ? 30 : 29, third = length % 10 === 3 ? 29 : 30;
  return length > 360 ? [30, second, third, 29, 30, 30, 29, 30, 29, 30, 29, 30, 29] : [30, second, third, 29, 30, 29, 30, 29, 30, 29, 30, 29];
}
function hebrewDay(y, m, d) {   // m: 0 is Tishrei
  let day = newYear(y);
  const ms = monthLengths(y);
  for (let i = 0; i < m; i++) day += ms[i];
  return day + d - 1;
}
const nisan = y => isLeap(y) ? 7 : 6;
function monthIndex(day) {
  const h = hebrew(day);
  return (isLeap(h.year) ? LEAP_YEAR : PLAIN_YEAR).indexOf(h.month);
}
/** The molad of a month, ms since 1970, from Jerusalem's mean time (2:20:56 ahead of UTC). */
function molad(y, m) {
  const months = Math.floor((235 * y - 234) / 19) + m, parts = 12084 + 13753 * months;
  let d = 29 * months + Math.floor(parts / 25920), since = parts % 25920 - 6480;
  if (since < 0) { since += 25920; d--; }
  return (EPOCH + d) * DAY - 6 * 3600000 + Math.floor(since * 10000 / 3) - 8456000;
}

// ---------- THE PORTION (Dr. Irv Bromberg's rules, as in pyluach)
const PARSHIOT = ["בראשית", "נח", "לך לך", "וירא", "חיי שרה", "תולדות", "ויצא", "וישלח", "וישב", "מקץ", "ויגש", "ויחי",
  "שמות", "וארא", "בא", "בשלח", "יתרו", "משפטים", "תרומה", "תצוה", "כי תשא", "ויקהל", "פקודי",
  "ויקרא", "צו", "שמיני", "תזריע", "מצורע", "אחרי מות", "קדושים", "אמור", "בהר", "בחוקותי",
  "במדבר", "נשא", "בהעלותך", "שלח", "קרח", "חוקת", "בלק", "פינחס", "מטות", "מסעי",
  "דברים", "ואתחנן", "עקב", "ראה", "שופטים", "כי תצא", "כי תבוא", "נצבים", "וילך", "האזינו", "וזאת הברכה"];
const tables = new Map();
function noPortion(day, israel) {
  const h = hebrew(day), d = h.d, m = monthIndex(day), ni = isLeap(h.year) ? 7 : 6, si = ni + 2;
  if (israel && ((m === 0 && d === 23) || (m === ni && d === 22) || (m === si && d === 7))) return false;
  if (m === 0 && (d === 1 || d === 2 || d === 10 || (d >= 15 && d <= 23))) return true;
  if (m === ni && d >= 15 && d <= 22) return true;
  return m === si && (d === 6 || d === 7);
}
function portionTable(year, israel) {
  const key = year + (israel ? "i" : "d");
  if (tables.has(key)) return tables.get(key);
  const t = new Map(), list = [51, 52, ...Array.from({ length: 52 }, (_, i) => i)], leap = isLeap(year), ni = nisan(year), av = ni + 4;
  const rosh = hebrewDay(year, 0, 1), next = hebrewDay(year + 1, 0, 1), eve = hebrewDay(year, ni, 14), ninth = hebrewDay(year, av, 9);
  const wk = day => weekday(day) + 1, pesach = wk(eve + 1);
  let shabbat = rosh + (6 - weekday(rosh));
  if (wk(rosh) > 4) list.shift();
  for (; shabbat < next; shabbat += 7) {
    if (noPortion(shabbat, israel)) { t.set(shabbat, null); continue; }
    const p = list.shift();
    const twice = (p === 21 && Math.floor((eve - shabbat) / 7) < 3) || ((p === 26 || p === 28) && !leap)
      || (p === 31 && !leap && (!israel || pesach !== 7)) || (p === 38 && !israel && pesach === 5)
      || (p === 41 && Math.floor((ninth - shabbat) / 7) < 2) || (p === 50 && wk(next) > 4);
    t.set(shabbat, twice ? [p, list.shift()] : [p]);
  }
  tables.set(key, t);
  return t;
}
function parasha(day, israel) {
  const shabbat = day + (6 - weekday(day)), p = portionTable(hebrew(shabbat).year, israel).get(shabbat);
  return p ? p.map(i => PARSHIOT[i]).join("-") : null;
}

// ---------- DAF YOMI (from the cycle of 29 Sep 1997, as in hdate)
const TRACTATES = ["ברכות", "שבת", "עירובין", "פסחים", "שקלים", "יומא", "סוכה", "ביצה", "ראש השנה", "תענית", "מגילה", "מועד קטן",
  "חגיגה", "יבמות", "כתובות", "נדרים", "נזיר", "סוטה", "גיטין", "קידושין", "בבא קמא", "בבא מציעא", "בבא בתרא",
  "סנהדרין", "מכות", "שבועות", "עבודה זרה", "הוריות", "זבחים", "מנחות", "חולין", "בכורות", "ערכין", "תמורה",
  "כריתות", "מעילה", "נדה"];
const DAF_DAYS = [63, 156, 104, 120, 21, 87, 55, 39, 34, 30, 31, 28, 26, 121, 111, 90, 65, 48, 89, 81,
  118, 118, 175, 112, 23, 48, 75, 13, 119, 109, 141, 60, 33, 33, 27, 36, 72];
function daf(day) {
  const cycle = DAF_DAYS.reduce((a, b) => a + b, 0);
  let page = (((day - 10133) % cycle) + cycle) % cycle, i = 0;
  while (page >= DAF_DAYS[i]) page -= DAF_DAYS[i++];
  return TRACTATES[i] + " " + letters(page + 2);
}

// ---------- THE OMER, KIDDUSH LEVANA
function omer(day) {
  const y = hebrew(day).year, n = day - hebrewDay(y, nisan(y), 16) + 1;
  return n >= 1 && n <= 49 ? n : 0;
}
function omerText(n) {
  const days = n === 1 ? "יום אחד" : n + " ימים";
  if (n < 7) return days;
  const w = Math.floor(n / 7), d = n % 7, weeks = w === 1 ? "שבוע אחד" : w === 2 ? "שבועיים" : w + " שבועות";
  return days + ", שהם " + weeks + (d === 0 ? "" : d === 1 ? " ויום אחד" : d === 2 ? " ושני ימים" : " ו־" + d + " ימים");
}
function levana(day) {
  const h = hebrew(day), m = molad(h.year, monthIndex(day));
  return [m + 3 * DAY, m + 7 * DAY, m + 14 * DAY + 18 * 3600000 + 22 * 60000 + 2000];
}

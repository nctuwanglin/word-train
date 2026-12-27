{
const $ = id => document.getElementById(id), rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = rnd(i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const LEFT = ic('M15 5l-7 7 7 7'), RIGHT = ic('M9 5l7 7-7 7'), CLOSE = ic('M6 6l12 12M18 6L6 18'), EAR = ic('M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6'), AGAIN = ic('M5 12a7 7 0 1 0 2-5L4 10M4 4v6h6');
const NUM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const img = (n, more = '') => `<img class="pic" src="img/${n}.webp" alt="" draggable="false"${more}>`;
const tx = w => w.split('#')[0], file = w => INFO[w]?.[3] || w.replace(/[ #]/g, '-'); // tx：顯示和唸出來的字；file：圖片檔名
function pic(w) {
  const n = NUM.indexOf(w) + 1; if (!n) return img(file(w));
  const cols = n < 4 ? n : Math.ceil(n / 2), z = Math.min(14, 30 / cols); let s = ''; // n 顆草莓
  for (let i = 0; i < n; i++) s += `<image href="img/strawberry.webp" x="${16 + (i % cols - cols / 2) * z}" y="${n < 4 ? 16 - z / 2 : i < cols ? 15.5 - z : 16.5}" width="${z}" height="${z}"/>`;
  return `<svg class="pic" viewBox="0 0 32 32" aria-hidden="true">${s}</svg>`;
}
/* 一個字可以同時在主題和課本單元裡：紀錄只有一份，以先出現的（主題）為準 */
const GROUPS = [...THEMES, ...UNITS], INFO = {}, HOME = {};
for (const g of GROUPS) {
  if (g.sets) { g.words = g.sets.flat().map(w => typeof w === 'string' ? w : w[0]); g.sets.flat().forEach(w => { if (typeof w !== 'string') INFO[w[0]] ||= w; }); g.sets = g.sets.map(s => s.map(w => typeof w === 'string' ? w : w[0])); g.words = g.words.map(w => INFO[w]); }
  for (const w of g.words) { INFO[w[0]] ||= w; HOME[w[0]] ||= g; }
}
const ALL = Object.values(INFO), stop = g => UNITS.includes(g) ? 'book' : g.id; // 課本單元共用一個車站

/* ---------- 紀錄 ----------
   次數、貼紙、印章只增不減，不同裝置取最大值；熟練度 lv、複習日 due 以時間 t 較新的為準。 */
const day = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const KEY = 'word-train-v1', KINDS = ['letters', 'trips', 'days', 'stickers', 'missions'];
let S = { words: {}, letters: {}, trips: {}, days: {}, stickers: {}, missions: {} }, P = { fresh: 3, rate: .85, flat: 0, unit: 1 };
const merge = o => {
  for (const k of KINDS) for (const [i, v] of Object.entries(o?.[k] || {})) S[k][i] = Math.max(S[k][i] || 0, +v || 0);
  for (const [i, v] of Object.entries(o?.words || {})) {
    const m = S.words[i] ||= { s: 0, r: 0, w: 0, lv: 0, due: '', t: -1 };
    for (const f of ['s', 'r', 'w']) m[f] = Math.max(m[f], +v[f] || 0);
    if (v.t == null) { if (m.t < 0) { m.lv = v.r >= 3 && v.r > v.w * 2 ? 3 : 0; m.due = day(); m.t = 0; } } // 舊格式
    else if (v.t > m.t) { m.lv = +v.lv || 0; m.due = String(v.due || ''); m.up = String(v.up || ''); m.t = +v.t; }
  }
};
try { merge(JSON.parse(localStorage.getItem(KEY))); Object.assign(P, JSON.parse(localStorage.getItem(KEY + '-set'))); } catch {}
let ref = null, ready = false, busy = false, dirty = false, timer;
async function push() {
  if (!ref || !ready || busy || !dirty) return;
  busy = true; dirty = false;
  try { await ref.set(JSON.parse(JSON.stringify(S))); sync('學習紀錄已存到你的 Claude 帳號，換裝置登入同一個帳號也看得到。'); }
  catch { sync('剛才沒有存到帳號，紀錄先留在這台裝置，下次會再試。'); }
  busy = false; if (dirty) later();
}
const later = () => { clearTimeout(timer); timer = setTimeout(push, 1500); };
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} dirty = true; later(); }
const sync = t => $('sync').textContent = t;
sync('學習紀錄目前存在這台裝置。');
const W = w => S.words[w] ||= { s: 0, r: 0, w: 0, lv: 0, due: '', t: 0 };
const lv = w => S.words[w]?.lv || 0, known = w => lv(w) >= 3;
const isNew = w => !S.words[w]?.due, isDue = w => !isNew(w) && S.words[w].due <= day();
const GAP = [1, 1, 2, 4, 7, 14]; // 升到第 lv 級後，隔幾天再複習
function grade(w, ok) {
  const x = W(w); x[ok ? 'r' : 'w']++;
  if (!ok) { x.lv = Math.max(0, x.lv - 1); x.due = day(1); x.up = day(); x.t = Date.now(); }
  else if (x.up !== day() && (isNew(w) || isDue(w))) { x.lv = Math.min(5, x.lv + 1); x.due = day(GAP[x.lv]); x.up = day(); x.t = Date.now(); }
  count(); save();
}

/* ---------- 聲音 ---------- */
let tts = null, turn = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));
function browserSay(text) {
  return new Promise(done => {
    if (!window.speechSynthesis) return done();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = P.rate;
    const v = speechSynthesis.getVoices().find(v => /en[-_]US/.test(v.lang)); if (v) u.voice = v;
    u.onend = u.onerror = done; setTimeout(done, 6000); speechSynthesis.speak(u);
  });
}
function hush() { turn++; try { tts?.stop(); } catch {} window.speechSynthesis?.cancel(); }
async function say(text) {
  const me = ++turn;
  window.speechSynthesis?.cancel();
  if (tts) try { await tts.speak(text, { language: 'en', rate: P.rate }); return; }
    catch (e) { if (me !== turn || e?.code === 'viewer_stopped') return; if (e?.code === 'not_granted') tts = null; }
  if (me === turn) await browserSay(text);
}
let ac;
function chime(notes) {
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11; o.frequency.value = f; o.type = 'triangle';
      g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .4); }); } catch {}
}
const YES = [523, 659, 784], NO = [260], WIN = [523, 659, 784, 1047, 784, 1047];

/* ---------- 首頁 ---------- */
const stars = n => `<span class="stars" aria-label="${n} 顆星">${img('star').repeat(Math.min(n, 5))}${n > 5 ? `×${n}` : ''}</span>`;
/* 3D 小鎮：W3 是 null 時全部走原本的 2D 版 */
let W3 = null, leave = 0;
const body = document.body.classList, want3 = document.documentElement.hasAttribute('data-world'), in3 = () => !!W3 && !P.flat;
async function load3() {
  if (!want3 || W3 || P.flat) return; body.add('loading3'); const cover = setTimeout(() => body.remove('loading3'), 12000);
  try { await import('./world.js?v=7'); W3 = window.world; W3.onpick = depart; W3.onfail = () => { P.flat = 1; body.remove('is3d', 'ride', 'driving'); run && !$('lesson').hidden || home(); }; }
  catch (e) { console.warn('3D 無法使用，改用 2D 版', e); }
  clearTimeout(cover); if (!$('home').hidden) home(); body.remove('loading3');
}
async function depart(id) { // 火車先開到車站，再開始上課
  if (!in3()) return start(id);
  if (body.contains('driving')) return;
  const me = ++leave, pl = id === 'go!' ? plan() : null, at = pl ? stop(pl.group) : id, t = THEMES.find(t => t.id === at);
  body.add('driving'); say(id === 'go!' ? "Let's go!" : `${t?.en || ({ abc: 'Letters', book: 'My book' }[at] || 'My stickers')}!`); await W3.goto(at);
  body.remove('driving'); if (me === leave && !$('home').hidden) start(id, pl);
}
function start(id, pl) {
  if (id === 'abc') return letterMenu();
  if (id === 'album') return album(0);
  if (id === 'book') return unit(Math.max(0, UNITS.findIndex(u => u.no === P.unit)));
  id === 'go!' ? mission(pl || undefined) : trip(THEMES.find(t => t.id === id));
}
const bookStars = () => UNITS.reduce((n, u) => n + (S.trips[u.id] || 0), 0);
function home3() {
  const sign = (id, en, zh, n, c) => `<button data-t="${id}" style="--c:${c}"><strong>${en}</strong><span>${zh}${n}</span></button>`, got = Object.keys(S.letters).length;
  $('signs').innerHTML = sign('album', 'My stickers', '貼紙簿', ` ${Object.keys(S.stickers).length} / ${ALL.length}`, '#ff9ecb') + sign('abc', 'Letters', '寫字母', got ? ` ${got} / 52` : '', '#ffe36b') + sign('book', "Let's Go 1", '課本單字', bookStars() ? `<i>${img('star')}${bookStars()}</i>` : '', UNITS[0].color) +
    THEMES.map(t => sign(t.id, t.en, t.zh, S.trips[t.id] ? `<i>${img('star')}${S.trips[t.id]}</i>` : '', t.color)).join('');
  W3.home();
}
function home() {
  leave++; body.remove('ride', 'driving'); body.toggle('is3d', in3()); if (W3 && P.flat) W3.off();
  hush(); $('lesson').hidden = $('parent').hidden = true; $('home').hidden = false;
  if (in3()) return home3();
  const abc = Object.keys(S.letters).length, x = $('train').scrollLeft;
  $('train').innerHTML = `<button class="car loco" data-t="go!" aria-label="Go! 今天的單字任務">${LOCO}</button>` +
    `<button class="car" data-t="album" style="--c:#ff9ecb"><span class="load">${['rainbow', 'star', 'rocket'].map(pic).join('')}</span><span class="box"><span class="name"><strong>My stickers</strong>貼紙簿<span class="stars">${Object.keys(S.stickers).length} / ${ALL.length}</span></span></span><span class="wheels">${WHEEL}${WHEEL}</span></button>` +
    `<button class="car" data-t="abc" style="--c:#ffe36b"><span class="load"><b style="--x:#ee4444">A</b><b style="--x:#f5a300">B</b><b style="--x:#2f8fe8">C</b></span><span class="box"><span class="name"><strong>Letters</strong>寫字母<span class="stars">${abc ? `${abc} / 52` : ''}</span></span></span><span class="wheels">${WHEEL}${WHEEL}</span></button>` +
    `<button class="car" data-t="book" style="--c:${UNITS[0].color}"><span class="load">${['chair', 'globe', 'desk'].map(pic).join('')}</span><span class="box"><span class="name"><strong>Let's Go 1</strong>課本單字${stars(bookStars())}</span></span><span class="wheels">${WHEEL}${WHEEL}</span></button>` +
    THEMES.map(t => `<button class="car" data-t="${t.id}" style="--c:${t.color}"><span class="load">${t.words.slice(0, 3).map(w => pic(w[0])).join('')}</span><span class="box"><span class="name"><strong>${t.en}</strong>${t.zh}${stars(S.trips[t.id] || 0)}</span></span><span class="wheels">${WHEEL}${WHEEL}</span></button>`).join('');
  $('train').scrollLeft = x;
}
$('train').onclick = e => {
  const id = e.target.closest('[data-t]')?.dataset.t; if (id) start(id);
};
if (want3) { $('signs').onclick = e => { const id = e.target.closest('[data-t]')?.dataset.t; if (id) depart(id); }; $('go3').onclick = () => depart('go!'); }
const slide = d => in3() ? W3.turn(d) : $('train').scrollBy({ left: d * innerWidth * .7, behavior: 'smooth' });
$('prev').innerHTML = LEFT; $('next').innerHTML = RIGHT; $('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
$('scene').innerHTML = SCENE; $('back').innerHTML = LAND;
$('petals').innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="left:${i * 9 + 6}%;animation-duration:${9 + i % 5 * 2}s;animation-delay:${-i * 1.7}s"></i>`).join('');
$('train').onscroll = () => $('train').style.setProperty('--rot', -$('train').scrollLeft * 1.6 + 'deg'); // 滑動時輪子會轉
setTimeout(() => [...ALL.map(w => w[0]), 'strawberry', 'star'].forEach(w => { if (!NUM.includes(w)) new Image().src = `img/${file(w)}.webp`; }), 1200); // 先載好圖片

/* ---------- 一趟旅程：學單字 → 聽音找圖 → 第一個字母 ---------- */
let run = 0; // 離開課程時 +1，讓還在等待的步驟停下來
const alive = r => r === run;
function open(color, ride = false) { run++; hush(); body.toggle('ride', ride && in3()); W3?.[ride && in3() ? 'ride' : 'off'](); $('home').hidden = $('parent').hidden = true; $('lesson').hidden = false; $('lesson').style.setProperty('--c', color); $('rail').style.visibility = 'visible'; return run; }
const progress = p => { $('mini').style.left = p * 100 + '%'; if (body.contains('ride')) W3.drive(p); };
$('mini').innerHTML = pic('train'); $('quit').innerHTML = CLOSE; $('quit').onclick = () => { run++; home(); };
const count = () => { S.days[day()] = (S.days[day()] || 0) + 1; };

let deck = null; // 正在練習的主題或單元，選項從這裡挑
/* learnW：先認識的新字；quiz：要考的字。答錯的字最後再出現一次 */
async function play(r, learnW, quiz) {
  const again = [], total = learnW.length * 2 + quiz.length; let i = 0; progress(0);
  const step = async p => { const ok = await p; if (!alive(r)) return false; progress(Math.min(1, ++i / total)); return ok; };
  for (const w of learnW) { await step(learn(INFO[w])); if (!alive(r)) return false; }
  for (const w of shuffle(quiz)) { const ok = await step(question(w, r)); if (!alive(r)) return false; if (!ok) again.push(w); }
  for (const w of shuffle(learnW)) { await step(first(w, r)); if (!alive(r)) return false; }
  for (const w of again) { await step(find(w, r)); if (!alive(r)) return false; }
  return true;
}
const question = (w, r) => lv(w) >= 3 ? spell(w, r) : lv(w) === 2 ? read(w, r) : find(w, r);

/* 每日任務：先複習到期的字，再學新字 */
function plan() {
  const all = ALL.map(w => w[0]), done = !!S.missions[day()];
  const due = all.filter(isDue).sort((a, b) => S.words[a].due < S.words[b].due ? -1 : 1), fresh = all.filter(isNew);
  const u = UNITS.find(u => u.no === P.unit), next = u ? u.words.map(w => w[0]).filter(isNew) : fresh; // 有選課本單元時，新字只從那一課出
  let quiz = due.slice(0, 6), learnW = [];
  if (!done && due.length <= 6 && next.length) { const t = HOME[next[0]]; learnW = next.filter(w => u || HOME[w] === t).slice(0, P.fresh); quiz.push(...learnW); }
  if (!quiz.length) quiz = shuffle(all.filter(w => !isNew(w))).slice(0, 6);
  if (!quiz.length) quiz = learnW = (next.length ? next : fresh).slice(0, 3);
  return { learnW, quiz, group: u && learnW.length ? u : HOME[learnW[0] || quiz[0]] };
}
async function mission({ learnW, quiz, group } = plan()) {
  const r = open(body.contains('is3d') ? group.color : '#4fc3a1', true); deck = group;
  if (!await play(r, learnW, quiz)) return;
  S.missions[day()] = 1; save();
  await stickers(r); if (!alive(r)) return;
  progress(1); chime(WIN);
  $('stage').innerHTML = `<div class="word cheer">Great job!<small>小兔子幫你蓋章了</small></div>${calendar(true)}<div class="row"><button class="go" id="book">看貼紙簿</button><button class="go alt" id="done">回到火車</button></div>`;
  $('book').onclick = () => album(0); $('done').onclick = home; confetti(); say('Great job! See you tomorrow!');
}
function calendar(pop) {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth(), n = new Date(y, m + 1, 0).getDate(), id = i => `${day().slice(0, 8)}${String(i).padStart(2, '0')}`;
  return `<div class="cal" aria-label="${m + 1} 月的印章">${[...'日一二三四五六'].map(x => `<b>${x}</b>`).join('')}${'<i></i>'.repeat(new Date(y, m, 1).getDay())}${Array.from({ length: n }, (_, k) => `<span class="${pop && id(k + 1) === day() ? 'now' : ''}">${S.missions[id(k + 1)] ? img('rabbit') : k + 1}</span>`).join('')}</div>`;
}
/* 主題車廂：自由練習 */
async function trip(theme) {
  const r = open(theme.color, true), pool = theme.words.map(w => w[0]); deck = theme;
  const words = pool.map(w => [Math.random() + (isDue(w) ? 0 : isNew(w) ? 1 : known(w) ? 3 : 2), w]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]);
  if (!await play(r, words.filter(w => lv(w) < 2), words)) return;
  S.trips[theme.id] = (S.trips[theme.id] || 0) + 1; save();
  await stickers(r); if (!alive(r)) return;
  chime(WIN); confetti();
  $('stage').innerHTML = `<div class="prize">${pic('star')}</div><div class="word cheer">Great job!<small>${UNITS.includes(theme) ? theme.en : `${theme.zh}車廂`}得到一顆星星</small></div><div class="row"><button class="go" id="again">${AGAIN}再玩一次</button><button class="go alt" id="done">回到火車</button></div>`;
  $('again').onclick = () => trip(theme); $('done').onclick = home;
  say('Great job! You got a star!');
}

/* ---------- 貼紙 ---------- */
function confetti() {
  const c = document.createElement('div'); c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
  c.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="left:${rnd(100)}%;background:${['#e5383b', '#ffd23f', '#2f7de1', '#ff8fc0', '#fff'][i % 5]};animation-delay:${rnd(500)}ms"></i>`).join('');
  $('lesson').append(c); setTimeout(() => c.remove(), 3200);
}
async function stickers(r) { // 學會（3 級以上）但還沒貼的字
  for (const w of ALL.map(x => x[0]).filter(w => known(w) && !S.stickers[w]).slice(0, 5)) { await stick(w); if (!alive(r)) return; }
}
function stick(w) {
  return new Promise(next => {
    $('stage').innerHTML = `<div class="word${long(w)}">${tx(w)}<small>你學會這個字了！把貼紙貼上去</small></div><div class="paste"><div class="slot shadow" id="slot">${pic(w)}</div><button class="slot stk" id="stk" aria-label="貼上 ${tx(w)} 貼紙">${pic(w)}</button></div>`;
    say(`You know ${tx(w)}! Put the sticker on.`);
    const b = $('stk'), slot = $('slot'); let from = null, x = 0, y = 0, done = false;
    const gap = () => { const p = b.getBoundingClientRect(), q = slot.getBoundingClientRect(); return [q.left - p.left, q.top - p.top, q.width]; };
    const put = () => { b.style.transform = `translate(${x}px,${y}px)`; };
    const drop = async () => {
      if (done) return; done = true; const [dx, dy] = gap(); x += dx; y += dy; b.style.transition = 'transform .25s'; put();
      S.stickers[w] = 1; save(); chime(WIN); confetti(); await Promise.all([wait(1800), Promise.race([say(`${tx(w)}!`), wait(4000)])]); next();
    };
    b.onpointerdown = e => { if (done) return; from = [e.clientX - x, e.clientY - y, e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); };
    b.onpointermove = e => { if (from && !done) { x = e.clientX - from[0]; y = e.clientY - from[1]; put(); } };
    b.onpointerup = e => { if (!from) return; const tap = Math.hypot(e.clientX - from[2], e.clientY - from[3]) < 8, [dx, dy, s] = gap(); from = null; if (tap || Math.hypot(dx, dy) < s * .6) drop(); };
    b.onpointercancel = () => from = null;
    b.onclick = e => { if (!e.detail) drop(); }; // 鍵盤操作
  });
}
function album(i) {
  const n = GROUPS.length + 1, t = GROUPS[i]; open(t ? t.color : '#ffd23f'); $('rail').style.visibility = 'hidden';
  $('stage').innerHTML = `<div class="row"><button class="round" id="ap" aria-label="上一頁">${LEFT}</button><div class="word page">${t ? t.en : 'My stamps'}<small>${t ? `${t.zh}　${t.words.filter(w => S.stickers[w[0]]).length} / ${t.words.length}` : '每天的印章'}</small></div><button class="round" id="an" aria-label="下一頁">${RIGHT}</button></div>` +
    (t ? `<div class="album${t.words.length > 8 ? ' many' : ''}">${t.words.map(([w]) => { const got = S.stickers[w]; return `<button data-w="${w}" class="${got ? 'got' : 'g' + Math.min(2, lv(w))}" aria-label="${tx(w)}${got ? '' : '，還沒得到'}">${pic(w)}<b>${tx(w)}</b></button>`; }).join('')}</div>` : calendar());
  $('ap').onclick = () => album((i + n - 1) % n); $('an').onclick = () => album((i + 1) % n);
  document.querySelectorAll('.album button').forEach(b => b.onclick = () => { const w = b.dataset.w; b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); say(S.stickers[w] ? `${tx(w)}. ${INFO[w][2]}` : tx(w)); });
}
/* 課本單元：先看看、點一點聽發音，再開始練習 */
function unit(i) {
  const n = UNITS.length, u = UNITS[i], more = n > 1; open(u.color); $('rail').style.visibility = 'hidden';
  $('stage').innerHTML = `<div class="row">${more ? `<button class="round" id="up" aria-label="上一課">${LEFT}</button>` : ''}<div class="word page">${u.en}<small>${u.zh}</small></div>${more ? `<button class="round" id="un" aria-label="下一課">${RIGHT}</button>` : ''}<button class="go" id="ugo" aria-label="開始練習 ${u.en}">GO!${RIGHT}</button></div>
    <div class="album many">${u.words.map(([w]) => `<button class="got" data-w="${w}">${pic(w)}<b>${tx(w)}</b></button>`).join('')}</div>`;
  if (more) { $('up').onclick = () => unit((i + n - 1) % n); $('un').onclick = () => unit((i + 1) % n); }
  $('ugo').onclick = () => trip(u);
  document.querySelectorAll('.album button').forEach(b => b.onclick = () => { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); say(tx(b.dataset.w)); });
}
function learn([w, zh, s]) {
  return new Promise(next => {
    $('stage').innerHTML = `<div class="duo"><button class="big" id="pic" aria-label="再聽一次 ${tx(w)}">${pic(w)}</button><div class="side"><div class="word${long(w)}">${tx(w)}<small>${zh}</small></div><button class="say" id="sen">${EAR}${s}</button><button class="go" id="nx" aria-label="下一個">Next${RIGHT}</button></div></div>`;
    $('pic').onclick = () => say(tx(w)); $('sen').onclick = () => say(s);
    $('nx').onclick = () => { W(w).s++; count(); save(); hush(); next(); };
    say(`${tx(w)}. ${s}`);
  });
}
/* 共用的選擇題：答錯只會變淡，可以一直試到對；只記第一次作答，回傳第一次是否答對 */
function ask(w, opts, right, yes, wrong, graded = true) {
  return new Promise(next => {
    let tried = false, done = false, good = false;
    document.querySelectorAll('.opt').forEach((b, k) => b.onclick = async () => {
      if (done || b.classList.contains('no')) return;
      const ok = opts[k] === right;
      if (!tried) { tried = true; good = ok; if (graded) grade(w, ok); }
      if (!ok) { b.classList.add('no'); chime(NO); return say(wrong(opts[k])); }
      done = true; b.classList.add('yes'); chime(YES);
      await Promise.all([wait(1300), Promise.race([say(yes), wait(5000)])]);
      next(good);
    });
  });
}
const alike = (a, b) => ALIKE.some(g => g.includes(a) && g.includes(b));
function mates(w) {
  const g = deck?.words.some(x => x[0] === w) ? deck : HOME[w], out = [w];
  for (const x of shuffle(g.sets?.find(s => s.includes(w)) || g.words.map(x => x[0]))) if (out.length < 4 && !out.some(o => o === x || alike(o, x))) out.push(x);
  return shuffle(out);
}
const long = w => tx(w).length > 7 ? ' long' : ''; // 長單字縮小，才放得進手機畫面
const choices = o => `<div class="opts">${o.map((x, k) => `<button class="opt" aria-label="圖片 ${k + 1}">${pic(x)}</button>`).join('')}</div>`;
function find(w) {
  const opts = mates(w), q = `Find: ${tx(w)}.`;
  $('stage').innerHTML = `<div class="duo"><div class="guide"><button class="say" id="q">${EAR}Listen!　是哪一個？</button>${img('rabbit')}</div>${choices(opts)}</div>`;
  $('q').onclick = () => say(q); say(q);
  return ask(w, opts, w, `Yes! ${tx(w)}!`, o => `That is ${tx(o)}. Find: ${tx(w)}.`);
}
function read(w) { // 只給文字，不先唸出來
  const opts = mates(w);
  $('stage').innerHTML = `<div class="duo"><div class="word${long(w)}">${tx(w)}<small>讀一讀，是哪一個？</small></div>${choices(opts)}</div>`;
  say('Read the word!');
  return ask(w, opts, w, `Yes! ${tx(w)}!`, o => `That is ${tx(o)}. This word is ${tx(w)}.`);
}
function spell(w) { // 4 個字母以內拼整個字，較長的補兩格
  const L = [...tx(w)], at = L.map((_, i) => i).filter(i => /[a-z]/i.test(L[i])), gaps = at.length <= 4 ? at : shuffle(at).slice(0, 2).sort((a, b) => a - b);
  const up = /^[A-Z]+$/.test(tx(w)), extra = shuffle([...'abcdefghijklmnoprstuvwy'].map(c => up ? c.toUpperCase() : c).filter(c => !L.includes(c))).slice(0, 2), tiles = shuffle([...gaps.map(i => L[i]), ...extra]);
  $('stage').innerHTML = `<div class="duo"><button class="big sm" id="q" aria-label="再聽一次">${pic(w)}</button><div class="side"><div class="slots" style="--n:${L.length}">${L.map((c, i) => gaps.includes(i) ? `<span data-i="${i}" class="gap"></span>` : `<span>${c}</span>`).join('')}</div><div class="tiles">${tiles.map(c => `<button>${c}</button>`).join('')}</div><div class="say">點字母，把單字拼出來</div></div></div>`;
  $('q').onclick = () => say(tx(w)); say(`Spell ${tx(w)}.`);
  const mark = k => document.querySelectorAll('.gap').forEach((g, j) => g.classList.toggle('now', j === k)); mark(0);
  return new Promise(next => {
    let k = 0, miss = 0;
    document.querySelectorAll('.tiles button').forEach(b => b.onclick = async () => {
      if (k >= gaps.length || b.disabled) return;
      if (b.textContent !== L[gaps[k]]) { miss++; chime(NO); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }
      b.disabled = true; document.querySelector(`.gap[data-i="${gaps[k]}"]`).textContent = b.textContent; mark(++k); chime([523 + k * 60]);
      if (k < gaps.length) return;
      const ok = miss < 2; grade(w, ok); chime(YES); document.querySelector('.slots').classList.add('hop'); // 容許手滑一次
      await Promise.all([wait(1500), Promise.race([say(`Yes! ${tx(w)}!`), wait(5000)])]); next(ok);
    });
  });
}
function first(w) {
  const a = w[0].toUpperCase(), opts = shuffle([a, ...shuffle([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(x => x !== a && !(a === 'C' && x === 'K') && !(a === 'K' && x === 'C'))).slice(0, 2)]), q = `${tx(w)}. What letter does ${tx(w)} start with?`;
  $('stage').innerHTML = `<div class="duo"><button class="big sm" id="q" aria-label="再聽一次">${pic(w)}</button><div class="side"><div class="word${long(w)}"><span id="bl">_</span>${tx(w).slice(1)}<small>第一個字母是什麼？</small></div><div class="opts abc">${opts.map(o => `<button class="opt">${o}${o.toLowerCase()}</button>`).join('')}</div></div></div>`;
  $('q').onclick = () => say(q); say(q);
  return ask(w, opts, a, `Yes! ${a} is for ${tx(w)}!`, o => `That is ${o}. Try again!`, false);
}

/* ---------- 寫字母：拖著小火車沿軌道走 ---------- */
const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].flatMap(c => [c, c.toLowerCase()]);
function letterMenu() {
  open('#ffe36b'); $('rail').style.visibility = 'hidden';
  $('stage').innerHTML = `<div class="letters">${AZ.map(c => `<button data-c="${c}" class="${S.letters[c] ? 'done' : ''}" ${S.letters[c] ? `aria-label="${c} 寫過了"` : ''}>${c}</button>`).join('')}</div>`;
  $('stage').scrollTop = 0;
  $('stage').firstChild.onclick = e => { const c = e.target.dataset.c; if (c) trace(c); };
}
function trace(c) {
  open('#ffe36b'); $('rail').style.visibility = 'hidden';
  const word = ALL.find(w => w[0][0] === c.toLowerCase()), T = STROKES[c], i = AZ.indexOf(c), up = c < 'a';
  const line = `${up ? 'Big' : 'Small'} ${c.toUpperCase()}.`;
  $('stage').innerHTML = `<svg id="pad" viewBox="0 0 120 145" role="img" aria-label="描寫字母 ${c}">
    <path class="ln" d="M6 10H114M6 100H114" stroke="#bcd3e6" stroke-width=".8"/><path class="ln" d="M6 50H114" stroke="#bcd3e6" stroke-width=".8" stroke-dasharray="3 3"/>
    ${T.map(d => `<path class="ln" d="${d}" stroke="#ead9b8" stroke-width="17"/>`).join('')}${T.map(d => `<path class="ln" d="${d}" stroke="#a9794f" stroke-width="12" stroke-dasharray="2 6" style="stroke-linecap:butt"/>`).join('')}
    <g id="ink"></g><path class="ln" id="arrow" stroke="#e5383b" stroke-width="2.4"/><g id="eng"><circle r="10" fill="#e5383b" stroke="#fff" stroke-width="2"/><image href="img/rabbit.webp" x="-8" y="-8.5" width="16" height="16"/></g></svg>
    <div class="row"><button class="round" id="pl" aria-label="上一個字母">${LEFT}</button><button class="round" id="re" aria-label="重寫">${AGAIN}</button><button class="round" id="hear" aria-label="聽字母">${EAR}</button><button class="round" id="nl" aria-label="下一個字母">${RIGHT}</button></div><div class="say" id="msg">拖著小兔子，沿著軌道走</div>`;
  $('pl').onclick = () => trace(AZ[(i + 51) % 52]); $('nl').onclick = () => trace(AZ[(i + 1) % 52]); $('re').onclick = () => trace(c); $('hear').onclick = () => say(line);
  say(line);
  let k = 0, at = 0, len = 0, path, drag = false;
  const pad = $('pad'), NS = 'http://www.w3.org/2000/svg';
  const move = () => { const p = path.getPointAtLength(at), q = path.getPointAtLength(Math.min(len, at + 1)), o = path.getPointAtLength(Math.max(0, at - 1));
    $('eng').setAttribute('transform', `translate(${p.x} ${p.y})`); path.setAttribute('stroke-dasharray', at ? `${at} 999` : '0 999');
    const a = Math.atan2(q.y - o.y, q.x - o.x), X = p.x + 18 * Math.cos(a), Y = p.y + 18 * Math.sin(a), h = s => `${X - 6 * Math.cos(a + s)} ${Y - 6 * Math.sin(a + s)}`;
    $('arrow').setAttribute('d', at < len - 14 ? `M${h(.7)}L${X} ${Y}L${h(-.7)}` : ''); };
  const start = () => { path = document.createElementNS(NS, 'path'); path.setAttribute('class', 'ln'); path.setAttribute('d', T[k]); path.setAttribute('stroke', '#ff8c1a'); path.setAttribute('stroke-width', 13); $('ink').append(path); len = path.getTotalLength(); at = 0; move(); };
  const pt = e => { const m = pad.getScreenCTM(); return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }; };
  start();
  pad.onpointerdown = e => { const p = pt(e), q = path.getPointAtLength(at); drag = k < T.length && Math.hypot(p.x - q.x, p.y - q.y) < 22; if (drag) pad.setPointerCapture(e.pointerId); };
  pad.onpointerup = pad.onpointercancel = () => drag = false;
  pad.onpointermove = e => {
    if (!drag) return; const p = pt(e); let best = 1e9, to = at; // 只往前找一小段，不能跳過軌道
    for (let s = at; s <= Math.min(len, at + 26); s++) { const q = path.getPointAtLength(s), d = Math.hypot(p.x - q.x, p.y - q.y); if (d < best) { best = d; to = s; } }
    if (best > 17) return; at = to; if (at >= len - 4) at = len; move();
    if (at < len) return;
    drag = false; k++;
    if (k < T.length) { chime([660]); return start(); }
    $('eng').remove(); $('arrow').remove(); chime(WIN); S.letters[c] = (S.letters[c] || 0) + 1; count(); save();
    $('msg').innerHTML = word ? `<span style="width:44px">${pic(word[0])}</span>${c} is for ${tx(word[0])}` : `${c}　Great job!`;
    say(word ? `Great job! ${c.toUpperCase()} is for ${tx(word[0])}.` : 'Great job!');
  };
}

/* ---------- 爸媽專區 ---------- */
function parent() {
  hush(); leave++; W3?.off(); $('home').hidden = true; $('parent').hidden = false; stats();
}
function stats() {
  const ws = ALL.map(w => w[0]), k = ws.filter(known).length;
  $('kpi').innerHTML = [[k, `學會了，共 ${ALL.length} 個`], [ws.filter(w => !isNew(w) && !known(w)).length, '正在學'], [ws.filter(isDue).length, '今天要複習']].map(([n, l]) => `<div><b>${n}</b>${l}</div>`).join('');
  const weak = ALL.filter(w => S.words[w[0]]?.w && !known(w[0])).sort((a, b) => S.words[b[0]].w - S.words[a[0]].w).slice(0, 12);
  $('weak').innerHTML = weak.map(w => `<button data-w="${w[0]}">${tx(w[0])}　${w[1]}</button>`).join('') || '目前沒有。玩過之後，常錯的單字會出現在這裡，點一下可以聽發音。';
  $('bars').innerHTML = GROUPS.map(t => { const n = t.words.filter(w => known(w[0])).length; return `<div class="bar" style="--k:${t.color}"><span>${UNITS.includes(t) ? `課本 ${t.en}` : t.zh}</span><div><i style="width:${n / t.words.length * 100}%"></i></div><span>${n} / ${t.words.length}</span></div>`; }).join('') + '<p>同一個字在三個不同的複習日都答對，就算學會並得到貼紙，最快第 4 天。之後隔 4、7、14 天再複習；答錯會退一級，隔天再練，貼紙不會收回。</p>';
  const chips = (id, key, list) => $(id).innerHTML = list.map(([v, l]) => `<button data-k="${key}" data-v="${v}" aria-pressed="${P[key] === v}">${l}</button>`).join('');
  chips('setU', 'unit', [...UNITS.map(u => [u.no, u.en]), [0, '綜合主題']]);
  const u = UNITS.find(u => u.no === P.unit), left = u?.words.filter(w => isNew(w[0])).length;
  $('unitMsg').textContent = !u ? 'GO! 會從動物、食物等主題依序出新字。' : left ? `Unit 是 Let's Go 1 課本。GO! 只從 ${u.en} 出新字，還有 ${left} 個沒學過。到期的舊字照常複習。` : `${u.en} 的新字都學過了，GO! 只會複習。上到下一課時，在這裡改選就會出新字。`;
  chips('setN', 'fresh', [[2, '2 個'], [3, '3 個'], [5, '5 個']]); chips('setR', 'rate', [[.7, '慢'], [.85, '適中'], [1, '一般']]);
  if (want3) chips('setV', 'flat', [[0, '3D 小鎮'], [1, '2D 風景']]);
}
$('parent').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.w) say(tx(b.dataset.w));
  if (b.dataset.k) { P[b.dataset.k] = +b.dataset.v; try { localStorage.setItem(KEY + '-set', JSON.stringify(P)); } catch {} stats(); } };
$('toParent').onclick = parent; $('closeP').innerHTML = CLOSE; $('closeP').onclick = () => { home(); load3(); };
home(); load3();

/* ---------- 帳號功能：有就用，沒有也能玩 ---------- */
if (window.claude?.use) {
  claude.use('tts').then(t => tts = t).catch(() => {});
  (async () => {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    ref = db.doc(`data/users/${id}/progress`);
    ref.onSnapshot(snap => {
      if (snap.metadata?.fromCache) return;
      const before = JSON.stringify(S); if (snap.exists) merge(snap.data());
      if (!ready) { ready = true; dirty = Object.keys(S.words).length > 0 || Object.keys(S.letters).length > 0; later(); sync('學習紀錄會存到你的 Claude 帳號，換裝置登入同一個帳號也看得到。'); }
      if (JSON.stringify(S) !== before) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} if (!$('home').hidden) home(); if (!$('parent').hidden) stats(); }
    }, () => {});
  })().catch(() => {});
}
}

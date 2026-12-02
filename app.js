{
const C = window.SITE;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const norm = s => String(s ?? '').trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const LV = {pub: ['عام', 'globe', ''], stu: ['للطلاب', 'graduation-cap', 's'], mgr: ['للمدير', 'briefcase', 'm']};
const TYPE_IC = {'ملف': 'file-text', 'فيديو': 'play-circle', 'رابط': 'link', 'عرض': 'presentation', 'صورة': 'image', 'اختبار': 'clipboard-check', 'ملخص': 'align-right', 'تنبيه': 'megaphone'};
const badge = l => `<span class="badge ${LV[l][2]}"><i data-lucide="${LV[l][1]}"></i>${LV[l][0]}</span>`;

const S = {view: 'home', role: 'pub', rows: [], crit: 0, course: 0, ch: 0, ls: 0, tab: 'pub', topic: {}, loaded: false, error: ''};

/* ---------- CSV ---------- */
function parseCSV(t) {
  const out = []; let row = [], f = '', q = false;
  t = t.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); out.push(row); row = []; f = '' }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f); out.push(row) }
  const head = (out.shift() || []).map(h => h.trim());
  return out.filter(r => r.some(x => x.trim())).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}
async function loadSheet(url, tier) {
  const r = await fetch(url, {cache: 'no-store'});
  if (!r.ok) throw new Error('تعذر تحميل الجدول');
  return parseCSV(await r.text()).map((x, i) => ({
    tier, order: i,
    section: x['القسم'] || (tier === 'mgr' ? 'ملف الإنجاز' : ''),
    course: x['المقرر'] || '', chapter: x['الفصل'] || '', topic: x['الدرس أو الموضوع'] || '',
    crit: x['المعيار'] || '', type: x['النوع'] || 'ملف', title: x['العنوان'] || '',
    url: x['الرابط'] || '', note: x['ملاحظة'] || '', date: x['التاريخ'] || ''
  })).filter(x => x.title || x.note);
}

/* ---------- رموز الدخول ---------- */
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function unlock(code, blob) {
  if (!blob || !blob.data) throw new Error('none');
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.trim()), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({name: 'PBKDF2', salt: b64(blob.salt), iterations: 150000, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({name: 'AES-GCM', iv: b64(blob.iv)}, key, b64(blob.data));
  return JSON.parse(new TextDecoder().decode(plain));
}
async function tryCode(code) {
  for (const role of ['mgr', 'stu']) {
    try { const urls = await unlock(code, C.protected[role]); return {role, urls} } catch (e) {}
  }
  return null;
}
async function loadAll() {
  S.loaded = false; S.error = '';
  try {
    let rows = await loadSheet(C.publicSheet, 'pub');
    let saved = null; try { saved = localStorage.getItem('code') } catch (e) {}
    S.role = 'pub';
    if (saved) {
      const r = await tryCode(saved);
      if (r) {
        S.role = r.role;
        if (r.urls.students) rows = rows.concat(await loadSheet(r.urls.students, 'stu'));
        if (r.urls.manager) rows = rows.concat(await loadSheet(r.urls.manager, 'mgr'));
      }
    }
    S.rows = rows;
  } catch (e) { S.error = 'تعذر تحميل المحتوى. تأكد من الاتصال ثم أعد تحميل الصفحة.' }
  S.loaded = true; render();
}

/* ---------- أدوات ---------- */
const can = need => need === 'pub' || S.role === 'mgr' || S.role === need;
const uniq = a => [...new Set(a.filter(Boolean))];
const sectionsAll = () => {
  const known = C.sections.map(s => s.name);
  const extra = uniq(S.rows.map(r => r.section)).filter(n => !known.includes(n) && n !== 'تنبيهات')
    .map(n => ({name: n, icon: 'layers', tier: S.rows.find(r => r.section === n).tier, desc: ''}));
  return C.sections.concat(extra);
};
const secByName = n => sectionsAll().find(s => s.name === n);
const viewSec = () => sectionsAll().find(s => s.name === S.view);
function embedUrl(u) {
  let m;
  if ((m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/))) return 'https://www.youtube.com/embed/' + m[1];
  if ((m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/))) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
  if ((m = u.match(/docs\.google\.com\/(document|presentation|spreadsheets)\/d\/([\w-]+)/))) return `https://docs.google.com/${m[1]}/d/${m[2]}/preview`;
  if (/docs\.google\.com\/forms\//.test(u)) return u.replace(/\/viewform.*$/, '/viewform?embedded=true');
  return '';
}
const safeUrl = u => /^https?:\/\//i.test(u) ? u : '';
const card = (r, i) => `<button class="file" data-open="${i}"><div class="fi"><i data-lucide="${TYPE_IC[r.type] || 'file'}"></i></div><div><b>${esc(r.title)}</b><small>${esc(r.type)}${r.date ? ' · ' + esc(r.date) : ''}</small></div></button>`;
function items(list) {
  const texts = list.filter(r => r.type === 'ملخص' && !r.url);
  const files = list.filter(r => !(r.type === 'ملخص' && !r.url));
  return texts.map(r => `<div class="text"><b>${esc(r.title)}</b>${r.note ? '\n' + esc(r.note) : ''}</div>`).join('') +
    (files.length ? `<div class="res">${files.map(r => card(r, S.rows.indexOf(r))).join('')}</div>` : '');
}
const empty = t => `<div class="empty"><i data-lucide="inbox"></i><div>${t || 'لم يُضف محتوى هنا بعد.'}</div></div>`;
function locked(need) {
  const who = need === 'stu' ? 'طلاب المعلم' : 'المدير المباشر';
  return `<div class="locked"><div><div class="ic" style="margin:0 auto 10px"><i data-lucide="lock"></i></div>
  <h2>هذا القسم خاص بـ${who}</h2><p>أدخل رمز الدخول الذي أعطاك إياه المعلم.</p>
  <button class="btn" data-act="login"><i data-lucide="log-in"></i>تسجيل الدخول</button></div></div>`;
}

/* ---------- الصفحات ---------- */
const V = {
home() {
  const secs = sectionsAll().filter(s => s.name !== 'عن المعلم');
  const tiles = secs.map(s => `<button class="tile" data-go="${esc(s.name)}">${badge(s.tier)}<div class="ic big"><i data-lucide="${can(s.tier) ? s.icon : 'lock'}"></i></div><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p></button>`).join('');
  const vis = S.rows.filter(r => can(r.tier) && r.section !== 'تنبيهات' && r.tier !== 'mgr');
  const latest = vis.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.order - a.order).slice(0, 5);
  const notes = S.rows.filter(r => r.section === 'تنبيهات');
  const lessons = uniq(S.rows.filter(r => r.section === 'المقررات').map(r => r.course + '|' + r.topic)).length;
  return `<div class="hero"><div><h2>أهلاً بك في موقع مادة الفيزياء</h2><p>كل أقسام الموقع أمامك في صفحة واحدة. اختر القسم الذي تريده.</p></div>
  <div class="stats"><div class="stat"><b>${ar(C.courses.length)}</b><span>مقررات</span></div><div class="stat"><b>${ar(lessons)}</b><span>درساً</span></div><div class="stat"><b>${ar(vis.length)}</b><span>ملفاً ومقطعاً</span></div></div></div>
  <div class="tiles">${tiles}</div>
  <div class="row2"><div class="panel"><h3><i data-lucide="sparkles"></i>أحدث ما أُضيف</h3>${latest.length ? `<ul class="list">${latest.map(r => `<li><i data-lucide="${TYPE_IC[r.type] || 'file'}"></i>${esc(r.title)} ${badge(r.tier)}<span class="when">${esc(r.section)}</span></li>`).join('')}</ul>` : empty()}</div>
  <div class="panel"><h3><i data-lucide="megaphone"></i>تنبيهات</h3>${notes.length ? `<ul class="list">${notes.map(r => `<li><i data-lucide="calendar"></i>${esc(r.title)}${r.date ? `<span class="when">${esc(r.date)}</span>` : ''}</li>`).join('')}</ul>` : empty('لا توجد تنبيهات.')}</div></div>`;
},
'المقررات'() {
  const all = S.rows.filter(r => r.section === 'المقررات' && can(r.tier));
  const cname = C.courses[S.course];
  const mine = all.filter(r => norm(r.course) === norm(cname));
  const chs = uniq(mine.map(r => r.chapter));
  if (S.ch >= chs.length) S.ch = 0;
  const inCh = mine.filter(r => r.chapter === chs[S.ch]);
  const ls = uniq(inCh.map(r => r.topic));
  if (S.ls >= ls.length) S.ls = 0;
  const lesson = ls[S.ls];
  const inL = inCh.filter(r => r.topic === lesson);
  const chips = C.courses.map((x, i) => `<button class="chip ${i === S.course ? 'on' : ''}" data-course="${i}">${esc(x)}</button>`).join('');
  if (!chs.length) return `<div class="chips">${chips}</div><div class="panel">${empty('لم يُضف محتوى لهذا المقرر بعد.')}</div>`;
  const chL = chs.map((x, i) => `<button class="item ${i === S.ch ? 'on' : ''}" data-ch="${i}"><span class="n">${ar(i + 1)}</span>${esc(x)}</button>`).join('');
  const lsL = ls.map((x, i) => `<button class="item ${i === S.ls ? 'on' : ''}" data-ls="${i}"><i data-lucide="${i === S.ls ? 'book-open-check' : 'book'}"></i>${esc(x || 'محتوى الفصل')}</button>`).join('');
  const hasStu = C.protected.stu && C.protected.stu.data;
  const tabs = [['pub', 'محتوى الدرس', 'book-open', 'pub']].concat(hasStu ? [['stu', 'للطلاب', 'graduation-cap', 'stu']] : []);
  const tb = tabs.map(([k, l, ic, need]) => `<button class="${S.tab === k ? 'on' : ''}" data-tab="${k}"><i data-lucide="${can(need) ? ic : 'lock'}"></i>${l}</button>`).join('');
  const body = S.tab === 'stu' ? (can('stu') ? (items(inL.filter(r => r.tier !== 'pub')) || empty()) : locked('stu')) : (items(inL.filter(r => r.tier === 'pub')) || empty());
  return `<div class="chips">${chips}</div><div class="browser">
  <div class="col"><h4>الفصول</h4>${chL}</div>
  <div class="col lessons"><h4>دروس «${esc(chs[S.ch])}»</h4>${lsL}</div>
  <div class="col content" style="padding:16px 18px"><h2 style="font-size:20px">${esc(lesson || chs[S.ch])}</h2>
  <div class="crumb">${esc(cname)} · ${esc(chs[S.ch])}</div><div class="tabs">${tb}</div>${body}</div></div>`;
},
'ملف الإنجاز'() {
  if (!can('mgr')) return locked('mgr');
  const ev = S.rows.filter(r => r.tier === 'mgr' && r.section === 'ملف الإنجاز');
  const of = i => ev.filter(r => parseInt(norm(r.crit)) === i + 1);
  const done = C.criteria.filter((x, i) => of(i).length).length;
  const list = C.criteria.map((x, i) => { const n = of(i).length; return `<button class="item ${i === S.crit ? 'on' : ''}" data-crit="${i}"><span class="n">${ar(i + 1)}</span><span style="flex:1">${esc(x[0])}</span><span class="badge ${n ? '' : 'm'}">${n ? ar(n) : 'لا يوجد'}</span></button>` }).join('');
  const c = C.criteria[S.crit], mine = of(S.crit);
  return `<div class="port"><div class="col"><h4>معايير التقييم · مكتمل ${ar(done)} من ${ar(C.criteria.length)}</h4>${list}</div>
  <div class="col" style="padding:16px 18px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h2 style="font-size:20px">${ar(S.crit + 1)}. ${esc(c[0])}</h2>${badge('mgr')}</div>
  <p class="crumb" style="margin:6px 0 4px">شواهد مقترحة لهذا المعيار:</p><div class="chips" style="margin-bottom:6px">${c[1].split('،').map(s => `<span class="badge s">${esc(s.trim())}</span>`).join('')}</div>
  <h4 style="margin:10px 0 8px;font-size:15px">الشواهد</h4>${items(mine) || empty('لا توجد شواهد لهذا المعيار بعد.')}</div></div>`;
},
'عن المعلم'() {
  const rows = S.rows.filter(r => r.section === 'عن المعلم' && can(r.tier));
  return `<div class="panel"><h3><i data-lucide="user-round"></i>عن المعلم</h3>${rows.length ? `<ul class="list">${rows.map(r => `<li><i data-lucide="${r.url ? 'link' : 'check'}"></i><div><b style="font-weight:600">${esc(r.title)}</b>${r.note ? `<div class="crumb">${esc(r.note)}</div>` : ''}</div>${safeUrl(r.url) ? `<a class="when" href="${esc(r.url)}" target="_blank" rel="noopener">فتح</a>` : ''}</li>`).join('')}</ul>` : empty()}</div>`;
},
generic(sec) {
  if (!can(sec.tier)) return locked(sec.tier);
  const rows = S.rows.filter(r => r.section === sec.name && can(r.tier));
  if (!rows.length) return `<div class="panel">${empty()}</div>`;
  const topics = uniq(rows.map(r => r.topic || 'عام'));
  let t = S.topic[sec.name] || 0; if (t >= topics.length) t = 0;
  const list = topics.map((x, i) => `<button class="item ${i === t ? 'on' : ''}" data-topic="${i}"><i data-lucide="${sec.icon}"></i>${esc(x)}<span class="badge s" style="margin-right:auto">${ar(rows.filter(r => (r.topic || 'عام') === x).length)}</span></button>`).join('');
  return `<div class="gen"><div class="col"><h4>${esc(sec.name)}</h4>${list}</div>
  <div class="col" style="padding:16px 18px"><div style="display:flex;gap:10px;align-items:center;margin-bottom:12px"><h2 style="font-size:20px">${esc(topics[t])}</h2>${badge(sec.tier)}</div>${items(rows.filter(r => (r.topic || 'عام') === topics[t]))}</div></div>`;
}
};

/* ---------- العرض ---------- */
function render() {
  $('brand').textContent = C.brand; $('brand2').textContent = C.brandSub;
  const secs = sectionsAll();
  const nav = [{name: 'home', label: 'الرئيسية', icon: 'layout-dashboard', tier: 'pub'}].concat(secs.map(s => ({...s, label: s.name})));
  const rail = $('rail'); rail.querySelectorAll('.nav,.foot').forEach(n => n.remove());
  rail.insertAdjacentHTML('beforeend', nav.map(n => `<button class="nav ${S.view === n.name ? 'on' : ''}" data-go="${esc(n.name)}"><i data-lucide="${can(n.tier) ? n.icon : 'lock'}"></i>${esc(n.label)}${n.tier !== 'pub' ? `<span class="tag">${LV[n.tier][0]}</span>` : ''}</button>`).join(''));
  const sec = viewSec();
  if (S.view !== 'home' && !sec) S.view = 'home';
  $('ttl').textContent = S.view === 'home' ? 'الرئيسية' : S.view;
  $('crumb').textContent = S.view === 'المقررات' ? 'اختر المقرر ثم الفصل ثم الدرس' : ({pub: 'مرئي للجميع', stu: 'للطلاب فقط', mgr: 'للمدير المباشر فقط'})[sec ? sec.tier : 'pub'];
  $('who').innerHTML = S.role === 'pub'
    ? `<button class="btn" data-act="login"><i data-lucide="log-in"></i>دخول الطلاب والمدير</button>`
    : `${badge(S.role)}<button class="btn ghost" data-act="logout"><i data-lucide="log-out"></i>خروج</button>`;
  const main = $('main');
  if (!S.loaded) main.innerHTML = '<div class="loading">جارٍ تحميل المحتوى...</div>';
  else if (S.error) main.innerHTML = `<div class="locked"><div><h2>${esc(S.error)}</h2></div></div>`;
  else main.innerHTML = S.view === 'home' ? V.home() : (V[S.view] ? V[S.view]() : V.generic(sec));
  main.scrollTop = 0;
  if (window.lucide) lucide.createIcons();
}
function modal(html) { $('modal').innerHTML = html ? `<div class="modal" data-act="close">${html}</div>` : ''; if (window.lucide) lucide.createIcons() }
function openItem(r) {
  const u = safeUrl(r.url), em = u && embedUrl(u);
  if (!u) { modal(`<div class="box"><h2>${esc(r.title)}</h2><p class="text">${esc(r.note)}</p><button class="btn ghost" data-act="close">إغلاق</button></div>`); return }
  if (!em) { window.open(u, '_blank', 'noopener'); return }
  modal(`<div class="box viewer"><div class="vhead"><h2>${esc(r.title)}</h2><a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener"><i data-lucide="external-link"></i>فتح في نافذة جديدة</a><button class="btn ghost" data-act="close"><i data-lucide="x"></i>إغلاق</button></div>${r.note ? `<div class="crumb">${esc(r.note)}</div>` : ''}<iframe src="${esc(em)}" allow="fullscreen; encrypted-media" allowfullscreen></iframe></div>`);
}
function loginBox() {
  modal(`<form class="box" id="lf"><h2>تسجيل الدخول</h2><p class="crumb">أدخل رمز الدخول الذي أعطاك إياه المعلم.</p>
  <div class="form" style="margin-top:12px"><input id="code" type="password" autocomplete="off" placeholder="رمز الدخول"><div class="err" id="lerr"></div>
  <div style="display:flex;gap:8px"><button class="btn"><i data-lucide="log-in"></i>دخول</button><button type="button" class="btn ghost" data-act="close">إلغاء</button></div></div></form>`);
  setTimeout(() => $('code') && $('code').focus(), 50);
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'lf') return; e.preventDefault();
  const code = $('code').value; $('lerr').textContent = 'جارٍ التحقق...';
  const r = await tryCode(code);
  if (!r) { $('lerr').textContent = 'الرمز غير صحيح.'; return }
  try { localStorage.setItem('code', code) } catch (err) {}
  modal(''); render(); await loadAll();
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-go],[data-course],[data-ch],[data-ls],[data-tab],[data-crit],[data-topic],[data-open]');
  if (!t) return; const d = t.dataset;
  if (d.act === 'close') { if (e.target === t || t.tagName === 'BUTTON') modal(''); return }
  if (d.act === 'login') return loginBox();
  if (d.act === 'logout') { try { localStorage.removeItem('code') } catch (err) {} S.rows = S.rows.filter(r => r.tier === 'pub'); S.role = 'pub'; return render() }
  if (d.go) { S.view = d.go; history.replaceState(null, '', d.go === 'home' ? location.pathname : '#' + encodeURIComponent(d.go)) }
  else if (d.course) { S.course = +d.course; S.ch = 0; S.ls = 0 }
  else if (d.ch) { S.ch = +d.ch; S.ls = 0 }
  else if (d.ls) S.ls = +d.ls;
  else if (d.tab) S.tab = d.tab;
  else if (d.crit) S.crit = +d.crit;
  else if (d.topic) S.topic[S.view] = +d.topic;
  else if (d.open) return openItem(S.rows[+d.open]);
  render();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal('') });
const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); S.view = h || 'home' };
window.addEventListener('hashchange', () => { fromHash(); render() });
fromHash(); render(); loadAll();
}

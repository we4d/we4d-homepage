/* ============================================================
   WE4D 홈페이지 — 동작 스크립트
   ------------------------------------------------------------
   보통은 이 파일을 건드릴 필요가 없습니다. 내용 수정은 js/content.js 에서.
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* 관리 페이지(admin.html) 미리보기: index.html?preview=draft 로 열면 브라우저에 임시 저장된 초안을 대신 보여줌 */
const isPreview = /preview=draft/.test(location.search);
(function () {
  if (!isPreview) return;
  let draft = null; try { draft = JSON.parse(localStorage.getItem('we4d_draft') || 'null'); } catch (_) {}
  if (!draft) return;
  const replace = (target, src) => { if (Array.isArray(target)) { target.length = 0; target.push(...src); } else { Object.keys(target).forEach(k => delete target[k]); Object.assign(target, src); } };
  const G = { SITE, DIRECTOR, STEPS, INST_CATS, INSTRUCTORS, LESSONS, NOTICES, EVENTS, HOLIDAYS, FAQ, AGENCIES };
  if (typeof POPUPS !== 'undefined') G.POPUPS = POPUPS;
  Object.keys(G).forEach(k => { if (draft[k] !== undefined) replace(G[k], draft[k]); });
  window.__draft = draft;
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:50%;top:80px;transform:translateX(-50%);z-index:999;background:#121212;color:#fff;padding:8px 16px;border-radius:999px;font-size:13px;font-weight:700;box-shadow:0 10px 30px -10px rgba(0,0,0,.6)';
  bar.textContent = '미리보기 — 아직 저장되지 않은 초안입니다';
  document.body.appendChild(bar);
})();
const FIG = '<svg viewBox="0 0 200 240" fill="none" aria-hidden="true"><ellipse cx="100" cy="70" rx="42" ry="50" fill="#fff"/><path d="M20 240c0-60 36-96 80-96s80 36 80 96" fill="#fff"/></svg>';
const TODAY = SITE.demoToday ? new Date(SITE.demoToday + 'T00:00:00') : new Date();
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const evClass = { agency: '', we4d: 'paper', online: 'blue', show: 'red' };
const evLabel = { agency: '방문 오디션', we4d: 'WE4D 행사', online: '온라인 · 마감', show: '공연 · 쇼케이스' };
const evBadge = { agency: 'badge-lilac', we4d: 'badge-ink', online: 'badge-blue', show: 'badge-red' };
const dateOf = e => new Date(e.y, e.m - 1, e.d);

/* ============================================================
   0. content.js 의 값을 화면에 채우기  (data-site="키" 요소)
   ============================================================ */
function get(obj, path) { return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj); }
$$('[data-site]').forEach(el => { const v = get(SITE, el.dataset.site); if (v != null) el.innerHTML = v; });
$$('[data-site-href]').forEach(el => { const v = get(SITE, el.dataset.siteHref); if (v) el.href = v; });
$$('[data-dir]').forEach(el => { const v = get(DIRECTOR, el.dataset.dir); if (v != null) el.innerHTML = v; });

/* 글씨 크기 설정 (content.js → SITE.design) → CSS 변수 */
(function () {
  const d = SITE.design || {};
  const map = { heroTitle: 'hero', heroAccent: 'hero-accent', heroEyebrow: 'hero-eyebrow', band: 'band', bandSub: 'band-sub', sectionTitle: 'h2', sectionLabel: 'label', pillarTitle: 'pillar', cardTitle: 'card', lead: 'lead', body: 'body' };
  Object.keys(map).forEach(k => document.documentElement.style.setProperty('--sc-' + map[k], String((Number(d[k]) || 100) / 100)));
})();

/* 히어로 */
(function () {
  const v = $('#heroVideo');
  document.documentElement.style.setProperty('--hero-tint', SITE.hero.tint || 'transparent');
  // 영상 밝기(100 = 원본) · 어둡게 정도(0 = 그라데이션 없음, 100 = 최대) — 관리자 페이지 슬라이더
  document.documentElement.style.setProperty('--hero-bright', String((Number(SITE.hero.brightness) || 105) / 100));
  document.documentElement.style.setProperty('--hero-shade', String((SITE.hero.shade == null ? 100 : Number(SITE.hero.shade)) / 100));
  document.documentElement.style.setProperty('--hero-gray', String((SITE.hero.gray == null ? 100 : Number(SITE.hero.gray)) / 100));   // 흑백 정도(0 = 원본 컬러)
  document.documentElement.style.setProperty('--hero-sat', String((Number(SITE.hero.sat) || 100) / 100));   // 색 진하기
  if (SITE.hero.ctaColor) document.documentElement.style.setProperty('--hero-cta', SITE.hero.ctaColor);
  if (SITE.hero.ctaText) document.documentElement.style.setProperty('--hero-cta-text', SITE.hero.ctaText);
  if (SITE.logoSize) document.documentElement.style.setProperty('--logo-h', SITE.logoSize + 'px');   // 상단 메뉴 로고 높이
  if (SITE.taglineSize) document.documentElement.style.setProperty('--tagline-fs', SITE.taglineSize + 'px');   // 로고 옆 글씨 크기
  // 글씨 색 (관리자 페이지 · 비우면 기본색)
  Object.entries(SITE.colors || {}).forEach(([k, c]) => { if (c) { document.documentElement.style.setProperty('--c-' + k, c); document.documentElement.setAttribute('data-c-' + k, '1'); } });
  if (SITE.hero.video) {
    v.src = SITE.hero.video;
    if (SITE.hero.poster) v.poster = SITE.hero.poster;
    v.addEventListener('loadeddata', () => v.classList.add('ready'));
    v.addEventListener('error', () => v.remove());   // 영상 파일이 없으면 애니메이션 배경만 표시
    v.play && v.play().catch(() => {});
  } else v.remove();
  $('#heroStats').innerHTML = SITE.hero.stats.map((s, i) => `<div><b data-p='["SITE","hero","stats",${i},"n"]'>${s.n}${s.unit ? `<small>${s.unit}</small>` : ''}</b><span data-p='["SITE","hero","stats",${i},"label"]'>${s.label}</span></div>`).join('');
})();

/* 페이지별 배너 사진 (content.js → SITE.banners · 사진을 비우면 원래대로 글만 나옴) */
(function () {
  const B = SITE.banners || {};
  $$('[data-banner]').forEach(sec => {
    const b = B[sec.dataset.banner];
    if (!b) return;
    sec.style.setProperty('--bn-ts', String((Number(b.ts) || 100) / 100));   // 페이지 제목 크기
    if (!b.banner) return;
    sec.classList.add('has-banner');
    // 경로를 절대 주소로 바꿔 둠 (CSS 변수는 style.css 위치 기준으로 해석되기 때문)
    sec.style.setProperty('--bn-img', "url('" + new URL(b.banner, location.href).href + "')");
    sec.style.setProperty('--bn-h', (Number(b.bh) || 46) + 'vh');
    sec.style.setProperty('--bn-dim', String((b.dim == null ? 60 : Number(b.dim)) / 100));
  });
})();

/* 히어로 배경 캔버스 (영상이 없거나 로딩 전 · 블러 퍼플) */
(function () {
  const c = $('#heroCanvas'), ctx = c.getContext('2d'); let w, h, t = 0;
  const blobs = [{ x: .3, y: .4, r: .45, c: '90,90,96' }, { x: .75, y: .6, r: .4, c: '235,232,226' }, { x: .55, y: .2, r: .35, c: '120,120,128' }];
  function size() { w = c.width = innerWidth * .5; h = c.height = innerHeight * .5; }
  function draw() {
    t += .004; ctx.fillStyle = '#0A0A0A'; ctx.fillRect(0, 0, w, h);
    blobs.forEach((b, i) => {
      const x = (b.x + Math.sin(t * 1.3 + i) * .12) * w, y = (b.y + Math.cos(t + i * 2) * .12) * h, r = b.r * Math.max(w, h);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${b.c},.55)`); g.addColorStop(1, `rgba(${b.c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(draw);
  }
  size(); draw(); addEventListener('resize', size);
})();

/* ============================================================
   1. 라우터 (해시 → 페이지 전환)
   ============================================================ */
const PAGES = ['home', 'about', 'instructors', 'lessons', 'events', 'location', 'consult'];
function route() {
  const raw = location.hash.replace('#', '') || 'home';
  const [pg, sub] = raw.split('/');
  const name = PAGES.includes(pg) ? pg : 'home';
  $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + name));
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === name));
  $('#mnav').classList.remove('open'); $('#burger').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (name === 'lessons' && sub && LESSONS[sub]) setLessonTab(sub);
  if (name === 'instructors' && sub) setInstTab(sub);
  updateGnb();
}
window.addEventListener('hashchange', route);
function updateGnb() { const home = $('#page-home').classList.contains('active'); $('#gnb').classList.toggle('solid', !home || window.scrollY > 40); }
window.addEventListener('scroll', updateGnb, { passive: true });
$('#burger').addEventListener('click', e => { const o = $('#mnav').classList.toggle('open'); e.currentTarget.classList.toggle('open', o); e.currentTarget.setAttribute('aria-expanded', o); });

/* 히어로 영역 클릭 → 상담 */
const hero = $('#hero');
hero.addEventListener('click', e => { if (e.target.closest('a,button')) return; location.hash = 'consult'; });
hero.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = 'consult'; } });

/* ============================================================
   2. 홈 — 로고 티커 · 다가오는 오디션
   ============================================================ */
$('#ticker').innerHTML = [...AGENCIES, ...AGENCIES].map((a, i) => { const j = i % AGENCIES.length; return a.img ? `<span class="lg" title="${a.n}"><img src="${a.img}" alt="${a.n}" style="height:${a.h || 36}px" loading="lazy" data-p='["AGENCIES",${j},"img"]'></span>` : `<span class="lg ${a.s || ''}" data-p='["AGENCIES",${j},"n"]'>${a.n}</span>`; }).join('');
function renderUpList() {
  const up = EVENTS.map((e, i) => [e, i]).filter(([e]) => e.type === 'agency' && dateOf(e) >= TODAY).sort((a, b) => dateOf(a[0]) - dateOf(b[0])).slice(0, 4);
  $('#upList').innerHTML = up.map(([e, i]) => `<div class="up" data-item='["EVENTS",${i}]'><div class="date"><b>${String(e.d).padStart(2, '0')}</b>${MONTHS[e.m - 1].slice(0, 3).toUpperCase()} ${e.y}</div><div><h4 data-p='["EVENTS",${i},"t"]'>${e.t}</h4><p data-p='["EVENTS",${i},"note"]'>${e.note}</p></div></div>`).join('');
}
renderUpList();

/* ============================================================
   3. WE4D — 원장 사진 · 약력 · SYSTEM 6단계
   ============================================================ */
(function () {
  const setPhoto = (el, src, path) => { if (!el) return; if (path) el.dataset.bg = JSON.stringify(path); if (!src) return; const img = new Image(); img.onload = () => { el.style.backgroundImage = `url("${src}")`; el.classList.add('has-photo'); }; img.src = src; };
  setPhoto($('#dirPhoto'), DIRECTOR.photo, ['DIRECTOR', 'photo']);
  setPhoto($('#dirScene'), DIRECTOR.scenePhoto, ['DIRECTOR', 'scenePhoto']);   // (현장 사진 카드는 현재 사용 안 함)
  setPhoto($('#sysBanner'), (window.__draft && window.__draft.SYSTEM_BANNER !== undefined) ? window.__draft.SYSTEM_BANNER : SYSTEM_BANNER, ['SYSTEM_BANNER']);
  $('#dirParas').innerHTML = DIRECTOR.paragraphs.map((p, i) => `<p class="lead" data-p='["DIRECTOR","paragraphs",${i}]'>${p}</p>`).join('');
  const careerEl = $('#dirCareer');
  if (DIRECTOR.career && DIRECTOR.career.length) careerEl.innerHTML = DIRECTOR.career.map((c, i) => `<li data-item='["DIRECTOR","career",${i}]'><span data-p='["DIRECTOR","career",${i},0]'>${c[0]}</span><span class="t" data-p='["DIRECTOR","career",${i},1]'>${c[1]}</span></li>`).join('');
  else careerEl.remove();
  if ($('#fourdGrid') && SITE.fourd) $('#fourdGrid').innerHTML = SITE.fourd.items.map((d, i) => `<div class="fd" data-item='["SITE","fourd","items",${i}]'><span class="fd-n">0${i + 1}</span><div class="fd-en d" data-p='["SITE","fourd","items",${i},0]'>${d[0]}</div><div class="fd-kr" data-p='["SITE","fourd","items",${i},1]'>${d[1]}</div><p data-p='["SITE","fourd","items",${i},2]'>${d[2]}</p></div>`).join('');
  if ($('#steps')) $('#steps').innerHTML = STEPS.map((s, i) => `<li data-item='["STEPS",${i}]'><span class="n">0${i + 1}</span><div><h3 data-p='["STEPS",${i},"t"]'>${s.t}</h3><p data-p='["STEPS",${i},"d"]'>${s.d}</p></div><span class="tag" data-p='["STEPS",${i},"tag"]'>${s.tag}</span></li>`).join('');
})();

/* ============================================================
   4. 강사진 — 섹션별 캐러셀 + 프로필 모달
   ============================================================ */
const isLead = i => i.role && i.role !== 'TRAINER';   // TRAINER 외의 직책은 강조 색으로
function profPic(i, cls) { const j = INSTRUCTORS.indexOf(i); return `<div class="${cls}" style="--c1:${i.c1 || '#1C1C1E'};--c2:${i.c2 || '#0E0E0F'}">${i.photo ? `<img src="${i.photo}" alt="${i.kr}" data-p='["INSTRUCTORS",${j},"photo"]'>` : `<span data-p='["INSTRUCTORS",${j},"photo"]'>${FIG}</span>`}`; }
function profCard(i) {
  const idx = INSTRUCTORS.indexOf(i);
  return `<button class="prof" data-inst="${idx}" data-item='["INSTRUCTORS",${idx}]'>${profPic(i, 'pic')}<span class="badge ${isLead(i) ? 'badge-lilac' : 'badge-line'} role" data-p='["INSTRUCTORS",${idx},"role"]'>${i.role}</span></div><div class="meta"><span class="d" data-p='["INSTRUCTORS",${idx},"en"]'>${i.en}</span><b data-p='["INSTRUCTORS",${idx},"kr"]'>${i.kr}</b><span class="${isLead(i) ? 'dir' : ''}" data-p='["INSTRUCTORS",${idx},"title"]'>${i.title || i.role}</span></div></button>`;
}
$('#instTabs').innerHTML = INST_CATS.map((c, i) => `<button class="${i ? '' : 'on'}" data-cat="${c.k}" role="tab"><span data-p='["INST_CATS",${i},"tab"]'>${c.tab}</span> <span class="mono" style="font-size:11px;opacity:.7">${c.en.toUpperCase()}</span></button>`).join('');
$('#instSections').innerHTML = INST_CATS.map((c, ci) => {
  const list = INSTRUCTORS.filter(i => i.cat === c.k);
  return `<div class="iset" id="inst-${c.k}">
  <div class="ihead"><div><h2 class="d" data-p='["INST_CATS",${ci},"en"]'>${c.en}</h2><p data-p='["INST_CATS",${ci},"kr"]'>${c.kr}</p></div><span class="cnt">${list.length} ${c.k === 'advisor' ? 'ADVISOR' : 'TRAINERS'}</span></div>
  <div class="carousel"><button class="arrow prev" aria-label="이전"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 5l-7 7 7 7"/></svg></button><div class="igrid">${list.map(profCard).join('')}</div><button class="arrow next" aria-label="다음"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 5l7 7-7 7"/></svg></button></div>
</div>`;
}).join('');
$$('.carousel').forEach(c => {
  const g = $('.igrid', c), prev = $('.prev', c), next = $('.next', c);
  const step = () => (g.firstElementChild ? g.firstElementChild.getBoundingClientRect().width : 240) + 22;
  const upd = () => { prev.disabled = g.scrollLeft <= 2; next.disabled = g.scrollLeft + g.clientWidth >= g.scrollWidth - 2; };
  prev.onclick = () => g.scrollBy({ left: -step(), behavior: 'smooth' }); next.onclick = () => g.scrollBy({ left: step(), behavior: 'smooth' });
  g.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  // 강사진 페이지는 처음에 숨어 있어 폭이 0 → 화살표가 꺼진 채로 남는다. 보이거나 선생님이 늘면 다시 계산.
  new ResizeObserver(upd).observe(g); new MutationObserver(upd).observe(g, { childList: true });
});
function setInstTab(cat) {
  if (!INST_CATS.some(c => c.k === cat)) cat = INST_CATS[0].k;
  $$('#instTabs button').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
  $('#inst-' + cat).scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('#instTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setInstTab(b.dataset.cat); });
document.addEventListener('click', e => {
  const p = e.target.closest('[data-inst]'); if (!p) return;
  const i = INSTRUCTORS[+p.dataset.inst];
  const j = +p.dataset.inst;
  const career = (i.career && i.career.length) ? i.career.map((c, ci) => { const m = c.match(/^(\S+)\s(.*)$/); return `<li data-item='["INSTRUCTORS",${j},"career",${ci}]'><span>${m ? m[1] : ''}</span><span class="t" data-p='["INSTRUCTORS",${j},"career",${ci}]' data-prefix="${m ? m[1] : ''}">${m ? m[2] : c}</span></li>`; }).join('') : `<li data-item='["INSTRUCTORS",${j},"career",0]'><span></span><span class="t" style="color:var(--mute)" data-p='["INSTRUCTORS",${j},"career",0]'>소개 준비 중입니다.</span></li>`;
  $('#instModalBody').innerHTML = `${profPic(i, 'pic')}</div><div class="body"><span class="badge ${isLead(i) ? 'badge-lilac' : 'badge-ink'}" data-p='["INSTRUCTORS",${j},"role"]'>${i.role}</span><div class="d" data-p='["INSTRUCTORS",${j},"en"]'>${i.en}</div><div class="kr"><span data-p='["INSTRUCTORS",${j},"kr"]'>${i.kr}</span>${i.title ? ` · <span data-p='["INSTRUCTORS",${j},"title"]'>${i.title}</span>` : ''}</div>${i.q ? `<p class="quote" data-p='["INSTRUCTORS",${j},"q"]'>${i.q}</p>` : ''}<h4>Career</h4><ul class="career">${career}</ul><h4>Focus</h4><p style="font-size:15px" data-p='["INSTRUCTORS",${j},"focus"]'>${i.focus || '—'}</p></div>`;
  openModal('#instModal');
});

/* ============================================================
   5. 레슨 안내 — 탭 · 취미 칩
   ============================================================ */
function lessonCards(d, base) {
  const P = (...k) => `data-p='${JSON.stringify(base.concat(k))}'`, IT = (...k) => `data-item='${JSON.stringify(base.concat(k))}'`;
  const perks = d.perks || [];
  // 내용이 없으면 아예 보이지 않게
  if (!perks.length) return '';
  return `<div class="lcards">
    <div class="lcard"><div class="head"><h3>수강 혜택</h3><span class="d">Benefits</span></div><ul>${perks.map((p, i) => `<li ${IT('perks', i)} ${P('perks', i)}>${p}</li>`).join('')}</ul></div>
  </div>`;
}
/* 클래스 카드 — 사진 자리 · 구성 · 소개글 (content.js → LESSONS.<과정>.classes) */
function classCards(list, k) {
  if (!list || !list.length) return '';
  return `<div class="lcl">${list.map((c, i) => {
    const P = (...p) => `data-p='${JSON.stringify(['LESSONS', k, 'classes', i].concat(p))}'`;
    return `<div class="lcl-card${c.vip ? ' lcl-vip' : ''}" data-item='["LESSONS","${k}","classes",${i}]'>
      <div class="lcl-head"><h3 ${P('name')}>${c.name}</h3><span class="lcl-en" ${P('en')}>${c.en || ''}</span></div>
      ${c.items ? `<p class="lcl-items" ${P('items')}>${c.items}</p>` : ''}
      <p class="lcl-desc" ${P('desc')}>${c.desc}</p>
    </div>`;
  }).join('')}</div>`;
}

$('#lessonPanes').innerHTML = Object.entries(LESSONS).map(([k, d], idx) => {
  const subKeys = d.sub ? Object.keys(d.sub) : null;
  return `<div class="tabpane${idx === 0 ? ' on' : ''}" data-pane="${k}">
    <div class="lesson-intro"><div><span class="eyebrow" data-p='["LESSONS","${k}","en"]'>${d.en}</span><h2 class="kr-title" data-p='["LESSONS","${k}","kr"]'>${d.kr}</h2><p class="lead" data-p='["LESSONS","${k}","lead"]'>${d.lead}</p></div><div class="facts">${d.facts.map((f, i) => `<div class="fact" data-item='["LESSONS","${k}","facts",${i}]'><b data-p='["LESSONS","${k}","facts",${i},0]'>${f[0]}</b><span data-p='["LESSONS","${k}","facts",${i},1]'>${f[1]}</span></div>`).join('')}</div></div>
    <div class="lesson-photo${d.photo ? ' has-photo' : ''}"${d.photo ? ` style="background-image:url('${d.photo}')"` : ''} data-bg='["LESSONS","${k}","photo"]'><span>${d.en}</span></div>
    ${classCards(d.classes, k)}
    ${subKeys ? `<div class="chips" data-chips>${subKeys.map((s, i) => `<button class="${i ? '' : 'on'}" data-sub="${s}">${s}</button>`).join('')}</div><div data-subpane>${lessonCards(d.sub[subKeys[0]], ['LESSONS', k, 'sub', subKeys[0]])}</div>` : lessonCards(d, ['LESSONS', k])}
  </div>`;
}).join('');
/* 오디션 레슨 배너를 협력 기획사 로고(AGENCIES 전체)로 가득 채운다 */
(function () {
  const box = $('.tabpane[data-pane="audition"] .lesson-photo');
  if (!box || typeof AGENCIES === 'undefined' || !AGENCIES.length) return;
  box.style.position = 'relative';
  const wall = document.createElement('div');
  wall.className = 'logo-wall';
  wall.innerHTML = AGENCIES.map(a => `<img src="${a.img}" alt="${a.n || ''}" loading="lazy">`).join('');
  box.appendChild(wall);
})();

function setLessonTab(k) { $$('#lessonTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === k)); $$('.tabpane').forEach(p => p.classList.toggle('on', p.dataset.pane === k)); }
$('#lessonTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setLessonTab(b.dataset.tab); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sub]'); if (!b) return;
  const wrap = b.closest('.tabpane'); $$('[data-sub]', wrap).forEach(x => x.classList.toggle('on', x === b));
  $('[data-subpane]', wrap).innerHTML = lessonCards(LESSONS[wrap.dataset.pane].sub[b.dataset.sub], ['LESSONS', wrap.dataset.pane, 'sub', b.dataset.sub]);
  if (window.__applySizes) window.__applySizes();
});

/* ============================================================
   6. 행사 안내 — 공지 · 달력
   ============================================================ */
$('#noticeList').innerHTML = NOTICES.map((n, i) => `<li data-item='["NOTICES",${i}]'><span class="badge badge-${n[0]}" data-p='["NOTICES",${i},1]'>${n[1]}</span><span data-p='["NOTICES",${i},2]'>${n[2]}</span><time data-p='["NOTICES",${i},3]'>${n[3]}</time></li>`).join('');
let calY = TODAY.getFullYear(), calM = TODAY.getMonth();
function renderCal() {
  $('#calTitle').innerHTML = `<small>${MONTHS[calM].toUpperCase()}</small>${calY}년 ${calM + 1}월`;
  const first = new Date(calY, calM, 1).getDay(), dim = new Date(calY, calM + 1, 0).getDate(), prevDim = new Date(calY, calM, 0).getDate();
  const cells = [];
  for (let i = first - 1; i >= 0; i--) cells.push({ d: prevDim - i, pad: true });
  for (let d = 1; d <= dim; d++) cells.push({ d, pad: false });
  while (cells.length % 7) cells.push({ d: cells.length - first - dim + 1, pad: true });
  $('#calDays').innerHTML = cells.map((c, i) => {
    const dow = i % 7, isT = !c.pad && calY === TODAY.getFullYear() && calM === TODAY.getMonth() && c.d === TODAY.getDate();
    const hol = c.pad ? null : HOLIDAYS[`${calY}-${calM + 1}-${c.d}`];
    const evs = c.pad ? [] : EVENTS.map((e, ei) => [e, ei]).filter(([e]) => e.y === calY && e.m === calM + 1 && e.d === c.d);
    return `<div class="day${c.pad ? ' pad' : ''}${dow === 0 ? ' sun' : ''}${dow === 6 ? ' sat' : ''}${isT ? ' today' : ''}${hol ? ' hol' : ''}"><div class="num">${isT ? `<em>${c.d}</em>` : c.d}</div>${hol ? `<div class="holname">${hol}</div>` : ''}${evs.map(([e, ei]) => `<button class="ev ${evClass[e.type]}" data-evkey="${e.y}-${e.m}-${e.d}-${e.t}" data-item='["EVENTS",${ei}]'>${e.t}<small>${e.time} · ${evLabel[e.type]}</small></button>`).join('')}</div>`;
  }).join('');
  $('#evDetail').classList.remove('on');
}
$('#calPrev').onclick = () => { calM--; if (calM < 0) { calM = 11; calY--; } renderCal(); };
$('#calNext').onclick = () => { calM++; if (calM > 11) { calM = 0; calY++; } renderCal(); };
$('#calToday').onclick = () => { calY = TODAY.getFullYear(); calM = TODAY.getMonth(); renderCal(); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-evkey]'); if (!b) return;
  const [y, m, d, ...t] = b.dataset.evkey.split('-'); const ev = EVENTS.find(x => x.y == y && x.m == m && x.d == d && x.t === t.join('-')); if (!ev) return;
  const ei = EVENTS.indexOf(ev);
  $('#evDetail').innerHTML = `<span class="badge ${evBadge[ev.type]}" style="justify-self:start">${evLabel[ev.type]}</span><h4><span data-p='["EVENTS",${ei},"t"]'>${ev.t}</span> · ${ev.m}월 ${ev.d}일 <span data-p='["EVENTS",${ei},"time"]'>${ev.time}</span></h4><p data-p='["EVENTS",${ei},"note"]'>${ev.note}</p>`;
  $('#evDetail').classList.add('on'); $('#evDetail').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
renderCal();
/* 현장 편집에서 일정을 더하거나 지운 뒤 다시 그리기 */
window.__renderEvents = () => { renderUpList(); renderCal(); };

/* ============================================================
   7. 오시는 길 · 상담 사이드 (content.js 값)
   ============================================================ */
$('#transit').innerHTML = SITE.transit.map((t, i) => `<li data-item='["SITE","transit",${i}]'><span class="ln" style="background:${t[0]}" data-p='["SITE","transit",${i},1]'>${t[1]}</span><span data-p='["SITE","transit",${i},2]'>${t[2]}</span></li>`).join('');
$('#hours').innerHTML = SITE.hours.map((h, i) => `<span data-p='["SITE","hours",${i},0]'>${h[0]}</span><div data-p='["SITE","hours",${i},1]'>${h[1]}</div>`).join('') + `<span>TEL</span><div><a href="tel:${SITE.telLink}" style="font-weight:700" data-site="tel">${SITE.tel}</a></div>`;
/* 오시는 길 지도 — SITE.mapImage 에 사진이 있으면 사진, 없으면 실제 위치 지도 */
if ($('#mapBox')) {
  if (SITE.mapImage) {
    $('#mapBox').innerHTML = `<a href="${SITE.mapLink || '#'}" target="_blank" rel="noopener" class="map-img"><img src="${SITE.mapImage}" alt="WE4D 위치 — ${SITE.address}" data-p='["SITE","mapImage"]'></a>`;
  } else {
    const [lat, lon] = (SITE.mapCoord || '37.5485,127.14384').split(',').map(Number);
    const bb = [lon - 0.0036, lat - 0.0020, lon + 0.0036, lat + 0.0020].map(n => n.toFixed(5)).join('%2C');
    $('#mapBox').innerHTML = `<iframe title="WE4D 위치 지도" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${bb}&amp;layer=mapnik&amp;marker=${lat}%2C${lon}"></iframe>`;
  }
}

/* 푸터 — 전화 걸기 링크 */
if ($('#footTel')) $('#footTel').href = 'tel:' + SITE.telLink;

$('#faq').innerHTML = FAQ.map((f, i) => `<details data-item='["FAQ",${i}]'><summary data-p='["FAQ",${i},0]'>${f[0]}</summary><p data-p='["FAQ",${i},1]'>${f[1]}</p></details>`).join('');

/* ============================================================
   8. 모달 · 폼
   ============================================================ */
let lastFocus = null;
function openModal(sel) { lastFocus = document.activeElement; $(sel).classList.add('on'); document.body.style.overflow = 'hidden'; const f = $('input,button.x', $(sel)); f && f.focus(); }
function closeModals() { $$('.modal.on').forEach(m => m.classList.remove('on')); document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModals(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModals(); });

/* 폼 유효성 검사 */
/* 빠진 항목을 빨갛게 표시하고, 그 첫 번째 칸을 돌려준다 (다 채웠으면 null) */
function validate(form) {
  let first = null;
  $$('[required]', form).forEach(el => {
    let bad = false, mark = el;
    if (el.type === 'radio') { bad = !form.querySelector(`[name="${el.name}"]:checked`); const wrap = el.closest('.opts'); mark = wrap; wrap.style.outline = bad ? '2px solid #EF4444' : ''; wrap.style.outlineOffset = '4px'; wrap.style.borderRadius = '999px'; }
    else if (el.type === 'checkbox') { bad = !el.checked; mark = el.closest('label'); mark.style.color = bad ? '#EF4444' : ''; }
    else { bad = !el.value.trim() || (el.type === 'url' && !/^https?:\/\//.test(el.value)); el.style.borderColor = bad ? '#EF4444' : ''; }
    if (bad && !first) first = mark;
  });
  return first;
}
/* 상담 신청 → 문자(SMS)로 원장 휴대폰에 전달 + (설정 시) 이메일 전송
   · 휴대폰에서 신청하면 문자 앱이 신청 내용이 채워진 채로 열립니다 → '보내기'만 누르면 됨
   · PC에서 신청하면 내용을 복사해 문자/카톡으로 보내도록 안내
   · SITE.formEndpoint(Formspree 등)를 넣으면 이메일로도 자동 전송 */
function formMessage(form) {
  const fd = new FormData(form);
  const fields = fd.getAll('field').join(', ');
  return [
    '[WE4D 상담 신청]',
    `이름: ${fd.get('name')}`,
    `연락처: ${fd.get('phone')}`,
    `연령대: ${fd.get('age')}`,
    `관심 포지션: ${fd.get('track') || '-'}`,
    fields ? `관심 분야: ${fields}` : null,
    `연락 희망: ${fd.get('time')}`,
    fd.get('msg') ? `문의: ${fd.get('msg')}` : null
  ].filter(Boolean).join('\n');
}
/* 신청 즉시 자동 전송 — ① 메일(SITE.formEndpoint) ② 신청 목록(Supabase). 하나라도 성공하면 '접수 완료' */
const SB_CONSULT = { url: 'https://zpcksmdjcxcptdlxslwz.supabase.co', key: 'sb_publishable_P8tAXBwa3jNNbLduZ8LRhA_LrK4Gt8-' };
async function saveConsult(form) {   // 관리자 신청 목록에 쌓기
  const fd = new FormData(form);
  const p = { name: fd.get('name'), phone: fd.get('phone'), age: fd.get('age'), track: fd.get('track') || '', fields: fd.getAll('field').join(', '), time: fd.get('time') || '', msg: fd.get('msg') || '' };
  try {
    const r = await fetch(SB_CONSULT.url + '/rest/v1/rpc/consult_apply', { method: 'POST', headers: { apikey: SB_CONSULT.key, Authorization: 'Bearer ' + SB_CONSULT.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p }) });
    return r.ok;
  } catch (e) { console.warn('consult save error', e); return false; }
}
async function mailForm(form) {   // 메일로 보내기 (전송 서비스 주소가 있을 때만)
  if (!(SITE.formEndpoint && /^https?:\/\//.test(SITE.formEndpoint))) return false;
  const fd = new FormData(form);
  const title = '[WE4D 상담 신청] ' + (fd.get('name') || '');
  fd.append('subject', title); fd.append('_subject', title);   // 서비스마다 제목 항목 이름이 다르다
  fd.append('_template', 'table');
  if (SITE.formKey) fd.append('access_key', SITE.formKey);   // 키가 필요한 서비스일 때만
  try {
    const r = await fetch(SITE.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
    const j = await r.json().catch(() => null);   // 200 으로 오면서 success:false 인 경우가 있다 (미승인 등)
    if (j && !/^(true)$/i.test(String(j.success))) { console.warn('form endpoint:', j.message); return false; }
    return r.ok;
  } catch (e) { console.warn('form endpoint error', e); return false; }
}
async function sendForm(kind, form) {
  const r = await Promise.all([mailForm(form), saveConsult(form)]);
  return r.some(Boolean);
}
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
function smsLink(text) {
  const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? '&' : '?';
  return `sms:${SITE.notifyPhone}${sep}body=${encodeURIComponent(text)}`;
}
$('#consultForm').addEventListener('submit', async e => {
  e.preventDefault();
  const miss = validate(e.target);
  if (miss) {   // 빠진 칸이 화면 위쪽이면 아무 일도 안 일어난 것처럼 보인다 → 안내를 띄우고 그 칸으로 데려간다
    const warn = $('#consultWarn'); if (warn) { warn.style.display = ''; clearTimeout(warn._t); warn._t = setTimeout(() => { warn.style.display = 'none'; }, 6000); }
    miss.scrollIntoView({ behavior: 'smooth', block: 'center' });
    (miss.matches('input,select,textarea') ? miss : miss.querySelector('input,select,textarea'))?.focus({ preventScroll: true });
    return;
  }
  const msg = formMessage(e.target);
  const sent = await sendForm('consult', e.target);   // 메일 · 신청 목록으로 바로 전송됐는지
  const done = $('#consultDone');
  $('#doneMsg').textContent = msg;
  $('#doneLead').innerHTML = sent
    ? '<b>신청이 접수되었습니다.</b><br>영업일 기준 24시간 내 담당 트레이너가 연락드립니다.'
    : (isMobile
        ? '아래 내용이 담긴 <b>문자 앱이 열립니다. \'보내기\'만 눌러 주세요.</b><br>문자 앱이 열리지 않으면 아래 버튼을 눌러 주세요.'
        : '신청 내용이 정리되었습니다.<br><b>\'네이버 톡톡으로 보내기\'</b>를 누르면 내용이 복사되고 톡톡 창이 열립니다. 붙여넣고 보내 주세요.');
  $('#doneSms').href = smsLink(msg);
  $('#doneSms').style.display = isMobile ? '' : 'none';
  // 자동 전송이 켜져 있으면 톡톡 버튼은 숨긴다 (아직 안 켜졌을 때 PC 신청이 사라지지 않도록 남겨 둔 길)
  const talk = $('#doneTalk');
  if (talk) { talk.style.display = (sent || isMobile) ? 'none' : ''; talk.onclick = () => navigator.clipboard && navigator.clipboard.writeText(msg).catch(() => {}); }
  e.target.style.display = 'none'; done.classList.add('on'); window.scrollTo({ top: 0, behavior: 'smooth' });
  if (isMobile) setTimeout(() => { location.href = smsLink(msg); }, 400);   // 휴대폰: 문자 앱 자동 열기
});
/* 플로팅 배너 */
$('#bubbleX').onclick = () => $('#bubble').remove();

/* ============================================================
   팝업창 (content.js → POPUPS) — 켜져 있고 기간 안이면 첫 방문 시 표시
   ============================================================ */
(function () {
  const list = (typeof POPUPS !== 'undefined' ? POPUPS : []).filter((p, i) => {
    if (!p || !p.on) return false;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (p.from && new Date(p.from) > today) return false;
    if (p.until && new Date(p.until) < today) return false;
    const key = 'we4d_popup_hide_' + i;
    let hide = null; try { hide = localStorage.getItem(key); } catch (_) {}
    return isPreview || hide !== new Date().toDateString();
  });
  if (!list.length) return;
  const wrap = document.createElement('div'); wrap.className = 'popups'; wrap.id = 'popups';
  wrap.innerHTML = `<div class="popups-bg"></div><div class="popups-row">` + list.map(p => {
    const i = POPUPS.indexOf(p);
    const align = p.textAlign || 'center', pos = p.textPos || 'bottom';
    const txt = `<div class="pp-txt" style="text-align:${align};color:${p.textColor || '#fff'}">${p.title ? `<h3 data-p='["POPUPS",${i},"title"]'>${p.title}</h3>` : ''}${p.text ? `<p data-p='["POPUPS",${i},"text"]'>${p.text}</p>` : ''}${p.link ? `<a class="btn btn-lilac btn-sm" href="${p.link}"><span data-p='["POPUPS",${i},"linkText"]'>${p.linkText || '자세히 보기'}</span> <span class="arr">&gt;&gt;</span></a>` : ''}</div>`;
    const body = p.layout === 'overlay' && p.image
      ? `<div class="pp-overlay pos-${pos}" style="background-image:url('${p.image}')" data-bg='["POPUPS",${i},"image"]'>${txt}</div>`
      : `${p.image ? `<img class="pp-img" src="${p.image}" alt="" data-p='["POPUPS",${i},"image"]'>` : ''}${txt}`;
    return `<div class="pp" style="--w:${p.width || 460}px;background:${p.bg || '#141218'}"><button class="pp-x" data-pp-close aria-label="닫기">×</button>${body}<div class="pp-foot"><label><input type="checkbox" data-pp-today="${i}"> 오늘 하루 보지 않기</label><button data-pp-close>닫기</button></div></div>`;
  }).join('') + `</div>`;
  document.body.appendChild(wrap);
  wrap.addEventListener('click', e => {
    const pp = e.target.closest('.pp');
    if (e.target.closest('[data-pp-close]') && pp) {
      const cb = pp.querySelector('[data-pp-today]'); if (cb && cb.checked) { try { localStorage.setItem('we4d_popup_hide_' + cb.dataset.ppToday, new Date().toDateString()); } catch (_) {} }
      pp.remove(); if (!wrap.querySelector('.pp')) wrap.remove();
    }
    if (e.target.classList.contains('popups-bg')) wrap.remove();
    if (e.target.closest('.pp a[href]')) wrap.remove();
  });
})();

/* ============================================================
   9. 화면의 "WE4D" 글자를 전부 로고 이미지로 교체
      (문자·alt·title 등 코드 안의 글자는 그대로 둠)
   ============================================================ */
function logoize(root = document.body) {
  const skip = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'PRE', 'TITLE']);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.nodeValue.includes('WE4D') && !skip.has(n.parentElement.tagName) && !n.parentElement.closest('.logo, .wm')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
  });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const frag = document.createDocumentFragment();
    n.nodeValue.split(/(WE4D)/).forEach(part => {
      if (part === 'WE4D') { const s = document.createElement('span'); s.className = 'wm'; s.innerHTML = '<img src="assets/logo.png" alt="WE4D">'; frag.appendChild(s); }
      else if (part) frag.appendChild(document.createTextNode(part));
    });
    n.parentNode.replaceChild(frag, n);
  });
}
logoize();
new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) logoize(n); }))).observe(document.body, { childList: true, subtree: true });

route();

/* ============================================================
   10. 화면에 직접 적어 둔 글 덮어쓰기 (SITE.texts)
       현장 편집 모드(?edit=1)에서 고친 글이 여기에 저장됩니다.
       키 = 그 글이 있는 위치(선택자). 구조가 바뀌면 자동으로 원래 글이 나옵니다.
   ============================================================ */
(function () {
  const T = SITE.texts || {};
  Object.keys(T).forEach(sel => {
    try { const el = document.querySelector(sel); if (el && T[sel] != null) el.innerHTML = T[sel]; } catch (_) {}
  });
})();

/* ============================================================
   11. 글자 하나하나의 꾸밈 — 현장 편집에서 조절한 값
       SITE.sizes  : 크기 %  (100 = 원래 크기, 화면 폭에 맞춘 원래 크기에 곱함)
       SITE.widths : 글상자 가로 폭 px (모서리를 끌어서 조절 · 좁은 화면에선 자동으로 줄어듦)
       SITE.fonts  : 글씨체 이름
       키는 모두 그 글의 위치(선택자). 구조가 바뀌면 자동으로 무시됩니다.
   ============================================================ */
const FONT_STACKS = {
  gothic: '"Noto Sans KR","Apple SD Gothic Neo",sans-serif',
  dodum: '"Gowun Dodum","Noto Sans KR",sans-serif',
  myeongjo: '"Nanum Myeongjo",serif',
  black: '"Black Han Sans","Noto Sans KR",sans-serif',
  pen: '"Nanum Pen Script",cursive',
  archivo: '"Archivo","Arial Black",sans-serif',
  mono: '"JetBrains Mono",monospace'
};
window.FONT_STACKS = FONT_STACKS;
(function () {
  const applyStyles = () => {
    const S = SITE.sizes || {}, W = SITE.widths || {}, F = SITE.fonts || {};
    Object.keys(S).forEach(sel => {
      try {
        const el = document.querySelector(sel); if (!el) return;
        el.style.fontSize = '';                                        // 원래 크기부터 확인
        const base = parseFloat(getComputedStyle(el).fontSize) || 16;
        const pct = Number(S[sel]) || 100;
        if (pct !== 100) el.style.fontSize = (base * pct / 100).toFixed(1) + 'px';
      } catch (_) {}
    });
    Object.keys(W).forEach(sel => {
      try {
        const el = document.querySelector(sel); if (!el) return;
        el.style.width = Number(W[sel]) + 'px';          // 담긴 상자보다 넓게도 늘어나도록
        el.style.maxWidth = 'calc(100vw - 32px)';        // 좁은 화면에서는 화면 폭까지만
      } catch (_) {}
    });
    Object.keys(F).forEach(sel => {
      try { const el = document.querySelector(sel); if (el && FONT_STACKS[F[sel]]) el.style.fontFamily = FONT_STACKS[F[sel]]; } catch (_) {}
    });
    const M = SITE.moves || {};   // 끌어서 옮긴 위치 (원래 자리 기준 이동량)
    Object.keys(M).forEach(sel => {
      try {
        const el = document.querySelector(sel); if (!el) return;
        const [x, y] = M[sel];
        if (!x && !y) return;
        if (getComputedStyle(el).display === 'inline') el.style.display = 'inline-block';
        el.style.transform = `translate(${x}px, ${y}px)`;
      } catch (_) {}
    });
  };
  window.__applySizes = applyStyles;
  applyStyles();
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(applyStyles, 200); });
})();

/* 오픈 준비중 화면 그리기 (index.html 머리말에서 html.soon 이 붙었을 때만) */
if (document.documentElement.classList.contains('soon')) {
  const s = document.createElement('div');
  s.id = 'soonScreen';
  s.innerHTML = `<div class="in">
    <img src="assets/logo.png" alt="WE4D">
    <span class="tag">Opening Soon</span>
    <h1>위포드 아카데미<br>홈페이지를 준비하고 있습니다</h1>
    <p>위포드(WE4D) 아카데미 — 강동구 명일동 KPOP · 실용음악 학원.<br>홈페이지는 곧 문을 엽니다.<br>수업 · 오디션 문의는 전화로 편하게 연락 주세요.</p>
    <div class="btns">
      <a class="call" href="tel:${SITE.telLink}">전화 문의 ${SITE.tel}</a>
      <a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram</a>
    </div>
    <div class="addr">${SITE.address}</div>
  </div>`;
  document.body.appendChild(s);
}

/* 현장 편집 모드 — 주소 뒤에 ?edit=1 이 붙었을 때만 편집 도구를 불러옴 */
if (/[?&]edit=1/.test(location.search)) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/edit.css?v=' + Date.now(); document.head.appendChild(l);
  const s = document.createElement('script'); s.src = 'js/edit.js?v=' + Date.now(); document.body.appendChild(s);
}

/* ------------------------------------------------------------------
   [홈] 스크롤 위치 표시 레일 — 아래쪽에 01 INTRO … 처럼 현재 위치 표시
------------------------------------------------------------------ */
(function () {
  const rail = document.getElementById('rail');
  if (!rail) return;
  const secs = Array.from(document.querySelectorAll('#page-home [data-rail]'));
  if (!secs.length) return;
  rail.style.setProperty('--rail-n', secs.length);
  rail.innerHTML = secs.map((s, i) =>
    `<b data-i="${i}"><i>${String(i + 1).padStart(2, '0')} ${s.dataset.rail}</i><s></s></b>`).join('');
  const marks = Array.from(rail.children);
  rail.addEventListener('click', e => {
    const b = e.target.closest('b'); if (!b) return;
    secs[+b.dataset.i].scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  function sync() {
    const home = document.getElementById('page-home').classList.contains('active');
    const foot = document.querySelector('footer');                       // 푸터 글씨와 겹치지 않게
    const atFoot = foot && foot.getBoundingClientRect().top < window.innerHeight - 40;
    rail.classList.toggle('on', home && !atFoot);
    if (!home) return;
    const line = window.innerHeight * 0.75;      // 화면 아래쪽 기준선
    let cur = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) cur = i; });
    marks.forEach((b, i) => b.classList.toggle('now', i === cur));
    const c = secs[cur].className || '';
    // 포지션 섹션은 겉은 밝지만 화면 아래쪽이 어두운 카드로 덮이므로 밝은 색 글씨를 쓴다
    rail.classList.toggle('light', /\b(light|tint|slogan)\b/.test(c) && !secs[cur].querySelector('.pillars'));
  }
  addEventListener('scroll', sync, { passive: true });
  addEventListener('hashchange', () => setTimeout(sync, 60));
  sync();
})();

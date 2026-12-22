// 두 게임이 함께 쓰는 화면: 저장, 소리, 창, 문제 풀기, 문제 만들기, 학습 기록
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const won = n => Math.round(n).toLocaleString('ko-KR');
const Store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('social3d.' + k)); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('social3d.' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('social3d.' + k); } catch (e) {} }
};
const Opt = Object.assign({sound: true, low: false, units: [1, 2, 3, 4]}, Store.get('opt', {}));
const saveOpt = () => Store.set('opt', Opt);

const Sound = {
  play(name) {
    if (!Opt.sound) return;
    try {
      const a = this.a || (this.a = new (window.AudioContext || window.webkitAudioContext)()); if (a.state === 'suspended') a.resume();
      const N = {tap: [[660, 0, .05]], build: [[196, 0, .09], [294, .07, .1], [392, .14, .14]], ok: [[523, 0, .1], [659, .09, .1], [784, .18, .2]], no: [[247, 0, .14], [208, .13, .22]], coin: [[988, 0, .06], [1319, .06, .14]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .4]], drop: [[180, 0, .08], [120, .06, .12]]}[name];
      for (const [f, d, l] of N) { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + d; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g).connect(a.destination); o.start(t); o.stop(t + l + .02); }
    } catch (e) {}
  }
};

function modal(html, {cls = '', closable = true, onClose} = {}) {
  const back = document.createElement('div'), before = document.activeElement; back.className = 'modal ' + cls;
  back.innerHTML = `<div class="card" role="dialog" aria-modal="true">${closable ? '<button class="x" aria-label="닫기">×</button>' : ''}${html}</div>`; document.body.append(back);
  let open = true; const m = {el: back.firstChild, close(v) { if (!open) return; open = false; back.remove(); removeEventListener('keydown', key, true); if (before && before.focus) before.focus({preventScroll: true}); if (onClose) onClose(v); }};
  const key = e => { if (e.key === 'Escape' && closable && back === [...document.querySelectorAll('.modal')].pop()) { e.stopPropagation(); m.close(); } };
  addEventListener('keydown', key, true); if (closable) { $('.x', back).onclick = () => m.close(); back.onclick = e => { if (e.target === back && !cls.includes('stay')) m.close(); }; }
  const f = $('[data-focus]', back) || $('button:not(.x)', back); if (f) f.focus({preventScroll: true}); return m;
}
function confirmBox(title, text, yes = '좋아요', no = '아니요') {
  return new Promise(res => { let v = false; const m = modal(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="ghost" data-n>${esc(no)}</button><button class="go" data-y data-focus>${esc(yes)}</button></div>`, {onClose: () => res(v)}); $('[data-y]', m.el).onclick = () => { v = true; m.close(); }; $('[data-n]', m.el).onclick = () => m.close(); });
}
let toastT; function toast(t, bad) { let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.className = 'on' + (bad ? ' bad' : ''); clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 2600); }
function confetti() { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const d = document.createElement('div'); d.className = 'confetti'; const c = ['#ff3d7f', '#ffd23a', '#2b46d8', '#2fa35a', '#ff8a2a']; for (let i = 0; i < 70; i++) d.innerHTML += `<i style="left:${Math.random() * 100}%;background:${c[i % 5]};animation-delay:${Math.random() * .7}s;animation-duration:${1.8 + Math.random() * 1.6}s"></i>`; document.body.append(d); setTimeout(() => d.remove(), 4200); }

const Quiz = {
  stats: Object.assign({right: 0, total: 0, unit: {}, miss: {}}, Store.get('stats', {})),
  custom: Store.get('custom', []), bag: [], lastId: '',
  norm(e, i, own) { const [u, q, c, why] = e, o = {id: (own ? 'c' : 'b') + (own ? hash(q) : hash(q)), u, q, e: why, own}; if (c === 'O' || c === 'X') { o.ox = 1; o.c = ['O', 'X']; o.a = c === 'O' ? 0 : 1; } else if (c.order) o.order = c.order; else { o.c = c; o.a = 0; } return o; },
  all() { return BANK.map(e => this.norm(e)).concat(this.custom.map(e => this.norm(e, 0, true))); },
  next() {
    const on = q => q.own || Opt.units.includes(q.u), all = this.all().filter(on);
    if (Opt.units.includes(1) && Math.random() < .14) return makeMapQuestion();
    const miss = all.filter(q => this.stats.miss[q.id] && q.id !== this.lastId); if (miss.length && Math.random() < .25) return this.pick(miss[Math.floor(Math.random() * miss.length)]);
    this.bag = this.bag.filter(id => all.some(q => q.id === id)); if (!this.bag.length) this.bag = shuffle(all.map(q => q.id)); const id = this.bag.pop(); return this.pick(all.find(q => q.id === id));
  },
  pick(q) { this.lastId = q.id; return q; },
  record(q, ok) {
    const s = this.stats, u = s.unit[q.u] || (s.unit[q.u] = [0, 0]); s.total++; u[1]++; if (ok) { s.right++; u[0]++; }
    if (q.id) { if (ok) { if (s.miss[q.id] && --s.miss[q.id] <= 0) delete s.miss[q.id]; } else s.miss[q.id] = 2; } Store.set('stats', s);
  },
  // 한 문제를 보여 주고 결과(true/false)를 돌려줍니다. 닫으면 null.
  ask(q, {title = '문제', reward = '', next = '확인', stop = '', closable = false} = {}) {
    return new Promise(res => {
      let out = null, choices = q.c ? q.c.map((t, i) => [t, i === q.a]) : null; if (choices && !q.ox) choices = shuffle(choices);
      const body = q.order ? `<div class="slots">${q.order.map((_, i) => `<span>${i + 1}</span>`).join('')}</div><div class="opts">${shuffle(q.order.map((t, i) => [t, i])).map(([t, i]) => `<button data-i="${i}">${esc(t)}</button>`).join('')}</div>`
        : `<div class="opts ${q.ox ? 'ox' : ''}">${choices.map(([t, r], i) => `<button data-r="${r ? 1 : ''}" ${q.ox ? `aria-label="${t === 'O' ? '맞아요' : '아니에요'}"` : ''}>${q.ox ? '' : `<b>${i + 1}</b>`}${esc(t)}</button>`).join('')}</div>`;
      const m = modal(`<div class="qhead"><strong>${esc(title)}</strong><span>${esc(q.own ? '친구가 만든 문제' : UNITS[q.u] || '')}</span></div>${q.svg || ''}<h2 class="q">${esc(q.q)}</h2>${q.ox ? '<p class="hint">맞으면 O, 틀리면 X를 골라요.</p>' : ''}${body}<div class="after" aria-live="polite"></div>`, {cls: 'quiz stay', closable, onClose: () => { removeEventListener('keydown', key); res(out); }});
      const done = ok => {
        out = ok; this.record(q, ok); Sound.play(ok ? 'ok' : 'no'); const x = $('.x', m.el); if (x) x.remove(); m.el.querySelectorAll('.opts button').forEach(b => { b.disabled = true; if (b.dataset.r) b.classList.add('right'); });
        $('.after', m.el).innerHTML = `<div class="${ok ? 'good' : 'oops'}"><strong>${ok ? '정답이에요!' + (reward ? ' ' + esc(reward) : '') : '아쉬워요. 이렇게 기억해요!'}</strong><p>${q.order && !ok ? esc(q.order.join(' → ')) + '<br>' : ''}${esc(q.e || '')}</p></div><div class="row">${stop ? `<button class="ghost" data-stop>${esc(stop)}</button>` : ''}<button class="go" data-next>${esc(next)}</button></div>`;
        $('[data-next]', m.el).onclick = () => m.close(); $('[data-next]', m.el).focus({preventScroll: true}); $('.after', m.el).scrollIntoView({block: 'nearest'}); if (stop) $('[data-stop]', m.el).onclick = () => { this.stopped = true; m.close(); };
      };
      const key = e => { const b = m.el.querySelectorAll('.opts button')[+e.key - 1]; if (b && !b.disabled) b.click(); };
      addEventListener('keydown', key);
      if (q.order) { let n = 0; const S = m.el.querySelectorAll('.slots span'), mine = []; m.el.querySelectorAll('.opts button').forEach(b => b.onclick = () => { mine.push(+b.dataset.i); S[n].textContent = b.textContent; S[n].classList.add('on'); b.disabled = true; Sound.play('tap'); if (++n === q.order.length) done(mine.every((v, i) => v === i)); }); }
      else m.el.querySelectorAll('.opts button').forEach(b => b.onclick = () => { if (!b.dataset.r) b.classList.add('wrong'); done(!!b.dataset.r); });
    });
  },
  // 그만할 때까지 이어서 풀기
  async study(title, onAnswer, label) { this.stopped = false; while (!this.stopped) { const ok = await this.ask(this.next(), {title, reward: label(), next: '다음 문제', stop: '그만 풀기', closable: true}); if (ok === null) break; onAnswer(ok); } },
  // n문제 중 need문제를 맞혀야 통과
  async gate(title, n, need) { let r = 0; for (let i = 0; i < n; i++) { if (await this.ask(this.next(), {title: `${title} (${i + 1}/${n}, 맞힌 문제 ${r})`, next: i < n - 1 ? '다음 문제' : '결과 보기'})) r++; } return {right: r, pass: r >= need}; }
};
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); }

// ───── 나만의 문제 만들기 ─────
function questionMaker(onMade) {
  const d = Store.get('draft', {u: 1, q: '', c: ['', '', '', ''], e: ''});
  const m = modal(`<h2>나만의 문제 만들기</h2><p>만든 문제는 두 게임에 바로 나와요. 친구에게 문제 꾸러미를 보내 바꿔 풀 수도 있어요.</p>
  <form class="maker" autocomplete="off"><label>단원<select id="mk-u">${Object.entries(UNITS).map(([k, v]) => `<option value="${k}" ${+k === d.u ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
  <label>문제<textarea id="mk-q" rows="2" maxlength="120" placeholder="예: 우리 고장에서 책을 빌릴 수 있는 곳은?">${esc(d.q)}</textarea></label>
  <div class="two">${['정답', '틀린 답 1', '틀린 답 2 (없어도 돼요)', '틀린 답 3 (없어도 돼요)'].map((t, i) => `<label class="${i ? '' : 'ans'}">${t}<input id="mk-c${i}" maxlength="40" value="${esc(d.c[i])}"></label>`).join('')}</div>
  <label>풀이<input id="mk-e" maxlength="150" placeholder="왜 그것이 정답인지 알려 주세요" value="${esc(d.e)}"></label><p class="err" role="alert"></p><button class="go">문제 저장하기</button></form>
  <h3>만든 문제 <span id="mk-n"></span></h3><ul class="mine"></ul><details><summary>문제 꾸러미 주고받기</summary><p>내 꾸러미를 복사해 친구에게 보내거나, 받은 꾸러미를 붙여 넣으세요.</p><textarea id="mk-pack" rows="3" aria-label="문제 꾸러미"></textarea><div class="row"><button class="ghost" id="mk-out">내 꾸러미 복사</button><button class="ghost" id="mk-in">받은 꾸러미 넣기</button></div></details>`, {cls: 'wide stay'});
  const el = m.el, val = i => $('#mk-' + i, el).value.trim(), read = () => ({u: +val('u'), q: val('q'), c: [0, 1, 2, 3].map(i => val('c' + i)), e: val('e')});
  $('.maker', el).oninput = () => Store.set('draft', read());
  const list = () => { $('#mk-n', el).textContent = Quiz.custom.length + '개'; $('.mine', el).innerHTML = Quiz.custom.map((q, i) => `<li><span>${esc(q[1])}</span><button data-d="${i}" class="ghost">지우기</button></li>`).join('') || '<li>아직 만든 문제가 없어요.</li>'; el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { Quiz.custom.splice(+b.dataset.d, 1); Store.set('custom', Quiz.custom); list(); }); };
  $('.maker', el).onsubmit = e => {
    e.preventDefault(); const v = read(), c = v.c.filter(Boolean), err = $('.err', el); err.textContent = !v.q ? '문제를 적어 주세요.' : !v.c[0] ? '정답을 적어 주세요.' : c.length < 2 ? '틀린 답을 하나 이상 적어 주세요.' : new Set(c).size < c.length ? '똑같은 답이 있어요. 서로 다르게 적어 주세요.' : !v.e ? '풀이를 적으면 친구에게 도움이 돼요.' : Quiz.custom.some(q => q[1] === v.q) ? '이미 만든 문제예요.' : ''; if (err.textContent) return;
    Quiz.custom.push([v.u, v.q, c, v.e]); Store.set('custom', Quiz.custom); Store.del('draft'); Quiz.bag.push(Quiz.norm(Quiz.custom[Quiz.custom.length - 1], 0, true).id); $('.maker', el).reset(); ['q', 'c0', 'c1', 'c2', 'c3', 'e'].forEach(i => $('#mk-' + i, el).value = ''); list(); Sound.play('win'); toast('문제를 저장했어요!'); if (onMade) onMade();
  };
  const box = $('#mk-pack', el);
  $('#mk-out', el).onclick = async () => { if (!Quiz.custom.length) return toast('먼저 문제를 만들어 주세요.', 1); box.value = JSON.stringify(Quiz.custom); try { await navigator.clipboard.writeText(box.value); toast('꾸러미를 복사했어요.'); } catch (e) { box.select(); toast('글자를 직접 복사해 주세요.'); } };
  $('#mk-in', el).onclick = () => { try { const a = JSON.parse(box.value); let n = 0; for (const q of a) { if (!Array.isArray(q) || !UNITS[q[0]] || typeof q[1] !== 'string' || !Array.isArray(q[2]) || q[2].length < 2 || q[2].length > 4 || q[2].some(t => typeof t !== 'string') || Quiz.custom.some(e => e[1] === q[1])) continue; Quiz.custom.push([q[0], q[1].slice(0, 120), q[2].map(t => t.slice(0, 40)), String(q[3] || '').slice(0, 150)]); n++; } Store.set('custom', Quiz.custom); list(); toast(n ? `새 문제 ${n}개를 넣었어요.` : '새로 넣을 문제가 없어요.', !n); } catch (e) { toast('꾸러미 글자를 빠짐없이 붙여 넣었는지 확인해 주세요.', 1); } };
  list();
}

// ───── 학습 기록 ─────
function report() {
  const s = Quiz.stats, miss = Quiz.all().filter(q => s.miss[q.id]), pc = a => a && a[1] ? Math.round(a[0] / a[1] * 100) : 0;
  modal(`<h2>학습 기록</h2>${s.total ? `<p>지금까지 <b>${s.total}문제</b>를 풀어 <b>${s.right}문제</b>를 맞혔어요. (정답률 ${pc([s.right, s.total])}%)</p>` : '<p>아직 푼 문제가 없어요. 게임에서 문제를 풀면 여기에 쌓여요.</p>'}
  <div class="bars">${Object.entries(UNITS).map(([k, v]) => { const a = s.unit[k]; return `<div><span>${v}</span><i><em style="width:${pc(a)}%"></em></i><b>${a ? `${a[0]}/${a[1]}` : '–'}</b></div>`; }).join('')}</div>
  <h3>다시 볼 문제 ${miss.length}개</h3><ul class="misslist">${miss.map(q => `<li><b>${esc(q.q)}</b><span>${esc(q.order ? q.order.join(' → ') : q.c[q.a])}</span><p>${esc(q.e || '')}</p></li>`).join('') || '<li>틀린 문제가 생기면 정답과 풀이를 모아 둘게요.</li>'}</ul>`, {cls: 'wide'});
}

// ───── 설정 ─────
function settings(game) {
  const m = modal(`<h2>설정</h2><div class="set"><label><input type="checkbox" id="op-s" ${Opt.sound ? 'checked' : ''}> 효과음 켜기</label><label><input type="checkbox" id="op-l" ${Opt.low ? 'checked' : ''}> 가벼운 화면 (오래된 컴퓨터, 다음에 게임을 열 때 바뀌어요)</label></div>
  <h3>문제 나올 단원</h3><div class="set">${Object.entries(UNITS).map(([k, v]) => `<label><input type="checkbox" data-u="${k}" ${Opt.units.includes(+k) ? 'checked' : ''}> ${v}</label>`).join('')}</div>${game ? '<h3>처음부터 다시</h3><button class="ghost danger" id="op-r">이 게임 새로 시작하기</button>' : ''}`);
  $('#op-s', m.el).onchange = e => { Opt.sound = e.target.checked; saveOpt(); }; $('#op-l', m.el).onchange = e => { Opt.low = e.target.checked; saveOpt(); };
  m.el.querySelectorAll('[data-u]').forEach(b => b.onchange = () => { const u = [...m.el.querySelectorAll('[data-u]:checked')].map(e => +e.dataset.u); if (!u.length) { b.checked = true; return toast('단원을 하나는 골라야 해요.', 1); } Opt.units = u; Quiz.bag = []; saveOpt(); });
  if (game) $('#op-r', m.el).onclick = async () => { if (await confirmBox('정말 처음부터 할까요?', '지금까지 지은 것이 모두 사라지고 되돌릴 수 없어요. 학습 기록은 남아요.', '새로 시작', '그만두기')) { m.close(); game.reset(); } };
}

// ───── 게임 화면 틀 ─────
class Game {
  constructor(root, id) { this.root = root; this.id = id; this.cat = 0; this.mode = null; }
  frame(name, goText, goClick) {
    this.root.innerHTML = `<div class="stage"></div><header class="top"><button class="home" aria-label="게임 고르기로 돌아가기">나가기</button><h1>${name}</h1><div class="stats"></div><nav><button data-a="make">문제 만들기</button><button data-a="log">학습 기록</button><button data-a="set">설정</button></nav></header>
    <aside class="goal"></aside><div class="cam"><button data-c="in" aria-label="크게 보기">+</button><button data-c="out" aria-label="작게 보기">−</button><button data-c="l" aria-label="왼쪽으로 돌려 보기">↺</button><button data-c="r" aria-label="오른쪽으로 돌려 보기">↻</button></div>
    <footer class="dock"><div class="tip" hidden></div><div class="tabs"></div><div class="items"></div><div class="acts"></div></footer>`;
    const q = s => $(s, this.root); q('.home').onclick = () => location.hash = ''; q('[data-a=make]').onclick = () => questionMaker(() => this.made()); q('[data-a=log]').onclick = report; q('[data-a=set]').onclick = () => settings(this);
    this.root.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const v = this.w.view; ({in: () => v.d *= .78, out: () => v.d *= 1.28, l: () => v.yaw += .785, r: () => v.yaw -= .785})[b.dataset.c](); });
    this.stage = q('.stage');
  }
  dock() {
    const cs = this.cats(); $('.tabs', this.root).innerHTML = cs.map((c, i) => `<button class="${i === this.cat ? 'on' : ''}" data-i="${i}">${c.name}</button>`).join('');
    this.root.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { this.cat = +b.dataset.i; this.tool(null); this.dock(); });
    const it = cs[this.cat].items; $('.items', this.root).innerHTML = it.map((d, i) => { const lock = this.locked(d); return `<button class="item ${lock ? 'lock' : ''} ${this.mode === d ? 'on' : ''}" data-i="${i}"><img src="${d.icon || Studio.thumb(d.model || d.id)}" alt=""><b>${d.name}</b><span>${lock || this.price(d)}</span></button>`; }).join('');
    this.root.querySelectorAll('.item').forEach(b => b.onclick = () => { const d = it[+b.dataset.i], l = this.locked(d); Sound.play('tap'); if (l) return toast(this.why(d), 1); this.tool(this.mode === d ? null : d); });
  }
  tool(d) {
    this.mode = d; const w = this.w, tip = $('.tip', this.root); this.root.querySelectorAll('.item').forEach((b, i) => b.classList.toggle('on', this.cats()[this.cat].items[i] === d));
    if (!d) { w.setTool(null); tip.hidden = true; return; }
    const touch = matchMedia('(pointer:coarse)').matches;
    if (d.kind === 'road') w.setTool({paint: 1, ok: (x, z) => this.canRoad(x, z), at: (x, z) => this.putRoad(x, z, d), end: () => this.refresh()});
    else if (d.kind === 'clear') w.setTool({paint: 0, ok: (x, z) => !!(w.road[w.key(x, z)] || w.cells[w.key(x, z)]), at: (x, z) => this.clear(x, z)});
    else { const t = {def: d, rot: 0, ok: (x, z) => this.canPut(d, x, z, t.rot), at: (x, z) => this.tryPut(d, x, z, t.rot)}; if (d.snap) t.snap = (x, z) => t.rot = d.snap(x, z, w.n); w.setTool(t); }
    tip.hidden = false; tip.innerHTML = `<span><b>${d.name}</b> ${d.kind === 'road' ? '땅을 누른 채 끌면 길이 이어져요.' : d.kind === 'clear' ? '없앨 곳을 눌러요. 건물값의 절반을 돌려받아요.' : esc(d.info || '')}</span>${d.kind || d.snap ? '' : `<button data-r>돌리기${touch ? '' : ' (R)'}</button>`}<button data-x>그만</button>`; if ($('[data-r]', tip)) $('[data-r]', tip).onclick = () => w.turnTool(); $('[data-x]', tip).onclick = () => this.tool(null);
  }
  save() { Store.set(this.id, this.pack()); }
  start() { this.auto = setInterval(() => this.save(), 8000); this.bye = () => this.save(); addEventListener('pagehide', this.bye); }
  stop() { clearInterval(this.auto); removeEventListener('pagehide', this.bye); if (this.over) this.over(); this.save(); this.w.dispose(); this.root.innerHTML = ''; }
  reset() { clearInterval(this.auto); removeEventListener('pagehide', this.bye); if (this.over) this.over(); this.w.dispose(); this.root.innerHTML = ''; Store.del(this.id); App.open(this.id); }
}
const ROAD_ICON = c => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 66"><path d="M44 12 80 33 44 54 8 33Z" fill="${c}"/><path d="M8 33v6l36 21 36-21v-6L44 54Z" fill="#0003"/><path d="m26 22 36 21M62 22 26 43" stroke="#fff8" stroke-width="2"/></svg>`);
const CLEAR_ICON = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 66"><g transform="rotate(38 44 33)"><rect x="40" y="18" width="8" height="42" rx="3" fill="#9a6636"/><rect x="24" y="6" width="40" height="18" rx="4" fill="#e2483d"/><rect x="24" y="6" width="10" height="18" rx="4" fill="#a82a22"/></g></svg>');

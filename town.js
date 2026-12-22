// 게임 1. 시간마을 키우기 — 달을 넘기며 옛날 고을을 오늘날 도시로 키우는 성장형 시뮬레이션
const ERAS = ['옛날 고을', '변화하는 마을', '오늘날 도시'];
const CHAINS = {
  house: {w: 1, d: 1, cost: [30, 70, 150], h: [.8, .9, 2.2], n: ['초가집', '벽돌집', '아파트'], what: '사는 집', info: ['볏짚으로 지붕을 덮은 집이에요. 해마다 가을걷이가 끝나면 지붕을 새로 이었어요.', '벽돌로 지은 튼튼한 집이에요. 유리창이 있어 방이 밝아요.', '많은 가족이 층층이 모여 사는 집이에요. 승강기로 오르내려요.']},
  farm: {w: 1, d: 1, cost: [40, 90, 180], h: [.4, .7, .5], n: ['논', '채소밭', '스마트 온실'], what: '농사짓는 곳', info: ['소와 사람의 힘으로 벼농사를 지어요. 모내기 때는 두레로 서로 도왔어요.', '여러 채소를 길러 시장에 내다 팔아요.', '컴퓨터가 온도와 물을 알맞게 맞춰 주는 온실이에요.']},
  food: {w: 2, d: 2, cost: [60, 140, 300], h: [.8, 1.1, 1.1], n: ['장터', '시장', '마트'], what: '물건을 사고파는 곳', info: ['옛날에는 며칠에 한 번 장이 섰어요. 물건도 사고 이웃 고을 소식도 들었어요.', '가게가 날마다 문을 열어 언제든 물건을 살 수 있어요.', '여러 나라 물건을 한곳에서 사고, 인터넷으로 주문도 해요.']},
  learn: {w: 2, d: 2, cost: [60, 140, 300], h: [1.1, 1.6, 1.4], n: ['서당', '나무 교실 학교', '오늘날 학교'], what: '배우는 곳', info: ['훈장님께 글을 배우던 곳이에요. 『천자문』을 소리 내어 읽었어요.', '많은 아이가 교실에 모여 여러 과목을 배우기 시작했어요.', '디지털 기기로 공부하고 세계 친구들과도 만나요.']},
  health: {w: 2, d: 2, cost: [60, 140, 300], h: [1.1, 1.4, 2], n: ['약방', '동네 병원', '종합병원'], what: '건강을 지키는 곳', info: ['약초를 말리고 달여 아픈 사람을 돌봤어요.', '의사 선생님이 진찰하고 주사를 놓아 줘요.', '여러 분야의 의사와 첨단 기계가 모여 있어요.']},
  safe: {w: 2, d: 2, cost: [60, 140, 300], h: [1.2, 1, 1.5], n: ['관아', '파출소', '경찰서'], what: '안전을 지키는 곳', info: ['고을을 다스리던 곳이에요. 억울한 일을 풀어 주고 도둑도 잡았어요.', '마을 가까이에서 순찰을 돌며 주민을 지켜요.', '범죄를 막고 교통질서를 지켜요. 신고 번호는 112예요.']},
  fun: {w: 2, d: 2, cost: [40, 100, 220], h: [1.6, 1, 1], n: ['정자나무 쉼터', '놀이터', '분수 공원'], what: '쉬고 노는 곳', info: ['마을 큰 나무 아래 모여 더위를 식히고 이야기를 나눴어요.', '아이들이 그네와 미끄럼틀을 타며 놀아요.', '누구나 산책하고 쉴 수 있는 열린 공원이에요.']},
  com: {w: 1, d: 1, cost: [50, 120, 260], h: [1.4, .9, 2.6], n: ['봉수대', '우체국', '통신탑'], what: '소식을 전하는 곳', info: ['급한 소식을 낮에는 연기, 밤에는 횃불로 알렸어요. 실제로는 멀리서도 보이는 산꼭대기에 있었어요.', '편지와 소포로 멀리 있는 사람에게 소식을 전해요.', '스마트폰이 터지게 해 줘요. 영상 통화도 할 수 있어요.']},
  move: {w: 2, d: 2, cost: [60, 140, 300], h: [1, 1.1, 1.1], n: ['역참', '기차역', '버스·지하철역'], what: '먼 곳으로 가는 곳', info: ['나랏일로 먼 길을 가는 사람이 말을 갈아타던 곳이에요.', '증기 기관차가 사람과 짐을 싣고 먼 고장까지 달려요.', '버스와 지하철을 갈아타며 어디든 빠르게 가요.']}
};
const NEEDS = {food: '장보기', learn: '배움', health: '건강', safe: '안전', com: '소식', move: '이동', fun: '쉼'};
const HOUSE_POP = [4, 9, 18], FARM_IN = [14, 32, 64], SUPPLY = [24, 60, 150];
const TOWN_DECO = [
  {id: 'd_tree', name: '느티나무', cost: 10, info: '마을을 푸르게 해요. 달마다 나뭇잎 색이 바뀌어요.'}, {id: 'd_pine', name: '소나무', cost: 10, info: '사계절 푸른 나무예요.'}, {id: 'd_flower', name: '꽃밭', cost: 12, info: '알록달록한 꽃밭이에요.'},
  {id: 'd_jang', name: '장승', cost: 25, info: '마을 어귀에 세워 나쁜 기운을 막고 이웃 마을까지의 거리도 알려 줬어요.'}, {id: 'd_sot', name: '솟대', cost: 25, info: '긴 장대 끝에 새를 올려 풍년을 빌었어요.'}, {id: 'd_lamp', name: '가로등', cost: 20, info: '밤길을 밝혀 줘요.'}
].map(d => ({w: 1, d: 1, h: 1.3, deco: 1, ...d}));
const chainDef = (c, l) => { const q = CHAINS[c]; return q.defs ? q.defs[l] : (q.defs = [0, 1, 2].map(i => ({id: c + i, chain: c, lv: i, w: q.w, d: q.d, h: q.h[i], cost: q.cost[i], name: q.n[i], info: q.info[i]})))[l]; };
const WORLD_DEF = {id: 'world', name: '세계 문화 광장', w: 3, d: 3, h: 2, cost: 700, info: '여러 나라 사람들이 어울려 문화를 나누는 광장이에요. 지으면 마을이 완성돼요!'};
const TOWN_GATE = [{pop: 20, happy: 70, right: 8}, {pop: 60, happy: 78, right: 20}, {pop: 110, happy: 85, right: 32}];
const TOWN_MISSIONS = [
  ['길 6칸 깔기', '아래에서 ‘길’을 고르고 땅 위를 끌어 보세요.', g => [g.w.road.reduce((a, b) => a + b, 0), 6], 30], ['길 옆에 집 2채 짓기', '집은 길과 맞닿아야 사람이 살아요.', g => [g.count('house'), 2], 40],
  ['문제 3개 맞히기', '‘문제 풀기’를 누르면 엽전을 벌어요.', g => [g.s.right, 3], 40], ['논이나 밭 짓기', '농사를 지으면 달마다 엽전이 들어와요.', g => [g.count('farm'), 1], 40], ['다음 달로 넘기기', '달이 바뀌면 주민이 이사 오고 명절이 찾아와요.', g => [g.s.months, 1], 50],
  ['장보는 곳 짓기', '‘생활 시설’에서 골라요.', g => [g.count('food'), 1], 50], ['주민의 부탁 들어주기', '집 위에 뜬 말풍선을 눌러 보세요.', g => [g.s.helped, 1], 50], ['소식을 전하는 곳 짓기', '‘교통과 통신’에서 골라요.', g => [g.count('com'), 1], 60], ['배우는 곳 짓기', '주민에게 필요한 곳을 하나씩 채워요.', g => [g.count('learn'), 1], 60]
];

class Town extends Game {
  constructor(root) {
    super(root, 'town'); this.frame('시간마을 키우기');
    const old = Store.get('town', null); this.s = Object.assign({era: 0, m: 3, y: 1, months: 0, coin: 150, pop: 0, right: 0, streak: 0, helped: 0, step: 0, req: null, seen: {}, fest: {}, end: false}, old && old.s);
    const w = this.w = new World(this.stage, {n: 20, ground: '#8fc067', field: '#a5cf74', road: '#d8bd86', water: z => 15.3 + 1.5 * Math.sin(z * .3), low: Opt.low});
    w.view.d = 24; w.onPick = o => o && this.info(o); w.onEsc = () => this.tool(null);
    if (old) { old.road.forEach(k => w.road[k] = 1); for (const [id, x, z, r] of old.b) { const d = this.def(id); if (d && w.fits(d, x, z, r)) w.add(d, x, z, r, true); } }
    else for (const [i, x, z] of [[0, 1, 1], [1, 2, 0], [0, 0, 3], [1, 18, 17], [0, 1, 18], [0, 18, 2], [1, 0, 17], [0, 3, 1]]) if (w.fits(TOWN_DECO[i], x, z, 0)) w.add(TOWN_DECO[i], x, z, 0, true);
    this.look(); this.dock(); this.acts(); this.refresh(); this.start(); w.onStep = dt => { this.pt = (this.pt || 0) + dt; if (this.pt > .7) { this.pt = 0; this.crowd(); } };
    if (!old) this.intro();
  }
  def(id) { if (id === 'world') return WORLD_DEF; return TOWN_DECO.find(d => d.id === id) || (CHAINS[id.slice(0, -1)] && chainDef(id.slice(0, -1), +id.slice(-1))); }
  pack() { return {s: this.s, road: [...this.w.road].flatMap((v, i) => v ? [i] : []), b: this.w.objs.map(o => [o.def.id, o.x, o.z, o.r])}; }
  intro() { modal(`<img class="hero" src="${Studio.thumb('house0')}" alt=""><h2>시간마을에 온 것을 환영해요!</h2><p>아주 옛날의 작은 고을이에요. 사회 문제를 풀어 <b>엽전</b>을 벌고, 주민에게 필요한 곳을 지어 주세요.</p><ol><li>길을 깔고, 길 옆에 집을 지어요.</li><li>‘다음 달’을 누르면 주민이 이사 오고 명절이 찾아와요.</li><li>마을이 자라면 <b>시간의 문</b>이 열려 새로운 시대로 가요.</li></ol><button class="go" data-focus onclick="this.closest('.card').querySelector('.x').click()">마을 만들기 시작</button>`); }
  cats() { const e = this.s.era, c = (...a) => a.map(k => chainDef(k, e)), road = {kind: 'road', name: '길', cost: 2, icon: ROAD_ICON(['#d8bd86', '#a9a79c', '#6d7780'][e])}, last = {kind: 'clear', name: '없애기', icon: CLEAR_ICON};
    return [{name: '집과 일터', items: [road, ...c('house', 'farm')]}, {name: '생활 시설', items: c('food', 'learn', 'health', 'safe', 'fun')}, {name: '교통과 통신', items: [road, ...c('com', 'move')]}, {name: '꾸미기', items: [...TOWN_DECO, ...(e === 2 ? [WORLD_DEF] : []), last]}]; }
  price(d) { return d.kind === 'clear' ? '절반 돌려받기' : d.cost + (d.kind === 'road' ? '엽전 / 칸' : '엽전'); }
  locked(d) { return d === WORLD_DEF && !this.ready() ? '준비 중' : ''; }
  why() { return '왼쪽 위 목표를 모두 이루면 지을 수 있어요.'; }
  count(c) { return this.w.objs.filter(o => o.def.chain === c).length; }
  made() { this.pay(60); toast('문제를 만들어 60엽전을 받았어요!'); }
  pay(n) { this.s.coin += n; if (n > 0) Sound.play('coin'); this.refresh(); }
  poor(c) { if (this.s.coin >= c) return false; toast(`엽전이 ${c - this.s.coin}개 모자라요. 문제를 풀어 모아 보세요!`, 1); return true; }

  canRoad(x, z) { const k = this.w.key(x, z); return !this.w.road[k] && !this.w.cells[k] && this.s.coin >= (this.w.wet[k] ? 8 : 2); }
  putRoad(x, z) { const w = this.w, k = w.key(x, z); if (w.road[k] || w.cells[k]) return; const c = w.wet[k] ? 8 : 2; if (this.poor(c)) return; this.s.coin -= c; w.setRoad(x, z, 1); Sound.play('tap'); this.stats(); }
  canPut(d, x, z, r) { return this.w.fits(d, x, z, r) && this.s.coin >= d.cost; }
  tryPut(d, x, z, r) {
    if (!this.w.fits(d, x, z, r)) return toast('여기에는 지을 수 없어요. 빈 땅을 골라 주세요.', 1); if (this.poor(d.cost)) return;
    this.s.coin -= d.cost; const o = this.w.add(d, x, z, r); Sound.play('build'); this.see(d); this.refresh(); if (!d.deco && !this.w.doors(o).length) toast('길과 맞닿게 이어 주면 문을 열어요.');
    if (d === WORLD_DEF) { this.tool(null); this.finale(); }
  }
  see(d) { if (d.chain) this.s.seen[d.id] = 1; }
  clear(x, z) { const w = this.w, k = w.key(x, z), o = w.cells[k]; if (o) { w.remove(o); this.s.coin += Math.floor(o.def.cost / 2); Sound.play('drop'); } else if (w.road[k]) { w.setRoad(x, z, 0); this.s.coin += 1; Sound.play('drop'); } this.refresh(); }

  calc() {
    const w = this.w, sup = {}; let cap = 0, inc = 0, deco = 0;
    for (const o of w.objs) { const d = o.def; if (d.deco) { deco++; continue; } o.on = w.doors(o).length > 0; if (!o.on || !d.chain) continue; if (d.chain === 'house') cap += HOUSE_POP[d.lv]; else if (d.chain === 'farm') inc += FARM_IN[d.lv]; else sup[d.chain] = (sup[d.chain] || 0) + SUPPLY[d.lv]; }
    const need = Math.max(4, this.s.pop), sat = {}; let sum = 0; for (const k in NEEDS) { sat[k] = Math.min(1, (sup[k] || 0) / need); sum += sat[k]; }
    return {cap, sat, inc: inc + this.s.pop * (2 + this.s.era), happy: Math.min(100, Math.round(30 + sum / 7 * 62 + Math.min(8, deco * .8)))};
  }
  refresh() {
    const w = this.w; this.c = this.calc(); this.stats();
    for (const o of w.objs) if (!o.def.deco) { const off = !o.on; if (off !== !!o.offMark) { o.offMark = off; if (off) w.mark(o, '길을 이어 주세요', () => toast('건물 바로 옆 칸에 길을 깔아 주세요.')); else w.unmark(o); } }
    if (this.s.req !== null) { if (!this.reqO || !w.objs.includes(this.reqO) || !this.reqO.on) { const hs = w.objs.filter(o => o.def.chain === 'house' && o.on); this.reqO = hs.length ? hs[Math.floor(Math.random() * hs.length)] : null; if (this.reqO) w.mark(this.reqO, '이장님, 부탁이 있어요!', () => this.request(), 'ask'); } }
    this.goal();
  }
  stats() { const s = this.s, c = this.c || this.calc(); $('.stats', this.root).innerHTML = `<span><i>${s.y}년차</i><b>${s.m}월</b></span><span><i>엽전</i><b>${won(s.coin)}</b></span><span><i>주민</i><b>${s.pop}<small>/${c.cap}</small></b></span><span><i>행복</i><b>${s.pop ? c.happy : '–'}</b></span><span><i>맞힌 문제</i><b>${s.right}</b></span>`; }
  ready() { const g = TOWN_GATE[this.s.era], s = this.s; return s.pop >= g.pop && this.c.happy >= g.happy && s.right >= g.right; }
  goal() {
    const s = this.s, el = $('.goal', this.root);
    if (s.step < TOWN_MISSIONS.length) {
      const [t, h, f, r] = TOWN_MISSIONS[s.step], [a, b] = f(this);
      if (a >= b) { s.step++; toast(`‘${t}’ 완료! ${r}엽전을 받았어요.`); s.coin += r; Sound.play('win'); this.stats(); return this.goal(); }
      el.innerHTML = `<h2>${ERAS[s.era]}</h2><p class="now">지금 할 일 ${s.step + 1}/${TOWN_MISSIONS.length}</p><h3>${t} <b>${a}/${b}</b></h3><p>${h}</p>${this.needs()}`; return;
    }
    const g = TOWN_GATE[s.era], row = (t, a, b) => `<li class="${a >= b ? 'ok' : ''}"><span>${t}</span><b>${Math.min(a, b)}/${b}</b></li>`, ok = this.ready();
    el.innerHTML = `<h2>${ERAS[s.era]}</h2><p class="now">${s.end ? '마을을 완성했어요! 계속 꾸며 보세요.' : s.era < 2 ? `‘${ERAS[s.era + 1]}’로 가는 조건` : '세계 문화 광장을 짓는 조건'}</p>${s.end ? '' : `<ul>${row('주민', s.pop, g.pop)}${row('행복', s.pop ? this.c.happy : 0, g.happy)}${row('맞힌 문제', s.right, g.right)}</ul>`}${ok && s.era < 2 ? '<button class="go" data-gate>시간의 문 열기</button>' : ''}${this.needs()}`;
    if (ok && s.era < 2) $('[data-gate]', el).onclick = () => this.gate(); if (ok && s.era === 2 && !this.wasReady) { this.wasReady = 1; this.dock(); }
  }
  needs() { return `<div class="needs">${Object.entries(NEEDS).map(([k, v]) => `<div><span>${v}</span><i><em style="width:${Math.round(this.c.sat[k] * 100)}%" class="${this.c.sat[k] < .5 ? 'low' : ''}"></em></i></div>`).join('')}</div>`; }
  acts() { const a = $('.acts', this.root); a.innerHTML = '<button data-b class="sub">변화 도감</button><button data-q class="study">문제 풀기<small>엽전 벌기</small></button><button data-m class="go">다음 달</button>'; $('[data-b]', a).onclick = () => this.book(); $('[data-q]', a).onclick = () => this.study(); $('[data-m]', a).onclick = () => this.month(); }

  prize() { return 30 + this.s.era * 25 + Math.min(this.s.streak, 6) * 5; }
  async study() { this.tool(null); await Quiz.study('마을 서당', ok => this.answer(ok), () => `+${this.prize()}엽전`); this.refresh(); }
  answer(ok, bonus = 0) { const s = this.s; if (ok) { s.coin += this.prize() + bonus; s.right++; s.streak++; } else { s.streak = 0; s.coin += 5; } this.refresh(); this.save(); }

  async month() {
    if (this.busy) return; this.busy = true; this.tool(null); const s = this.s, c = this.calc(), was = s.pop;
    const want = Math.round(c.cap * Math.min(1, .55 + c.happy / 150)), step = Math.max(2, Math.ceil(Math.abs(want - s.pop) * .6)); s.pop += Math.sign(want - s.pop) * Math.min(step, Math.abs(want - s.pop)); s.coin += c.inc;
    s.months++; if (++s.m > 12) { s.m = 1; s.y++; } this.look(); this.refresh();
    if (c.inc) this.w.objs.filter(o => o.on && (o.def.chain === 'farm' || o.def.chain === 'house')).slice(0, 14).forEach(o => this.w.floatOn(o, '+' + (o.def.chain === 'farm' ? FARM_IN[o.def.lv] : HOUSE_POP[o.def.lv] * (2 + s.era)))); if (c.inc) Sound.play('coin');
    const [name, info, q, ch] = MONTHS[s.m], first = !s.fest[s.m], moved = s.pop - was;
    await new Promise(r => { const m = modal(`<p class="now">${s.y}년차 ${s.m}월</p><h2>${name}</h2><p>${info}</p><div class="sum"><span>이달에 번 엽전 <b>+${c.inc}</b></span><span>${moved >= 0 ? '이사 온' : '떠난'} 주민 <b>${Math.abs(moved)}명</b></span></div>${[1, 2, 6, 8, 9].includes(s.m) ? '<p class="hint">옛 명절은 음력으로 세기 때문에 해마다 달력 날짜가 조금씩 달라요.</p>' : ''}<button class="go" data-focus>${first ? '이달의 풍속 문제' : '이달의 문제'}</button>`, {closable: false, onClose: r}); $('.go', m.el).onclick = () => m.close(); });
    const ok = await Quiz.ask(first ? {u: 2, q, c: ch, a: 0, e: info} : Quiz.next(), {title: `${s.m}월 · ${name}`, reward: `+${this.prize() + 20}엽전`}); if (ok && first) s.fest[s.m] = 1; this.answer(ok, 20);
    if (s.req === null && this.count('house') && (s.helped === 0 || Math.random() < .7)) { s.req = Math.floor(Math.random() * REQUESTS.length); this.reqO = null; } this.refresh(); this.busy = false; this.save();
  }
  request() {
    const s = this.s, [text, need] = REQUESTS[s.req], opts = shuffle([need, ...shuffle(Object.keys(NEEDS).filter(k => k !== need)).slice(0, 3)]);
    const m = modal(`<h2>주민의 부탁</h2><p class="say">“${text}”</p><p>어떤 곳이 도움이 될까요?</p><div class="pics">${opts.map(k => { const d = chainDef(k, s.era); return `<button data-k="${k}"><img src="${Studio.thumb(d.id)}" alt=""><b>${d.name}</b></button>`; }).join('')}</div><div class="after" aria-live="polite"></div>`, {cls: 'stay'});
    m.el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const d = chainDef(need, s.era), ok = b.dataset.k === need; if (!ok) { b.disabled = true; b.classList.add('wrong'); Sound.play('no'); $('.after', m.el).innerHTML = `<div class="oops"><p>${chainDef(b.dataset.k, s.era).name}은(는) ‘${CHAINS[b.dataset.k].what}’이에요. 다시 골라 볼까요?</p></div>`.replace('은(는)', josa(chainDef(b.dataset.k, s.era).name, '은', '는')); m.miss = 1; return; }
      const pay = (m.miss ? 25 : 60) * (s.era + 1), has = this.count(need); m.el.querySelectorAll('[data-k]').forEach(e => e.disabled = true); b.classList.add('right'); Sound.play('ok');
      $('.after', m.el).innerHTML = `<div class="good"><strong>맞아요! +${pay}엽전</strong><p>${d.info}</p><p>${has ? '이미 마을에 있어서 주민이 바로 달려갔어요.' : `아직 마을에 없네요. ${d.name}${josa(d.name, '을', '를')} 지어 주세요!`}</p></div><button class="go">확인</button>`; const g = $('.after .go', m.el); g.onclick = () => m.close(); g.focus();
      this.w.unmark(this.reqO); this.reqO.offMark = false; s.req = null; this.reqO = null; s.helped++; s.coin += pay; this.refresh(); this.save();
    });
  }
  info(o) {
    const d = o.def, s = this.s, q = d.chain && CHAINS[d.chain], next = q && d.lv < s.era && chainDef(d.chain, d.lv + 1), cost = next && Math.round(next.cost * .6);
    if (o === this.reqO) return this.request();
    const m = modal(`<img class="hero" src="${Studio.thumb(d.id)}" alt=""><h2>${d.name}</h2><p>${d.info}</p>${q ? `<p class="hint">${d.chain === 'house' ? `${HOUSE_POP[d.lv]}명이 살 수 있어요.` : d.chain === 'farm' ? `달마다 ${FARM_IN[d.lv]}엽전을 벌어요.` : `주민 ${SUPPLY[d.lv]}명에게 도움을 줘요.`}${o.on ? '' : ' 지금은 길이 이어지지 않아 쉬고 있어요.'}</p>${this.row(d.chain)}` : ''}<div class="row"><button class="ghost" data-del>없애기</button>${next ? `<button class="go" data-up>${next.name}${josa(next.name, '으로', '로')} 바꾸기 (${cost}엽전)</button>` : ''}</div>`);
    $('[data-del]', m.el).onclick = () => { m.close(); this.clear(o.x, o.z); };
    if (next) $('[data-up]', m.el).onclick = () => { if (this.poor(cost)) return; s.coin -= cost; m.close(); this.w.swap(o, next); this.see(next); Sound.play('build'); toast(`${d.name} → ${next.name}! 시대에 따라 모습이 달라졌어요.`); this.refresh(); };
  }
  row(c) { return `<div class="evo">${[0, 1, 2].map(i => { const d = chainDef(c, i), on = this.s.seen[d.id]; return `<figure class="${on ? '' : 'dark'}"><img src="${Studio.thumb(d.id)}" alt=""><figcaption>${on ? d.name : '?'}</figcaption></figure>`; }).join('')}</div>`; }
  book() { const n = Object.keys(this.s.seen).length; modal(`<h2>변화 도감 ${n}/27</h2><p>같은 일을 하는 곳이 시대마다 어떻게 달라졌는지 견주어 보세요.</p>${Object.keys(CHAINS).map(c => `<h3>${CHAINS[c].what}</h3>${this.row(c)}`).join('')}<h3>세시풍속 도장 ${Object.keys(this.s.fest).length}/12</h3><div class="stamps">${Object.entries(MONTHS).map(([m, v]) => `<span class="${this.s.fest[m] ? 'on' : ''}">${m}월<b>${this.s.fest[m] ? v[0] : '?'}</b></span>`).join('')}</div>`, {cls: 'wide'}); }
  async gate() {
    this.tool(null); if (!await confirmBox('시간의 문', `문제 5개 중 3개를 맞히면 ‘${ERAS[this.s.era + 1]}’ 시대로 갈 수 있어요. 도전할까요?`, '도전하기', '조금 뒤에')) return;
    const r = await Quiz.gate('시간의 문', 5, 3); this.s.right += r.right;
    if (!r.pass) { this.refresh(); modal(`<h2>조금만 더!</h2><p>5문제 중 ${r.right}문제를 맞혔어요. 학습 기록에서 틀린 문제를 살펴보고 다시 도전해요.</p>`); return; }
    this.s.era++; this.s.coin += 200; confetti(); Sound.play('win'); this.look(); this.w.movers.slice().forEach(m => this.w.dropMover(m)); this.cat = 0; this.dock(); this.refresh(); this.save();
    const e = this.s.era; modal(`<h2>${ERAS[e]} 시대가 열렸어요!</h2><p>${e === 1 ? '증기 기관차가 달리고 우체국이 편지를 나르는 때예요. 벽돌집과 학교도 생겼어요.' : '버스와 지하철, 스마트폰으로 온 나라가 가까워졌어요. 높은 아파트도 지을 수 있어요.'}</p><div class="pics">${['house', 'move', 'com'].map(c => `<div><img src="${Studio.thumb(c + e)}" alt=""><b>${chainDef(c, e).name}</b></div>`).join('')}</div><p>옛날 건물을 누르면 새 모습으로 바꿀 수 있어요. 선물로 200엽전을 드려요!</p>`);
  }
  finale() { this.s.end = true; confetti(); Sound.play('win'); this.refresh(); this.save(); const st = Quiz.stats; modal(`<img class="hero" src="${Studio.thumb('world')}" alt=""><h2>시간마을 완성!</h2><p>작은 옛날 고을이 여러 문화가 어울려 사는 도시가 되었어요.</p><div class="sum"><span>걸린 시간 <b>${this.s.y}년 ${this.s.m}월</b></span><span>주민 <b>${this.s.pop}명</b></span><span>맞힌 문제 <b>${this.s.right}개</b></span><span>변화 도감 <b>${Object.keys(this.s.seen).length}/27</b></span></div><p>계속해서 마을을 꾸미고 도감을 채울 수 있어요.</p>`); }

  look() { // 계절과 시대에 따라 풍경이 바뀝니다.
    const m = this.s.m, k = m < 3 || m === 12 ? 3 : m < 6 ? 0 : m < 9 ? 1 : 2, w = this.w; w.fm.color = lin(['#a9d47a', '#8cc45e', '#cdbd6c', '#eef3f5'][k]); w.gm.color = lin(['#93c56d', '#78b455', '#b9a95f', '#dfe8ec'][k]); MAT.leaf.color = lin(['#f3b6c8', '#4f9f45', '#e58a35', '#dfe9ee'][k]);
    w.setFall([m === 4 || m === 5 ? '#ffc4d6' : null, null, '#e07a2c', '#ffffff'][k], k === 3 ? 1.5 : .9); w.roadColor = ['#d8bd86', '#a9a79c', '#7b858d'][this.s.era]; w.rm.userData.k.value = this.s.era; w.drawRoads(); this.stage.dataset.season = k;
  }
  crowd() { // 길 위의 사람과 탈것
    const w = this.w, roads = []; w.road.forEach((v, i) => v && roads.push([i % w.n, Math.floor(i / w.n)])); for (const m of w.movers.slice()) if (!w.road[w.key(m.x, m.z)]) w.dropMover(m); if (!roads.length) return;
    const walk = m => { const a = w.nexts(m.x, m.z); if (!a.length) return; const b = a.filter(e => !m.from || e[0] !== m.from[0] || e[1] !== m.from[1]), n = (b.length ? b : a)[Math.floor(Math.random() * (b.length || a.length))]; m.from = [m.x, m.z]; m.path = [n]; };
    const want = Math.min(Opt.low ? 14 : 34, Math.ceil(this.s.pop / 2)), folk = w.movers.filter(m => m.hop), cars = w.movers.filter(m => !m.hop), e = this.s.era, at = () => roads[Math.floor(Math.random() * roads.length)];
    if (folk.length < want) { const [x, z] = at(); w.mover(e ? 'new' + Math.floor(Math.random() * 6) : 'old' + Math.floor(Math.random() * 4), x, z, .6 + Math.random() * .4, walk).hop = 1; } else if (folk.length > want) w.dropMover(folk[0]);
    if (roads.length > 8 && this.s.pop > 5 && cars.length < Math.min(5, roads.length / 9)) { const [x, z] = at(), c = w.mover(['cart', 'oldcar', Math.random() < .4 ? 'bus' : 'car'][e], x, z, [.45, 1.1, 1.7][e], walk); c.off = .18; }
  }
}
function josa(w, a, b) { const c = w.charCodeAt(w.length - 1) - 44032; if (c < 0 || c > 11171) return b; const f = c % 28; return f && !(a === '으로' && f === 8) ? a : b; }

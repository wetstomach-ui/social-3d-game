// 게임 2. 사회랜드 타이쿤 — 연구소에서 문제를 풀어 자금을 벌고 놀이공원을 짓는 경영 게임
const LEVELS = [0, 4, 10, 18, 28];
const RIDE = (id, name, w, d, h, cost, lv, fee, info) => ({id, name, w, d, h, cost, lv, fee, info, ride: 1});
const SHOP = (id, name, info) => ({id, name, w: 1, d: 1, h: 1.2, cost: 25000, lv: 1, fee: 150, info, shop: 1});
const PARK = {
  facil: [
    {id: 'gate', name: '공원 입구', w: 3, d: 1, h: 2.2, cost: 10000, lv: 1, edge: 1, info: '땅 가장자리에 지어요. 입구 앞에 보도를 이어 주세요.', snap: (x, z, n) => [n - 1 - z, n - 1 - x, z, x].reduce((b, v, i, a) => v < a[b] ? i : b, 0)},
    {id: 'toilet', name: '화장실', w: 1, d: 1, h: .9, cost: 12000, lv: 1, facil: 1, info: '누구나 편하게 쓰는 화장실이에요.'},
    {id: 'board', name: '안내 지도', w: 1, d: 1, h: 1.2, cost: 8000, lv: 1, facil: 1, info: '기호와 방위표가 있어 길을 쉽게 찾아요.'},
    {id: 'bench', name: '쉼터 의자', w: 1, d: 1, h: .6, cost: 4000, lv: 1, facil: 1, info: '다리 아픈 손님이 쉬어 가요.'}],
  rides: [
    RIDE('teacup', '세계 찻잔', 2, 2, .9, 35000, 1, 200, '나라마다 차를 마시는 문화가 달라요. 우리나라의 녹차, 영국의 홍차처럼요.'),
    RIDE('carousel', '역참 회전목마', 3, 3, 2.1, 60000, 1, 300, '옛날에는 말이 중요한 교통수단이었어요. 역참에서 지친 말을 새 말로 바꿔 탔지요.'),
    RIDE('swing', '비행기 그네', 3, 3, 2.7, 90000, 2, 400, '비행기는 하늘길로 다니는 교통수단이에요. 먼 나라도 하루 안에 갈 수 있어요.'),
    RIDE('viking', '돛단배 바이킹', 3, 2, 2.2, 110000, 2, 500, '돛단배는 바람의 힘으로 움직여요. 옛날에는 사람, 동물, 자연의 힘을 이용했어요.'),
    RIDE('balloon', '열기구 전망대', 2, 2, 3, 130000, 3, 500, '하늘에서 내려다보면 고장이 한눈에 보여요. 디지털 영상 지도도 이렇게 위에서 찍어요.'),
    RIDE('train', '증기 기관차', 5, 3, 1, 150000, 3, 600, '석탄으로 물을 끓여 나온 증기의 힘으로 달려요. 기차 덕분에 먼 고장과 가까워졌어요.'),
    RIDE('wheel', '동서남북 관람차', 3, 2, 3.8, 180000, 3, 700, '꼭대기에서 고장을 둘러보며 동서남북 방위를 찾아보세요.'),
    RIDE('drop', '봉수대 드롭', 2, 2, 5, 220000, 4, 800, '봉수대는 낮에는 연기, 밤에는 횃불로 급한 소식을 전하던 옛날 통신 수단이에요.'),
    RIDE('coaster', 'KTX 코스터', 6, 5, 3.4, 400000, 5, 1200, 'KTX는 2004년에 처음 달리기 시작한 고속 열차예요. 전기의 힘으로 한 시간에 약 300km를 달려요.')],
  shops: [SHOP('tteok', '한국 떡볶이', '쌀떡이나 밀떡을 고추장에 볶은 우리나라 음식이에요.'), SHOP('pho', '베트남 쌀국수', '벼농사가 잘되는 베트남에서는 쌀로 만든 국수를 즐겨 먹어요.'), SHOP('pizza', '이탈리아 피자', '둥근 밀가루 반죽에 토마토와 치즈를 올려 구워요.'), SHOP('taco', '멕시코 타코', '옥수수 반죽을 얇게 구운 토르티야에 고기와 채소를 싸 먹어요.'), SHOP('curry', '인도 커리', '여러 향신료로 맛을 내요. 손으로 먹는 식사 문화도 있어요.')],
  deco: [['p_tree', '나무', 2000], ['p_pine', '소나무', 2000], ['p_flower', '꽃밭', 3000], ['p_lamp', '가로등', 4000], ['p_jang', '장승', 8000]].map(([id, name, cost]) => ({id, name, cost, w: 1, d: 1, h: 1.3, lv: 1, deco: 1, info: id === 'p_jang' ? '마을 어귀를 지키던 장승이에요.' : '공원을 아름답게 꾸며 별점을 높여요.'})).concat([{id: 'fountain', name: '분수', w: 2, d: 2, h: 1.2, cost: 30000, lv: 2, deco: 4, info: '시원한 물줄기로 별점이 많이 올라요.'}, {id: 'palace', name: '전통문화 성문', w: 4, d: 3, h: 2.7, cost: 300000, lv: 5, fee: 400, deco: 6, ride: 1, still: 1, info: '한복을 입은 손님들이 우리 문화를 구경하는 곳이에요.'}])
};
const PARK_ALL = Object.values(PARK).flat();
const PARK_GOALS = [
  ['공원 입구 짓기', '‘시설’에서 입구를 골라 땅 가장자리에 지어요.', g => [g.has('gate'), 1], 5000], ['입구 앞에 보도 5칸 깔기', '입구와 맞닿게 시작해 끌어 주세요.', g => [g.w.road.reduce((a, b) => a + b, 0), 5], 10000],
  ['연구 문제 3개 맞히기', '‘연구소’에서 문제를 풀면 자금이 생겨요.', g => [g.s.right, 3], 10000], ['첫 놀이기구 짓기', '보도와 맞닿게 지어야 손님이 타요.', g => [g.kinds('ride'), 1], 10000], ['손님 10명 맞이하기', '놀이기구와 상점이 많을수록 손님이 늘어요.', g => [g.s.guests, 10], 10000],
  ['세계 음식점 2곳 짓기', '나라마다 다른 음식 문화를 만나요.', g => [g.kinds('shop'), 2], 15000], ['화장실과 안내 지도 짓기', '손님이 편해지면 별점이 올라요.', g => [Math.min(1, g.has('toilet')) + Math.min(1, g.has('board')), 2], 15000], ['놀이기구 직접 타 보기', '놀이기구를 누르고 ‘타 보기’를 골라요.', g => [g.s.rode, 1], 15000],
  ['나무와 꽃 8개 심기', '‘조경’에서 골라요.', g => [g.count(o => o.def.deco), 8], 15000], ['놀이기구 4가지 짓기', '연구 등급이 오르면 새 기구가 열려요.', g => [g.kinds('ride'), 4], 30000], ['별점 3점 넘기', '기구, 음식점, 편의 시설, 조경을 고루 지어요.', g => [Math.floor(g.star() * 10) / 10, 3], 30000], ['나만의 문제 1개 만들기', '위쪽 ‘문제 만들기’를 눌러요.', () => [Quiz.custom.length, 1], 30000],
  ['연구 등급 5 달성', '연구 문제 28개를 맞혀요.', g => [g.lv(), 5], 50000], ['KTX 코스터 짓기', '가장 큰 놀이기구예요!', g => [g.has('coaster'), 1], 50000], ['별점 4.5점의 세계 최고 공원', '세계 음식점 다섯 곳을 모두 지어 보세요.', g => [Math.floor(g.star() * 10) / 10, 4.5], 100000]
];

class Park extends Game {
  constructor(root) {
    super(root, 'park'); this.frame('사회랜드 타이쿤');
    const old = Store.get('park', null); this.s = Object.assign({money: 30000, right: 0, streak: 0, guests: 0, step: 0, rode: 0, made: 0, seenLv: 1}, old && old.s);
    MAT.leaf.color = lin('#57b04c'); const w = this.w = new World(this.stage, {n: 24, ground: '#83c968', field: '#9edb7c', road: '#f0c9a0', low: Opt.low}); w.view.d = 34; w.view.z = 3; w.onPick = o => o && this.info(o); w.onEsc = () => this.w.ride ? this.leave() : this.tool(null);
    if (old) { old.road.forEach(k => w.road[k] = 1); for (const [id, x, z, r, n] of old.b) { const d = PARK_ALL.find(e => e.id === id); if (d && w.fits(d, x, z, r)) w.add(d, x, z, r, true).used = n || 0; } } w.drawRoads();
    this.next = 0; this.trouble = 70; w.onStep = dt => this.live(dt); this.dock(); this.acts(); this.refresh(); this.start(); if (!old) this.intro();
  }
  pack() { return {s: this.s, road: [...this.w.road].flatMap((v, i) => v ? [i] : []), b: this.w.objs.map(o => [o.def.id, o.x, o.z, o.r, o.used || 0])}; }
  intro() { modal(`<img class="hero" src="${Studio.thumb('carousel')}" alt=""><h2>사회랜드의 새 원장님!</h2><p>빈 땅을 세계 최고의 놀이공원으로 만들어 주세요.</p><ol><li><b>공원 입구</b>를 땅 가장자리에 짓고 <b>보도</b>를 이어요.</li><li><b>연구소</b>에서 사회 문제를 풀면 자금이 생기고 새 놀이기구가 열려요.</li><li>10만 원이 넘는 큰 시설은 <b>착공 문제</b>를 통과해야 해요.</li></ol><button class="go" data-focus onclick="this.closest('.card').querySelector('.x').click()">공원 만들기 시작</button>`); }
  cats() { const road = {kind: 'road', name: '보도', cost: 500, icon: ROAD_ICON('#f0c9a0')}; return [{name: '시설·보도', items: [PARK.facil[0], road, ...PARK.facil.slice(1), {kind: 'clear', name: '철거', icon: CLEAR_ICON}]}, {name: '놀이기구', items: PARK.rides}, {name: '세계 음식점', items: PARK.shops}, {name: '조경', items: PARK.deco}]; }
  price(d) { return d.kind === 'clear' ? '절반 돌려받기' : d.cost >= 10000 ? won(d.cost / 10000 * 10) / 10 + '만 원' : won(d.cost) + '원'; }
  open() { return this.has('gate') && this.w.road.reduce((a, b) => a + b, 0) >= 5; }
  locked(d) { if (d.kind || d.id === 'gate') return ''; if (d.lv > this.lv()) return `연구 ${d.lv}등급`; return this.open() ? '' : '입구 먼저'; }
  why(d) { return d.lv > this.lv() ? `연구 문제를 ${LEVELS[d.lv - 1] - this.s.right}개 더 맞히면 열려요!` : '먼저 공원 입구를 짓고 보도를 5칸 깔아 주세요.'; }
  lv() { let l = 0; while (l < 5 && this.s.right >= LEVELS[l]) l++; return l; }
  has(id) { return this.w.objs.filter(o => o.def.id === id).length; }
  count(f) { return this.w.objs.filter(f).length; }
  kinds(t) { return new Set(this.w.objs.filter(o => o.def[t]).map(o => o.def.id)).size; }
  star() { const deco = this.w.objs.reduce((a, o) => a + (+o.def.deco || 0), 0), f = ['toilet', 'board', 'bench'].filter(i => this.has(i)).length; return Math.min(5, Math.min(2, this.kinds('ride') * .28) + Math.min(1, this.kinds('shop') * .2) + Math.min(1, deco / 18) + f / 3); }
  made() { if (this.s.made < 5) { this.s.made++; this.s.money += 30000; toast('문제 발명가! 3만 원을 받았어요.'); Sound.play('coin'); } this.refresh(); }
  poor(c) { if (this.s.money >= c) return false; toast(`${won(c - this.s.money)}원이 모자라요. 연구소에서 문제를 풀어 보세요!`, 1); return true; }

  canRoad(x, z) { const k = this.w.key(x, z); return !this.w.road[k] && !this.w.cells[k] && this.s.money >= 500; }
  putRoad(x, z) { const w = this.w, k = w.key(x, z); if (w.road[k] || w.cells[k] || this.poor(500)) return; this.s.money -= 500; w.setRoad(x, z, 1); Sound.play('tap'); this.stats(); }
  canPut(d, x, z, r) { return this.w.fits(d, x, z, r) && this.s.money >= d.cost && !(d.edge && this.has('gate')); }
  async tryPut(d, x, z, r) {
    if (this.asking) return; if (d.edge && this.has('gate')) return toast('입구는 하나만 지을 수 있어요.', 1); if (!this.w.fits(d, x, z, r)) return toast('여기에는 지을 수 없어요. 빈 땅을 골라 주세요.', 1); if (this.poor(d.cost)) return;
    if (d.cost >= 100000) { this.asking = true; const ok = await Quiz.ask(Quiz.next(), {title: `${d.name} 착공 문제`, reward: '공사를 시작해요!', next: '확인'}); this.asking = false; this.learn(ok, 0); if (!ok) return toast('설계를 다시 살펴봐요. 자금은 그대로니 다시 도전하세요!', 1); }
    this.s.money -= d.cost; const o = this.w.add(d, x, z, r); Sound.play('build'); if (d.cost >= 100000) { confetti(); this.tool(null); } const first = d.edge; this.refresh(); this.save();
    if (first) { this.tool(null); this.dock(); } else if ((d.ride || d.shop) && !this.w.doors(o).length) toast('보도와 맞닿게 이어 주어야 손님이 올 수 있어요.');
  }
  clear(x, z) { const w = this.w, k = w.key(x, z), o = w.cells[k]; if (o) { w.remove(o); this.s.money += Math.floor(o.def.cost / 2); Sound.play('drop'); } else if (w.road[k]) { w.setRoad(x, z, 0); this.s.money += 250; Sound.play('drop'); } this.refresh(); }

  stats() { const s = this.s, l = this.lv(), st = this.star(); $('.stats', this.root).innerHTML = `<span><i>자금</i><b>${won(s.money)}원</b></span><span><i>손님</i><b>${this.w.movers.length}명</b></span><span class="star"><i>별점</i><b style="--p:${st / 5 * 100}%"><u aria-hidden="true">★★★★★</u> ${st.toFixed(1)}</b></span><span><i>연구 ${l}등급</i><b>${l < 5 ? `${s.right}/${LEVELS[l]}` : '최고!'}</b></span>`; }
  refresh() {
    const w = this.w; this.stats(); const g = w.objs.find(o => o.def.id === 'gate'); this.gateO = g; const D = g ? w.doors(g) : []; this.reach = D.length ? w.flood(D) : new Map();
    this.spots = w.objs.filter(o => o.def.ride || o.def.shop).map(o => ({o, d: w.doors(o).filter(e => this.reach.has(w.key(...e)))})).filter(e => { const off = !e.d.length; if (!e.o.broken && off !== !!e.o.offMark) { e.o.offMark = off; off ? w.mark(e.o, '보도를 이어 주세요', () => toast('입구에서 이 시설까지 보도를 이어 주세요.')) : w.unmark(e.o); } return !off; });
    if (this.s.seenLv < this.lv()) { this.s.seenLv = this.lv(); const nw = PARK_ALL.filter(d => d.lv === this.lv()); this.dock(); this.lvUp = nw; } const op = this.open(); if (op !== this.wasOpen) { this.wasOpen = op; this.dock(); } this.goal();
  }
  goal() {
    const s = this.s, el = $('.goal', this.root), G = PARK_GOALS[s.step];
    if (!G) { el.innerHTML = '<h2>세계 최고 공원</h2><p>모든 목표를 이뤘어요! 이제 마음껏 꾸며 보세요.</p>'; return; }
    const [a, b] = G[2](this); if (a >= b) { s.step++; s.money += G[3]; toast(`‘${G[0]}’ 달성! ${won(G[3])}원을 받았어요.`); Sound.play('win'); if (s.step === PARK_GOALS.length) { confetti(); modal('<h2>세계 최고 공원!</h2><p>모든 목표를 이뤘어요. 원장님 덕분에 많은 손님이 우리 문화와 세계 문화를 즐겨요.</p>'); } this.stats(); return this.goal(); }
    el.innerHTML = `<h2>공원 목표</h2><p class="now">${s.step + 1}/${PARK_GOALS.length}</p><h3>${G[0]} <b>${a}/${b}</b></h3><p>${G[1]}</p><p class="gift">보상 ${won(G[3])}원</p>`;
  }
  acts() { const a = $('.acts', this.root); a.innerHTML = '<button data-q class="study big">연구소<small>문제 풀고 자금 벌기</small></button>'; $('[data-q]', a).onclick = () => this.study(); }
  prize() { return 8000 + (this.lv() - 1) * 3000 + Math.min(this.s.streak, 6) * 1000; }
  learn(ok, money) { const s = this.s; if (ok) { s.right++; s.streak++; s.money += money; } else { s.streak = 0; s.money += money ? 1000 : 0; } this.refresh(); this.save(); }
  async study() { this.tool(null); await Quiz.study('사회 연구소', ok => this.learn(ok, this.prize()), () => `+${won(this.prize())}원`); this.levelNote(); }
  levelNote() { if (!this.lvUp) return; const n = this.lvUp; this.lvUp = null; confetti(); Sound.play('win'); modal(`<h2>연구 ${this.lv()}등급!</h2><p>새로 지을 수 있어요.</p><div class="pics">${n.map(d => `<div><img src="${Studio.thumb(d.id)}" alt=""><b>${d.name}</b></div>`).join('')}</div>`); }

  info(o) {
    const d = o.def; if (o.broken) return this.repair(o); const seat = o.g.userData.seat;
    const m = modal(`<img class="hero" src="${Studio.thumb(d.id)}" alt=""><h2>${d.name}</h2><p>${d.info}</p>${d.fee ? `<div class="sum"><span>이용 요금 <b>${won(d.fee)}원</b></span><span>다녀간 손님 <b>${o.used || 0}명</b></span></div>` : ''}<div class="row"><button class="ghost" data-del>철거하기</button>${seat ? '<button class="go" data-ride data-focus>타 보기</button>' : ''}</div>`);
    $('[data-del]', m.el).onclick = async () => { m.close(); if (d.cost < 30000 || await confirmBox(`${d.name}${josa(d.name, '을', '를')} 철거할까요?`, `${won(d.cost / 2)}원을 돌려받아요.`, '철거하기')) this.clear(o.x, o.z); };
    if (seat) $('[data-ride]', m.el).onclick = () => { m.close(); this.board(o); };
  }
  board(o) { this.tool(null); this.w.ride = o.g.userData.seat; this.root.classList.add('riding'); this.s.rode++; const b = this.bar = document.createElement('div'); b.className = 'ridebar'; b.innerHTML = `<div><b>${o.def.name}</b><p>${o.def.info}</p></div><button class="go">내리기</button>`; $('button', b).onclick = () => this.leave(); this.root.append(b); $('button', b).focus(); Sound.play('win'); this.goal(); }
  leave() { this.w.ride = null; this.root.classList.remove('riding'); if (this.bar) this.bar.remove(); this.bar = null; this.refresh(); }
  over() { this.w.ride = null; this.root.classList.remove('riding'); }
  async repair(o) { if (this.asking) return; this.asking = true; const ok = await Quiz.ask(Quiz.next(), {title: `${o.def.name} 수리하기`, reward: '수리 완료! +10,000원', closable: true}); this.asking = false; if (ok === null) return; if (ok) { o.broken = false; this.w.unmark(o); } this.learn(ok, ok ? 10000 : 0); if (!ok) toast('아직 덜 고쳤어요. 한 번 더 도전해요!', 1); this.levelNote(); }

  live(dt) { // 손님의 하루
    const w = this.w, cap = Math.min(Opt.low ? 18 : 46, this.spots.length ? 4 + this.spots.length * 3 + Math.floor(this.star() * 4) : 0); this.next -= dt;
    if (this.next <= 0 && this.gateO && w.movers.length < cap) { this.next = 1.3; const D = w.doors(this.gateO); if (D.length) { const [x, z] = D[Math.floor(Math.random() * D.length)], m = w.mover('new' + Math.floor(Math.random() * 6), x, z, .9 + Math.random() * .5, v => this.guest(v)); m.hop = 1; m.left = 3 + Math.floor(Math.random() * 4); this.s.guests++; this.s.money += 200; w.float('+200', m.g.position.x, 1, m.g.position.z); } }
    this.trouble -= dt; if (this.trouble <= 0) { this.trouble = 90 + Math.random() * 50; const R = w.objs.filter(o => o.def.ride && !o.def.still && !o.broken && !o.offMark), o = R[Math.floor(Math.random() * R.length)]; if (o && R.length > 1 && !w.ride) { o.broken = true; w.mark(o, '고장 났어요! 고쳐 주세요', () => this.repair(o), 'ask'); toast(`${o.def.name}${josa(o.def.name, '이', '가')} 멈췄어요. 문제를 풀어 고쳐 주세요!`, 1); } }
    this.tick = (this.tick || 0) + dt; if (this.tick > 1) { this.tick = 0; this.stats(); if (this.s.step === 4) this.goal(); }
  }
  guest(m) {
    const w = this.w, k = w.key(m.x, m.z); if (!w.road[k] || !this.reach.has(k)) return w.dropMover(m);
    if (m.riding) { m.riding = null; m.g.visible = true; m.left--; }
    if (m.goal === 'out') return w.dropMover(m);
    if (m.goal) { const o = m.goal; m.goal = null; if (w.objs.includes(o) && !o.broken) { m.riding = o; m.g.visible = false; m.wait = o.def.shop ? 2 : 4 + Math.random() * 4; o.used = (o.used || 0) + 1; this.s.money += o.def.fee; w.floatOn(o, '+' + won(o.def.fee)); return; } }
    const S = this.spots.filter(e => !e.o.broken && e.o !== m.last); if (m.left <= 0 || !S.length) { if (m.left > 0) m.left--; m.goal = 'out'; m.path = this.gateO && w.route([m.x, m.z], w.doors(this.gateO)) || []; if (!m.path.length) w.dropMover(m); return; }
    const t = S[Math.floor(Math.random() * S.length)], p = w.route([m.x, m.z], [t.d[Math.floor(Math.random() * t.d.length)]]); if (!p) { m.wait = 1; return; } m.goal = m.last = t.o; m.path = p;
  }
}

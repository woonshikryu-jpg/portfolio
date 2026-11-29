// 결승 직선 점검: 직선에 들어설 때 순위 → 최종 · 직선에서 가장 빠른 포로 · 예측(궁합)이 얼마나 맞는가
const E = require('./engine.js'); const STY = ['선두','추격','중위','후미'], APT = ['직진','코너'];
const over = JSON.parse(process.argv[3] || '{}'); for (const k in over) { const p = k.split('.'); let o = E.P; while (p.length > 1) o = o[p.shift()]; o[p[0]] = over[k]; }
const N = +process.argv[2] || 200;
E.CIRCUITS.forEach((c, ci) => { let back = 0, last = 0, fastBack = 0, fastV = 0, slowLead = 0, n = 0; const win = {}, cnt = {}, wS = {}, cS = {};
  for (let s = 1; s <= N; s++) { const R = E.rng(s * 7919 + 13 + ci); const en = Array.from({ length: 8 }, () => ({ apt: APT[Math.floor(R() * 2)], style: STY[Math.floor(R() * 4)] }));
    const race = E.newRace(en, c, s + ci * 99991); let entry = null; const d0 = {}, t0 = {};
    while (!race.done) { E.step(race, en.map(() => 1 / 8)); const o = E.ranks(race);
      if (!entry && o[0].d > race.total - c.home) entry = race.poros.map(p => p.rank);
      race.poros.forEach(p => { if (d0[p.i] === undefined && p.d > race.total - c.home) { d0[p.i] = p.d; t0[p.i] = race.t; } }); }
    const w = race.finished[0]; n++; if (entry[w] >= 6) back++; if (entry[w] === 8) last++;
    const spd = race.poros.map(p => (race.total - d0[p.i]) / (p.fin - t0[p.i])); const fi = spd.indexOf(Math.max(...spd)); if (entry[fi] >= 5) fastBack++; fastV += Math.max(...spd);
    const leadI = entry.indexOf(1); if (spd[leadI] === Math.min(...spd)) slowLead++;
    en.forEach((e, i) => { const k = e.apt + '·' + e.style; cnt[k] = (cnt[k] || 0) + 1; if (w === i) win[k] = (win[k] || 0) + 1; cS[e.style] = (cS[e.style] || 0) + 1; if (w === i) wS[e.style] = (wS[e.style] || 0) + 1; }); }
  const combos = Object.keys(cnt).map(k => [k, (win[k] || 0) / cnt[k] * 100]).sort((a, b) => b[1] - a[1]);
  console.log(`${c.name} (결승 직선 ${Math.round(c.home)}m): 직선 진입 6~8위 우승 ${(back / n * 100).toFixed(0)}% · 꼴찌 우승 ${(last / n * 100).toFixed(1)}% · 직선 최고 속도 포로가 진입 5~8위 ${(fastBack / n * 100).toFixed(0)}% · 진입 1위가 직선에서 가장 느림 ${(slowLead / n * 100).toFixed(0)}% | 최고 조합 ${combos[0][0]} ${combos[0][1].toFixed(1)}% 최저 ${combos.at(-1)[0]} ${combos.at(-1)[1].toFixed(1)}% | ` + STY.map(k => k + ((wS[k] || 0) / cS[k] * 100).toFixed(1)).join(' ')); });

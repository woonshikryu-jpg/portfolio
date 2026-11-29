// 1바퀴 끝(50%)에 7 · 8위였던 포로가 이후 어떻게 되나
const E = require('./engine.js'); const STY = ['선두','추격','중위','후미'], APT = ['직진','코너'];
const over = JSON.parse(process.argv[3] || '{}'); for (const k in over) { const p = k.split('.'); let o = E.P; while (p.length > 1) o = o[p.shift()]; o[p[0]] = over[k]; }
const N = +process.argv[2] || 200, out = {};
E.CIRCUITS.forEach((c, ci) => { let w25 = 0, t25 = 0, n25 = 0, g50 = 0, g90 = 0, fr = 0, top3 = 0, n = 0, lastAt90 = 0, w = {}, cnt = {};
  for (let s = 1; s <= N; s++) { const R = E.rng(s * 7919 + 13 + ci); const en = Array.from({ length: 8 }, () => ({ apt: APT[Math.floor(R() * 2)], style: STY[Math.floor(R() * 4)] }));
    const race = E.newRace(en, c, s + ci * 99991), lowAt = en.map(() => null), dl = en.map(() => R() * 3); let tail = null, d90 = null, tail25 = null;
    while (!race.done) { E.step(race, en.map(() => 1 / 8)); race.poros.forEach((p, i) => { if (p.e < 20 && lowAt[i] === null) lowAt[i] = race.t; if (lowAt[i] !== null && !p.snacked && race.t - lowAt[i] >= dl[i]) E.giveSnack(race, i); });
      const o = E.ranks(race); if (!tail25 && o[0].d > race.total * .25) tail25 = [o[6].i, o[7].i]; if (!tail && o[0].d > race.total * .5) { tail = [o[6].i, o[7].i]; g50 += (o[0].d - o[6].d + o[0].d - o[7].d) / 2; }
      if (!d90 && o[0].d > race.total * .9) { d90 = 1; g90 += tail.reduce((a, i) => a + o[0].d - race.poros[i].d, 0) / 2; } }
    tail25.forEach(i => { const r = race.finished.indexOf(i) + 1; if (r === 1) w25++; if (r <= 3) t25++; n25++; });
    tail.forEach(i => { const r = race.finished.indexOf(i) + 1; fr += r; if (r <= 3) top3++; n++; });
    en.forEach((e, i) => { cnt[e.style] = (cnt[e.style] || 0) + 1; if (race.finished[0] === i) w[e.style] = (w[e.style] || 0) + 1; }); }
  out[c.name] = `초반(25%) 7·8위 → 우승 ${(w25 / n25 * 100).toFixed(1)}% · 3위 안 ${Math.round(t25 / n25 * 100)}% | 1바퀴 끝 7·8위: 선두와 ${Math.round(g50 / N)}m → 90%때 ${Math.round(g90 / N)}m · 최종 평균 ${(fr / n).toFixed(1)}위 · 3위 안 ${Math.round(top3 / n * 100)}% | ` + STY.map(k => k + ((w[k] || 0) / cnt[k] * 100).toFixed(1)).join(' '); });
console.log(Object.entries(out).map(([k, v]) => k + ' ' + v).join('\n'));

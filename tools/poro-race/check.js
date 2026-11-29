// 밸런스 점검: 각질별 우승률 · 길막 시간 · 비집기 · 막판 역전
const E = require('./engine.js');
const STY = ['선두', '추격', '중위', '후미'], APT = ['직진', '코너'];
const over = JSON.parse(process.argv[3] || '{}'); for (const k in over) { const path = k.split('.'); let o = E.P; while (path.length > 1) o = o[path.shift()]; o[path[0]] = over[k]; }
const N = +process.argv[2] || 600, res = {};
E.CIRCUITS.forEach((c, ci) => {
  const win = {}, cnt = {}; let T = 0, passes = 0, lc = 0, blk = 0, sq = 0, late = 0, back = 0, kickGain = 0, kickN = 0, top3back = 0, big = 0;
  for (let s = 1; s <= N; s++) {
    const R = E.rng(s * 7919 + 13 + ci);
    const en = Array.from({ length: 8 }, () => ({ apt: APT[Math.floor(R() * 2)], style: STY[Math.floor(R() * 4)] }));
    const race = E.newRace(en, c, s + ci * 99991), lowAt = en.map(() => null), dl = en.map(() => R() * 3);
    let leadAt250 = null, rankAt75 = null; const at380 = {};
    while (!race.done) { E.step(race, en.map(() => 1 / 8));
      race.poros.forEach((p, i) => { if (p.e < 20 && lowAt[i] === null) lowAt[i] = race.t; if (lowAt[i] !== null && !p.snacked && race.t - lowAt[i] >= dl[i]) E.giveSnack(race, i); });
      const o = E.ranks(race);
      if (leadAt250 === null && o[0].d > race.total - 250) leadAt250 = o[0].i;
      race.poros.forEach(p => { if (at380[p.i] === undefined && race.total - p.d < 380) at380[p.i] = p.rank; });
      if (rankAt75 === null && o[0].d > race.total * .75) rankAt75 = race.poros.map(p => p.rank);
    }
    const w = race.finished[0];
    if (leadAt250 !== w) late++; if (race.poros.some(p => at380[p.i] - (race.finished.indexOf(p.i) + 1) >= 3)) big++;
    if (rankAt75[w] >= 4) back++;
    en.forEach((e, i) => { for (const k of [e.style, e.apt]) { cnt[k] = (cnt[k] || 0) + 1; if (w === i) win[k] = (win[k] || 0) + 1; } });
    race.poros.forEach(p => { blk += p.blockT / 8; sq += p.squeezes; if (p.style === '후미') { kickN++; kickGain += p.kickFrom - (race.finished.indexOf(p.i) + 1); } });
    T += race.poros[w].fin; passes += race.passes; lc += race.leadChanges;
  }
  const r = { T: +(T / N).toFixed(1), 추월: +(passes / N).toFixed(1), 선두교체: +(lc / N).toFixed(1), 길막초: +(blk / N).toFixed(1), 비집기: +(sq / N).toFixed(1), '막판250m역전%': +(late / N * 100).toFixed(0), '75%지점4위이하우승%': +(back / N * 100).toFixed(0), 후미스퍼트순위상승: +(kickGain / kickN).toFixed(2), '380m안에3계단이상역주행판%': +(big / N * 100).toFixed(0) };
  for (const k of [...STY, ...APT]) r[k] = +((win[k] || 0) / cnt[k] * 100).toFixed(1);
  res[c.name] = r;
});
console.log(JSON.stringify(res, null, 0).replace(/\},/g, '},\n'));

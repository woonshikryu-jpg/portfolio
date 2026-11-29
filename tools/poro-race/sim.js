// 포로 경주 밸런스 시뮬레이션: 서킷마다 N판. 결과는 sim-result.json → 상세 기획서 8장
const E = require('./engine.js');
const STY = ['선두', '추격', '중위', '후미'], APT = ['직진', '코너'];
const N = +process.argv[2] || 4000, out = { circuits: [] };
E.CIRCUITS.forEach((c, ci) => {
  const win = {}, cnt = {}; let T = 0, passes = 0, lc = 0, blk = 0, sq = 0, entryBack = 0, lastWin = 0, fastBack = 0, climb = 0, gapIn = 0;
  for (let s = 1; s <= N; s++) {
    const R = E.rng(s * 7919 + 13 + ci), en = Array.from({ length: 8 }, () => ({ apt: APT[Math.floor(R() * 2)], style: STY[Math.floor(R() * 4)] }));
    const race = E.newRace(en, c, s + ci * 99991); let entry = null; const d0 = {}, t0 = {};
    while (!race.done) { E.step(race, null); const o = E.ranks(race);
      if (!entry && o[0].d > race.total - c.home) { entry = race.poros.map(p => p.rank); gapIn += o[0].d - o[7].d; }
      race.poros.forEach(p => { if (d0[p.i] === undefined && p.d > race.total - c.home) { d0[p.i] = p.d; t0[p.i] = race.t; } }); }
    const order = race.finished, w0 = order[0];
    en.forEach((e, i) => { for (const k of [e.style, e.apt, e.apt + '·' + e.style]) { cnt[k] = (cnt[k] || 0) + 1; if (w0 === i) win[k] = (win[k] || 0) + 1; } });
    T += race.poros[w0].fin; passes += race.passes; lc += race.leadChanges; race.poros.forEach(p => { blk += (p.blockLong || 0) / 8; sq += p.squeezes; });
    if (entry[w0] >= 6) entryBack++; if (entry[w0] === 8) lastWin++;
    const spd = race.poros.map(p => (race.total - d0[p.i]) / (p.fin - t0[p.i])); if (entry[spd.indexOf(Math.max(...spd))] >= 5) fastBack++;
    climb += Math.max(...race.poros.map(p => entry[p.i] - (order.indexOf(p.i) + 1)));
  }
  const w = {}; for (const k in cnt) w[k] = +((win[k] || 0) / cnt[k] * 100).toFixed(1);
  out.circuits.push({ key: c.key, name: c.name, curve: Math.round(c.curveRatio * 100), corners: c.corners, fastCorners: c.fastCorners, home: Math.round(c.home), win: w, winTime: +(T / N).toFixed(1), passes: +(passes / N).toFixed(1), leadChanges: +(lc / N).toFixed(1), blockSec: +(blk / N).toFixed(1), squeezes: +(sq / N).toFixed(1),
    entryBack: +(entryBack / N * 100).toFixed(1), lastWin: +(lastWin / N * 100).toFixed(1), fastBack: +(fastBack / N * 100).toFixed(0), climb: +(climb / N).toFixed(1), gapIn: Math.round(gapIn / N) });
});
console.log(JSON.stringify(out, null, 1));

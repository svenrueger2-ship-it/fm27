// Measures the time of one matchday (finishWeek) over a season: node tests/perf.week.js [weeks]
import { generateWorld } from '../src/data/generator.js';
import { finishWeek, isUserSeasonOver, newRng } from '../src/manager/season.js';
const w = generateWorld(7);
w.userClubId = w.leagues[0].clubIds[3];
const N = +(process.argv[2] || 20), times = [];
for (let i = 0; i < N && !isUserSeasonOver(w); i++) { const t = performance.now(); finishWeek(w, newRng(w)); times.push(performance.now() - t); }
times.sort((a, b) => a - b);
const avg = times.reduce((a, b) => a + b, 0) / times.length;
console.log(`Spieltage ${times.length} · Schnitt ${avg.toFixed(1)} ms · Median ${times[times.length >> 1].toFixed(1)} ms · Max ${times[times.length - 1].toFixed(1)} ms`);

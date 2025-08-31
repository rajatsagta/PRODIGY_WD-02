
(() => {
  const $ = sel => document.querySelector(sel);

  const hrsEl = $('#hours');
  const minEl = $('#minutes');
  const secEl = $('#seconds');
  const msEl  = $('#millis');

  const startBtn = $('#startBtn');
  const lapBtn   = $('#lapBtn');
  const resetBtn = $('#resetBtn');
  const lapList  = $('#lapList');

  let running = false;
  let startTime = 0;
  let carry = 0;
  let lastFrame = null;
  let rafId = null;

  let laps = [];
  let lastLapTotal = 0;

  function fmt(tMs){
    const ms = Math.floor(tMs % 1000);
    const totalSeconds = Math.floor(tMs / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return {
      h, m, s, ms,
      toString() {
        const H = String(h).padStart(2,'0');
        const M = String(m).padStart(2,'0');
        const S = String(s).padStart(2,'0');
        const MS = String(ms).padStart(3,'0');
        return `${H}:${M}:${S}.${MS}`;
      }
    };
  }

  function render(tMs){
    const {h,m,s,ms} = fmt(tMs);
    hrsEl.textContent = String(h).padStart(2,'0');
    minEl.textContent = String(m).padStart(2,'0');
    secEl.textContent = String(s).padStart(2,'0');
    msEl.textContent  = String(ms).padStart(3,'0');
  }

  function loop(now){
    lastFrame = now;
    const elapsed = carry + (now - startTime);
    render(elapsed);
    rafId = requestAnimationFrame(loop);
  }

  function start(){
    if (running) return;
    running = true;
    startTime = performance.now();
    startBtn.textContent = 'Pause';
    startBtn.setAttribute('aria-pressed','true');
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    rafId = requestAnimationFrame(loop);
  }

  function pause(){
    if (!running) return;
    running = false;
    cancelAnimationFrame(rafId);
    carry += (lastFrame ?? performance.now()) - startTime;
    startBtn.textContent = 'Start';
    startBtn.setAttribute('aria-pressed','false');
  }

  function reset(){
    running && pause();
    carry = 0;
    lastLapTotal = 0;
    render(0);
    laps = [];
    lapList.innerHTML = '';
    lapBtn.disabled = true;
    resetBtn.disabled = true;
  }

  function lap(){
    const total = running ? (carry + (performance.now() - startTime)) : carry;
    const lapTime = total - lastLapTotal;
    lastLapTotal = total;
    laps.unshift({ num: laps.length + 1, lap: lapTime, total });
    const li = document.createElement('li');
    li.innerHTML = `
      <span class="num">#${laps[0].num}</span>
      <span class="lap">${fmt(lapTime).toString()}</span>
      <span class="total">${fmt(total).toString()}</span>
    `;
    lapList.prepend(li);
  }
  startBtn.addEventListener('click', () => running ? pause() : start());
  lapBtn.addEventListener('click', lap);
  resetBtn.addEventListener('click', reset);
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.code === 'Space'){ e.preventDefault(); running ? pause() : start(); }
    if (e.key.toLowerCase() === 'l'){ e.preventDefault(); if (!lapBtn.disabled) lap(); }
    if (e.key.toLowerCase() === 'r'){ e.preventDefault(); reset(); }
  });
  render(0);
})();

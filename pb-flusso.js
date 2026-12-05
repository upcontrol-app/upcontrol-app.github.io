// Power Battery: collega i singoli test in un percorso unico.
// Si attiva solo se la pagina è aperta con ?pb=1 ; altrimenti il test funziona da solo come prima.
(function () {
  if (!/[?&]pb=1/.test(location.search)) return;
  const me = document.currentScript, KEY = me.dataset.key, PASSO = me.dataset.passo, MOSTRA = me.dataset.mostra === '1';
  const ORDINE = [['target', 'pb-target.html', 'Target'], ['vaifermati', 'pb-vaifermati.html', 'Go / No-Go'], ['prontezza', 'pb-prontezza.html', 'Prontezza'], ['equilibrio', 'pb-equilibrio.html', 'Equilibrio'], ['occhi', 'pb-occhi.html', 'Occhi']];
  const idx = ORDINE.findIndex(o => o[0] === PASSO), next = ORDINE[idx + 1];
  const Lg = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const Sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const run = Lg('pb_run');
  if (!run) { location.replace('power-battery.html'); return; }
  const q = id => document.getElementById(id);

  const css = document.createElement('style');
  css.textContent = `
  body.pb #vediStorico, body.pb #vSto { display:none !important }
  body.pb:not(.mostra) #vRes > :not(.pbfine) { display:none !important }
  body.pb.mostra #vRes .res > .k:has(#salva), body.pb.mostra #vRes .res > .row, body.pb.mostra #lettura { display:none !important }
  .pbnext{display:grid;gap:10px;text-align:center;font-family:system-ui,sans-serif;padding:8px 0 20px}
  .pbnext p{margin:0;opacity:.75}.pbnext button{font:inherit;font-weight:700;font-size:18px;min-height:56px;border-radius:14px;border:0;background:#e0200b;color:#fff;cursor:pointer}
  .pbbar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:12px;padding:10px 16px;padding-top:max(10px,env(safe-area-inset-top));background:#151515;color:#fff;font:600 14px/1.2 system-ui,sans-serif}
  .pbbar a{color:#9aa4b2;text-decoration:none;font-weight:500;margin-left:auto}
  .pbdots{display:flex;gap:5px}.pbdots i{width:22px;height:6px;border-radius:3px;background:#2b333f}.pbdots i.ok{background:#fff}.pbdots i.on{background:#e0200b}
  .pbfine{max-width:560px;margin:8vh auto 0;padding:28px 22px;text-align:center;display:grid;gap:16px;font-family:system-ui,sans-serif}
  .pbfine .ck{width:76px;height:76px;margin:0 auto;border-radius:50%;display:grid;place-items:center;font-size:38px;background:#d1fae5;color:#047857}
  .pbfine .ck.ko{background:#fee2e2;color:#b91c1c}
  .pbfine h2{margin:0;font-size:26px}.pbfine p{margin:0;opacity:.8;line-height:1.5}
  .pbfine button{font:inherit;font-weight:700;min-height:54px;border-radius:14px;border:0;padding:0 22px;cursor:pointer}
  .pbfine .go{background:#e0200b;color:#fff;font-size:18px}
  .pbfine .alt{background:transparent;border:1px solid currentColor;opacity:.75}`;
  document.head.appendChild(css);
  document.body.classList.add('pb');

  const bar = document.createElement('div'); bar.className = 'pbbar';
  bar.innerHTML = '<span>⚡ Test ' + (idx + 1) + ' di ' + ORDINE.length + '</span><span class="pbdots">' + ORDINE.map((o, i) => '<i class="' + (i < idx ? 'ok' : i === idx ? 'on' : '') + '"></i>').join('') + '</span><a href="power-battery.html">Esci</a>';
  document.body.prepend(bar);

  const vai = () => location.href = next ? next[1] + '?pb=1&v=16' : 'power-battery.html?fine=1&v=16';
  function salvaEvai() {
    const s = window.PB ? PB.sess : null;
    const simulato = (window.PB && PB.sim) || (s && s.sim);
    const r = Lg('pb_run') || run;
    if (s && !simulato) {
      s.pb = r.id; const st = Lg(KEY) || []; st.push(s); Sv(KEY, st);
      if (PASSO === 'occhi' && !Lg('occhi_pos') && s.posa) Sv('occhi_pos', s.posa);
      r.test = r.test || {}; r.test[PASSO] = s.quando;
    } else { r.saltati = r.saltati || {}; r.saltati[PASSO] = 1; }
    Sv('pb_run', r); vai();
  }
  function schermataFine() {
    const s0 = window.PB ? PB.sess : null, sim0 = !!(window.PB && PB.sim);
    if (MOSTRA && s0 && !sim0) {
      document.body.classList.add('mostra');
      const res = q('vRes').querySelector('.res'); let nx = res.querySelector('.pbnext');
      if (!nx) { nx = document.createElement('div'); nx.className = 'pbnext'; res.appendChild(nx); }
      nx.innerHTML = '<p>' + (next ? 'Prossimo test: <b>' + next[2] + '</b>' : 'Hai finito tutti i test.') + '</p><button id="pbGo">' + (next ? 'Continua' : 'Vedi i risultati') + '</button>';
      q('pbGo').onclick = salvaEvai; scrollTo(0, 0); return;
    }
    document.body.classList.remove('mostra');
    const vRes = q('vRes'); let box = vRes.querySelector('.pbfine');
    if (!box) { box = document.createElement('div'); box.className = 'pbfine'; vRes.prepend(box); }
    const s = window.PB ? PB.sess : null, simulato = !!(window.PB && PB.sim);
    const ok = s && !simulato, nome = ORDINE[idx][2];
    const motivo = (q('score') && q('score').innerText.trim()) || 'La prova non è valida.';
    box.innerHTML = ok
      ? '<div class="ck">✓</div><h2>' + nome + ': fatto</h2><p>' + (next ? 'Prossimo test: <b>' + next[2] + '</b>' : 'Hai finito tutti i test. Vediamo la tua batteria.') + '</p><button class="go" id="pbGo">' + (next ? 'Continua' : 'Vedi i risultati') + '</button>'
      : '<div class="ck ko">!</div><h2>' + nome + ': prova non valida</h2><p>' + motivo.slice(0, 400) + '</p><button class="go" id="pbRip">Ripeti la prova</button><button class="alt" id="pbGo">Salta questo test</button>';
    q('pbGo').onclick = salvaEvai;
    const rip = q('pbRip'); if (rip) rip.onclick = () => { const a = q('ancora'); if (a) a.click(); else location.reload(); };
    scrollTo(0, 0);
  }
  const seg = q('seg'); if (seg) { const fb = seg.querySelector('[data-t="frutta"]'); if (fb) fb.click(); seg.style.display = 'none'; }
  window.pbFine = () => { try { schermataFine(); } catch (e) { console.error(e); } };
})();

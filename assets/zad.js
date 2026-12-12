/* Shared behaviour for every day page of زاد. A day page calls Zad.init({date:'YYYY-MM-DD', items:[[id,label],...]}). */
window.Zad = (function () {
  const SW = new URL('../sw.js', document.currentScript.src).href;
  const $ = s => document.querySelector(s);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const longDate = d => new Date(d + 'T12:00:00').toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const hijri = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };

  // text size, remembered on this phone
  let fs = 20; try { fs = +(localStorage.getItem('zad-fs') || 20); } catch (e) {}
  const applyFs = () => document.documentElement.style.setProperty('--fs', fs + 'px');
  applyFs();
  function size(step) { fs = Math.min(28, Math.max(16, fs + step)); applyFs(); try { localStorage.setItem('zad-fs', fs); } catch (e) {} }

  function init(o) {
    const dd = $('#dates'); if (dd) dd.innerHTML = esc(longDate(o.date)) + '<br>' + esc(hijri(o.date));
    const key = 'zad-' + o.date; let st = [];
    try { st = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
    const box = $('#check');
    const render = () => { box.innerHTML = o.items.map((it, i) => `<label><input type="checkbox" data-i="${i}" ${st[i] ? 'checked' : ''}>${esc(it[1])}</label>`).join(''); };
    box.addEventListener('change', e => { st[+e.target.dataset.i] = e.target.checked; try { localStorage.setItem(key, JSON.stringify(st)); } catch (x) {} render(); });
    render();
    try { localStorage.setItem('zad-meta-' + o.date, JSON.stringify(o.items)); } catch (e) {}
    yesterday(o.date);
  }

  function yesterday(date) {
    fetch('../../days.json', { cache: 'no-store' }).then(r => r.json()).then(L => {
      const prev = L.map(x => x.date).filter(d => d < date).sort().pop(); if (!prev) return;
      let st = [], meta = null;
      try { st = JSON.parse(localStorage.getItem('zad-' + prev) || '[]'); meta = JSON.parse(localStorage.getItem('zad-meta-' + prev) || 'null'); } catch (e) {}
      const link = `../${prev}/`; let cls = 'warn', html;
      if (!meta) html = `لم تُفتح قراءة أمس بعد. <a href="${link}">الذهاب إلى قراءة أمس ←</a>`;
      else {
        const miss = meta.filter((m, i) => !st[i]);
        if (!miss.length) { cls = 'good'; html = 'ما شاء الله، اكتملت قراءة أمس كلها. بارك الله فيكم.'; }
        else html = 'من قراءة أمس بقي: ' + miss.map(m => `<a href="${link}#${esc(m[0])}">${esc(m[1])}</a>`).join('، ') + '.';
      }
      const b = document.createElement('div'); b.className = 'yday ' + cls; b.innerHTML = html;
      const m = $('main'); if (m) m.prepend(b);
    }).catch(() => {});
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(SW).catch(() => {});
  return { init, size };
})();

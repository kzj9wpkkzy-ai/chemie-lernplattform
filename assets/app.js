// Chemie-Lernplattform – einfache Single-Page-App ohne Build-Schritt.
// Module stehen in aufgaben/index.json, Aufgaben in aufgaben/<modul>.json.

const app = document.getElementById('app');

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Akzeptiert Dezimalkomma und Punkt, z. B. "0,036" oder "3,75e-4".
function parseZahl(s) {
  const t = String(s).trim().replace(/\s/g, '').replace(',', '.');
  if (t === '') return NaN;
  return Number(t);
}

function richtig(eingabe, aufgabe) {
  const x = parseZahl(eingabe);
  if (!isFinite(x)) return null;
  const tol = Math.abs(aufgabe.antwort) * (aufgabe.toleranz_rel ?? 0.03);
  return Math.abs(x - aufgabe.antwort) <= tol;
}

function fortschritt(modulId) {
  try { return JSON.parse(localStorage.getItem('fortschritt:' + modulId)) || {}; } catch { return {}; }
}
function speichereFortschritt(modulId, aufgabeId) {
  try {
    const f = fortschritt(modulId); f[aufgabeId] = true;
    localStorage.setItem('fortschritt:' + modulId, JSON.stringify(f));
  } catch { /* Speichern nicht möglich – egal */ }
}

async function ladeJson(pfad) {
  const r = await fetch(pfad);
  if (!r.ok) throw new Error(pfad + ' konnte nicht geladen werden');
  return r.json();
}

async function startseite() {
  const { module } = await ladeJson('aufgaben/index.json');
  app.innerHTML = `
    <h1>Chemie interaktiv lernen</h1>
    <p class="lead">Übungsaufgaben mit sofortigem Feedback und Schritt-für-Schritt-Lösungen – von Studierenden für Studierende.</p>
    ${module.map(m => `
      <div class="card">
        <h2><a href="#/${esc(m.id)}">${esc(m.titel)}</a></h2>
        <p class="muted">${esc(m.beschreibung)}</p>
      </div>`).join('')}
    <div class="card">
      <h2>Dein Thema fehlt?</h2>
      <p class="muted">Die Plattform lebt von Beiträgen. Neue Aufgaben schreiben geht ohne Programmierkenntnisse.
      <a href="https://github.com/kzj9wpkkzy-ai/chemie-lernplattform/blob/main/docs/erster-beitrag.md">So machst du mit →</a></p>
    </div>`;
}

async function modulseite(modulId) {
  const { module } = await ladeJson('aufgaben/index.json');
  const m = module.find(x => x.id === modulId);
  if (!m) { app.innerHTML = '<p>Modul nicht gefunden. <a href="#">Zur Startseite</a></p>'; return; }
  const daten = await ladeJson('aufgaben/' + m.datei);
  const f = fortschritt(modulId);
  const geloest = daten.aufgaben.filter(a => f[a.id]).length;

  app.innerHTML = `
    <a href="#" class="back">← Alle Module</a>
    <h1>${esc(daten.modul)}</h1>
    <p class="lead">${esc(daten.einleitung || '')}</p>
    <p class="progress" id="progress">${geloest} von ${daten.aufgaben.length} Aufgaben gelöst</p>
    ${daten.aufgaben.map((a, i) => `
      <div class="card" id="${esc(a.id)}">
        <h3>${i + 1}. ${esc(a.titel)} ${f[a.id] ? '✅' : ''}</h3>
        <p>${esc(a.text)}</p>
        <p class="frage">${esc(a.frage)}</p>
        <div class="row">
          <input type="text" inputmode="decimal" placeholder="Ergebnis" aria-label="Ergebnis">
          <span>${esc(a.einheit || '')}</span>
          <button data-pruefen>Prüfen</button>
          <button class="ghost" data-schritt>Nächster Lösungsschritt</button>
        </div>
        <p class="feedback" aria-live="polite"></p>
        <ol class="schritte"></ol>
      </div>`).join('')}`;

  daten.aufgaben.forEach(a => {
    const el = document.getElementById(a.id);
    const input = el.querySelector('input');
    const fb = el.querySelector('.feedback');
    const liste = el.querySelector('.schritte');
    let gezeigt = 0;

    const pruefen = () => {
      const ok = richtig(input.value, a);
      if (ok === null) { fb.className = 'feedback bad'; fb.textContent = 'Bitte eine Zahl eingeben (Komma oder Punkt).'; return; }
      if (ok) {
        fb.className = 'feedback ok';
        fb.textContent = 'Richtig! 🎉';
        speichereFortschritt(modulId, a.id);
        const n = Object.keys(fortschritt(modulId)).length;
        document.getElementById('progress').textContent = `${n} von ${daten.aufgaben.length} Aufgaben gelöst`;
      } else {
        fb.className = 'feedback bad';
        fb.textContent = 'Noch nicht. Tipp: Schau dir den nächsten Lösungsschritt an.';
      }
    };
    el.querySelector('[data-pruefen]').addEventListener('click', pruefen);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') pruefen(); });

    el.querySelector('[data-schritt]').addEventListener('click', e => {
      if (gezeigt < a.schritte.length) {
        const li = document.createElement('li');
        li.textContent = a.schritte[gezeigt++];
        liste.appendChild(li);
      }
      if (gezeigt >= a.schritte.length) { e.target.disabled = true; e.target.textContent = 'Lösung vollständig'; }
    });
  });
}

async function route() {
  const id = location.hash.replace(/^#\/?/, '');
  try {
    if (id) await modulseite(id); else await startseite();
  } catch (err) {
    app.innerHTML = `<p>Fehler beim Laden: ${esc(err.message)}</p>`;
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

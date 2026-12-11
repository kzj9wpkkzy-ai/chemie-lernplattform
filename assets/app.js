// Chemie-Lernplattform – einfache Single-Page-App ohne Build-Schritt.
// Module stehen in aufgaben/index.json, Aufgaben in aufgaben/<modul>.json.
// Werkzeuge (Molekülbetrachter, Titrationssimulator) stehen weiter unten.

const app = document.getElementById('app');

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Akzeptiert Dezimalkomma und Punkt, z. B. "0,036" oder "3,75e-4", sowie das Minuszeichen "−".
function parseZahl(s) {
  const t = String(s).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if (t === '') return NaN;
  return Number(t);
}

function richtig(eingabe, aufgabe) {
  const x = parseZahl(eingabe);
  if (!isFinite(x)) return null;
  const tol = Math.abs(aufgabe.antwort) * (aufgabe.toleranz_rel ?? 0.03);
  return Math.abs(x - aufgabe.antwort) <= tol + 1e-12;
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

function ladeSkript(src) {
  return new Promise((ok, fehler) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => fehler(new Error('Skript konnte nicht geladen werden'));
    document.head.appendChild(s);
  });
}

// ---------- Startseite ----------

const KACHELN = {
  'allgemein-anorganisch': ['Ac', 1, ''], 'stoechiometrie': ['St', 2, ''], 'saeuren-basen': ['pH', 3, ''],
  'analytik': ['An', 4, ''], 'physikalische-chemie': ['Pc', 5, ''], 'fehlerfortpflanzung': ['Δx', 6, 'amber'],
  'praktikum-komplexometrie': ['Ca', 20, 'teal'], 'praktikum-aas': ['As', 21, 'teal'], 'praktikum-uvvis': ['V', 23, 'teal'],
  'praktikum-entmischung': ['Em', 24, 'teal'], 'praktikum-kryoskopie': ['Kr', 25, 'teal'], 'praktikum-dampfdruck': ['Dd', 26, 'teal'],
  'molekuele': ['3D', 30, 'amber'], 'titration': ['Ti', 31, 'amber'], 'stoffsuche': ['Ss', 32, 'amber'], 'vergleich': ['Vg', 33, 'amber']
};
function kachel(id, titel) {
  const [s, z, farbe] = KACHELN[id] || [titel.slice(0, 2), '', ''];
  return `<div class="kachel ${farbe}"><span class="z">${z}</span><span class="s">${esc(s)}</span></div>`;
}

async function startseite() {
  const { module, werkzeuge = [] } = await ladeJson('aufgaben/index.json');
  const anzahl = await Promise.all(module.map(m => ladeJson('aufgaben/' + m.datei).then(d => d.aufgaben.length).catch(() => 0)));
  const summe = anzahl.reduce((a, b) => a + b, 0);
  const karte = (m, i, n) => {
    const geloest = Object.keys(fortschritt(m.id)).length;
    const anteil = n ? Math.round(geloest / n * 100) : 0;
    return `<a class="card modulkarte rise" style="--i:${i}" href="#/${esc(m.id)}">
      ${kachel(m.id, m.titel)}
      <div style="flex:1">
        <h3>${esc(m.titel.replace(/^Praktikum: /, ''))}</h3>
        <p>${esc(m.beschreibung)}</p>
        <div class="balken" title="${anteil} % gelöst"><i style="width:${anteil}%"></i></div>
        <div class="meta">${n} Aufgaben${geloest ? ` · ${geloest} gelöst` : ''}</div>
      </div></a>`;
  };
  const grundlagen = [], praktikum = [];
  module.forEach((m, i) => (m.id.startsWith('praktikum-') ? praktikum : grundlagen).push([m, anzahl[i]]));

  app.innerHTML = `
    <section class="glass hero rise">
      <div class="eyebrow">Open Source · von Studierenden für Studierende</div>
      <h1>Chemie interaktiv lernen</h1>
      <p class="lead">Übungsaufgaben mit sofortigem Feedback und Schritt-für-Schritt-Lösungen, Praktikumsversuche mit echten Referenzdaten und Werkzeuge, die rechnen, simulieren und vergleichen.</p>
      <div class="kennzahlen">
        <span class="pille"><b>${module.length}</b>Module</span>
        <span class="pille"><b>${summe}</b>Aufgaben</span>
        <span class="pille"><b>${werkzeuge.length}</b>Werkzeuge</span>
      </div>
      <div class="row">
        <button id="los">Jetzt üben</button>
        <a class="knopf" href="https://github.com/kzj9wpkkzy-ai/chemie-lernplattform/blob/main/docs/erster-beitrag.md">Mitmachen</a>
      </div>
      <div class="hero-kachel glass"><span class="z">6</span><span class="s">C</span><span class="n">Chemie · 12,011</span></div>
    </section>

    <div class="abschnitt-kopf" id="grundlagen"><div><div class="eyebrow">Teil 1</div><h2>Grundlagen</h2></div><span class="muted">Theorie & Rechnen</span></div>
    <div class="grid">${grundlagen.map(([m, n], i) => karte(m, i, n)).join('')}</div>

    <div class="abschnitt-kopf"><div><div class="eyebrow">Teil 2</div><h2>Praktikum</h2></div><span class="muted">Versuche & Auswertung</span></div>
    <div class="grid">${praktikum.map(([m, n], i) => karte(m, i, n)).join('')}</div>

    <div class="abschnitt-kopf"><div><div class="eyebrow">Teil 3</div><h2>Werkzeuge</h2></div><span class="muted">Simulieren & Vergleichen</span></div>
    <div class="grid">${werkzeuge.map((w, i) => `
      <a class="card modulkarte rise" style="--i:${i}" href="#/werkzeug/${esc(w.id)}">
        ${kachel(w.id, w.titel)}
        <div><h3>${esc(w.titel)}</h3><p>${esc(w.beschreibung)}</p></div></a>`).join('')}
    </div>

    <div class="card glass" style="margin-top:36px">
      <div class="eyebrow">Mitmachen</div>
      <h2>Dein Thema fehlt?</h2>
      <p class="muted">Die Plattform lebt von Beiträgen. Neue Aufgaben schreiben geht ohne Programmierkenntnisse – und eigene Messreihen kannst du als Referenz beisteuern.
      <a href="https://github.com/kzj9wpkkzy-ai/chemie-lernplattform/blob/main/docs/erster-beitrag.md">So machst du mit →</a></p>
    </div>`;
  document.getElementById('los').addEventListener('click', () => document.getElementById('grundlagen').scrollIntoView({ behavior: 'smooth' }));
}

// ---------- Übungsmodule ----------

function aufgabeHtml(a, i, geloest) {
  const eingabe = a.typ === 'auswahl'
    ? `<div class="optionen">${a.optionen.map((o, k) => `
        <label><input type="radio" name="${esc(a.id)}" value="${k}"> ${esc(o)}</label>`).join('')}
       </div>
       <div class="row"><button data-pruefen>Prüfen</button>
       <button class="ghost" data-schritt>Nächster Lösungsschritt</button></div>`
    : `<div class="row">
        <input type="text" inputmode="decimal" placeholder="Ergebnis" aria-label="Ergebnis">
        <span>${esc(a.einheit || '')}</span>
        <button data-pruefen>Prüfen</button>
        <button class="ghost" data-schritt>Nächster Lösungsschritt</button>
       </div>`;
  return `
    <div class="card" id="${esc(a.id)}">
      <h3>${i + 1}. ${esc(a.titel)} <span data-haken>${geloest ? '✅' : ''}</span></h3>
      <p>${esc(a.text)}</p>
      <p class="frage">${esc(a.frage)}</p>
      ${eingabe}
      <p class="feedback" aria-live="polite"></p>
      <ol class="schritte"></ol>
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
    <a href="#" class="back">← Übersicht</a>
    <div class="eyebrow">${m.id.startsWith('praktikum-') ? 'Praktikum' : 'Grundlagen'} · ${daten.aufgaben.length} Aufgaben</div>
    <h1>${esc(daten.modul)}</h1>
    <p class="lead">${esc(daten.einleitung || '')}</p>
    <p class="progress" id="progress">${geloest} von ${daten.aufgaben.length} Aufgaben gelöst</p>
    ${daten.aufgaben.map((a, i) => aufgabeHtml(a, i, f[a.id])).join('')}
    ${(m.quellen || []).length ? `<div class="card quellen"><h3>Zum Weiterlesen – freie Quellen</h3><ul>${m.quellen.map(q => `<li><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.titel)}</a> <span class="muted">(${esc(q.lizenz)})</span></li>`).join('')}</ul><p class="muted">Externe Inhalte werden nur verlinkt. Welche Quellen wir unter welchen Bedingungen übernehmen dürfen, steht in docs/freie-quellen.md.</p></div>` : ''}`;

  daten.aufgaben.forEach(a => {
    const el = document.getElementById(a.id);
    const fb = el.querySelector('.feedback');
    const liste = el.querySelector('.schritte');
    let gezeigt = 0;

    const pruefen = () => {
      let ok;
      if (a.typ === 'auswahl') {
        const gewaehlt = el.querySelector('input[type=radio]:checked');
        ok = gewaehlt ? Number(gewaehlt.value) === a.antwort_index : null;
        if (ok === null) { fb.className = 'feedback bad'; fb.textContent = 'Bitte eine Antwort auswählen.'; return; }
      } else {
        ok = richtig(el.querySelector('input').value, a);
        if (ok === null) { fb.className = 'feedback bad'; fb.textContent = 'Bitte eine Zahl eingeben (Komma oder Punkt).'; return; }
      }
      if (ok) {
        fb.className = 'feedback ok';
        fb.textContent = 'Richtig! 🎉';
        el.querySelector('[data-haken]').textContent = '✅';
        speichereFortschritt(modulId, a.id);
        const n = Object.keys(fortschritt(modulId)).length;
        document.getElementById('progress').textContent = `${n} von ${daten.aufgaben.length} Aufgaben gelöst`;
      } else {
        fb.className = 'feedback bad';
        fb.textContent = 'Noch nicht. Tipp: Schau dir den nächsten Lösungsschritt an.';
      }
    };
    el.querySelector('[data-pruefen]').addEventListener('click', pruefen);
    const feld = el.querySelector('input[type=text]');
    if (feld) feld.addEventListener('keydown', e => { if (e.key === 'Enter') pruefen(); });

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

// ---------- Werkzeug: 3D-Molekülbetrachter ----------
// Strukturdaten kommen live von PubChem (öffentliche Datenbank des NIH), dargestellt mit 3Dmol.js.

const MOLEKUELE = [
  ['Wasser', 'water'], ['Ammoniak', 'ammonia'], ['Methan', 'methane'], ['Ethanol', 'ethanol'],
  ['Essigsäure', 'acetic acid'], ['Benzol', 'benzene'], ['Glucose', 'glucose'],
  ['Koffein', 'caffeine'], ['Aspirin', 'aspirin'], ['Aceton', 'acetone'], ['Harnstoff', 'urea']
];

async function molekuelseite() {
  app.innerHTML = `
    <a href="#" class="back">← Übersicht</a>
    <h1>3D-Molekülbetrachter</h1>
    <p class="lead">Mit der Maus drehen, mit dem Mausrad zoomen. Strukturdaten: PubChem.</p>
    <div class="row chips">${MOLEKUELE.map(([de, en]) => `<button class="ghost" data-mol="${esc(en)}" data-name="${esc(de)}">${esc(de)}</button>`).join('')}</div>
    <div class="row">
      <input type="text" id="molsuche" placeholder="englischer Name, z. B. toluene" style="width:260px">
      <button id="molladen">Anzeigen</button>
      <select id="molstil" aria-label="Darstellung">
        <option value="kugelstab">Kugel-Stab</option>
        <option value="stab">Stab</option>
        <option value="kalotten">Kalotten</option>
      </select>
    </div>
    <div id="viewer" class="viewer"></div>
    <p id="molinfo" class="muted"></p>`;

  const info = document.getElementById('molinfo');
  info.textContent = 'Lade 3D-Bibliothek …';
  try {
    await ladeSkript('https://cdn.jsdelivr.net/npm/3dmol@2.4.2/build/3Dmol-min.js');
  } catch (e) { info.textContent = 'Die 3D-Bibliothek konnte nicht geladen werden. Bist du online?'; return; }

  const viewer = $3Dmol.createViewer(document.getElementById('viewer'), { backgroundColor: 'white' });
  const stile = {
    kugelstab: { stick: { radius: 0.15 }, sphere: { scale: 0.25 } },
    stab: { stick: { radius: 0.2 } },
    kalotten: { sphere: {} }
  };
  const stilSetzen = () => { viewer.setStyle({}, stile[document.getElementById('molstil').value]); viewer.render(); };

  async function zeige(name, anzeige = name) {
    info.textContent = `Lade „${anzeige}“ …`;
    const basis = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/' + encodeURIComponent(name);
    try {
      const r = await fetch(basis + '/SDF?record_type=3d');
      if (!r.ok) throw new Error();
      const sdf = await r.text();
      viewer.clear(); viewer.addModel(sdf, 'sdf'); stilSetzen(); viewer.zoomTo(); viewer.render();
      try {
        const p = await (await fetch(basis + '/property/MolecularFormula,MolecularWeight/JSON')).json();
        const d = p.PropertyTable.Properties[0];
        info.textContent = `${anzeige}: Summenformel ${d.MolecularFormula}, molare Masse ${Number(d.MolecularWeight).toFixed(2).replace('.', ',')} g/mol`;
      } catch { info.textContent = anzeige; }
    } catch {
      info.textContent = `Keine 3D-Struktur für „${name}“ gefunden. Tipp: englischen Namen verwenden.`;
    }
  }

  app.querySelectorAll('[data-mol]').forEach(b => b.addEventListener('click', () => zeige(b.dataset.mol, b.dataset.name)));
  document.getElementById('molladen').addEventListener('click', () => { const n = document.getElementById('molsuche').value.trim(); if (n) zeige(n); });
  document.getElementById('molsuche').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('molladen').click(); });
  document.getElementById('molstil').addEventListener('change', stilSetzen);
  zeige('caffeine', 'Koffein');
}

// ---------- Werkzeug: Titrationssimulator ----------
// Exakte Rechnung über die Ladungsbilanz: [H⁺] + [Na⁺] = [OH⁻] + [A⁻], gelöst per Bisektion.

function phBerechnen(cS, vS, cB, vB, pKs) {
  const Ka = Math.pow(10, -pKs), Kw = 1e-14, V = vS + vB;
  const cA = cS * vS / V, cNa = cB * vB / V;
  const f = lg => { const h = Math.pow(10, lg); return h + cNa - Kw / h - cA * Ka / (Ka + h); };
  let lo = -15, hi = 2;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; }
  return -(lo + hi) / 2;
}

function titrationsseite() {
  app.innerHTML = `
    <a href="#" class="back">← Übersicht</a>
    <h1>Titrationssimulator</h1>
    <p class="lead">Einprotonige Säure wird mit Natronlauge titriert. Ändere die Werte und beobachte die Kurve.</p>
    <div class="card regler">
      <label>Säure
        <select id="t-art"><option value="schwach">schwache Säure</option><option value="stark">starke Säure (z. B. HCl)</option></select></label>
      <label>pKs <input type="range" id="t-pks" min="2" max="11" step="0.01" value="4.76"> <output id="o-pks"></output></label>
      <label>c(Säure) in mol/L <input type="range" id="t-cs" min="0.001" max="0.5" step="0.001" value="0.1"> <output id="o-cs"></output></label>
      <label>V(Säure) in mL <input type="range" id="t-vs" min="5" max="50" step="0.5" value="20"> <output id="o-vs"></output></label>
      <label>c(NaOH) in mol/L <input type="range" id="t-cb" min="0.001" max="0.5" step="0.001" value="0.1"> <output id="o-cb"></output></label>
    </div>
    <canvas id="t-kurve" width="720" height="420" class="kurve" aria-label="Titrationskurve"></canvas>
    <div class="card" id="t-werte"></div>`;

  const ids = ['art', 'pks', 'cs', 'vs', 'cb'];
  const el = Object.fromEntries(ids.map(i => [i, document.getElementById('t-' + i)]));
  const zahl = x => x.toLocaleString('de-DE', { maximumFractionDigits: 3 });

  function zeichnen() {
    const stark = el.art.value === 'stark';
    el.pks.disabled = stark;
    const pKs = stark ? -10 : Number(el.pks.value);
    const cS = Number(el.cs.value), vS = Number(el.vs.value), cB = Number(el.cb.value);
    ['pks', 'cs', 'vs', 'cb'].forEach(i => { document.getElementById('o-' + i).textContent = zahl(Number(el[i].value)); });
    const vEq = cS * vS / cB, vMax = 2 * vEq;

    const cv = document.getElementById('t-kurve'), g = cv.getContext('2d');
    const W = cv.width, H = cv.height, L = 50, R = 15, T = 15, B = 40;
    const x = v => L + (W - L - R) * v / vMax, y = p => T + (H - T - B) * (14 - p) / 14;
    const dunkel = matchMedia('(prefers-color-scheme: dark)').matches;
    const farbe = dunkel ? '#e6e9ef' : '#1d2330', gitter = dunkel ? '#2a3140' : '#e3e7ee';
    g.clearRect(0, 0, W, H);
    g.font = '13px system-ui'; g.lineWidth = 1;
    for (let p = 0; p <= 14; p += 2) {
      g.strokeStyle = gitter; g.beginPath(); g.moveTo(L, y(p)); g.lineTo(W - R, y(p)); g.stroke();
      g.fillStyle = farbe; g.fillText(String(p), L - 22, y(p) + 4);
    }
    for (let i = 0; i <= 4; i++) {
      const v = vMax * i / 4; g.fillText(zahl(v), x(v) - 10, H - B + 18);
    }
    g.fillText('V(NaOH) in mL', W / 2 - 40, H - 6);
    g.save(); g.translate(14, H / 2 + 10); g.rotate(-Math.PI / 2); g.fillText('pH', 0, 0); g.restore();

    g.strokeStyle = '#1f6feb'; g.lineWidth = 2.5; g.beginPath();
    for (let i = 0; i <= 400; i++) {
      const v = vMax * i / 400, p = phBerechnen(cS, vS, cB, v, pKs);
      i ? g.lineTo(x(v), y(p)) : g.moveTo(x(v), y(p));
    }
    g.stroke();

    const pEq = phBerechnen(cS, vS, cB, vEq, pKs);
    const pHalb = phBerechnen(cS, vS, cB, vEq / 2, pKs);
    g.fillStyle = '#cf222e'; g.beginPath(); g.arc(x(vEq), y(pEq), 5, 0, 7); g.fill();
    g.fillText('ÄP', x(vEq) + 8, y(pEq) - 6);
    if (!stark) { g.fillStyle = '#1a7f37'; g.beginPath(); g.arc(x(vEq / 2), y(pHalb), 5, 0, 7); g.fill(); g.fillText('HÄP', x(vEq / 2) + 8, y(pHalb) + 16); }

    document.getElementById('t-werte').innerHTML = `
      <p><strong>Anfangs-pH:</strong> ${zahl(phBerechnen(cS, vS, cB, 0, pKs))}</p>
      <p><strong>Äquivalenzpunkt (ÄP):</strong> V = ${zahl(vEq)} mL, pH = ${zahl(pEq)}</p>
      ${stark ? '<p class="muted">Bei einer starken Säure liegt der ÄP bei pH 7.</p>'
              : `<p><strong>Halbäquivalenzpunkt (HÄP):</strong> V = ${zahl(vEq / 2)} mL, pH = ${zahl(pHalb)} ≈ pKs</p>
                 <p class="muted">Am HÄP ist [HA] = [A⁻] – dort hat der Puffer seine größte Kapazität. Der ÄP liegt bei einer schwachen Säure im Basischen.</p>`}`;
  }
  ids.forEach(i => el[i].addEventListener('input', zeichnen));
  zeichnen();
}

// ---------- Werkzeug: Stoffsuche aus Messwerten ----------
// Rechnet aus Messwerten eine Kenngröße aus und vergleicht sie mit Literaturwerten in aufgaben/stoffdaten.json.
// Ergebnis ist ein Hinweis auf passende Stoffe, kein Beweis.

const STOFF_METHODEN = {
  kryoskopie: {
    titel: 'Kryoskopie → molare Masse',
    felder: [['ms', 'Masse gelöster Stoff in g', '2,50'], ['mlm', 'Masse Lösungsmittel in g', '50,0'], ['dT', 'Gefrierpunktserniedrigung ΔT in K', '5,21']],
    mitLoesungsmittel: true
  },
  dampfdruck: {
    titel: 'Dampfdruck → Siedepunkt und Verdampfungsenthalpie',
    felder: [['t1', 'Temperatur 1 in °C', '25'], ['p1', 'Dampfdruck 1 in kPa', '3,17'], ['t2', 'Temperatur 2 in °C', '50'], ['p2', 'Dampfdruck 2 in kPa', '12,35']]
  },
  aas: { titel: 'AAS → Element aus der Messwellenlänge', felder: [['nm', 'Wellenlänge in nm', '422,7']] },
  uvvis: { titel: 'UV/Vis → farbige Spezies aus λmax', felder: [['nm', 'Absorptionsmaximum λmax in nm', '760']] }
};

function treffer(liste, wert, schluessel, anzahl = 3) {
  return liste.map(s => ({ ...s, abw: (wert - s[schluessel]) / s[schluessel] * 100 }))
    .sort((a, b) => Math.abs(a.abw) - Math.abs(b.abw)).slice(0, anzahl);
}

async function stoffsuchseite() {
  const daten = await ladeJson('aufgaben/stoffdaten.json');
  const zahl = (x, st = 2) => x.toLocaleString('de-DE', { maximumFractionDigits: st });
  app.innerHTML = `
    <a href="#" class="back">← Übersicht</a>
    <h1>Stoffsuche aus Messwerten</h1>
    <p class="lead">Gib deine Messwerte ein: Das Werkzeug rechnet die Kenngröße aus und schlägt passende Stoffe aus einer Vergleichstabelle vor. Das ist ein Hinweis, kein Beweis – prüfe das Ergebnis immer mit weiteren Daten.</p>
    <div class="card regler">
      <label>Messmethode <select id="s-methode">${Object.entries(STOFF_METHODEN).map(([k, m]) => `<option value="${k}">${esc(m.titel)}</option>`).join('')}</select></label>
      <div id="s-felder" class="regler"></div>
      <div class="row"><button id="s-los">Auswerten</button></div>
    </div>
    <div class="card" id="s-ergebnis"><p class="muted">Noch keine Auswertung.</p></div>`;

  const methode = document.getElementById('s-methode');
  const felderEl = document.getElementById('s-felder');
  const erg = document.getElementById('s-ergebnis');

  function felderZeigen() {
    const m = STOFF_METHODEN[methode.value];
    felderEl.innerHTML = (m.mitLoesungsmittel
      ? `<label>Lösungsmittel <select id="s-lm">${daten.kryoskopie_loesungsmittel.map((l, i) => `<option value="${i}" ${l.name === 'Cyclohexan' ? 'selected' : ''}>${esc(l.name)} (K_f = ${zahl(l.Kf)} K·kg/mol)</option>`).join('')}</select></label>` : '')
      + m.felder.map(([id, text, bsp]) => `<label>${esc(text)} <input type="text" inputmode="decimal" id="s-${id}" value="${bsp}"></label>`).join('');
    erg.innerHTML = '<p class="muted">Beispielwerte sind eingetragen – ersetze sie durch deine Messwerte.</p>';
  }

  function tabelle(liste, spalte, einheit, nk = 2) {
    return `<table class="treffer"><tr><th>Vorschlag</th><th>Literatur</th><th>Abweichung</th></tr>${liste.map(t => `
      <tr><td>${esc(t.name)}${t.formel ? ' (' + esc(t.formel) + ')' : ''}</td><td>${zahl(t[spalte], nk)} ${einheit}</td>
      <td class="${Math.abs(t.abw) <= 3 ? 'ok' : Math.abs(t.abw) <= 8 ? 'mittel' : 'bad'}">${t.abw >= 0 ? '+' : ''}${zahl(t.abw, 1)} %</td></tr>`).join('')}</table>`
      + (liste.length > 1 && Math.abs(Math.abs(liste[0].abw) - Math.abs(liste[1].abw)) < 1
        ? `<p class="feedback bad">${esc(liste[0].name)} und ${esc(liste[1].name)} liegen fast gleich nah – diese Messung allein kann sie nicht unterscheiden. Nutze einen weiteren Messwert (z. B. Dichte, Brechungsindex, Schmelzpunkt).</p>` : '');
  }

  function auswerten() {
    const w = id => parseZahl(document.getElementById('s-' + id).value);
    const R = 8.314;
    try {
      if (methode.value === 'kryoskopie') {
        const lm = daten.kryoskopie_loesungsmittel[Number(document.getElementById('s-lm').value)];
        const [ms, mlm, dT] = [w('ms'), w('mlm'), w('dT')];
        if (![ms, mlm, dT].every(x => x > 0)) throw new Error();
        const M = lm.Kf * ms / (dT * mlm / 1000);
        erg.innerHTML = `<p><strong>Molare Masse:</strong> M = K_f · m(Stoff) / (ΔT · m(LM)) = ${zahl(lm.Kf)} · ${zahl(ms)} g / (${zahl(dT)} K · ${zahl(mlm / 1000, 4)} kg) = <strong>${zahl(M, 1)} g/mol</strong></p>
          ${tabelle(treffer(daten.molare_massen, M, 'M'), 'M', 'g/mol')}
          <p class="muted">Achtung: Salze zerfallen in Ionen (van-'t-Hoff-Faktor i), dann erscheint M um den Faktor i zu klein.</p>`;
      } else if (methode.value === 'dampfdruck') {
        const T1 = w('t1') + 273.15, T2 = w('t2') + 273.15, p1 = w('p1'), p2 = w('p2');
        if (![p1, p2].every(x => x > 0) || T1 === T2) throw new Error();
        const dH = R * Math.log(p2 / p1) / (1 / T1 - 1 / T2);
        const Tb = 1 / (1 / T1 - R / dH * Math.log(101.325 / p1));
        const liste = treffer(daten.fluessigkeiten, Tb, 'Tb');
        erg.innerHTML = `<p><strong>Verdampfungsenthalpie</strong> (Clausius-Clapeyron): ΔH_v = R · ln(p₂/p₁) / (1/T₁ − 1/T₂) = <strong>${zahl(dH / 1000, 1)} kJ/mol</strong></p>
          <p><strong>Normalsiedepunkt</strong> (p = 101,325 kPa): T_b = <strong>${zahl(Tb, 1)} K</strong> (${zahl(Tb - 273.15, 1)} °C)</p>
          ${tabelle(liste, 'Tb', 'K', 1)}
          <p class="muted">Vergleich ΔH_v der Vorschläge: ${liste.map(t => `${esc(t.name)} ${zahl(t.dHvap, 1)} kJ/mol`).join(' · ')}. ΔH_v hängt etwas von der Temperatur ab – bei Messungen weit unter dem Siedepunkt liegt der Wert meist höher als der Literaturwert am Siedepunkt.</p>`;
      } else {
        const nm = w('nm');
        if (!(nm > 0)) throw new Error();
        const liste = methode.value === 'aas' ? daten.aas_linien : daten.uvvis_spezies;
        erg.innerHTML = `${tabelle(treffer(liste, nm, 'nm'), 'nm', 'nm', 1)}
          <p class="muted">${methode.value === 'aas'
            ? 'Hier sind nur die Hauptresonanzlinien hinterlegt. Viele Elemente haben weitere Linien – im Zweifel das Lampen-Datenblatt prüfen.'
            : 'UV/Vis-Banden sind breit und hängen von Lösungsmittel, pH und Liganden ab. Die Vorschläge sind grobe Richtwerte.'}</p>`;
      }
    } catch {
      erg.innerHTML = '<p class="feedback bad">Bitte alle Felder mit gültigen, positiven Zahlen füllen.</p>';
    }
  }

  methode.addEventListener('change', felderZeigen);
  document.getElementById('s-los').addEventListener('click', auswerten);
  felderZeigen();
}

// ---------- Werkzeug: Messwerte vergleichen ----------
// Vergleicht eigene Messwerte mit einer Referenz-Messreihe aus daten/ (Welch-t-Test, 95 %).

function lnGamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t);
  let s = 1.000000000190015; for (const k of c) s += k / ++y;
  return -t + Math.log(2.5066282746310005 * s / x);
}
function betaCF(a, b, x) {
  let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
  if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
  for (let m = 1; m <= 200; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-12) break;
  }
  return h;
}
function betaI(a, b, x) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betaCF(a, b, x) / a : 1 - bt * betaCF(b, a, 1 - x) / b;
}
// zweiseitiger p-Wert der t-Verteilung
const pWertT = (t, df) => betaI(df / 2, 0.5, df / (df + t * t));
// kritischer t-Wert (zweiseitig, alpha)
function tKrit(df, alpha = 0.05) { let lo = 0, hi = 1000; for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (pWertT(mid, df) > alpha) lo = mid; else hi = mid; } return (lo + hi) / 2; }

function kennwerte(x) {
  const n = x.length, mw = x.reduce((a, b) => a + b, 0) / n;
  const s = n > 1 ? Math.sqrt(x.reduce((a, b) => a + (b - mw) ** 2, 0) / (n - 1)) : NaN;
  return { n, mw, s, ki: n > 1 ? tKrit(n - 1) * s / Math.sqrt(n) : NaN };
}

function werteLesen(text) {
  return text.split(/[\s;]+/).map(t => t.trim()).filter(Boolean).map(t => Number(t.replace(',', '.').replace('−', '-'))).filter(v => isFinite(v));
}

async function vergleichsseite() {
  const { datensaetze } = await ladeJson('daten/index.json');
  const saetze = await Promise.all(datensaetze.map(d => ladeJson('daten/' + d.json)));
  const zahl = (x, st = 4) => isFinite(x) ? x.toLocaleString('de-DE', { maximumFractionDigits: st }) : '–';
  const optionen = saetze.flatMap((d, i) => d.messreihen.map((r, k) => `<option value="${i}:${k}">${esc(d.titel)} – ${esc(r.id)} (${esc(r.methode)})</option>`)).join('');
  app.innerHTML = `
    <a href="#" class="back">← Übersicht</a>
    <h1>Messwerte vergleichen</h1>
    <p class="lead">Füge deine eigenen Messwerte ein und vergleiche sie mit einer Referenz-Messreihe. Ein Welch-t-Test (95 %) prüft, ob sich die Mittelwerte signifikant unterscheiden. Die Rohdaten gibt es auch als <a href="https://github.com/kzj9wpkkzy-ai/chemie-lernplattform/tree/main/daten" target="_blank" rel="noopener">JSON und CSV</a> – so kann sie auch deine eigene KI auswerten.</p>
    <div class="card regler">
      <label>Referenz <select id="v-ref">${optionen}</select></label>
      <label><span>Ausreißer der Referenz (Grubbs) weglassen</span> <input type="checkbox" id="v-ohne" checked></label>
      <label>Deine Werte <textarea id="v-werte" rows="4" placeholder="z. B. 15,10; 15,05; 14,95 – getrennt durch Leerzeichen, Zeilenumbruch oder Semikolon"></textarea></label>
      <div class="row"><button id="v-los">Vergleichen</button></div>
    </div>
    <div class="card" id="v-ergebnis"><p class="muted">Noch kein Vergleich.</p></div>`;

  document.getElementById('v-los').addEventListener('click', () => {
    const [i, k] = document.getElementById('v-ref').value.split(':').map(Number);
    const reihe = saetze[i].messreihen[k];
    const raus = document.getElementById('v-ohne').checked ? (reihe.ergebnis?.ausreisser_grubbs || []) : [];
    const rest = [...raus];
    const refWerte = reihe.werte.filter(v => { const j = rest.indexOf(v); if (j >= 0) { rest.splice(j, 1); return false; } return true; });
    const eigene = werteLesen(document.getElementById('v-werte').value);
    const erg = document.getElementById('v-ergebnis');
    if (eigene.length < 2) { erg.innerHTML = '<p class="feedback bad">Bitte mindestens zwei eigene Messwerte eingeben.</p>'; return; }
    const a = kennwerte(eigene), b = kennwerte(refWerte);
    const se2 = a.s ** 2 / a.n + b.s ** 2 / b.n;
    const t = (a.mw - b.mw) / Math.sqrt(se2);
    const df = se2 ** 2 / ((a.s ** 2 / a.n) ** 2 / (a.n - 1) + (b.s ** 2 / b.n) ** 2 / (b.n - 1));
    const p = pWertT(Math.abs(t), df);
    const abw = (a.mw - b.mw) / b.mw * 100;
    const passt = p >= 0.05;
    const e = reihe.einheit;
    erg.innerHTML = `
      <table class="treffer">
        <tr><th></th><th>Deine Werte</th><th>Referenz</th></tr>
        <tr><td>n</td><td>${a.n}</td><td>${b.n}</td></tr>
        <tr><td>Mittelwert</td><td>${zahl(a.mw)} ${e}</td><td>${zahl(b.mw)} ${e}</td></tr>
        <tr><td>Standardabweichung</td><td>${zahl(a.s)} ${e}</td><td>${zahl(b.s)} ${e}</td></tr>
        <tr><td>95-%-Vertrauensbereich</td><td>± ${zahl(a.ki)} ${e}</td><td>± ${zahl(b.ki)} ${e}</td></tr>
      </table>
      <p>Abweichung der Mittelwerte: <strong>${abw >= 0 ? '+' : ''}${zahl(abw, 2)} %</strong> · Welch-t-Test: t = ${zahl(t, 3)}, Freiheitsgrade ≈ ${zahl(df, 1)}, <strong>p = ${zahl(p, 4)}</strong></p>
      <p class="feedback ${passt ? 'ok' : 'bad'}">${passt
        ? 'Kein signifikanter Unterschied (p ≥ 0,05): Deine Werte passen zur Referenz.'
        : 'Signifikanter Unterschied (p < 0,05): Deine Werte weichen systematisch ab. Prüfe Titer, Probevolumen, Endpunkterkennung und ob wirklich dieselbe Probe verwendet wurde.'}</p>
      <p class="muted">Ein Vergleich ist nur sinnvoll bei gleicher Probe und gleichen Bedingungen: ${esc(saetze[i].hinweise || '')}</p>`;
  });
}

// ---------- Navigation ----------

const WERKZEUGE = { molekuele: molekuelseite, titration: titrationsseite, stoffsuche: stoffsuchseite, vergleich: vergleichsseite };

async function route() {
  const id = location.hash.replace(/^#\/?/, '');
  try {
    if (id.startsWith('werkzeug/')) {
      const w = WERKZEUGE[id.slice(9)];
      if (w) await w(); else app.innerHTML = '<p>Werkzeug nicht gefunden. <a href="#">Zur Startseite</a></p>';
    } else if (id) await modulseite(id);
    else await startseite();
  } catch (err) {
    app.innerHTML = `<p>Fehler beim Laden: ${esc(err.message)}</p>`;
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

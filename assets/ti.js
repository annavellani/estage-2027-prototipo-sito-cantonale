// Prototipo dimostrativo non ufficiale · Estage con una gerarchia visiva nuova
const D = window.DATI;
const $ = s => document.querySelector(s);
const nomeComp = Object.fromEntries(D.competenze.map(c => [c.id, c.nome]));
const breve = n => n.replace(/\s*[–(].*$/, "");

// ---- Pagina Estage: offerte prima di tutto ----
function offerte() {
  const lista = $("#offerte"); if (!lista) return;
  const cerca = $("#cerca"), chips = $("#chips"), esito = $("#esito");
  const scelte = new Set();
  chips.innerHTML = D.competenze.map(c => `<button class="chip" type="button" aria-pressed="false" data-c="${c.id}">${c.nome}</button>`).join("");
  chips.onclick = e => { const b = e.target.closest(".chip"); if (!b) return; scelte.has(b.dataset.c) ? scelte.delete(b.dataset.c) : scelte.add(b.dataset.c); aggiorna(); };
  cerca.oninput = aggiorna;
  function aggiorna() {
    chips.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", scelte.has(b.dataset.c)));
    const q = cerca.value.trim().toLowerCase();
    const pos = D.posizioni.filter(p => (!q || `${p.titolo} ${p.ente} ${p.luogo}`.toLowerCase().includes(q)) && (!scelte.size || p.competenze.some(c => scelte.has(c))));
    lista.innerHTML = pos.length ? pos.map(p => `
      <article class="offerta">
        <div class="logo">${p.logo ? `<img src="${p.logo}" alt="${p.ente}">` : `<span class="sigla">${breve(p.ente)}</span>`}</div>
        <div>
          <h3><a href="${p.link}" target="_blank" rel="noopener">${p.titolo}</a></h3>
          <div class="meta">${breve(p.ente)} · ${p.luogo} · ${p.tipo}</div>
          <div>${p.competenze.map(c => `<span class="tag${scelte.has(c) ? " si" : ""}">${nomeComp[c]}</span>`).join("")}</div>
        </div>
        <a class="pulsante" href="${p.link}" target="_blank" rel="noopener">Candidati</a>
      </article>`).join("") : `<p>Nessuna offerta con questi filtri. <a href="#" onclick="location.reload()">Mostra tutte</a></p>`;
    const mo = document.getElementById("m-offerte"); if (mo && !scelte.size && !q) mo.textContent = pos.length;
    esito.innerHTML = `<b>${pos.length} offerte</b> ${scelte.size ? "cercano quello che sai fare" : "aperte"}.`;
  }
  aggiorna();
}

// ---- Storie in evidenza ----
function storie() {
  const box = $("#storie-evidenza"); if (!box) return;
  box.innerHTML = D.storie.map(s => `
    <article class="storia">
      <img src="${s.foto}" alt="${s.nome}">
      <div class="testo">
        <h3>${s.titolo}</h3>
        <p style="margin:0;font-size:14px">${s.testo}</p>
        <blockquote>«${s.citazione}»</blockquote>
        <div class="chi">${s.nome} · ${s.ruolo}</div>
        <a href="${s.link}" target="_blank" rel="noopener">Leggi l'intervista →</a>
      </div>
    </article>`).join("");
}

// ---- Modulo aziende ----
function modulo() {
  const f = $("#modulo-aziende"); if (!f) return;
  const nota = $("#nota-invio");
  const campo = $("#nuova-competenza"), aggiungi = $("#aggiungi-competenza");
  const elenco = $("#competenze-richieste"), stato = $("#nota-competenza");
  function aggiungiCompetenza() {
    const nome = campo.value.trim().replace(/\s+/g, " ");
    if (!nome) { stato.textContent = "Scrivi il nome della competenza."; campo.focus(); return; }

    const esistente = [...elenco.querySelectorAll(".chip-check")].find(
      chip => chip.textContent.trim().toLocaleLowerCase("it") === nome.toLocaleLowerCase("it")
    );
    if (esistente) {
      esistente.querySelector("input").checked = true;
    } else {
      const chip = document.createElement("label");
      chip.className = "chip-check";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.name = "competenze";
      checkbox.value = nome;
      checkbox.checked = true;
      const testo = document.createElement("span");
      testo.textContent = nome;
      chip.append(checkbox, testo);
      elenco.append(chip);
    }
    stato.textContent = `Competenza selezionata: ${nome}`;
    campo.value = "";
    campo.focus();
  }
  aggiungi.addEventListener("click", aggiungiCompetenza);
  campo.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); aggiungiCompetenza(); }
  });
  f.onsubmit = e => {
    e.preventDefault();
    if (campo.value.trim()) aggiungiCompetenza();
    let ok = true;
    f.querySelectorAll("[required]").forEach(el => { const v = !el.value.trim(); el.classList.toggle("errore", v); if (v) ok = false; });
    const comp = f.querySelectorAll('input[name="competenze"]:checked').length;
    if (!ok || !comp) { nota.className = "nota-invio"; nota.textContent = !ok ? "Completa i campi evidenziati." : "Scegli almeno una competenza."; return; }
    nota.className = "nota-invio ok"; nota.textContent = "Grazie! L'offerta è in attesa di approvazione da parte del team Estage. (Prototipo: nessun dato inviato.)";
    f.querySelector('button[type="submit"]').disabled = true;
  };
}

// Menu Estage a scomparsa (telefono)
function menuEstage() {
  const b = document.querySelector(".apri-menu-estage"), m = document.getElementById("menu-estage");
  if (!b || !m) return;
  b.onclick = () => { const aperto = !m.classList.contains("aperto"); m.classList.toggle("aperto", aperto); b.setAttribute("aria-expanded", aperto); };
}


// Consigli per il colloquio, a rotazione (dal PDF della Cancelleria)
function consigli() {
  const pagina = $("main");
  if (!pagina || !D.consigli?.length) return;
  pagina.insertAdjacentHTML("afterbegin", `
    <aside class="consigli" aria-label="Consiglio per il colloquio">
      <p><strong>Consiglio per il colloquio</strong> · <span class="consigli-frase"></span></p>
    </aside>
  `);
  const frase = $(".consigli-frase");
  // Ogni visita riparte dal consiglio successivo all'ultimo visto (se il browser non salva nulla, uno a caso)
  const n = D.consigli.length;
  let indice;
  try { const ultimo = parseInt(localStorage.getItem("consiglio-ultimo"), 10); indice = Number.isInteger(ultimo) ? (ultimo + 1) % n : Math.floor(Math.random() * n); }
  catch (e) { indice = Math.floor(Math.random() * n); }
  const mostra = () => { frase.textContent = D.consigli[indice]; try { localStorage.setItem("consiglio-ultimo", String(indice)); } catch (e) {} };
  mostra();

  setInterval(() => {
    indice = (indice + 1) % n;
    mostra();
  }, 20000);
}

offerte(); storie(); modulo(); menuEstage(); consigli();

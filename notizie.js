// Notizie da Torino: il foglio importa il feed RSS di ANSA Piemonte (IMPORTFEED)
// e lo pubblica come CSV, che il browser può leggere. Una sola richiesta all'apertura della Home.
const indirizzoNotizie = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQDWMe2rkcM87kUQu_qZjSXLbG04MrFLGPaNcq67BVEdI3hB35Z6vW6MVMQdF7BqHdoLfrUfbwxEtO6/pub'
  + '?gid=2&single=true&output=csv';

const elencoNotizie = document.getElementById('elenco-notizie');
const messaggioNotizie = document.getElementById('notizie-messaggio');

function dataNotizia(testo) {
  // Il feed scrive la data in inglese, per esempio "Sun, 22 Nov 2026 18:56:10 +0100".
  const data = new Date(testo);
  if (Number.isNaN(data.getTime())) return testo;
  return data.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'Europe/Rome' })
    + ', ' + data.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });
}

async function caricaNotizie() {
  messaggioNotizie.textContent = 'Caricamento delle notizie…';
  elencoNotizie.replaceChildren();
  try {
    const risposta = await fetch(indirizzoNotizie);
    if (!risposta.ok) throw new Error('Foglio notizie non disponibile: ' + risposta.status);
    const testo = await risposta.text();
    const risultato = Papa.parse(testo, { header: true, skipEmptyLines: true });
    const campi = risultato.meta.fields || [];
    if (!['titolo', 'link', 'data'].every(campo => campi.includes(campo))) {
      throw new Error('Il foglio notizie non ha i campi titolo, link e data');
    }
    // Solo righe complete con un collegamento sicuro; un errore della formula comincia con #.
    const notizie = risultato.data
      .filter(n => n.titolo && !n.titolo.startsWith('#') && (n.link || '').startsWith('https://'))
      .slice(0, 5);
    if (notizie.length === 0) {
      messaggioNotizie.textContent = 'Nessuna notizia disponibile in questo momento.';
      return;
    }
    for (const notizia of notizie) {
      const voce = document.createElement('li');
      const quando = document.createElement('span');
      quando.className = 'notizia-data';
      quando.textContent = dataNotizia(notizia.data);
      const collegamento = document.createElement('a');
      collegamento.href = notizia.link;
      collegamento.textContent = notizia.titolo;
      voce.append(quando, collegamento);
      elencoNotizie.appendChild(voce);
    }
    messaggioNotizie.textContent = '';
  } catch (errore) {
    elencoNotizie.replaceChildren();
    messaggioNotizie.textContent = 'Le notizie non sono disponibili in questo momento.';
    console.error(errore);
  }
}

caricaNotizie();

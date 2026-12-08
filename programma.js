// Programma di Segnale letto dalle tabelle Supabase "eventi" e "sedi".
const SUPABASE_URL = 'https://mrxrdfxxrakwsydxfzfc.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_MU5DJN_5t4j78iD06_xPtg_iK1owf0a';

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const elenco = document.getElementById('elenco-eventi');
const messaggio = document.getElementById('messaggio');
let eventi = [];
let sedi = [];

function creaElemento(tag, classe, testo) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (testo !== undefined) elemento.textContent = testo;
  return elemento;
}

function dataLeggibile(data) {
  // L'ora locale evita che il giorno cambi per effetto del fuso orario.
  const giorno = new Date(data + 'T12:00:00');
  if (Number.isNaN(giorno.getTime())) return data;
  return giorno.toLocaleDateString('it-IT', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
}

// Supabase restituisce id e sede_id come numeri.
// La conversione a Number rende esplicito il confronto numerico tra i campi.
function creaScheda(evento) {
  const idSedeEvento = Number(evento.sede_id);
  const sede = sedi.find(s => Number(s.id) === idSedeEvento);
  if (!sede) console.warn('Sede inesistente per evento', evento.id, evento.sede_id);

  const scheda = creaElemento('article', 'event-card');
  const immagine = creaElemento('img');
  immagine.src = evento.immagine;
  immagine.alt = evento.immagine_alt;
  immagine.width = 900;
  immagine.height = 600;

  const corpo = creaElemento('div', 'event-body');
  const meta = creaElemento('p', 'event-meta',
    dataLeggibile(evento.data) + ' · ' + evento.orario + ' · ' + evento.categoria);
  const titolo = creaElemento('h3', '', evento.titolo);
  const descrizione = creaElemento('p', '', evento.descrizione);
  const luogo = creaElemento('p', 'event-place');
  const etichetta = creaElemento('strong', '', 'Sede: ');

  luogo.appendChild(etichetta);
  luogo.appendChild(document.createTextNode(sede ? sede.nome : 'Sede da definire'));
  corpo.append(meta, titolo, descrizione, luogo);
  scheda.append(immagine, corpo);

  return scheda;
}

function mostraProgramma() {
  elenco.replaceChildren();

  if (eventi.length === 0) {
    messaggio.textContent = 'Nessun evento in programma.';
    return;
  }

  messaggio.textContent = eventi.length === 1
    ? '1 evento in programma.'
    : eventi.length + ' eventi in programma.';

  for (const evento of eventi) {
    elenco.appendChild(creaScheda(evento));
  }
}

async function caricaProgramma() {
  elenco.replaceChildren();
  messaggio.textContent = 'Caricamento del programma…';

  try {
    const [risultatoEventi, risultatoSedi] = await Promise.all([
      supabaseClient
        .from('eventi')
        .select('id, titolo, data, orario, categoria, descrizione, immagine, immagine_alt, sede_id')
        .order('data')
        .order('orario'),
      supabaseClient
        .from('sedi')
        .select('id, nome')
    ]);

    if (risultatoEventi.error) throw risultatoEventi.error;
    if (risultatoSedi.error) throw risultatoSedi.error;

    eventi = risultatoEventi.data ?? [];
    sedi = risultatoSedi.data ?? [];
    mostraProgramma();
  } catch (errore) {
    elenco.replaceChildren();
    messaggio.textContent = 'Il programma non è disponibile. Riprova più tardi.';
    console.error(errore);
  }
}

caricaProgramma();

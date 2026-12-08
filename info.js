const SUPABASE_URL = 'https://mrxrdfxxrakwsydxfzfc.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_MU5DJN_5t4j78iD06_xPtg_iK1owf0a';

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const galleria = document.getElementById('galleria-sedi');
const messaggioGalleria = document.getElementById('galleria-messaggio');
const schede = document.getElementById('schede-sedi');
const messaggioSchede = document.getElementById('schede-messaggio');

function creaElemento(tag, classe, testo) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (testo !== undefined) elemento.textContent = testo;
  return elemento;
}

function dataLeggibile(data) {
  const giorno = new Date(data + 'T12:00:00');
  if (Number.isNaN(giorno.getTime())) return data;
  return giorno.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

function creaSlide(sede) {
  const contenitore = creaElemento('div', 'swiper-slide');
  const figura = creaElemento('figure', 'venue-slide');
  const immagine = creaElemento('img');

  immagine.src = sede.immagine || '';
  immagine.alt = sede.immagine_alt || sede.nome || 'Fotografia della sede';
  immagine.width = 1200;
  immagine.height = 675;

  const didascalia = creaElemento('figcaption');
  didascalia.append(
    creaElemento('h3', '', sede.nome || 'Sede'),
    creaElemento('p', '', [sede.luogo, sede.indirizzo].filter(Boolean).join(' · '))
  );

  figura.append(immagine, didascalia);
  contenitore.appendChild(figura);
  return { contenitore, immagine };
}

function creaSchedaSede(sede, eventiSede) {
  const articolo = creaElemento('article', 'venue-address');
  articolo.appendChild(creaElemento('h3', '', sede.luogo || sede.nome || 'Sede'));
  articolo.appendChild(creaElemento('p', 'event-meta', sede.nome || 'Sede'));
  articolo.appendChild(creaElemento('p', '', sede.indirizzo || 'Indirizzo non disponibile'));

  if (sede.indirizzo) {
    const paragrafoLink = creaElemento('p');
    const link = creaElemento('a');
    const destinazione = new URL('https://www.google.com/maps/dir/');
    destinazione.searchParams.set('api', '1');
    destinazione.searchParams.set('destination', sede.indirizzo);
    link.href = destinazione.toString();
    link.textContent = 'Indicazioni per ' + (sede.luogo || sede.nome || 'la sede');
    paragrafoLink.appendChild(link);
    articolo.appendChild(paragrafoLink);
  }

  const titoloEventi = creaElemento('h4', '', 'Eventi ospitati');
  articolo.appendChild(titoloEventi);

  if (eventiSede.length === 0) {
    articolo.appendChild(creaElemento('p', '', 'Al momento non sono associati eventi a questa sede.'));
    return articolo;
  }

  const elencoEventi = creaElemento('ul');
  for (const evento of eventiSede) {
    const voce = creaElemento('li');
    const dataOrario = [dataLeggibile(evento.data), evento.orario]
      .filter(Boolean)
      .join(' · ');
    voce.textContent = [dataOrario, evento.titolo].filter(Boolean).join(' — ');
    elencoEventi.appendChild(voce);
  }
  articolo.appendChild(elencoEventi);

  return articolo;
}
function creaMappa(sedi) {
  const sediConCoordinate = sedi.filter(sede =>
    Number.isFinite(Number(sede.latitudine)) &&
    Number.isFinite(Number(sede.longitudine))
  );

  if (sediConCoordinate.length === 0) return;

  const mappa = L.map('mappa-sedi');

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(mappa);

  const punti = [];

  for (const sede of sediConCoordinate) {
    const latitudine = Number(sede.latitudine);
    const longitudine = Number(sede.longitudine);
    const punto = [latitudine, longitudine];

    punti.push(punto);

    const marcatore = L.marker(punto).addTo(mappa);

    // Usa textContent invece di inserire i dati come HTML.
    const popup = document.createElement('div');
    const nome = document.createElement('strong');
    nome.textContent = sede.nome || 'Sede';
    popup.appendChild(nome);

    if (sede.indirizzo) {
      const indirizzo = document.createElement('div');
      indirizzo.textContent = sede.indirizzo;
      popup.appendChild(indirizzo);
    }

    marcatore.bindPopup(popup);
  }

  if (punti.length === 1) {
    mappa.setView(punti[0], 15);
  } else {
    mappa.fitBounds(punti, { padding: [24, 24] });
  }
}
async function attendiImmagini(immagini) {
  await Promise.all(immagini.map(async immagine => {
    if (immagine.complete) {
      if (immagine.naturalWidth === 0) console.warn('Immagine non caricata:', immagine.src);
      return;
    }

    await new Promise(resolve => {
      immagine.addEventListener('load', resolve, { once: true });
      immagine.addEventListener('error', resolve, { once: true });
    });
  }));
}

function mostraErrore() {
  galleria.replaceChildren();
  schede.replaceChildren();
  messaggioGalleria.textContent = 'Le sedi non sono disponibili in questo momento.';
  messaggioSchede.textContent = 'Le sedi non sono disponibili in questo momento.';
}

async function caricaSedi() {
  messaggioGalleria.textContent = 'Caricamento delle sedi…';
  messaggioSchede.textContent = 'Caricamento delle sedi…';

  try {
    const [risultatoSedi, risultatoEventi] = await Promise.all([
      supabaseClient
        .from('sedi')
        .select('id, nome, indirizzo, luogo, immagine, immagine_alt, latitudine, longitudine')
        .order('id'),
      supabaseClient
        .from('eventi')
        .select('id, titolo, data, orario, sede_id')
        .order('data')
        .order('orario')
    ]);

    if (risultatoSedi.error) throw risultatoSedi.error;
    if (risultatoEventi.error) throw risultatoEventi.error;

    const sedi = risultatoSedi.data ?? [];
    const eventi = risultatoEventi.data ?? [];

creaMappa(sedi);

    if (sedi.length === 0) {
      messaggioGalleria.textContent = 'Nessuna sede disponibile.';
      messaggioSchede.textContent = 'Nessuna sede disponibile.';
      return;
    }

    messaggioGalleria.textContent = '';
    messaggioSchede.textContent = '';
    galleria.replaceChildren();
    schede.replaceChildren();

    const immagini = [];

    for (const sede of sedi) {
      const slide = creaSlide(sede);
      galleria.appendChild(slide.contenitore);
      immagini.push(slide.immagine);

      const eventiSede = eventi.filter(
        evento => Number(evento.sede_id) === Number(sede.id)
      );
      schede.appendChild(creaSchedaSede(sede, eventiSede));
    }

    // Aspetta che le immagini siano caricate prima di avviare Swiper.
    await attendiImmagini(immagini);

    new Swiper('.venue-swiper', {
      slidesPerView: 1,
      spaceBetween: 24,
      rewind: true,
      autoplay: false,
      navigation: {
        prevEl: '.gallery-prev',
        nextEl: '.gallery-next'
      },
      pagination: {
        el: '.gallery-count',
        type: 'fraction'
      },
      a11y: {
        prevSlideMessage: 'Fotografia precedente',
        nextSlideMessage: 'Fotografia successiva'
      }
    });
  } catch (errore) {
    mostraErrore();
    console.error(errore);
  }
}

caricaSedi();

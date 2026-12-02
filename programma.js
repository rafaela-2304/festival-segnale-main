const grigliaEventi = document.querySelector("#event-grid");
const statoProgramma = document.querySelector("#stato-programma");

function mostraMessaggio(messaggio) {
  statoProgramma.textContent = messaggio;
}

function formattaData(data) {
  const [anno, mese, giorno] = data.split("-").map(Number);
  const dataLocale = new Date(Date.UTC(anno, mese - 1, giorno));

  return new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC"
  }).format(dataLocale);
}

function leggiCsv(indirizzo) {
  return new Promise((resolve, reject) => {
    Papa.parse(indirizzo, {
      download: true,
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,

      complete: (risultato) => {
        if (risultato.errors.length > 0) {
          reject(new Error(`Errore nella lettura di ${indirizzo}.`));
          return;
        }

        resolve(risultato.data);
      },

      error: () => {
        reject(new Error(`Non è stato possibile leggere ${indirizzo}.`));
      }
    });
  });
}

async function caricaProgramma() {
  try {
    const [eventi, sedi] = await Promise.all([
      leggiCsv("dati/eventi.csv"),
      leggiCsv("dati/sedi.csv")
    ]);

    if (!Array.isArray(eventi) || !Array.isArray(sedi)) {
      throw new Error("Il formato dei file dei dati non è corretto.");
    }

    if (eventi.length === 0) {
      mostraMessaggio("Al momento non ci sono eventi in programma.");
      return;
    }

    const sediPerId = new Map(sedi.map((sede) => [sede.id, sede]));
    const frammento = document.createDocumentFragment();

    eventi.forEach((evento) => {
      // Cerca la sede il cui id corrisponde al sede_id dell'evento.
      const sede = sediPerId.get(evento.sede_id);
      const nomeSede = sede ? sede.nome : "Sede da definire";

      const scheda = document.createElement("article");
      scheda.className = "event-card";

      const immagine = document.createElement("img");
      immagine.src = evento.immagine;
      immagine.alt = evento.immagine_alt;
      immagine.width = 900;
      immagine.height = 600;

      const corpo = document.createElement("div");
      corpo.className = "event-body";

      const meta = document.createElement("p");
      meta.className = "event-meta";
      meta.textContent =
        `${formattaData(evento.data)} · ${evento.orario} · ${evento.categoria}`;

      const titolo = document.createElement("h3");
      titolo.textContent = evento.titolo;

      const descrizione = document.createElement("p");
      descrizione.textContent = evento.descrizione;

      const luogo = document.createElement("p");
      luogo.className = "event-place";

      const etichetta = document.createElement("strong");
      etichetta.textContent = "Sede: ";

      luogo.append(etichetta, document.createTextNode(nomeSede));
      corpo.append(meta, titolo, descrizione, luogo);
      scheda.append(immagine, corpo);
      frammento.append(scheda);
    });

    grigliaEventi.replaceChildren(frammento);
    mostraMessaggio("");
  } catch (errore) {
    console.error(errore);
    mostraMessaggio(
      "Non è stato possibile caricare il programma. Controlla che i file CSV esistano e siano leggibili."
    );
  }
}

caricaProgramma();

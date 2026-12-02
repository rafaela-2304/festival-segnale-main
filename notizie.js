const urlCsv =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSA0QJHdVv2OVZ9OwN6WwIH77io-xM4WymzfVj-8CzrYfsTrZJJcZRfTxkrS8QAiGtTaJVWaF5lDi9E/pub?gid=0&single=true&output=csv";

const listaNotizie = document.querySelector("#lista-notizie");
const statoNotizie = document.querySelector("#stato-notizie");

function formattaData(data) {
  const dataNotizia = new Date(data);

  if (Number.isNaN(dataNotizia.getTime())) {
    return data;
  }

  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(dataNotizia);
}

Papa.parse(urlCsv, {
  download: true,
  header: true,
  skipEmptyLines: true,

  complete: (risultato) => {
    const notizie = risultato.data
      .filter((notizia) => notizia.titolo && notizia.link && notizia.data)
      .slice(0, 5);

    if (risultato.errors.length > 0 || notizie.length === 0) {
      statoNotizie.textContent =
        "Al momento non è possibile caricare le notizie.";
      return;
    }

    notizie.forEach((notizia) => {
      const elemento = document.createElement("li");

      const data = document.createElement("time");
      data.textContent = formattaData(notizia.data);
      data.dateTime = notizia.data;

      const titolo = document.createElement("a");
      titolo.href = notizia.link;
      titolo.textContent = notizia.titolo;
      titolo.target = "_blank";
      titolo.rel = "noopener noreferrer";

      elemento.append(data, titolo);
      listaNotizie.append(elemento);
    });

    statoNotizie.textContent = "";
  },

  error: () => {
    statoNotizie.textContent =
      "Al momento non è possibile caricare le notizie.";
  }
});

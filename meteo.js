const statoMeteo = document.querySelector("#stato-meteo");
const datiMeteo = document.querySelector("#dati-meteo");

async function caricaMeteo() {
  const indirizzo =
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=45.0703" +
    "&longitude=7.6869" +
    "&current=temperature_2m,wind_speed_10m" +
    "&timezone=Europe%2FRome";

  try {
    const risposta = await fetch(indirizzo);

    if (!risposta.ok) {
      throw new Error("La richiesta meteo non è riuscita.");
    }

    const dati = await risposta.json();
    const corrente = dati.current;

    if (
      !corrente ||
      typeof corrente.temperature_2m !== "number" ||
      typeof corrente.wind_speed_10m !== "number" ||
      !corrente.time
    ) {
      throw new Error("La risposta meteo non contiene i dati attesi.");
    }

    const temperatura = corrente.temperature_2m;
    const vento = corrente.wind_speed_10m;
    const ora = corrente.time.replace("T", " ");

    datiMeteo.textContent =
      `${temperatura} °C · Vento: ${vento} km/h · Ora del dato: ${ora}`;
    statoMeteo.textContent = "";
  } catch (errore) {
    console.error(errore);
    statoMeteo.textContent =
      "I dati meteo non sono disponibili al momento.";
    datiMeteo.textContent = "";
  }
}

caricaMeteo();

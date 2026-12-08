# Segnale — Scheda dati e schema

1. **Entità:** Sede ed Evento.
2. **Campi, tipi ed esempi:** nelle tabelle seguenti; i nomi dei campi sono la prima riga di ciascuna scheda del foglio.
3. **Chiavi primarie:** id numerico univoco e stabile in ciascuna entità. Sede 1 ed Evento 1 sono record diversi: gli identificativi sono univoci nella propria entità.
4. **Relazione:** una sede può ospitare zero o più eventi; ogni evento del Programma ha una sede. Evento.sede_id fa riferimento a Sede.id.
5. **Quantità:** sei eventi e tre sedi.
6. **Aggiornamento:** la redazione modifica il foglio Google «Segnale — dati», schede `eventi` e `sedi`. Il foglio è pubblicato come CSV: il sito legge le modifiche senza commit, al più tardi dopo qualche minuto.
7. **Pagina:** Programma con schede degli eventi e nome della sede.

| Sede | Tipo | Esempio |
| --- | --- | --- |
| id | numero | 1 |
| nome | testo | Officina Nord — Sede centrale |
| indirizzo | testo | Corso Duca degli Abruzzi 24, Torino |

| Evento | Tipo | Esempio |
| --- | --- | --- |
| id | numero | 1 |
| titolo | testo | Lettere in movimento |
| data | testo, AAAA-MM-GG | 2026-06-12 |
| orario | testo, HH:MM | 10:00 |
| categoria | testo | Incontro |
| descrizione | testo | Come cambia un messaggio quando cambiano le lettere? |
| immagine | testo con percorso | assets/lettere-in-movimento.svg |
| immagine_alt | testo | Lettere geometriche disposte su una griglia |
| sede_id | numero, riferimento | 1 |

Nel CSV pubblicato ogni valore arriva come testo, anche id e sede_id: la pagina confronta sede_id e id come testi.

```mermaid
erDiagram
  SEDE ||--o{ EVENTO : ospita
  SEDE {
    int id PK
    string nome
    string indirizzo
  }
  EVENTO {
    int id PK
    string titolo
    string data
    string orario
    string categoria
    string descrizione
    string immagine
    string immagine_alt
    int sede_id FK
  }
```

## Notizie, sorgente esterna

La scheda `notizie` del foglio importa con una sola formula `IMPORTFEED` (colonne scelte con `CHOOSECOLS`) le ultime cinque notizie del feed RSS di ANSA Piemonte: campi `titolo`, `link` e `data` (testo, in inglese, per esempio `Sun, 22 Nov 2026 18:56:10 +0100`). Non è collegata a eventi e sedi; la Home mostra data e titolo con il collegamento all’articolo e cita la fonte.

Un sede_id inesistente è un dato da correggere: il testo Sede da definire evita che la pagina si interrompa, ma non rende valido il riferimento.

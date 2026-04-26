# ♟️ Scacchi - Gioco di Scacchi in JavaScript

Un'applicazione web completa per giocare a scacchi contro il computer, sviluppata in JavaScript puro senza dipendenze esterne.

## 🎮 Caratteristiche

- **Motore scacchistico completo** con tutte le regole ufficiali
- **Intelligenza Artificiale** con algoritmo minimax e alpha-beta pruning
- **3 livelli di difficoltà**: Facile, Medio, Difficile
- **Interfaccia moderna e responsive** con design elegante
- **Evidenziazione mosse legali** al click sui pezzi
- **Cronologia completa** delle mosse in notazione algebrica
- **Salvataggio/Caricamento** partite in localStorage
- **Export/Import** partite in formato JSON
- **Rilevamento automatico** di scacco, scacco matto e stallo
- **Supporto completo** per arrocco, en passant e promozione pedoni

## 🚀 Come giocare

1. Apri il file `index.html` nel tuo browser
2. Seleziona il colore con cui vuoi giocare (Bianco o Nero)
3. Scegli il livello di difficoltà
4. Clicca su "Nuova partita" per iniziare
5. Clicca su un pezzo per vedere le mosse disponibili
6. Clicca sulla casella di destinazione per muovere

## 📁 Struttura del progetto

```
scacchi/
├── index.html              # Interfaccia principale
├── css/
│   └── style.css          # Stili e design
├── js/
│   ├── chess-engine.js    # Motore scacchistico e logica di gioco
│   ├── chess-ai.js        # Intelligenza artificiale
│   └── app.js             # Gestione UI e interazioni
└── README.md              # Questo file
```

## 🎯 Regole implementate

- ✅ Movimento di tutti i pezzi secondo le regole ufficiali
- ✅ Arrocco (corto e lungo)
- ✅ En passant
- ✅ Promozione automatica a donna
- ✅ Scacco e scacco matto
- ✅ Stallo
- ✅ Regola delle 50 mosse
- ✅ Tripla ripetizione

## 🤖 Intelligenza Artificiale

L'AI utilizza l'algoritmo **minimax con alpha-beta pruning** per valutare le mosse:

- **Facile**: Profondità 1, con casualità del 35%
- **Medio**: Profondità 2, con casualità del 15%
- **Difficile**: Profondità 3, senza casualità

La valutazione considera:
- Valore materiale dei pezzi
- Posizione dei pezzi sulla scacchiera
- Controllo del centro
- Avanzamento dei pedoni

## 💾 Salvataggio

- **Salva**: Salva la partita corrente nel browser (localStorage)
- **Carica**: Riprendi l'ultima partita salvata
- **Esporta JSON**: Scarica la partita come file JSON
- **Importa JSON**: Carica una partita da file JSON

## 🛠️ Tecnologie utilizzate

- HTML5
- CSS3 (con variabili CSS e grid layout)
- JavaScript ES6+ (vanilla, senza framework)

## 📝 Licenza

Progetto open source - sentiti libero di usarlo e modificarlo!

## 👨‍💻 Autore

Sviluppato con ❤️ da Guillermo Garcia

---

**Made with Bob** 🤖
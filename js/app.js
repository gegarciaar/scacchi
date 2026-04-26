const PIECE_ICONS = {
    wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
    bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚'
};

const STORAGE_KEY = 'poc-scacchi-save';
let gameState = initialState('w');
let currentDifficulty = 'medium';

document.addEventListener('DOMContentLoaded', () => {
    bindControls();
    startNewGame();
});

function bindControls() {
    document.getElementById('newGameBtn').addEventListener('click', startNewGame);
    document.getElementById('saveBtn').addEventListener('click', saveGame);
    document.getElementById('loadBtn').addEventListener('click', loadGame);
    document.getElementById('exportBtn').addEventListener('click', exportGame);
    document.getElementById('importInput').addEventListener('change', importGame);
    document.getElementById('difficulty').addEventListener('change', event => {
        currentDifficulty = event.target.value;
        renderStatusMessage(`Difficoltà impostata su ${event.target.selectedOptions[0].textContent}.`);
    });
}

function startNewGame() {
    const playerColor = document.getElementById('playerColor').value;
    currentDifficulty = document.getElementById('difficulty').value;
    gameState = initialState(playerColor);
    evaluateGameStatus(gameState);
    renderAll();
    if (gameState.turn === gameState.aiColor) {
        triggerAiMove();
    }
}

function renderAll() {
    renderBoard();
    renderInfo();
    renderMoveHistory();
}

function renderBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    const playerIsBlack = gameState.playerColor === 'b';

    for (let visualRow = 0; visualRow < 8; visualRow += 1) {
        for (let visualCol = 0; visualCol < 8; visualCol += 1) {
            const row = playerIsBlack ? 7 - visualRow : visualRow;
            const col = playerIsBlack ? 7 - visualCol : visualCol;
            const square = document.createElement('button');
            const isLight = (row + col) % 2 === 0;
            const piece = gameState.board[row][col];
            const squareId = coordsToAlgebraic(row, col);

            square.type = 'button';
            square.className = `square ${isLight ? 'light' : 'dark'}`;
            square.dataset.row = row;
            square.dataset.col = col;
            square.setAttribute('role', 'gridcell');
            square.setAttribute('aria-label', `Casella ${squareId}`);

            if (gameState.selected && gameState.selected.row === row && gameState.selected.col === col) {
                square.classList.add('selected');
            }

            const isLegalTarget = gameState.legalTargets.some(target => target.row === row && target.col === col);
            if (isLegalTarget) {
                square.classList.add(piece ? 'capture-target' : 'legal-target');
            }

            if (gameState.lastMove) {
                const { from, to } = gameState.lastMove;
                if ((from.row === row && from.col === col) || (to.row === row && to.col === col)) {
                    square.classList.add('last-move');
                }
            }

            const coordLabel = document.createElement('span');
            coordLabel.className = 'coord-label';
            if (col === (playerIsBlack ? 7 : 0)) coordLabel.textContent = 8 - row;
            if (row === (playerIsBlack ? 0 : 7)) {
                coordLabel.textContent = `${coordLabel.textContent ? `${coordLabel.textContent} ` : ''}${FILES[col]}`;
            }
            square.appendChild(coordLabel);

            if (piece) {
                const pieceEl = document.createElement('span');
                pieceEl.className = `piece ${piece.color === 'w' ? 'white-piece' : 'black-piece'}`;
                pieceEl.textContent = PIECE_ICONS[`${piece.color}${piece.type}`];
                square.appendChild(pieceEl);
            }

            square.addEventListener('click', () => handleSquareClick(row, col));
            boardEl.appendChild(square);
        }
    }
}

function handleSquareClick(row, col) {
    if (gameState.gameOver) return;
    if (gameState.turn !== gameState.playerColor) {
        renderStatusMessage('Attendi la mossa del computer.');
        return;
    }

    const piece = gameState.board[row][col];
    const ownPiece = piece && piece.color === gameState.playerColor;

    if (ownPiece) {
        const legalMoves = generateLegalMoves(gameState, gameState.turn)
            .filter(move => move.from.row === row && move.from.col === col);
        gameState.selected = { row, col };
        gameState.legalTargets = legalMoves.map(move => move.to);
        renderBoard();
        renderStatusMessage(`${pieceName(piece)} selezionato in ${coordsToAlgebraic(row, col)}.`);
        return;
    }

    if (gameState.selected) {
        const moves = generateLegalMoves(gameState, gameState.turn);
        const selectedMove = moves.find(move =>
            move.from.row === gameState.selected.row &&
            move.from.col === gameState.selected.col &&
            move.to.row === row &&
            move.to.col === col
        );

        if (selectedMove) {
            gameState = applyMove(gameState, selectedMove);
            renderAll();
            renderStatusMessage(`Hai giocato ${gameState.sanHistory[gameState.sanHistory.length - 1]}.`);
            if (!gameState.gameOver) {
                triggerAiMove();
            }
            return;
        }
    }

    gameState.selected = null;
    gameState.legalTargets = [];
    renderBoard();
    renderStatusMessage('Nessuna mossa valida su quella casella.');
}

function triggerAiMove() {
    if (gameState.gameOver || gameState.turn !== gameState.aiColor) return;
    renderStatusMessage('Il computer sta pensando...');

    window.setTimeout(() => {
        const move = chooseAiMove(gameState, currentDifficulty);
        if (!move) {
            evaluateGameStatus(gameState);
            renderAll();
            return;
        }
        gameState = applyMove(gameState, move);
        renderAll();
        renderStatusMessage(`Il computer ha giocato ${gameState.sanHistory[gameState.sanHistory.length - 1]}.`);
    }, 150);
}

function renderInfo() {
    document.getElementById('turnLabel').textContent = gameState.turn === 'w' ? 'Bianco' : 'Nero';
    document.getElementById('playerLabel').textContent = gameState.playerColor === 'w' ? 'Bianco' : 'Nero';
    document.getElementById('aiLabel').textContent = gameState.aiColor === 'w' ? 'Bianco' : 'Nero';
    document.getElementById('checkLabel').textContent = gameState.check ? 'Sì' : 'No';
    document.getElementById('stateLabel').textContent = gameState.result || 'Partita in corso';
    document.getElementById('lastMoveLabel').textContent = gameState.sanHistory[gameState.sanHistory.length - 1] || '-';
    document.getElementById('halfmoveLabel').textContent = gameState.halfmoveClock;
    document.getElementById('fullmoveLabel').textContent = gameState.fullmoveNumber;
    document.getElementById('gameStatus').textContent = gameState.gameOver
        ? gameState.result
        : `${gameState.turn === gameState.playerColor ? 'Tocca a te' : 'Tocca al computer'}`;
}

function renderMoveHistory() {
    const historyEl = document.getElementById('moveHistory');
    historyEl.innerHTML = '';
    for (let i = 0; i < gameState.sanHistory.length; i += 2) {
        const item = document.createElement('li');
        const whiteMove = gameState.sanHistory[i] || '';
        const blackMove = gameState.sanHistory[i + 1] || '';
        item.textContent = `${Math.floor(i / 2) + 1}. ${whiteMove}${blackMove ? ` ${blackMove}` : ''}`;
        historyEl.appendChild(item);
    }
}

function saveGame() {
    localStorage.setItem(STORAGE_KEY, serializeState(gameState));
    renderStatusMessage('Partita salvata in locale.');
}

function loadGame() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        renderStatusMessage('Nessun salvataggio locale disponibile.');
        return;
    }
    gameState = deserializeState(saved);
    renderAll();
    renderStatusMessage('Partita caricata dal salvataggio locale.');
    if (!gameState.gameOver && gameState.turn === gameState.aiColor) {
        triggerAiMove();
    }
}

function exportGame() {
    const blob = new Blob([serializeState(gameState)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'poc-scacchi-save.json';
    link.click();
    URL.revokeObjectURL(url);
    renderStatusMessage('Esportazione JSON completata.');
}

function importGame(event) {
    const [file] = event.target.files;
    if (!file) return;

    const reader = new FileReader();
    reader.onload = loadEvent => {
        try {
            gameState = deserializeState(loadEvent.target.result);
            renderAll();
            renderStatusMessage('Partita importata correttamente.');
            if (!gameState.gameOver && gameState.turn === gameState.aiColor) {
                triggerAiMove();
            }
        } catch (error) {
            console.error(error);
            renderStatusMessage('Errore durante l\'import del file JSON.');
        }
        event.target.value = '';
    };
    reader.readAsText(file);
}

function renderStatusMessage(message) {
    document.getElementById('messageArea').textContent = message;
}

function pieceName(piece) {
    const names = {
        p: 'Pedone',
        n: 'Cavallo',
        b: 'Alfiere',
        r: 'Torre',
        q: 'Donna',
        k: 'Re'
    };
    return names[piece.type];
}

// Made with Bob

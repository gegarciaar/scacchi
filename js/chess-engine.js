const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PIECE_VALUES = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000
};

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w';

function createPiece(type, color) {
    return { type, color };
}

function clonePiece(piece) {
    return piece ? { ...piece } : null;
}

function cloneBoard(board) {
    return board.map(row => row.map(clonePiece));
}

function algebraicToCoords(square) {
    return {
        col: FILES.indexOf(square[0]),
        row: 8 - Number(square[1])
    };
}

function coordsToAlgebraic(row, col) {
    return `${FILES[col]}${8 - row}`;
}

function isInside(row, col) {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function oppositeColor(color) {
    return color === 'w' ? 'b' : 'w';
}

function boardFromFEN(fenBoard) {
    const rows = fenBoard.split('/');
    return rows.map(row => {
        const cells = [];
        for (const char of row) {
            if (/\d/.test(char)) {
                for (let i = 0; i < Number(char); i += 1) cells.push(null);
            } else {
                const color = char === char.toUpperCase() ? 'w' : 'b';
                cells.push(createPiece(char.toLowerCase(), color));
            }
        }
        return cells;
    });
}

function pieceToChar(piece) {
    if (!piece) return '';
    return piece.color === 'w' ? piece.type.toUpperCase() : piece.type;
}

function initialState(playerColor = 'w') {
    return {
        board: boardFromFEN(START_FEN.split(' ')[0]),
        turn: 'w',
        playerColor,
        aiColor: oppositeColor(playerColor),
        selected: null,
        legalTargets: [],
        moveHistory: [],
        sanHistory: [],
        lastMove: null,
        gameOver: false,
        result: null,
        check: false,
        enPassant: null,
        castling: {
            w: { kingSide: true, queenSide: true },
            b: { kingSide: true, queenSide: true }
        },
        halfmoveClock: 0,
        fullmoveNumber: 1,
        repetition: {}
    };
}

function findKing(board, color) {
    for (let row = 0; row < 8; row += 1) {
        for (let col = 0; col < 8; col += 1) {
            const piece = board[row][col];
            if (piece && piece.type === 'k' && piece.color === color) {
                return { row, col };
            }
        }
    }
    return null;
}

function isSquareAttacked(board, row, col, byColor) {
    const pawnDir = byColor === 'w' ? -1 : 1;
    const pawnRow = row - pawnDir;
    for (const dc of [-1, 1]) {
        const c = col + dc;
        if (isInside(pawnRow, c)) {
            const piece = board[pawnRow][c];
            if (piece && piece.color === byColor && piece.type === 'p') return true;
        }
    }

    const knightOffsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (const [dr, dc] of knightOffsets) {
        const r = row + dr;
        const c = col + dc;
        if (isInside(r, c)) {
            const piece = board[r][c];
            if (piece && piece.color === byColor && piece.type === 'n') return true;
        }
    }

    const straightDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dr, dc] of straightDirs) {
        let r = row + dr;
        let c = col + dc;
        while (isInside(r, c)) {
            const piece = board[r][c];
            if (piece) {
                if (piece.color === byColor && (piece.type === 'r' || piece.type === 'q')) return true;
                break;
            }
            r += dr;
            c += dc;
        }
    }

    const diagDirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (const [dr, dc] of diagDirs) {
        let r = row + dr;
        let c = col + dc;
        while (isInside(r, c)) {
            const piece = board[r][c];
            if (piece) {
                if (piece.color === byColor && (piece.type === 'b' || piece.type === 'q')) return true;
                break;
            }
            r += dr;
            c += dc;
        }
    }

    for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
            if (!dr && !dc) continue;
            const r = row + dr;
            const c = col + dc;
            if (isInside(r, c)) {
                const piece = board[r][c];
                if (piece && piece.color === byColor && piece.type === 'k') return true;
            }
        }
    }

    return false;
}

function isKingInCheck(board, color) {
    const king = findKing(board, color);
    if (!king) return false;
    return isSquareAttacked(board, king.row, king.col, oppositeColor(color));
}

function simulateMove(state, move) {
    const next = {
        ...state,
        board: cloneBoard(state.board),
        castling: {
            w: { ...state.castling.w },
            b: { ...state.castling.b }
        },
        moveHistory: [...state.moveHistory],
        sanHistory: [...state.sanHistory]
    };

    const piece = clonePiece(next.board[move.from.row][move.from.col]);
    const target = clonePiece(next.board[move.to.row][move.to.col]);
    next.board[move.from.row][move.from.col] = null;

    if (move.isEnPassant) {
        const captureRow = move.from.row;
        next.board[captureRow][move.to.col] = null;
    }

    if (move.isCastle) {
        if (move.to.col === 6) {
            next.board[move.to.row][5] = next.board[move.to.row][7];
            next.board[move.to.row][7] = null;
        } else if (move.to.col === 2) {
            next.board[move.to.row][3] = next.board[move.to.row][0];
            next.board[move.to.row][0] = null;
        }
    }

    if (piece.type === 'p' && (move.to.row === 0 || move.to.row === 7)) {
        piece.type = move.promotion || 'q';
    }

    next.board[move.to.row][move.to.col] = piece;

    if (piece.type === 'k') {
        next.castling[piece.color].kingSide = false;
        next.castling[piece.color].queenSide = false;
    }

    if (piece.type === 'r') {
        if (move.from.row === 7 && move.from.col === 0) next.castling.w.queenSide = false;
        if (move.from.row === 7 && move.from.col === 7) next.castling.w.kingSide = false;
        if (move.from.row === 0 && move.from.col === 0) next.castling.b.queenSide = false;
        if (move.from.row === 0 && move.from.col === 7) next.castling.b.kingSide = false;
    }

    if (target && target.type === 'r') {
        if (move.to.row === 7 && move.to.col === 0) next.castling.w.queenSide = false;
        if (move.to.row === 7 && move.to.col === 7) next.castling.w.kingSide = false;
        if (move.to.row === 0 && move.to.col === 0) next.castling.b.queenSide = false;
        if (move.to.row === 0 && move.to.col === 7) next.castling.b.kingSide = false;
    }

    next.enPassant = null;
    if (piece.type === 'p' && Math.abs(move.to.row - move.from.row) === 2) {
        next.enPassant = {
            row: (move.to.row + move.from.row) / 2,
            col: move.from.col
        };
    }

    const captureOccurred = Boolean(target) || move.isEnPassant;
    next.halfmoveClock = piece.type === 'p' || captureOccurred ? 0 : state.halfmoveClock + 1;
    next.lastMove = {
        from: move.from,
        to: move.to,
        piece: piece.type,
        color: piece.color
    };
    next.turn = oppositeColor(state.turn);
    if (state.turn === 'b') next.fullmoveNumber = state.fullmoveNumber + 1;

    return next;
}

function generatePseudoMoves(state, row, col) {
    const board = state.board;
    const piece = board[row][col];
    if (!piece) return [];
    const moves = [];

    const pushMove = (toRow, toCol, extra = {}) => {
        if (!isInside(toRow, toCol)) return;
        const target = board[toRow][toCol];
        if (target && target.color === piece.color) return;
        moves.push({
            from: { row, col },
            to: { row: toRow, col: toCol },
            piece: piece.type,
            color: piece.color,
            capture: Boolean(target),
            ...extra
        });
    };

    if (piece.type === 'p') {
        const dir = piece.color === 'w' ? -1 : 1;
        const startRow = piece.color === 'w' ? 6 : 1;
        const nextRow = row + dir;

        if (isInside(nextRow, col) && !board[nextRow][col]) {
            pushMove(nextRow, col, { promotion: nextRow === 0 || nextRow === 7 ? 'q' : null });
            const jumpRow = row + dir * 2;
            if (row === startRow && !board[jumpRow][col]) {
                pushMove(jumpRow, col);
            }
        }

        for (const dc of [-1, 1]) {
            const c = col + dc;
            if (!isInside(nextRow, c)) continue;
            const target = board[nextRow][c];
            if (target && target.color !== piece.color) {
                pushMove(nextRow, c, {
                    capture: true,
                    promotion: nextRow === 0 || nextRow === 7 ? 'q' : null
                });
            }
            if (state.enPassant && state.enPassant.row === nextRow && state.enPassant.col === c) {
                moves.push({
                    from: { row, col },
                    to: { row: nextRow, col: c },
                    piece: piece.type,
                    color: piece.color,
                    capture: true,
                    isEnPassant: true
                });
            }
        }
    }

    if (piece.type === 'n') {
        const offsets = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        offsets.forEach(([dr, dc]) => pushMove(row + dr, col + dc));
    }

    if (piece.type === 'b' || piece.type === 'r' || piece.type === 'q') {
        const directions = [];
        if (piece.type === 'b' || piece.type === 'q') {
            directions.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
        }
        if (piece.type === 'r' || piece.type === 'q') {
            directions.push([1, 0], [-1, 0], [0, 1], [0, -1]);
        }

        for (const [dr, dc] of directions) {
            let r = row + dr;
            let c = col + dc;
            while (isInside(r, c)) {
                const target = board[r][c];
                if (!target) {
                    pushMove(r, c);
                } else {
                    if (target.color !== piece.color) pushMove(r, c, { capture: true });
                    break;
                }
                r += dr;
                c += dc;
            }
        }
    }

    if (piece.type === 'k') {
        for (let dr = -1; dr <= 1; dr += 1) {
            for (let dc = -1; dc <= 1; dc += 1) {
                if (!dr && !dc) continue;
                pushMove(row + dr, col + dc);
            }
        }

        const rights = state.castling[piece.color];
        const enemy = oppositeColor(piece.color);
        if (!isKingInCheck(board, piece.color)) {
            if (rights.kingSide && !board[row][5] && !board[row][6] &&
                !isSquareAttacked(board, row, 5, enemy) &&
                !isSquareAttacked(board, row, 6, enemy)) {
                moves.push({
                    from: { row, col },
                    to: { row, col: 6 },
                    piece: 'k',
                    color: piece.color,
                    isCastle: true
                });
            }
            if (rights.queenSide && !board[row][1] && !board[row][2] && !board[row][3] &&
                !isSquareAttacked(board, row, 2, enemy) &&
                !isSquareAttacked(board, row, 3, enemy)) {
                moves.push({
                    from: { row, col },
                    to: { row, col: 2 },
                    piece: 'k',
                    color: piece.color,
                    isCastle: true
                });
            }
        }
    }

    return moves;
}

function generateLegalMoves(state, color = state.turn) {
    const legalMoves = [];
    for (let row = 0; row < 8; row += 1) {
        for (let col = 0; col < 8; col += 1) {
            const piece = state.board[row][col];
            if (!piece || piece.color !== color) continue;
            const pseudo = generatePseudoMoves({ ...state, turn: color }, row, col);
            pseudo.forEach(move => {
                const simulated = simulateMove({ ...state, turn: color }, move);
                if (!isKingInCheck(simulated.board, color)) {
                    legalMoves.push(move);
                }
            });
        }
    }
    return legalMoves;
}

function moveToSAN(state, move, nextState) {
    if (move.isCastle) {
        return move.to.col === 6 ? 'O-O' : 'O-O-O';
    }

    const pieceLetter = move.piece === 'p' ? '' : move.piece.toUpperCase();
    const from = coordsToAlgebraic(move.from.row, move.from.col);
    const to = coordsToAlgebraic(move.to.row, move.to.col);
    const captureMarker = move.capture || move.isEnPassant ? 'x' : '';
    const pawnPrefix = move.piece === 'p' && captureMarker ? from[0] : '';
    const promotion = move.promotion ? `=${move.promotion.toUpperCase()}` : '';
    const opponent = nextState.turn;
    const suffix = isKingInCheck(nextState.board, opponent)
        ? (generateLegalMoves(nextState, opponent).length === 0 ? '#' : '+')
        : '';

    return `${pieceLetter || pawnPrefix}${captureMarker}${to}${promotion}${suffix}`;
}

function boardSignature(state) {
    const rows = state.board.map(row => {
        let empty = 0;
        let fenRow = '';
        row.forEach(piece => {
            if (!piece) {
                empty += 1;
            } else {
                if (empty) fenRow += empty;
                empty = 0;
                fenRow += pieceToChar(piece);
            }
        });
        if (empty) fenRow += empty;
        return fenRow;
    });
    return [
        rows.join('/'),
        state.turn,
        JSON.stringify(state.castling),
        state.enPassant ? coordsToAlgebraic(state.enPassant.row, state.enPassant.col) : '-'
    ].join(' ');
}

function evaluateGameStatus(state) {
    const legalMoves = generateLegalMoves(state, state.turn);
    const inCheck = isKingInCheck(state.board, state.turn);
    const signature = boardSignature(state);
    state.repetition[signature] = (state.repetition[signature] || 0) + 1;
    state.check = inCheck;

    if (legalMoves.length === 0) {
        state.gameOver = true;
        state.result = inCheck
            ? `Scacco matto: ${state.turn === 'w' ? 'nero' : 'bianco'} vince`
            : 'Patta per stallo';
        return state;
    }

    if (state.halfmoveClock >= 100) {
        state.gameOver = true;
        state.result = 'Patta per regola delle 50 mosse';
        return state;
    }

    if (state.repetition[signature] >= 3) {
        state.gameOver = true;
        state.result = 'Patta per tripla ripetizione';
        return state;
    }

    state.gameOver = false;
    state.result = inCheck ? 'Scacco al re' : 'Partita in corso';
    return state;
}

function applyMove(state, move) {
    const next = simulateMove(state, move);
    const san = moveToSAN(state, move, next);
    next.moveHistory.push(move);
    next.sanHistory.push(san);
    next.selected = null;
    next.legalTargets = [];
    next.repetition = { ...state.repetition };
    evaluateGameStatus(next);
    return next;
}

function serializeState(state) {
    return JSON.stringify({
        board: state.board,
        turn: state.turn,
        playerColor: state.playerColor,
        aiColor: state.aiColor,
        moveHistory: state.moveHistory,
        sanHistory: state.sanHistory,
        lastMove: state.lastMove,
        gameOver: state.gameOver,
        result: state.result,
        check: state.check,
        enPassant: state.enPassant,
        castling: state.castling,
        halfmoveClock: state.halfmoveClock,
        fullmoveNumber: state.fullmoveNumber,
        repetition: state.repetition
    }, null, 2);
}

function deserializeState(serialized) {
    const parsed = typeof serialized === 'string' ? JSON.parse(serialized) : serialized;
    return {
        ...parsed,
        selected: null,
        legalTargets: []
    };
}

function evaluateBoard(state, color) {
    let score = 0;
    for (let row = 0; row < 8; row += 1) {
        for (let col = 0; col < 8; col += 1) {
            const piece = state.board[row][col];
            if (!piece) continue;
            const value = PIECE_VALUES[piece.type];
            score += piece.color === color ? value : -value;

            if (piece.type === 'p') {
                const advance = piece.color === 'w' ? 6 - row : row - 1;
                score += piece.color === color ? advance * 8 : -advance * 8;
            }

            if (piece.type === 'n' || piece.type === 'b') {
                const centerDistance = Math.abs(3.5 - row) + Math.abs(3.5 - col);
                score += piece.color === color ? Math.round(20 - centerDistance * 4) : -Math.round(20 - centerDistance * 4);
            }
        }
    }
    return score;
}

// Made with Bob

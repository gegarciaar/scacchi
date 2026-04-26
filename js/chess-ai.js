const AI_LEVELS = {
    easy: { depth: 1, randomness: 0.35 },
    medium: { depth: 2, randomness: 0.15 },
    hard: { depth: 3, randomness: 0 }
};

function shuffleArray(items) {
    const clone = [...items];
    for (let i = clone.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [clone[i], clone[j]] = [clone[j], clone[i]];
    }
    return clone;
}

function minimax(state, depth, maximizingColor, alpha, beta) {
    if (depth === 0 || state.gameOver) {
        return { score: evaluateBoard(state, maximizingColor) };
    }

    const moves = generateLegalMoves(state, state.turn);
    if (!moves.length) {
        return { score: evaluateBoard(state, maximizingColor) };
    }

    let bestMove = null;

    if (state.turn === maximizingColor) {
        let maxEval = -Infinity;
        for (const move of moves) {
            const next = applyMove(state, move);
            const evaluation = minimax(next, depth - 1, maximizingColor, alpha, beta).score;
            if (evaluation > maxEval) {
                maxEval = evaluation;
                bestMove = move;
            }
            alpha = Math.max(alpha, evaluation);
            if (beta <= alpha) break;
        }
        return { score: maxEval, move: bestMove };
    }

    let minEval = Infinity;
    for (const move of moves) {
        const next = applyMove(state, move);
        const evaluation = minimax(next, depth - 1, maximizingColor, alpha, beta).score;
        if (evaluation < minEval) {
            minEval = evaluation;
            bestMove = move;
        }
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) break;
    }
    return { score: minEval, move: bestMove };
}

function chooseAiMove(state, difficulty) {
    const profile = AI_LEVELS[difficulty] || AI_LEVELS.medium;
    const legalMoves = shuffleArray(generateLegalMoves(state, state.turn));

    if (!legalMoves.length) return null;

    if (Math.random() < profile.randomness) {
        const scored = legalMoves.map(move => {
            const next = applyMove(state, move);
            return {
                move,
                score: evaluateBoard(next, state.turn)
            };
        }).sort((a, b) => b.score - a.score);

        const pool = scored.slice(0, Math.min(3, scored.length));
        return pool[Math.floor(Math.random() * pool.length)].move;
    }

    return minimax(state, profile.depth, state.turn, -Infinity, Infinity).move || legalMoves[0];
}

// Made with Bob

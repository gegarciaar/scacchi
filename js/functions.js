// Libreria di funzioni complesse predefinite

const ComplexFunctions = {
    // Funzione Zeta di Riemann
    // Usa l'approssimazione della serie di Dirichlet e la continuazione analitica
    riemann: function(z) {
        const maxTerms = 100;
        const threshold = 1e-10;
        
        // Per Re(s) > 1, usa la serie di Dirichlet
        if (z.re > 1) {
            let sum = Complex.ZERO;
            for (let n = 1; n <= maxTerms; n++) {
                const term = new Complex(1 / Math.pow(n, z.re), 0);
                const angle = -z.im * Math.log(n);
                const factor = new Complex(Math.cos(angle), Math.sin(angle));
                const contribution = term.mul(factor);
                sum = sum.add(contribution);
                
                if (contribution.abs() < threshold) break;
            }
            return sum;
        }
        
        // Per Re(s) <= 1, usa l'equazione funzionale
        // ζ(s) = 2^s * π^(s-1) * sin(πs/2) * Γ(1-s) * ζ(1-s)
        const oneMinusZ = Complex.ONE.sub(z);
        
        if (oneMinusZ.re > 1) {
            const zetaOneMinusZ = this.riemann(oneMinusZ);
            const two = new Complex(2, 0);
            const pi = Complex.PI;
            
            const twoToS = two.pow(z);
            const piToSMinus1 = pi.pow(z.sub(Complex.ONE));
            const piSOver2 = pi.mul(z).div(new Complex(2, 0));
            const sinTerm = piSOver2.sin();
            const gammaTerm = oneMinusZ.gamma();
            
            return twoToS.mul(piToSMinus1).mul(sinTerm).mul(gammaTerm).mul(zetaOneMinusZ);
        }
        
        // Per la striscia critica, usa un'approssimazione numerica
        return this.riemannCriticalStrip(z);
    },

    // Approssimazione per la striscia critica
    riemannCriticalStrip: function(z) {
        const N = 50;
        let sum = Complex.ZERO;
        
        for (let n = 1; n <= N; n++) {
            const nToMinusS = new Complex(Math.pow(n, -z.re), 0);
            const angle = -z.im * Math.log(n);
            const factor = new Complex(Math.cos(angle), Math.sin(angle));
            sum = sum.add(nToMinusS.mul(factor));
        }
        
        // Correzione di Euler-Maclaurin (semplificata)
        const correction = new Complex(Math.pow(N, 1 - z.re) / (z.re - 1), 0);
        return sum.add(correction);
    },

    // Seno complesso
    sin: function(z) {
        return z.sin();
    },

    // Coseno complesso
    cos: function(z) {
        return z.cos();
    },

    // Esponenziale complesso
    exp: function(z) {
        return z.exp();
    },

    // Logaritmo complesso
    log: function(z) {
        return z.log();
    },

    // Radice quadrata complessa
    sqrt: function(z) {
        return z.sqrt();
    },

    // Polinomio z² - 1
    polynomial: function(z) {
        return z.mul(z).sub(Complex.ONE);
    },

    // Funzione Gamma
    gamma: function(z) {
        return z.gamma();
    },

    // Tangente complessa
    tan: function(z) {
        return z.tan();
    },

    // Seno iperbolico
    sinh: function(z) {
        return z.sinh();
    },

    // Coseno iperbolico
    cosh: function(z) {
        return z.cosh();
    },

    // z^3 - 1 (radici cubiche dell'unità)
    cubic: function(z) {
        return z.pow(3).sub(Complex.ONE);
    },

    // 1/z
    reciprocal: function(z) {
        return Complex.ONE.div(z);
    },

    // z^2 + c (insieme di Mandelbrot)
    mandelbrot: function(z, c = new Complex(-0.4, 0.6)) {
        return z.mul(z).add(c);
    }
};

// Zeri noti della funzione zeta di Riemann sulla linea critica
const KnownRiemannZeros = [
    { re: 0.5, im: 14.134725 },
    { re: 0.5, im: 21.022040 },
    { re: 0.5, im: 25.010858 },
    { re: 0.5, im: 30.424876 },
    { re: 0.5, im: 32.935062 },
    { re: 0.5, im: 37.586178 },
    { re: 0.5, im: 40.918719 },
    { re: 0.5, im: 43.327073 },
    { re: 0.5, im: 48.005151 },
    { re: 0.5, im: 49.773832 },
    { re: 0.5, im: 52.970321 },
    { re: 0.5, im: 56.446248 },
    { re: 0.5, im: 59.347044 },
    { re: 0.5, im: 60.831779 },
    { re: 0.5, im: 65.112544 },
    { re: 0.5, im: 67.079811 },
    { re: 0.5, im: 69.546402 },
    { re: 0.5, im: 72.067158 },
    { re: 0.5, im: 75.704691 },
    { re: 0.5, im: 77.144840 },
    // Zeri negativi (simmetrici)
    { re: 0.5, im: -14.134725 },
    { re: 0.5, im: -21.022040 },
    { re: 0.5, im: -25.010858 },
    { re: 0.5, im: -30.424876 },
    { re: 0.5, im: -32.935062 },
    { re: 0.5, im: -37.586178 },
    { re: 0.5, im: -40.918719 },
    { re: 0.5, im: -43.327073 },
    { re: 0.5, im: -48.005151 },
    { re: 0.5, im: -49.773832 }
];

// Funzione per trovare zeri numericamente
function findZeros(func, minRe, maxRe, minIm, maxIm, gridSize = 50) {
    const zeros = [];
    const stepRe = (maxRe - minRe) / gridSize;
    const stepIm = (maxIm - minIm) / gridSize;
    const threshold = 0.1;

    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const re = minRe + i * stepRe;
            const im = minIm + j * stepIm;
            const z = new Complex(re, im);
            
            try {
                const value = func(z);
                if (value.abs() < threshold) {
                    // Verifica che non sia già stato trovato
                    const isDuplicate = zeros.some(zero => 
                        Math.abs(zero.re - re) < stepRe / 2 && 
                        Math.abs(zero.im - im) < stepIm / 2
                    );
                    
                    if (!isDuplicate) {
                        zeros.push({ re, im, value: value.abs() });
                    }
                }
            } catch (e) {
                // Ignora errori di calcolo
            }
        }
    }

    return zeros;
}

// Made with Bob

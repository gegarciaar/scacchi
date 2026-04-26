// Classe per gestire i numeri complessi
class Complex {
    constructor(re, im) {
        this.re = re;
        this.im = im;
    }

    // Addizione
    add(other) {
        return new Complex(this.re + other.re, this.im + other.im);
    }

    // Sottrazione
    sub(other) {
        return new Complex(this.re - other.re, this.im - other.im);
    }

    // Moltiplicazione
    mul(other) {
        return new Complex(
            this.re * other.re - this.im * other.im,
            this.re * other.im + this.im * other.re
        );
    }

    // Divisione
    div(other) {
        const denom = other.re * other.re + other.im * other.im;
        if (denom === 0) return new Complex(Infinity, Infinity);
        return new Complex(
            (this.re * other.re + this.im * other.im) / denom,
            (this.im * other.re - this.re * other.im) / denom
        );
    }

    // Modulo (valore assoluto)
    abs() {
        return Math.sqrt(this.re * this.re + this.im * this.im);
    }

    // Fase (argomento)
    arg() {
        return Math.atan2(this.im, this.re);
    }

    // Coniugato
    conj() {
        return new Complex(this.re, -this.im);
    }

    // Esponenziale e^z
    exp() {
        const expRe = Math.exp(this.re);
        return new Complex(
            expRe * Math.cos(this.im),
            expRe * Math.sin(this.im)
        );
    }

    // Logaritmo naturale
    log() {
        return new Complex(
            Math.log(this.abs()),
            this.arg()
        );
    }

    // Potenza z^n (n reale)
    pow(n) {
        if (typeof n === 'number') {
            const r = Math.pow(this.abs(), n);
            const theta = this.arg() * n;
            return new Complex(r * Math.cos(theta), r * Math.sin(theta));
        }
        // z^w = e^(w*log(z))
        return n.mul(this.log()).exp();
    }

    // Radice quadrata
    sqrt() {
        const r = Math.sqrt(this.abs());
        const theta = this.arg() / 2;
        return new Complex(r * Math.cos(theta), r * Math.sin(theta));
    }

    // Seno
    sin() {
        // sin(z) = (e^(iz) - e^(-iz)) / (2i)
        const iz = new Complex(-this.im, this.re);
        const minusIz = new Complex(this.im, -this.re);
        const eiz = iz.exp();
        const eminusiz = minusIz.exp();
        return eiz.sub(eminusiz).div(new Complex(0, 2));
    }

    // Coseno
    cos() {
        // cos(z) = (e^(iz) + e^(-iz)) / 2
        const iz = new Complex(-this.im, this.re);
        const minusIz = new Complex(this.im, -this.re);
        const eiz = iz.exp();
        const eminusiz = minusIz.exp();
        return eiz.add(eminusiz).div(new Complex(2, 0));
    }

    // Tangente
    tan() {
        return this.sin().div(this.cos());
    }

    // Seno iperbolico
    sinh() {
        const ez = this.exp();
        const eminusz = this.mul(new Complex(-1, 0)).exp();
        return ez.sub(eminusz).div(new Complex(2, 0));
    }

    // Coseno iperbolico
    cosh() {
        const ez = this.exp();
        const eminusz = this.mul(new Complex(-1, 0)).exp();
        return ez.add(eminusz).div(new Complex(2, 0));
    }

    // Funzione Gamma (approssimazione di Stirling)
    gamma() {
        // Usa l'approssimazione di Lanczos per la funzione Gamma
        const g = 7;
        const coef = [
            0.99999999999980993,
            676.5203681218851,
            -1259.1392167224028,
            771.32342877765313,
            -176.61502916214059,
            12.507343278686905,
            -0.13857109526572012,
            9.9843695780195716e-6,
            1.5056327351493116e-7
        ];

        const z = this.add(new Complex(1, 0));
        
        if (z.re < 0.5) {
            // Usa la formula di riflessione: Γ(z)Γ(1-z) = π/sin(πz)
            const pi = new Complex(Math.PI, 0);
            const piz = pi.mul(z);
            return pi.div(piz.sin().mul(new Complex(1, 0).sub(z).gamma()));
        }

        const zMinusOne = z.sub(new Complex(1, 0));
        let x = new Complex(coef[0], 0);
        
        for (let i = 1; i < g + 2; i++) {
            x = x.add(new Complex(coef[i], 0).div(zMinusOne.add(new Complex(i, 0))));
        }

        const t = zMinusOne.add(new Complex(g + 0.5, 0));
        const sqrt2pi = new Complex(Math.sqrt(2 * Math.PI), 0);
        
        return sqrt2pi.mul(t.pow(zMinusOne.add(new Complex(0.5, 0)))).mul(t.mul(new Complex(-1, 0)).exp()).mul(x);
    }

    // Converte in stringa
    toString() {
        const sign = this.im >= 0 ? '+' : '';
        return `${this.re.toFixed(4)} ${sign} ${this.im.toFixed(4)}i`;
    }

    // Crea un numero complesso da coordinate polari
    static fromPolar(r, theta) {
        return new Complex(r * Math.cos(theta), r * Math.sin(theta));
    }

    // Crea un numero complesso da un numero reale
    static fromReal(x) {
        return new Complex(x, 0);
    }

    // Costanti
    static get ZERO() { return new Complex(0, 0); }
    static get ONE() { return new Complex(1, 0); }
    static get I() { return new Complex(0, 1); }
    static get PI() { return new Complex(Math.PI, 0); }
    static get E() { return new Complex(Math.E, 0); }
}

// Made with Bob

// Classe per visualizzare il piano complesso
class ComplexPlaneVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Imposta dimensioni canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Parametri di visualizzazione
        this.centerRe = 0.5;
        this.centerIm = 0;
        this.scale = 50; // pixel per unità
        this.zoom = 1;
        
        // Funzione corrente
        this.currentFunction = ComplexFunctions.riemann;
        this.functionName = 'riemann';
        
        // Modalità di visualizzazione
        this.visualMode = 'magnitude'; // 'magnitude', 'phase', 'domain'
        
        // Opzioni di visualizzazione
        this.showZeros = true;
        this.showGrid = true;
        this.showCriticalLine = true;
        
        // Zeri trovati
        this.zeros = [];
        this.knownZeros = KnownRiemannZeros;
        
        // Interazione
        this.isDragging = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        
        this.setupInteraction();
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        this.canvas.width = rect.width - 40;
        this.canvas.height = rect.height - 40;
        this.render();
    }

    setupInteraction() {
        // Mouse drag
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
            this.canvas.style.cursor = 'grabbing';
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const dx = e.clientX - this.lastMouseX;
                const dy = e.clientY - this.lastMouseY;
                
                this.centerRe -= dx / (this.scale * this.zoom);
                this.centerIm += dy / (this.scale * this.zoom);
                
                this.lastMouseX = e.clientX;
                this.lastMouseY = e.clientY;
                
                this.render();
            } else {
                // Mostra informazioni sul punto
                this.updateMouseInfo(e);
            }
        });

        this.canvas.addEventListener('mouseup', () => {
            this.isDragging = false;
            this.canvas.style.cursor = 'move';
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.isDragging = false;
            this.canvas.style.cursor = 'move';
        });

        // Mouse wheel per zoom
        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            this.zoom *= delta;
            this.zoom = Math.max(0.1, Math.min(5, this.zoom));
            
            document.getElementById('zoomSlider').value = this.zoom;
            document.getElementById('zoomLevel').textContent = this.zoom.toFixed(1) + 'x';
            
            this.render();
        });
    }

    updateMouseInfo(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const z = this.screenToComplex(x, y);
        
        try {
            const value = this.currentFunction(z);
            document.getElementById('mousePos').textContent = z.toString();
            document.getElementById('functionValue').textContent = value.toString();
        } catch (error) {
            document.getElementById('functionValue').textContent = 'Non definito';
        }
    }

    screenToComplex(x, y) {
        const re = this.centerRe + (x - this.canvas.width / 2) / (this.scale * this.zoom);
        const im = this.centerIm - (y - this.canvas.height / 2) / (this.scale * this.zoom);
        return new Complex(re, im);
    }

    complexToScreen(z) {
        const x = (z.re - this.centerRe) * this.scale * this.zoom + this.canvas.width / 2;
        const y = -(z.im - this.centerIm) * this.scale * this.zoom + this.canvas.height / 2;
        return { x, y };
    }

    render() {
        // Pulisci canvas
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Disegna griglia
        if (this.showGrid) {
            this.drawGrid();
        }
        
        // Disegna linea critica
        if (this.showCriticalLine && this.functionName === 'riemann') {
            this.drawCriticalLine();
        }
        
        // Disegna la funzione
        this.drawFunction();
        
        // Disegna assi
        this.drawAxes();
        
        // Disegna zeri
        if (this.showZeros) {
            this.drawZeros();
        }
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(100, 100, 150, 0.2)';
        this.ctx.lineWidth = 1;
        
        const step = 1;
        const minRe = this.centerRe - this.canvas.width / (2 * this.scale * this.zoom);
        const maxRe = this.centerRe + this.canvas.width / (2 * this.scale * this.zoom);
        const minIm = this.centerIm - this.canvas.height / (2 * this.scale * this.zoom);
        const maxIm = this.centerIm + this.canvas.height / (2 * this.scale * this.zoom);
        
        // Linee verticali
        for (let re = Math.floor(minRe); re <= Math.ceil(maxRe); re += step) {
            const pos = this.complexToScreen(new Complex(re, 0));
            this.ctx.beginPath();
            this.ctx.moveTo(pos.x, 0);
            this.ctx.lineTo(pos.x, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Linee orizzontali
        for (let im = Math.floor(minIm); im <= Math.ceil(maxIm); im += step) {
            const pos = this.complexToScreen(new Complex(0, im));
            this.ctx.beginPath();
            this.ctx.moveTo(0, pos.y);
            this.ctx.lineTo(this.canvas.width, pos.y);
            this.ctx.stroke();
        }
    }

    drawAxes() {
        // Asse reale
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        const realAxis = this.complexToScreen(new Complex(0, this.centerIm));
        this.ctx.beginPath();
        this.ctx.moveTo(0, realAxis.y);
        this.ctx.lineTo(this.canvas.width, realAxis.y);
        this.ctx.stroke();
        
        // Asse immaginario
        const imagAxis = this.complexToScreen(new Complex(this.centerRe, 0));
        this.ctx.beginPath();
        this.ctx.moveTo(imagAxis.x, 0);
        this.ctx.lineTo(imagAxis.x, this.canvas.height);
        this.ctx.stroke();
        
        // Etichette
        this.ctx.fillStyle = 'white';
        this.ctx.font = '12px Arial';
        this.ctx.fillText('Re', this.canvas.width - 30, realAxis.y - 10);
        this.ctx.fillText('Im', imagAxis.x + 10, 20);
    }

    drawCriticalLine() {
        this.ctx.strokeStyle = 'rgba(255, 100, 100, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        
        const pos = this.complexToScreen(new Complex(0.5, 0));
        this.ctx.beginPath();
        this.ctx.moveTo(pos.x, 0);
        this.ctx.lineTo(pos.x, this.canvas.height);
        this.ctx.stroke();
        
        this.ctx.setLineDash([]);
    }

    drawFunction() {
        const imageData = this.ctx.createImageData(this.canvas.width, this.canvas.height);
        const data = imageData.data;
        
        for (let x = 0; x < this.canvas.width; x++) {
            for (let y = 0; y < this.canvas.height; y++) {
                const z = this.screenToComplex(x, y);
                
                try {
                    const value = this.currentFunction(z);
                    const color = this.getColor(value);
                    
                    const index = (y * this.canvas.width + x) * 4;
                    data[index] = color.r;
                    data[index + 1] = color.g;
                    data[index + 2] = color.b;
                    data[index + 3] = 255;
                } catch (e) {
                    // Punto non definito
                    const index = (y * this.canvas.width + x) * 4;
                    data[index] = 0;
                    data[index + 1] = 0;
                    data[index + 2] = 0;
                    data[index + 3] = 255;
                }
            }
        }
        
        this.ctx.putImageData(imageData, 0, 0);
    }

    getColor(value) {
        const magnitude = value.abs();
        const phase = value.arg();
        
        if (this.visualMode === 'magnitude') {
            // Visualizza il modulo
            const intensity = Math.min(255, magnitude * 50);
            return { r: intensity, g: intensity / 2, b: intensity / 4 };
        } else if (this.visualMode === 'phase') {
            // Visualizza la fase
            const hue = ((phase + Math.PI) / (2 * Math.PI)) * 360;
            return this.hslToRgb(hue, 100, 50);
        } else {
            // Domain coloring
            const hue = ((phase + Math.PI) / (2 * Math.PI)) * 360;
            const lightness = 50 * (1 - Math.exp(-magnitude / 2));
            return this.hslToRgb(hue, 100, lightness);
        }
    }

    hslToRgb(h, s, l) {
        s /= 100;
        l /= 100;
        
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs((h / 60) % 2 - 1));
        const m = l - c / 2;
        
        let r, g, b;
        if (h < 60) { r = c; g = x; b = 0; }
        else if (h < 120) { r = x; g = c; b = 0; }
        else if (h < 180) { r = 0; g = c; b = x; }
        else if (h < 240) { r = 0; g = x; b = c; }
        else if (h < 300) { r = x; g = 0; b = c; }
        else { r = c; g = 0; b = x; }
        
        return {
            r: Math.round((r + m) * 255),
            g: Math.round((g + m) * 255),
            b: Math.round((b + m) * 255)
        };
    }

    drawZeros() {
        // Disegna zeri noti
        if (this.functionName === 'riemann') {
            this.ctx.fillStyle = 'rgba(255, 50, 50, 0.8)';
            this.knownZeros.forEach(zero => {
                const pos = this.complexToScreen(new Complex(zero.re, zero.im));
                if (pos.x >= 0 && pos.x <= this.canvas.width && 
                    pos.y >= 0 && pos.y <= this.canvas.height) {
                    this.ctx.beginPath();
                    this.ctx.arc(pos.x, pos.y, 5, 0, 2 * Math.PI);
                    this.ctx.fill();
                }
            });
        }
        
        // Disegna zeri trovati
        this.ctx.fillStyle = 'rgba(100, 255, 100, 0.8)';
        this.zeros.forEach(zero => {
            const pos = this.complexToScreen(new Complex(zero.re, zero.im));
            if (pos.x >= 0 && pos.x <= this.canvas.width && 
                pos.y >= 0 && pos.y <= this.canvas.height) {
                this.ctx.beginPath();
                this.ctx.arc(pos.x, pos.y, 4, 0, 2 * Math.PI);
                this.ctx.fill();
            }
        });
    }

    setFunction(funcName) {
        this.functionName = funcName;
        this.currentFunction = ComplexFunctions[funcName];
        this.render();
    }

    setCustomFunction(funcCode) {
        try {
            this.currentFunction = new Function('z', funcCode);
            this.functionName = 'custom';
            this.render();
            return true;
        } catch (e) {
            console.error('Errore nella funzione personalizzata:', e);
            return false;
        }
    }

    findZeros() {
        const minRe = this.centerRe - this.canvas.width / (2 * this.scale * this.zoom);
        const maxRe = this.centerRe + this.canvas.width / (2 * this.scale * this.zoom);
        const minIm = this.centerIm - this.canvas.height / (2 * this.scale * this.zoom);
        const maxIm = this.centerIm + this.canvas.height / (2 * this.scale * this.zoom);
        
        this.zeros = findZeros(this.currentFunction, minRe, maxRe, minIm, maxIm, 100);
        document.getElementById('zerosCount').textContent = this.zeros.length;
        this.render();
    }

    resetView() {
        this.centerRe = 0.5;
        this.centerIm = 0;
        this.zoom = 1;
        document.getElementById('zoomSlider').value = 1;
        document.getElementById('zoomLevel').textContent = '1.0x';
        this.render();
    }
}

// Made with Bob

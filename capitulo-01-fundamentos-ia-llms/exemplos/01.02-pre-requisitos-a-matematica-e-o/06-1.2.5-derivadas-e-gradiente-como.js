const derivada = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
derivada(x => x * x, 3); // ~6

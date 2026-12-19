const norma = v => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
norma([3, 4]); // 5

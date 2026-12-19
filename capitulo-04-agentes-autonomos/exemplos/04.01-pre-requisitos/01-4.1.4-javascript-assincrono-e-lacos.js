const [a, b] = await Promise.all([ferramentaA(), ferramentaB()]);   // paralelo
for (let i = 0; i < 5; i++) { await passo(i); }                      // sequencial

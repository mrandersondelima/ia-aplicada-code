const historico = await modelo.fit(xTreino, yTreino, {
  epochs: 60,
  batchSize: 32,
  validationData: [xVal, yVal],
  shuffle: true,
  callbacks: {
    onEpochEnd: (ep, logs) => {
      if (ep % 10 === 0)
        console.log(`época ${ep}: perda=${logs.loss.toFixed(3)} ` +
          `val_perda=${logs.val_loss.toFixed(3)} ` +
          `val_acc=${(logs.val_acc ?? logs.val_accuracy).toFixed(3)}`);
    },
  },
});

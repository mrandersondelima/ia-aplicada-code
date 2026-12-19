const net = await mobilenet.load();
const knn = knnClassifier.create();

function adicionar(rotulo) {
  const emb = net.infer(video, true);   // true = retorna o embedding
  knn.addExample(emb, rotulo);
}

async function classificar() {
  if (knn.getNumClasses() > 0) {
    const emb = net.infer(video, true);
    const r = await knn.predictClass(emb);
    console.log(r.label, r.confidences);
    emb.dispose();
  }
  requestAnimationFrame(classificar);
}

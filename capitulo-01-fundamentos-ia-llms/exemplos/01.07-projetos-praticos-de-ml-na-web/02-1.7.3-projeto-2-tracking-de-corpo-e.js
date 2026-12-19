import * as poseDetection from '@tensorflow-models/pose-detection';

const detector = await poseDetection.createDetector(
  poseDetection.SupportedModels.MoveNet,
  { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING }
);

async function quadro() {
  const [pose] = await detector.estimatePoses(video);
  if (pose) {
    const pt = n => pose.keypoints.find(k => k.name === n);
    const olhoE = pt('left_eye'), olhoD = pt('right_eye');
    if (olhoE.score > 0.4 && olhoD.score > 0.4) {
      const larg = Math.hypot(olhoE.x - olhoD.x, olhoE.y - olhoD.y) * 2.5;
      ctx.strokeStyle = 'black'; ctx.lineWidth = 4;
      ctx.strokeRect((olhoE.x + olhoD.x) / 2 - larg / 2, (olhoE.y + olhoD.y) / 2 - 12, larg, 24);
    }
  }
  requestAnimationFrame(quadro);
}

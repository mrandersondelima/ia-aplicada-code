import sharp from 'sharp';       // npm i sharp

async function prepararImagem(caminho, ladoMax = 1568) {
  const buf = await sharp(caminho).rotate()                     // respeita orientação EXIF
    .resize({ width: ladoMax, height: ladoMax, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

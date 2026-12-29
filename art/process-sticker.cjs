const sharp = require('sharp');
const path = require('path');
async function prepareSticker() {
  const { data, info } = await sharp(path.join(__dirname, 'eternart-reference.png'))
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const seen = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let start = 0, end = 0;
  function add(i) {
    if (i < 0 || i >= seen.length || seen[i]) return;
    const p = i * 4, r = data[p], g = data[p+1], b = data[p+2];
    if (Math.min(r,g,b) < 225 || Math.max(r,g,b) - Math.min(r,g,b) > 22) return;
    seen[i] = 1; queue[end++] = i; data[p+3] = 0;
  }
  for (let x=0; x<width; x++) { add(x); add((height-1)*width+x); }
  for (let y=0; y<height; y++) { add(y*width); add(y*width+width-1); }
  while (start < end) {
    const i = queue[start++], x = i % width;
    if (x) add(i-1);
    if (x < width-1) add(i+1);
    add(i-width); add(i+width);
  }
  await sharp(data, { raw: { width, height, channels: 4 } }).trim()
    .png().toFile(path.join(__dirname, 'eternart-sticker.png'));
}
prepareSticker().catch(error => { console.error(error); process.exitCode = 1; });

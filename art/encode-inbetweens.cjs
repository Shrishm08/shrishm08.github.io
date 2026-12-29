const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');
const orbit = path.join(root, 'public', 'orbit');
const temp = path.join(root, 'render-temp');
(async () => {
  const read = async file => JSON.parse(await fs.readFile(file, 'utf8'));
  const positions = await read(path.join(orbit, 'positions.json'));
  const eyes = await read(path.join(orbit, 'eyes.json'));
  const mids = await read(path.join(temp, 'metadata.json'));
  if (positions.length !== 25 || eyes.length !== 25 || mids.length !== 24) throw Error('Unexpected frame counts');
  const sequence = [];
  for (let i=0; i<25; i++) {
    const id = String(i).padStart(2,'0');
    sequence.push({src:'/orbit/'+id+'.webp', position:positions[i], eyes:eyes[i]});
    if (i<24) {
      const filename = 'mid-'+id+'.webp';
      await sharp(path.join(temp,id+'.png')).webp({quality:88,alphaQuality:95}).toFile(path.join(orbit,filename));
      sequence.push({src:'/orbit/'+filename, ...mids[i]});
    }
  }
  await fs.writeFile(path.join(orbit,'sequence.json'), JSON.stringify(sequence));
  console.log('Encoded '+sequence.length+' frames');
})().catch(error=>{ console.error(error); process.exitCode=1; });

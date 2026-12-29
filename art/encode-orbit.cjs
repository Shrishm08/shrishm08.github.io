const fs=require('node:fs/promises');
const path=require('node:path');
const sharp=require('sharp');
const folder=path.join(__dirname,'..','public','orbit');
async function encode() {
  for(let i=0;i<25;i++) {
    const stem=String(i).padStart(2,'0');
    await sharp(path.join(folder,stem+'.png')).webp({quality:90,alphaQuality:100}).toFile(path.join(folder,stem+'.webp'));
  }
}
encode().catch(error=>{console.error(error);process.exitCode=1;});

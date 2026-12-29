const fs=require('node:fs'),sharp=require('sharp');
const g=require('../src/ganesh-manifest.json');
(async()=>{
 for(const [key,v] of Object.entries(g)){
  const f='dist'+v.src, meta=await sharp(f).metadata();
  if(meta.width!==v.width||meta.height!==v.height) throw Error(key+' dimension mismatch');
  await sharp(f).raw().toBuffer();
 }
 const html=fs.readFileSync('dist/case/brijwasi/performance/index.html','utf8');
 if(!html.includes('1IOi07Xm3zGbmMvHPJQW_a3LY5_evkUeT/preview')) throw Error('Drive iframe missing');
 for(const [key,v] of Object.entries(g)){
  if(!html.includes(v.src)) throw Error(key+' not referenced in built page');
 }
 const work=fs.readFileSync('dist/work/index.html','utf8'), album=fs.readFileSync('dist/alter-ego/index.html','utf8');
 if(!work.includes('logo-tv')||!work.includes('mix-media-frame')||!album.includes('album-dialog')) throw Error('Missing component');
 console.log('Decoded and verified '+Object.keys(g).length+' Ganesh assets and built references; Drive iframe present.');
})().catch(e=>{console.error(e);process.exitCode=1});

const fs=require('node:fs/promises');
const path=require('node:path');
const sharp=require('sharp');
const root=path.resolve(__dirname,'..');
(async()=>{
  const records=JSON.parse((await fs.readFile(path.join(root,'tmp/visuals-extracted.json'),'utf8')).replace(/^\uFEFF/,''));
  const manifest={};
  let cursor=0;
  async function worker(){
    while(cursor<records.length){
      const record=records[cursor++];
      const relative=record.source.replace(/\.[^.]+$/,'').split('/').map(s=>s.replace(/[<>:"\\|?*]/g,'_')).join('/')+'.webp';
      const output=path.join(root,'public/visuals',relative);
      await fs.mkdir(path.dirname(output),{recursive:true});
      const info=await sharp(path.join(root,'tmp/visuals-raw',record.file))
        .rotate().resize({width:1200,withoutEnlargement:true}).webp({quality:82}).toFile(output);
      manifest[record.source]={src:'/visuals/'+relative.split('/').map(encodeURIComponent).join('/'),width:info.width,height:info.height};
    }
  }
  await Promise.all(Array.from({length:4},worker));
  await fs.writeFile(path.join(root,'src/visual-manifest.json'),JSON.stringify(manifest,null,2));
  console.log('Optimized '+Object.keys(manifest).length+' supplied images');
})().catch(error=>{console.error(error);process.exitCode=1});

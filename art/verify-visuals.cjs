const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'src/visual-manifest.json'),'utf8'));
const errors=[];
for(const [source,image] of Object.entries(manifest)){
  const file=path.join(root,'public',decodeURIComponent(image.src));
  if(!fs.existsSync(file)) errors.push('Missing: '+source);
  if(!image.width || !image.height) errors.push('Invalid dimensions: '+source);
}
for(const route of ['case/eternart','case/layrd','case/brijwasi','case/brijwasi/holi',
  'case/brijwasi/patakas','case/brijwasi/performance','work','alter-ego']){
  if(!fs.existsSync(path.join(root,'dist',route,'index.html'))) errors.push('Missing route: '+route);
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log('Verified '+Object.keys(manifest).length+' supplied image records and visual routes.');

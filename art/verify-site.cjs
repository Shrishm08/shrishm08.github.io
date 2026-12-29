const fs=require('node:fs'), path=require('node:path');
const dist=path.resolve(__dirname,'..','dist');
const errors=[];
function walk(dir) {
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    const file=path.join(dir,entry.name);
    if(entry.isDirectory()) walk(file);
    else if(entry.name.endsWith('.html')) {
      const html=fs.readFileSync(file,'utf8');
      const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
      if(!file.endsWith(path.join('resume','index.html')) && markup.replace(/<[^>]+>/g,'').includes('2026')) errors.push('Visible year remains in '+file);
      for(const match of markup.matchAll(/\s(?:href|src)="(\/[^"#?]*)"/g)) {
        const target=path.join(dist,decodeURIComponent(match[1]));
        const resolved=match[1].endsWith('/')?path.join(target,'index.html'):target;
        if(!fs.existsSync(resolved)) errors.push('Missing '+match[1]+' from '+file);
      }
    }
  }
}
walk(dist);
for(let i=0;i<25;i++) {
  const frame=path.join(dist,'orbit',String(i).padStart(2,'0')+'.webp');
  if(!fs.existsSync(frame)) errors.push('Missing '+frame);
}
for(const name of ['positions.json','eyes.json']) {
  const data=JSON.parse(fs.readFileSync(path.join(dist,'orbit',name),'utf8'));
  if(data.length!==25) errors.push('Incorrect frame count in '+name);
}
const sequence=JSON.parse(fs.readFileSync(path.join(dist,'orbit','sequence.json'),'utf8'));
if(sequence.length!==49) errors.push('Expected 49 animation frames');
for(const frame of sequence) {
  if(!fs.existsSync(path.join(dist,frame.src))) errors.push('Missing '+frame.src);
}
for(const route of ['work','mix','about','resume','alter-ego','case/eternart','case/layrd','case/brijwasi']) {
  const html=fs.readFileSync(path.join(dist,route,'index.html'),'utf8');
  if(/data-slide|data-paged|slide-controls/.test(html)) errors.push('Unexpected legacy slide controls on '+route);
}
for(const route of ['pov','contact']) {
  if(fs.existsSync(path.join(dist,route,'index.html'))) errors.push('Removed route still exists: '+route);
}
if(errors.length) {console.error(errors.join('\n'));process.exitCode=1;}
else console.log('Static routes, local assets and orbit frames verified.');

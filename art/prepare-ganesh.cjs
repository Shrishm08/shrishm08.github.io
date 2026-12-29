const fs=require('node:fs'), path=require('node:path');
const manifest=require('../src/visual-manifest.json');
const entries=Object.entries(manifest).filter(([k])=>k.includes('Ganpati - 2026'));
const specs=[
 ['c1-ukadiche','Campaign 1','Ukadiche Modak 1.jpg'],
 ['c1-1','Campaign 1','/1.jpg'],['c1-2','Campaign 1','/2.jpg'],['c1-3','Campaign 1','/3.jpg'],
 ['c1-729','Campaign 1','Instagram post - 729'],
 ['c2-ukadiche','Campaign 2','Ukadiche modak.jpg'],
 ...[645,671,672,674,676].map(n=>['c2-'+n,'Campaign 2','Instagram post - '+n])
];
const out={};
fs.mkdirSync('public/visuals/ganesh',{recursive:true});
for(const [slug,campaign,match] of specs){
 const found=entries.filter(([k])=>k.includes(campaign+'/') && (match.startsWith('Instagram') ? k.includes(match) : k.endsWith(match)) && !k.includes('mp4-thumb'));
 if(found.length!==1) throw Error(slug+' matches '+found.length);
 const image=found[0][1], src=decodeURIComponent(image.src);
 const dest='/visuals/ganesh/'+slug+'.webp';
 fs.copyFileSync(path.join('public',src),path.join('public',dest));
 out[slug]={src:dest,width:image.width,height:image.height};
}
fs.writeFileSync('src/ganesh-manifest.json',JSON.stringify(out,null,2)+'\n');


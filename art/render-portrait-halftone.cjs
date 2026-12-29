const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
(async () => {
  const width=180, height=270;
  const {data}=await sharp(path.join(root,'public/about-portrait.jpeg'))
    .resize(width,height,{fit:'fill'}).greyscale().raw().toBuffer({resolveWithObject:true});
  const dots=[], holes=[];
  let seed=418;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;};
  for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
    const ink=1-data[y*width+x]/255;
    const r=Math.min(.79,.77*Math.sqrt(ink));
    if (r>.09) dots.push('<circle cx="'+(x+(y%2)*.5)+'" cy="'+y+'" r="'+r.toFixed(2)+'"/>');
  }
  for(let y=0;y<height;y+=9) for(let x=0;x<width;x+=9) {
    const edge=Math.min(y,height-y,x,width-x);
    const probability=edge<20?.38:edge<42?.12:.025;
    if(random()<probability) holes.push('<rect x="'+x+'" y="'+y+'" width="9" height="9"/>');
  }
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="641" height="963" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="none"><defs><mask id="cut"><rect width="100%" height="100%" fill="white"/><g fill="black">'+holes.join('')+'</g></mask></defs><rect width="100%" height="100%" fill="#fffefa"/><g fill="#17171a" mask="url(#cut)">'+dots.join('')+'</g></svg>';
  await fs.writeFile(path.join(root,'public/about-halftone.svg'),svg);
})().catch(e=>{console.error(e);process.exitCode=1;});

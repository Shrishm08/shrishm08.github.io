const canvas=document.createElement('canvas');
canvas.className='pixel-trail'; canvas.setAttribute('aria-hidden','true');
document.body.append(canvas);
const ctx=canvas.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(pointer: fine)');
type Pixel={x:number;y:number;time:number;size:number;tone:number};
const pixels:Pixel[]=[];
let last: {x:number;y:number}|null=null, raf=0;
function resize() {
  const dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=innerWidth*dpr; canvas.height=innerHeight*dpr;
  ctx?.setTransform(dpr,0,0,dpr,0,0);
}
function draw(now:number) {
  raf=0; if (!ctx) return;
  ctx.clearRect(0,0,innerWidth,innerHeight);
  while (pixels.length && now-pixels[0].time>650) pixels.shift();
  for (const p of pixels) {
    const a=Math.max(0,1-(now-p.time)/650);
    ctx.globalAlpha=a*.85;
    const g=ctx.createLinearGradient(p.x,p.y,p.x+p.size,p.y+p.size);
    g.addColorStop(0,p.tone?'#ffffff':'#5d6067');
    g.addColorStop(.43,p.tone?'#aab0bc':'#151517');
    g.addColorStop(.58,p.tone?'#e6e9ef':'#55565b');
    g.addColorStop(1,p.tone?'#737985':'#090909');
    ctx.fillStyle=g; ctx.fillRect(p.x,p.y,p.size,p.size);
  }
  ctx.globalAlpha=1;
  if (pixels.length) raf=requestAnimationFrame(draw); else last=null;
}
window.addEventListener('resize',resize); resize();
window.addEventListener('pointermove',e=>{
  if (!ctx || motion.matches || !fine.matches || e.pointerType==='touch') return;
  const now=performance.now(), x=e.clientX, y=e.clientY;
  const distance=last?Math.hypot(x-last.x,y-last.y):0;
  const n=Math.max(1,Math.min(20,Math.ceil(distance/5)));
  const from=last||{x,y};
  for(let i=1;i<=n;i++) {
    const size=2+Math.random()*5;
    pixels.push({x:Math.round((from.x+(x-from.x)*i/n+(Math.random()-.5)*9)/2)*2,
      y:Math.round((from.y+(y-from.y)*i/n+(Math.random()-.5)*9)/2)*2,
      time:now,size,tone:Math.random()>.5?1:0});
  }
  if(pixels.length>180) pixels.splice(0,pixels.length-180);
  last={x,y}; if(!raf) raf=requestAnimationFrame(draw);
},{passive:true});
motion.addEventListener('change',()=>{pixels.length=0;last=null;});

import { withBase } from '../lib/paths';
const scene = document.querySelector<HTMLElement>('.hero-scene');
if (scene) {
  const images = scene.querySelector<HTMLElement>('.orbit-images')!;
  const base = images.querySelector<HTMLImageElement>('.orbit-base')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = ['head','couch','chilli','eternart','mithai'] as const;
  type Frame = Record<string, number[] | boolean>;
  type SequenceFrame = { src: string; position: Frame; eyes: number[][] };
  let sequence: SequenceFrame[] = [], frames: HTMLImageElement[] = [];
  let current = 0, target = 0, last = 0, raf = 0, ready = false;
  const lid = document.createElement('canvas');
  lid.className = 'eye-lids'; lid.width = 960; lid.height = 720;
  lid.setAttribute('aria-hidden','true');
  const ctx = lid.getContext('2d');
  function lids(frame: number) {
    if (!ctx) return;
    ctx.clearRect(0,0,960,720);
    const img = frames[frame];
    if (!img || !sequence[frame]) return;
    const close = .06 + .24 * Math.abs((current-last/2)/(last/2));
    for (const b of sequence[frame].eyes) {
      const x=b[0]*960, y=b[1]*720, w=(b[2]-b[0])*960, h=(b[3]-b[1])*720;
      if (w<2 || h<2) continue;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x+w/2,y+h/2,w*.58,h*.56,0,0,Math.PI*2); ctx.clip();
      ctx.drawImage(img,x,y-h*.65,w,h*.6,x,y,w,h);
      ctx.drawImage(img,x,y,w,h,x,y+h*close,w,h*(1-close));
      ctx.restore();
    }
  }
  function setBounds(low: number, high: number, fraction: number) {
    for (const name of targets) {
      const el=scene!.querySelector<HTMLElement>('.'+name+'-target');
      const a=sequence[low].position[name], b=sequence[high].position[name];
      if (!el || !Array.isArray(a) || !Array.isArray(b)) continue;
      const data=a.map((v,i)=>v+(b[i]-v)*fraction);
      if (name==='head' || name==='couch') {
        el.style.left=data[0]+'%'; el.style.top=data[1]+'%';
        el.style.width=(data[2]-data[0])+'%'; el.style.height=(data[3]-data[1])+'%';
      } else {
        el.style.left=(data[0]-2.3)+'%'; el.style.top=(data[1]-3.1)+'%';
        el.style.width='4.6%'; el.style.height='6.2%';
        el.hidden=!(fraction<.5 ? sequence[low] : sequence[high]).position.stickers;
      }
    }
  }
  function draw() {
    raf=0;
    if (!ready) return;
    current += (target-current)*.16;
    if (Math.abs(target-current)<.015) current=target;
    const low=Math.floor(current), high=Math.min(last,low+1), fraction=current-low;
    frames.forEach((img,i)=>{ img.style.opacity=i===low?'1':i===high?String(fraction):'0'; });
    base.style.opacity='0';
    images.style.setProperty('--shine-mask', 'url("' + sequence[Math.round(current)].src + '")');
    lids(Math.round(current));
    setBounds(low,high,fraction);
    if (current!==target) raf=requestAnimationFrame(draw);
  }
  function aim(x: number) {
    if (!ready || reduced.matches) return;
    target=Math.max(0,Math.min(last,x*last));
    if (!raf) raf=requestAnimationFrame(draw);
  }
  fetch(withBase('/orbit/sequence.json')).then(r=>r.ok?r.json():Promise.reject()).then(async (data: SequenceFrame[])=>{
    sequence=data.map(frame=>({...frame,src:withBase(frame.src)})); data=sequence; last=data.length-1; current=target=last*2/3;
    frames=await Promise.all(data.map(frame=>new Promise<HTMLImageElement>((resolve,reject)=>{
      const img=new Image(); img.className='orbit-frame'; img.alt='';
      img.onload=()=>resolve(img); img.onerror=reject; img.src=frame.src;
    })));
    frames.forEach(img=>images.appendChild(img));
    images.appendChild(lid);
    ready=true; draw();
  }).catch(()=>{ /* The static hero remains available if frames fail to load. */ });
  window.addEventListener('pointermove',event=>{ if(event.pointerType!=='touch') aim(event.clientX/innerWidth); },{passive:true});
  window.addEventListener('pointerleave',()=>aim(2/3));
}

import { withBase } from './lib/paths';
import ganesh from './ganesh-manifest.json';
import manifest from './visual-manifest.json';
export type VisualImage = {src:string; width:number; height:number};
export type Visual = {
  image?:VisualImage; kind:'post'|'video'|'image'|'carousel'|'drive';
  code?:string; href?:string; slides?:(VisualImage|undefined)[];
  missing?:string[]; caption?:string; driveId?:string;
};
const files=manifest as Record<string,VisualImage>;
const image=(key:string):VisualImage|undefined=>{ const item=files[key]; return item ? {...item,src:withBase(item.src)} : undefined; };
function social(folder:string, code:string, kind:Visual['kind'], count=0):Visual {
  const base=folder+'/'+code;
  const keys=Array.from({length:count},(_,i)=>base+'-'+(i+1)+'.jpg');
  const cover=base+'.jpg';
  return {kind,code,image:image(cover),slides:keys.map(image),
    href:kind==='post'?'https://www.instagram.com/p/'+code+'/':kind==='video'?'https://www.instagram.com/reel/'+code+'/':undefined,
    missing:[cover,...keys].filter(key=>!image(key))};
}
const eternartCodes='DJrNHCszKl2 DJtz_-Hyax4 DJwjeBio-0W DJzCmHfIC-u DJ1x7h5zy9y DJ4OdUEI7ja DJ63Q1booq0 DJ9W2VGTCvg DJ__wnhTWZQ DKCsJ3UoCWI DKH1GOkTUbp DKKPTTJTvSn DKM2EGazxgZ DKPgBoAopXq DKZzOMUzd4r DKcLhwDoN2L DKhk1BpTFII'.split(' ');
export const eternartVisuals=eternartCodes.map(code=>social('assets/eternart',code,'post'));
const layrdRows:[string,Visual['kind'],number?][]=[
  ['DR7ScCfilgM','video'],['DSACznsChhS','video'],['DSSWNGXit0P','video'],['DSjkZUFCjlc','image'],
  ['DSpUigUCvbg','carousel',4],['DSxadD1isnw','carousel',6],['DS43VEOijwV','video'],
  ['DS-Hc3BCvb1','carousel',3],['DTDmLzPimYa','carousel',5],['DTLMC5OCre7','video'],
  ['DTQKIuyCqoj','image'],['DTVShAsij8U','carousel',6],['DTdLgfDillB','video'],
  ['DTiVSSbCv13','carousel',5],['DTnOFwtCsQM','video'],['DTseugVivFL','carousel',2],
  ['DT27OWfCtoX','video'],['DT-povoimjU','carousel',3]
];
export const layrdVisuals=layrdRows.map(([code,kind,n])=>social('assets/layrd',code,kind,n));
export const holiVisuals='DVNdWO8iaKw DVQ1qT2CiXE DVV4uPFCEEa DVgainvCZFP'.split(' ')
  .map(code=>social('assets/brijwasi/holi',code,'video'));
const patakasRows:[string,Visual['kind'],number?][]=[
  ['DewdTsFuDdl','video'],['DezNqc5uCJe','video'],['De1eZVsDqrL','carousel',8],
  ['De4XvekDm1j','carousel',8],['De6VFOgDikX','carousel',8],['De_XNbnGu8E','carousel',7],
  ['De_3H4Omo4m','carousel',9],['DfBz44UGg7H','carousel',8],['DfEUHpjmqB2','carousel',4],
  ['DfG9g62h9mW','video'],['DfJiPOUjvri','carousel',7],['DfMHFjvjsbl','carousel',9],
  ['DfPFVBFjuyo','carousel',5],['DfT1fRABr9e','video']
];
export const patakasVisuals=patakasRows.map(([code,kind,n])=>social('assets/brijwasi/patakas',code,kind,n));
const base='assets/brijwasi/performance-web/';
const local=(key:string,caption?:string):Visual=>({kind:'image',image:image(base+key),caption,missing:image(base+key)?[]:[base+key]});
const carousel=(keys:string[],caption?:string):Visual=>({kind:'carousel',image:image(base+keys[0]),
  slides:keys.map(key=>image(base+key)),caption,missing:keys.filter(key=>!image(base+key)).map(key=>base+key)});
const drive=(driveId:string,caption:string):Visual=>({kind:'drive',driveId,caption});
const rakhi='Rakhi - 2026/Carousel 01/';
const rakhiSlides=[4414,4415,4416,4417,4418].map(n=>rakhi+'IMG_'+n+'.PNG.jpg');
const allKeys=Object.keys(files);
function group(prefix:string):string[] {
  return allKeys.filter(key=>key.startsWith(base+prefix)).map(key=>key.slice(base.length))
    .sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
}
function ganeshCampaign(staticKey:keyof typeof ganesh, slideKeys:(keyof typeof ganesh)[]):Visual[] {
  const resolve=(key:keyof typeof ganesh)=>({...ganesh[key],src:withBase(ganesh[key].src)});
  const slides=slideKeys.map(resolve);
  return [{kind:'image',image:resolve(staticKey)},{kind:'carousel',image:slides[0],slides}];
}
const captions=[
  'TOF D2C · Mithai kaun laaya? Joh sabko yaad reh jaata hai.',
  'MOF D2C · Build your own Diwali hamper: everything your Diwali needs, in one hamper.',
  'TOF B2B · Diwali gifting for the whole team? Sorted. From ₹750, one GST invoice.',
  'BOF B2B · Choose your mithai, add savouries, finish with urli & diyas, add saffron.',
  'BOF Proof · POV: Diwali groupchat after a Brijwasi KC box.',
  'Handmade by our karigars. Pure saffron, premium urlis, dry fruits & indulgence.',
  'Customised hampers · Bulk orders · GST invoicing · Delivered on time.',
  'One hamper for the whole Diwali party.'
];
const adKeys=['D2C/AD 1.jpg',...[1,2,3,4,5].map(n=>'D2C/AD 2 variant '+n+'.jpg'),
  'D2C/AD 2 OP1.jpg','D2C/AD 2 OP2.jpg','B2B/AD 1.jpg','B2B/AD 2 OP1.jpg','B2B/AD 2 OP2.jpg','B2B/AD 3.jpg'];
export const performanceBranches=[
  {title:'Raksha Bandhan',items:[carousel(rakhiSlides),drive('1H6Ai8iJiqR8t3bk-DBLfikqQS2GTDHLm','Sleeve + Rakhi'),drive('1sTDppfnOGNRTFiDycuIt_ITiMUsWgnk3','Box intro founder')]},
  {title:'Ganesh Chaturthi',items:[...ganeshCampaign('c1-ukadiche',['c1-1','c1-2','c1-3','c1-729']),...ganeshCampaign('c2-ukadiche',['c2-645','c2-671','c2-672','c2-674','c2-676']),drive('1IOi07Xm3zGbmMvHPJQW_a3LY5_evkUeT','Brijwasi Modak')]},
  {title:'Diwali',items:adKeys.map((key,i)=>local('Diwali - 2026/'+key,captions[i%captions.length]))}
];
export const mixVisuals=[
  {title:'Gourmet Burger',pages:[image('assets/also-in-mix/gourmet-burger-moodboard.jpg')]},
  {title:'Celeste',pages:Array.from({length:9},(_,i)=>image('assets/also-in-mix/celeste/page-'+(i+1)+'.jpg'))},
  {title:'Brijwasi KC Diwali Gifting',pages:Array.from({length:16},(_,i)=>image('assets/also-in-mix/catalogue/page-'+String(i+1).padStart(2,'0')+'.jpg'))}
];
const logoNames=['brijwasi-kc.jpg','superdogs.jpg','galli-wear.jpg','unfltrd.png','gourmet-burgers.jpg',
  'ninewatt-house.jpg','venilicious.jpg','butterhead-bakes.jpg','laani.jpg','rivona-naturals.png',
  'eternart.jpg','revaa.jpg','rivona-moods.png','all-you-can-moove.jpg','umami-burg.jpg','sammmm.png',
  'layrd.jpg','mainrose.jpg','anomalie.jpg','cause-and-effect.jpg','love-viana.png','resa.png','times-talent.jpg','velaire.png'];
export const logos=logoNames.map(name=>({name:name.replace(/\.[^.]+$/,'').replace(/-/g,' '),image:image('portfolio-site/logos/'+name)}));
const albumRows=[
  ['2025 · AYC Ramp: walked for Cause & Effect','ayc-ramp.jpg',''],
  ['2025 · AYC Ramp: backstage, Cause & Effect','ayc-backstage.jpg',''],
  ['2025 · AYC Ramp: Cause & Effect','DMDkR44IHrt.jpg','https://www.instagram.com/p/DMDkR44IHrt/'],
  ['Galli x Superdogs: face of the collaboration','DZNM__Uj1nn.jpg','https://www.instagram.com/p/DZNM__Uj1nn/'],
  ['Galli x Superdogs: face of the collaboration','DZc4hZ-nYY-.jpg','https://www.instagram.com/p/DZc4hZ-nYY-/'],
  ['Brijwasi Raksha Bandhan: campaign face','Db3GAK6ib3X.jpg','https://www.instagram.com/p/Db3GAK6ib3X/'],
  ['Brijwasi Raksha Bandhan: campaign face','DcV1NdJDl0g.jpg','https://www.instagram.com/p/DcV1NdJDl0g/'],
  ['Brijwasi Raksha Bandhan: campaign reel','Dckbhd7IL-N.jpg','https://www.instagram.com/reel/Dckbhd7IL-N/'],
  ['Femina Flaunt Salon: face of the storefront campaign','femina-flaunt-poster.jpg',''],
  ['YBE x Superdogs: launch campaign','Db5laXfsBs4.jpg','https://www.instagram.com/reel/Db5laXfsBs4/']
];
export const album=albumRows.map(([caption,file,href])=>({caption,image:image('assets/alter-ego/'+file),href}));

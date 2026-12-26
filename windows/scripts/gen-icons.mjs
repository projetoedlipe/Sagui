import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
const DIR="src-tauri/icons"; mkdirSync(DIR,{recursive:true});
const el=(x,y,cx,cy,a,b)=>((x-cx)/a)**2+((y-cy)/b)**2<=1;
function color(x,y){ // coordenadas -1..1
  const ax=Math.abs(x);
  let c=null;
  if(el(ax,y,.66,-.42,.32,.36)) c=[244,239,230];
  if(el(x,y,0,.06,.72,.74)) c=[150,93,58];
  if(el(ax,y,.23,.1,.29,.34)||el(x,y,0,.38,.36,.3)||el(x,y,0,-.42,.1,.14)) c=c&&[242,223,196];
  if(el(ax,y,.24,.04,.08,.11)||el(x,y,0,.36,.08,.05)) c=[36,22,16];
  return c;
}
function png(n){
  const raw=Buffer.alloc((n*4+1)*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let r=0,g=0,b=0,k=0;
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const c=color((x+(i+.5)/4)/n*2-1,(y+(j+.5)/4)/n*2-1);if(c){r+=c[0];g+=c[1];b+=c[2];k++}}
    if(k)raw.set([r/k,g/k,b/k,k*255/16],y*(n*4+1)+1+x*4);
  }
  const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=c>>>1^(0xedb88320&-(c&1))}return ~c>>>0};
  const ch=(t,d)=>{const l=Buffer.alloc(4),e=Buffer.alloc(4),td=Buffer.concat([Buffer.from(t),d]);l.writeUInt32BE(d.length);e.writeUInt32BE(crc(td));return Buffer.concat([l,td,e])};
  const h=Buffer.alloc(13);h.writeUInt32BE(n,0);h.writeUInt32BE(n,4);h[8]=8;h[9]=6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch("IHDR",h),ch("IDAT",deflateSync(raw)),ch("IEND",Buffer.alloc(0))]);
}
for(const f of readdirSync(DIR)) if(f.endsWith(".png")) { const s=Number(f.match(/\d+/)?.[0]??128)*(f.includes("@2x")?2:1); writeFileSync(`${DIR}/${f}`,png(Math.min(s,512))); }
for(const [f,s] of [["32x32",32],["128x128",128],["128x128@2x",256]]) writeFileSync(`${DIR}/${f}.png`,png(s));
const sizes=[16,32,48,256],imgs=sizes.map(png);const head=Buffer.alloc(6+16*sizes.length);head.writeUInt16LE(1,2);head.writeUInt16LE(sizes.length,4);
let off=head.length;sizes.forEach((s,i)=>{const e=6+16*i;head[e]=s%256;head[e+1]=s%256;head.writeUInt16LE(1,e+4);head.writeUInt16LE(32,e+6);head.writeUInt32LE(imgs[i].length,e+8);head.writeUInt32LE(off,e+12);off+=imgs[i].length});
writeFileSync(`${DIR}/icon.ico`,Buffer.concat([head,...imgs]));

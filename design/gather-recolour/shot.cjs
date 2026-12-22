const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root='/home/user/crust/dist/store-demos/gather/site';
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.avif':'image/avif','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p+='/index.html';if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(8123);
const L=h=>{const a=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]};
const cr=(a,b)=>{const x=L(a),y=L(b);return ((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(1)};
const st=(n,bg,ink,muted,acc,soft,bbg,bfg)=>`.cr-style-${n}{--cr-sec-bg:${bg}!important;--cr-sec-ink:${ink}!important;--cr-sec-muted:${muted}!important;--cr-sec-accent:${acc}!important;--cr-sec-soft-fg:${ink}!important;--cr-sec-soft-bg:${soft}!important;--cr-btn-bg:${bbg}!important;--cr-btn-fg:${bfg}!important;--cr-btn-border:${bbg}!important}`;
// order of home sections; seq = style per section
const D={
 now:null,
 pink:{bg:'#FFFFFF',sf:'#EEF0FA',ink:'#1B2468',mu:'#444C86',pr:'#2A37A0',on:'#FFFFFF',band:'#FF9DBB',bandInk:'#1B2468',duo:['#1B2468','#FFFFFF'],seq:['dark','background','surface','background','dark','background','background','background','primary']},
 yellow:{bg:'#FFFFFF',sf:'#F3F3F1',ink:'#141414',mu:'#4A4A4A',pr:'#141414',on:'#FFFFFF',band:'#FFDD1F',bandInk:'#141414',duo:null,seq:['dark','background','surface','background','dark','background','background','background','primary']},
 tomato:{bg:'#FFFFFF',sf:'#FCE6DF',ink:'#2A0F0B',mu:'#66423B',pr:'#C42F14',on:'#FFFFFF',band:'#C42F14',bandInk:'#FFFFFF',duo:null,seq:['primary','background','surface','background','surface','background','background','background','primary']},
 green:{bg:'#FFFFFF',sf:'#FDEEF1',ink:'#0E2B1D',mu:'#41584B',pr:'#0B6B3A',on:'#FFFFFF',band:'#F7B9C6',bandInk:'#0E2B1D',duo:['#0E2B1D','#FFFFFF'],seq:['dark','background','surface','background','dark','background','background','background','primary']},
 orange:{bg:'#FFFFFF',sf:'#FFF0E4',ink:'#3A1030',mu:'#6B4560',pr:'#7A1F5C',on:'#FFFFFF',band:'#FF9147',bandInk:'#3A1030',duo:null,seq:['dark','background','surface','background','dark','background','background','background','primary']},
 lilac:{bg:'#FFFFFF',sf:'#F3EFFF',ink:'#24123F',mu:'#5A4B73',pr:'#BF2418',on:'#FFFFFF',band:'#C9B6FF',bandInk:'#24123F',duo:null,seq:['dark','background','surface','background','dark','background','background','background','primary']},
 mint:{bg:'#FFFFFF',sf:'#EAF7F1',ink:'#0F2A2E',mu:'#40595C',pr:'#0B5C55',on:'#FFFFFF',band:'#9BE3C4',bandInk:'#0F2A2E',duo:null,seq:['dark','background','surface','background','dark','background','background','background','primary']},
 night:{bg:'#15131C',sf:'#211E2B',ink:'#F5F1FA',mu:'#BDB6C9',pr:'#FF9DBB',on:'#15131C',band:'#FF9DBB',bandInk:'#15131C',duo:['#15131C','#FF9DBB'],seq:['dark','background','surface','background','dark','background','background','background','primary']},
 butter:{bg:'#FFF3B8',sf:'#FFFBE6',ink:'#14235F',mu:'#3F4A7A',pr:'#1D3FC4',on:'#FFFFFF',band:'#1D3FC4',bandInk:'#FFFFFF',duo:['#14235F','#FFF3B8'],seq:['dark','background','surface','background','dark','background','background','background','primary']},
};
(async()=>{const b=await chromium.launch();
const only=process.argv.slice(2);
await Promise.all(Object.entries(D).filter(([k])=>!only.length||only.includes(k)).map(async([k,d])=>{
 if(d)console.log(k,'text',cr(d.ink,d.bg),'muted/bg',cr(d.mu,d.bg),'muted/surface',cr(d.mu,d.sf),'link',cr(d.pr,d.bg),'link/surface',cr(d.pr,d.sf),'button',cr(d.on,d.pr),'band',cr(d.bandInk,d.band));
 for(const [pg,u] of [['home','/'],['tickets','/tickets/']]) for(const [w,h,n] of [[1280,800,'d'],[390,844,'m']]){
  if(pg=='tickets'&&n=='m')continue;
  const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});
  await p.goto('http://localhost:8123'+u,{waitUntil:'networkidle'});
  if(d){
   const css=`:root{--cr-color-background:${d.bg}!important;--cr-color-surface:${d.sf}!important;--cr-color-text:${d.ink}!important;--cr-color-muted:${d.mu}!important;--cr-color-primary:${d.pr}!important;--cr-color-onPrimary:${d.on}!important}`+
    st('background',d.bg,d.ink,d.mu,d.pr,d.sf,d.pr,d.on)+st('surface',d.sf,d.ink,d.mu,d.pr,d.bg,d.pr,d.on)+
    st('dark',d.band,d.bandInk,d.bandInk,d.bandInk,d.band,d.bandInk,d.bandInk=='#FFFFFF'?d.pr:'#FFFFFF')+
    st('primary',d.pr,d.on,d.on,d.on,d.pr,d.on,d.pr)+
    `.cr-site-header{--cr-sec-bg:${d.bg}!important}`;
   await p.addStyleTag({content:css});
   await p.evaluate(({d,pg})=>{
    const s=[...document.querySelectorAll('main section.cr-section, section.cr-section')];
    const set=(e,n)=>{e.className=e.className.replace(/cr-style-\w+/,'cr-style-'+n)};
    if(pg=='home')s.forEach((e,i)=>d.seq[i]&&set(e,d.seq[i])); else set(s[0],d.seq[0]);
    if(d.duo){const h=x=>[1,3,5].map(i=>parseInt(x.substr(i,2),16)/255),[a,c]=d.duo.map(h);
     const v=document.createElement('div');v.innerHTML=`<svg width="0" height="0" style="position:absolute"><filter id="duo" color-interpolation-filters="sRGB"><feComponentTransfer>${['R','G','B'].map((n,i)=>`<feFunc${n} type="table" tableValues="${a[i]} ${c[i]}"/>`).join('')}</feComponentTransfer></filter></svg>`;document.body.append(v);
     document.querySelectorAll('main img').forEach(i=>i.style.filter='url(#duo)')}
   },{d,pg});
  }
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});
  await p.waitForTimeout(300);
  const H=await p.evaluate(()=>document.documentElement.scrollHeight);
  await p.setViewportSize({width:w,height:h});
  await p.screenshot({path:`${k}-${pg}-${n}.jpg`,type:'jpeg',quality:78,fullPage:true,clip:{x:0,y:0,width:w,height:Math.min(H,n=='d'?(pg=='home'?5200:2200):1700)}});
  await p.close();
 }}));
 await b.close();srv.close()})();

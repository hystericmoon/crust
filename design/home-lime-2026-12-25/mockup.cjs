const {chromium}=require('playwright');const fs=require('fs');const S=process.argv[2],R='/home/user/crust/';
const uri=(f,t)=>`data:image/${t};base64,`+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const ctx=(w,h)=>b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1.5,reducedMotion:'reduce',ignoreHTTPSErrors:true});
const mark=fs.readFileSync(R+'brand/logo/logo-black.svg','utf8');
for(const [d,w,h] of [['d',1280,800],['m',390,844]])for(const v of ['c']){const p=await ctx(w,h);await p.goto('https://crust-home.pages.dev/',{waitUntil:'networkidle'}).catch(()=>{});
 if(v!='a')await p.evaluate(m=>{const l=document.querySelector('.logo');l.innerHTML=m;const s=l.querySelector('svg');s.removeAttribute('width');s.style.cssText='height:26px;width:auto;display:block'},mark);
 if(v=='c')await p.evaluate(()=>document.body.insertAdjacentHTML('beforeend','<svg width=0 height=0 style=position:absolute><filter id=lime color-interpolation-filters=sRGB><feColorMatrix type=matrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type=table tableValues=".5 .74 .82 .87 .965"/><feFuncG type=table tableValues=".66 .9 1 1 .97"/><feFuncB type=table tableValues="0 .1 .24 .5 .945"/></feComponentTransfer></filter></svg>'));if(v=='c')await p.addStyleTag({content:`:root[data-look="0"]{--paper:#F6F7F1;--card:#fff;--ink:#11140A;--soft:#4C5142;--main:#11140A;--on:#fff;--head:Hanken,system-ui,sans-serif;--fit:.92;--track:-.045em;--w:600}#world{filter:url(#lime)}.pick input:checked+span{box-shadow:none!important}`});
 await p.evaluate(()=>{for(const e of document.querySelectorAll('.stage *'))if(!e.children.length&&e.textContent.trim()=='Bodoni Moda')e.textContent='Hanken Grotesk'});await p.waitForTimeout(1200);await p.screenshot({path:`${S}/opts/q3${v}-${d}.png`});
 await p.evaluate(()=>document.querySelector('.end').scrollIntoView());await p.waitForTimeout(1200);await p.screenshot({path:`${S}/opts/end${v}-${d}.png`});await p.close();}
await b.close()})()

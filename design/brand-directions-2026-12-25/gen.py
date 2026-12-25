from math import *
P=lambda r,a:(50+r*cos(radians(a)),50+r*sin(radians(a)))
f=lambda p:'%.2f %.2f'%p
# 1. crimped c: 12 scallops over 288 degrees, a slice open to the right
n,op=12,72;st=(360-op)/n;R=41;r=17.5
d='M'+f(P(R,op/2));ch=2*R*sin(radians(st/2))
for i in range(1,n+1): d+='A%.2f %.2f 0 0 1 %s'%(ch*.53,ch*.53,f(P(R,op/2+i*st)))
d+='L'+f(P(r,-op/2))+'A%g %g 0 1 0 %sZ'%(r,r,f(P(r,op/2)))
crimp='<path d="%s" fill="currentColor"/>'%d
# 2. strata c: a c cut into layers, a thin crust on top
c='M'+f(P(46,40))+'A46 46 0 1 1 '+f(P(46,-40))+'L'+f(P(20,-40))+'A20 20 0 1 0 '+f(P(20,40))+'Z'
ys=[(4,9),(16,12),(31,15),(49,18),(70,26)]
strata='<clipPath id="ID"><path d="%s"/></clipPath><g clip-path="url(#ID)" fill="currentColor">%s</g>'%(c,''.join('<rect x="0" y="%g" width="100" height="%g"/>'%y for y in ys))
# 3. block R: page, bowl, leg
block='<rect x="14" y="10" width="28" height="80" rx="3" fill="var(--k1)"/><path d="M46 10h14a22 22 0 0 1 0 44H46z" fill="var(--k2)"/><path d="M46 58h8a32 32 0 0 1 32 32H46z" fill="var(--k3)"/>'
D=[
dict(id='crimp',l='A',name='The crimp',pick=1,mark=crimp,font="'Bricolage Grotesque'",w=800,track='-.045em',tight=1,bg='#FFB526',fg='#24123D',dark='#24123D',darkfg='#FFB526',soft='#FFF0CC',btn='#FFB526',btnfg='#24123D',
 lead='A pie seen from above with one slice taken. The pressed edge is what you do last, before it goes in the oven, and the open slice makes the c.',
 cols=[('Crust','#FFB526','#24123D'),('Plum','#24123D','#FFFFFF'),('Rust','#B8430F','#FFFFFF'),('Dough','#FFF0CC','#24123D')],
 good='It explains the name in one look and feels warm, which is rare in software. The same shape works as icon, first letter, sticker and loading spinner.',
 bad='At a glance the edge can read as a cog, and it softens at 16 pixels. I would refine the crimps and draw the smallest icon separately. I have not searched for similar trademarks.',
 ui='Publish stays yellow with dark text, 9:1 or better. BoardUI’s blue buttons would change to this.',line='Baked, not configured.'),
dict(id='strata',l='B',name='The layers',mark=strata,font="'Schibsted Grotesk'",w=800,track='-.05em',tight=1,bg='#1D4ED8',fg='#FFFFFF',dark='#0B1B3F',darkfg='#9DBBFF',soft='#E3ECFF',btn='#1D4ED8',btnfg='#FFFFFF',
 lead='The Earth’s crust in section: a thin top layer resting on heavier ones. What visitors see is the surface, and everything that holds it up sits underneath.',
 cols=[('Cobalt','#1D4ED8','#FFFFFF'),('Deep','#0B1B3F','#FFFFFF'),('Sky','#9DBBFF','#0B1B3F'),('Air','#E3ECFF','#0B1B3F')],
 good='Fits BoardUI’s blue with almost no change, and feels calm and technical.',
 bad='Striped letters recall IBM, blue is the most common colour in software, and the thin layers merge at 16 pixels.',
 ui='BoardUI as it comes, one step darker so white text passes at 6.7:1.',line='Solid underneath.'),
dict(id='block',l='C',name='The blocks',mark=block,font="'Familjen Grotesk'",w=700,track='-.04em',tight=0,bg='#0B5D3B',fg='#FFFFFF',dark='#08281C',darkfg='#FFFFFF',soft='#DDF3E4',btn='#0B5D3B',btnfg='#FFFFFF',
 lead='The capital R, which is what makes the spelling cRust, built from three pieces: a tall page, a round and a corner. You build the letter the way you build a site.',
 cols=[('Pine','#0B5D3B','#FFFFFF'),('Night','#08281C','#FFFFFF'),('Mint','#7BE3A8','#08281C'),('Coral','#FF7A59','#08281C')],
 good='The clearest at tiny sizes, and the pieces can come apart for patterns and motion. Close to the green icon you have now.',
 bad='It says R when people hear Crust, and building blocks are a familiar idea in this field.',
 ui='Green is also the colour for “Live”, so status would lean on its words even more.',line='Built from pieces.')]
def lum(h):
 v=[int(h[i:i+2],16)/255 for i in(1,3,5)];v=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v];return .2126*v[0]+.7152*v[1]+.0722*v[2]
def cr(a,b):
 a,b=sorted((lum(a),lum(b)));return (b+.05)/(a+.05)
k=[0]
def svg(o,cls='',tone=''):
 k[0]+=1;return '<svg viewBox="0 0 100 100" class="%s" style="%s" aria-hidden="true">%s</svg>'%(cls,tone,o['mark'].replace('ID','c%d'%k[0]))
MONO='--k1:currentColor;--k2:currentColor;--k3:currentColor'
def tone(o,where):
 if o['id']!='block':return ''
 return {'bg':'--k1:#fff;--k2:#7BE3A8;--k3:#FF7A59','light':'--k1:#0B5D3B;--k2:#1F9A62;--k3:#FF7A59','mono':MONO}[where]
def word(o,where):
 st="font-family:%s;font-weight:%d;letter-spacing:%s"%(o['font'],o['w'],o['track'])
 if o['tight']:return '<span class="word" role="img" aria-label="cRust" style="%s">%s<span aria-hidden="true">Rust</span></span>'%(st,svg(o,'let'))
 return '<span class="word side" role="img" aria-label="cRust" style="%s">%s<span aria-hidden="true">cRust</span></span>'%(st,svg(o,'let',tone(o,where)))
out=''
for o in D:
 v='--bg:%(bg)s;--fg:%(fg)s;--dk:%(dark)s;--dkfg:%(darkfg)s;--soft:%(soft)s;--btn:%(btn)s;--btnfg:%(btnfg)s'%o
 out+=f'''<section id="{o['id']}" style="{v}"><div class="hero"><div class="in"><div class="top"><h2>{o['l']}. {o['name']}</h2>{'<span class="tag">My pick</span>' if o.get('pick') else ''}</div><div class="big">{word(o,'bg')}</div><p>{o['lead']}</p></div></div>
<div class="in use"><div class="grid">
<figure class="sizes"><div>{''.join(f'<span class="app" style="--s:{s}px">{svg(o,"",tone(o,"bg"))}</span>' for s in(128,64,32,16))}</div><figcaption>App icon at 128, 64, 32 and 16 pixels</figcaption></figure>
<figure class="ui"><div><div class="sb"><span class="app" style="--s:36px">{svg(o,'',tone(o,'bg'))}</span><b>Crust demo</b></div><span class="on">Dashboard</span><span>Pages</span><span>Posts</span><i>Publish 3 changes</i></div><figcaption>In the new dashboard</figcaption></figure>
<figure class="social"><div>{word(o,'bg')}<strong style="font-family:{o['font']};font-weight:{o['w']}">{o['line']}</strong></div><figcaption>Shared link, with a sample line</figcaption></figure>
<figure class="mono"><div><span>{word(o,'mono') if o['tight'] else word(o,'mono').replace(tone(o,'mono'),MONO)}</span><span>{word(o,'mono')}</span></div><figcaption>One colour, for print and stamps</figcaption></figure>
</div>
<ul class="cols">{''.join(f'<li style="background:{h};color:{t}"><b>{nm}</b><span>{h}</span><span>{cr(h,t):.1f}:1</span></li>' for nm,h,t in o['cols'])}</ul>
<ul class="why"><li><b>Works well</b>{o['good']}</li><li><b>Watch out</b>{o['bad']}</li><li><b>In the admin</b>{o['ui']}</li></ul></div></section>'''
 print(o['id'],'btn %.1f'%cr(o['btn'],o['btnfg']))
 open(o['id']+'-mark.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" color="%s">%s</svg>'%(o['dark'],o['mark'].replace('ID','c').replace('var(--k1)','#0B5D3B').replace('var(--k2)','#1F9A62').replace('var(--k3)','#FF7A59')))
css='''
:root{color-scheme:light dark;--pg:light-dark(#fff,#121214);--ink:light-dark(#17161a,#f1f0f3);--mute:light-dark(#5c5a63,#aaa8b2);--card:light-dark(#f4f4f6,#1d1d21)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--pg);color:var(--ink);font:17px/1.55 "Schibsted Grotesk",system-ui,sans-serif;overflow-x:clip}
.in{max-width:1240px;margin:auto;padding-inline:clamp(16px,4vw,48px)}h1{font-size:clamp(2.1rem,5vw,3.6rem);line-height:1.04;letter-spacing:-.03em;margin:0;max-width:18ch;text-wrap:balance}h2{font-size:clamp(1.4rem,2.4vw,1.9rem);letter-spacing:-.02em;margin:0}
header{padding-block:clamp(36px,6vw,80px)}header p{max-width:62ch;font-size:1.1rem}.now{display:flex;flex-wrap:wrap;gap:28px 48px;margin-top:32px}.now figure{display:flex;align-items:center;gap:16px;margin:0}.now img,.now i{width:72px;height:72px;border-radius:16px;flex:none}.now i{display:grid;grid-template-columns:1fr 1fr;overflow:hidden}.now i::before,.now i::after{content:"";background:#0d2b3e}.now i::after{background:#f0a500}
.hero{background:var(--bg);color:var(--fg);padding-block:clamp(32px,5vw,64px)}.hero p{max-width:56ch;font-size:1.15rem;margin:0}.top{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.tag{background:var(--fg);color:var(--bg);font-weight:700;padding:5px 14px;border-radius:9px;font-size:15px}
.word{display:inline-flex;align-items:baseline;line-height:1;white-space:nowrap}.let{width:.74em;height:.74em;margin-right:-.03em;overflow:visible;transform:translateY(.075em)}.side .let{width:.8em;height:.8em;margin-right:.16em;transform:translateY(.09em)}
.big{font-size:clamp(5rem,21vw,17rem);margin:clamp(20px,4vw,48px) 0 clamp(24px,4vw,52px)}
.use{padding-block:clamp(28px,4vw,56px) clamp(48px,7vw,96px)}.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:20px}figure{margin:0}.grid figure{grid-column:span 6;display:flex;flex-direction:column}.grid .sizes,.grid .mono{grid-column:span 7}.grid .ui,.grid .social{grid-column:span 5}
.grid figure>div{flex:1;min-height:260px;border-radius:18px;background:var(--card);padding:26px}figcaption{color:var(--mute);font-size:15px;padding-top:8px}
.app{width:var(--s);height:var(--s);border-radius:calc(var(--s)*.24);background:var(--bg);color:var(--fg);display:grid;place-items:center;flex:none}.app svg{width:70%;height:70%}
.sizes>div{display:flex;align-items:center;justify-content:space-evenly;flex-wrap:wrap;gap:18px}
.ui>div{background:#f7f7f8!important;color:#17161a;display:flex;flex-direction:column;gap:4px;font-weight:550;font-size:15px}.ui span:not(.app){padding:11px 14px;border-radius:11px}.sb{display:flex;align-items:center;gap:11px;margin-bottom:10px}.ui .on{background:var(--soft);font-weight:700}.ui i{font-style:normal;margin-top:auto;background:var(--btn);color:var(--btnfg);border-radius:11px;padding:12px;text-align:center;font-weight:700}
.social>div{background:var(--dk)!important;color:var(--dkfg);display:flex;flex-direction:column;justify-content:space-between;gap:28px;font-size:34px}.social strong{font-size:clamp(2rem,3.6vw,3rem);line-height:1;letter-spacing:-.035em;color:#fff}
.mono>div{padding:0!important;overflow:hidden;display:grid;grid-template-columns:1fr 1fr;font-size:clamp(2.2rem,5vw,4.2rem)}.mono span span{padding:0}.mono>div>span{display:grid;place-items:center;background:#fff;color:#111}.mono>div>span+span{background:#111;color:#fff}
ul{list-style:none;margin:0;padding:0}.cols{display:grid;grid-template-columns:2fr 1.5fr 1fr 1fr;margin:28px 0;border-radius:18px;overflow:hidden}.cols li{padding:18px;min-height:120px;display:flex;flex-direction:column;justify-content:flex-end;font-size:15px}.why{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:22px 40px}.why b{display:block}
footer{background:var(--card);padding-block:clamp(36px,5vw,64px)}footer h2{margin-bottom:22px}
@media(max-width:760px){.grid figure.sizes,.grid figure.ui,.grid figure.social,.grid figure.mono{grid-column:1/-1}.cols{grid-template-columns:1fr 1fr}.sizes .app:first-child{--s:96px!important}}
'''
open('index.html','w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>cRust brand directions</title>
<meta name="claude:search" content="Three logo and identity directions for cRust, a website builder: a crimped pie-crust letter c, a letter c cut into earth layers, and a capital R made of blocks. Each is shown as wordmark, app icon sizes, dashboard, shared link, one-colour print and palette, with one recommended.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Familjen+Grotesk:wght@700&family=Schibsted+Grotesk:wght@400..800&display=swap"><style>{css}</style></head><body>
<header class="in"><h1>One face for cRust, instead of three</h1><p>The app, the website and the editor each look like a different company today. Here are three ways to bring them together, each starting from something the name already means.</p>
<div class="now"><figure><img src="now-app.png" alt=""><figcaption>Desktop app and editor tab</figcaption></figure><figure><img src="now-site.svg" alt=""><figcaption>Website tab</figcaption></figure><figure><i></i><figcaption>Editor colours</figcaption></figure></div></header>{out}
<footer><div class="in"><h2>What you get after choosing</h2><ul class="why"><li><b>Logo files</b>Wordmark, icon and one-colour versions, with the small icon redrawn for 16 pixels.</li><li><b>Rules</b>Clear space, smallest size, colours with their contrast, type, and what not to do.</li><li><b>Everywhere at once</b>Website, dashboard, desktop icon, browser tabs, shared links and the template store.</li><li><b>Voice and motion</b>How cRust writes, and how the mark moves when a site is publishing.</li></ul></div></footer></body></html>''')

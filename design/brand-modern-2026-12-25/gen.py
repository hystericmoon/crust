cr='<g class="p1"><path d="M46 8v84a42 42 0 0 1 0-84z" fill="var(--k1)"/></g><g class="p2"><path d="M53 8h18a23 23 0 0 1 0 46H53z" fill="var(--k2)"/></g><g class="p3"><path d="M53 61a39 31 0 0 1 39 31H53z" fill="var(--k3)"/></g>'
corner='<g class="p1"><path d="M93 7v26H59a26 26 0 0 0-26 26v34H7V51A44 44 0 0 1 51 7z" fill="var(--k1)"/></g><g class="p3"><path d="M93 42v51H42V62a20 20 0 0 1 20-20z" fill="var(--k2)"/></g>'
fold='<g class="p2"><path d="M36 8h56L66 34H36z" fill="var(--k1)"/></g><g class="p1"><path d="M29 11v78L8 68V32z" fill="var(--k2)"/></g><g class="p3"><path d="M36 92h56L66 66H36z" fill="var(--k3)"/></g>'
D=[dict(id='a',l='A',n='The cR',pick=1,m=cr,f="'Geist'",w=600,t='-.055em',bg='#FF5B1F',ink='#0C0C0E',on='#0C0C0E',soft='#FFE5DA',night='#0C0C0E',non='#FFFFFF',
 kb=('#0C0C0E',)*3,kl=('#0C0C0E','#FF5B1F','#0C0C0E'),kn=('#FFFFFF','#FF5B1F','#FFFFFF'),btn='#0C0C0E',bon='#FFFFFF',
 lead='The two letters that make the name unusual, cut from a circle, a pill and a wedge.',
 why='It turns the odd spelling into the logo, so people learn it by looking. Three plain shapes stay clear at 16 pixels, and they can slide apart and lock together for loading and publishing.',
 watch='At a glance some people may see only an R. Orange can’t carry white text, so main buttons are black and orange marks what is selected.',
 cols=[('Hot','#FF5B1F','#0C0C0E'),('Ink','#0C0C0E','#FFFFFF'),('Paper','#FFFFFF','#0C0C0E'),('Peach','#FFE5DA','#0C0C0E')]),
dict(id='b',l='B',n='The corner',m=corner,f="'Onest'",w=700,t='-.05em',bg='#2340FF',ink='#0A1033',on='#FFFFFF',soft='#E4E9FF',night='#0A1033',non='#FFFFFF',
 kb=('#FFFFFF','#9FE8FF',''),kl=('#2340FF','#0A1033',''),kn=('#FFFFFF','#9FE8FF',''),btn='#2340FF',bon='#FFFFFF',
 lead='A crust seen close up: one outer edge wrapped around what is inside. It is also the corner of a page.',
 why='Two shapes, the simplest of the three, and the one that says most directly what a crust does. The curve can frame photos and page previews in the product.',
 watch='It doesn’t spell a letter, so it needs the name beside it at first. It can look like a contactless or signal symbol, and blue is common in software.',
 cols=[('Electric','#2340FF','#FFFFFF'),('Deep','#0A1033','#FFFFFF'),('Ice','#9FE8FF','#0A1033'),('Mist','#E4E9FF','#0A1033')]),
dict(id='c',l='C',n='The fold',m=fold,f="'Sora'",w=600,t='-.06em',bg='#D2FF3C',ink='#11140A',on='#11140A',soft='#F1FFC9',night='#11140A',non='#FFFFFF',
 kb=('#11140A',)*3,kl=('#11140A',)*3,kn=('#D2FF3C',)*3,btn='#11140A',bon='#D2FF3C',
 lead='A c folded from three flat strips, with sharp ends that point into the page.',
 why='The sharpest and most technical of the three. It reads as a c straight away and looks strong in one colour.',
 watch='Angular letters are common among developer tools, so it is the least friendly. The lime only works with dark text and can tire the eyes over large areas.',
 cols=[('Lime','#D2FF3C','#11140A'),('Carbon','#11140A','#FFFFFF'),('Paper','#FFFFFF','#11140A'),('Pale lime','#F1FFC9','#11140A')])]
def L(h):
 v=[int(h[i:i+2],16)/255 for i in(1,3,5)];v=[x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v];return .2126*v[0]+.7152*v[1]+.0722*v[2]
def C(a,b):
 a,b=sorted((L(a),L(b)));return (b+.05)/(a+.05)
def s(o,k,c=''):
 q=o[k] if k else ('currentColor',)*3
 return f'<svg viewBox="0 0 100 100" aria-hidden="true" class="{c}" style="'+';'.join(f'--k{i+1}:{x}' for i,x in enumerate(q) if x)+f'">{o["m"]}</svg>'
def w(o,k):return f'<span class="word" role="img" aria-label="cRust" style="font-family:{o["f"]},sans-serif;font-weight:{o["w"]};letter-spacing:{o["t"]}">{s(o,k)}<span aria-hidden="true">cRust</span></span>'
b=''
for o in D:
 app=lambda n:f'<span class="app" style="--s:{n}px;background:{o["bg"]}">{s(o,"kb")}</span>'
 b+=f'''<section id="{o['id']}" style="--bg1:{o['bg']};--on:{o['on']};--soft:{o['soft']};--nt:{o['night']};--non:{o['non']};--btn:{o['btn']};--bon:{o['bon']};--in:{o['ink']}">
<div class="hero"><div class="in"><h2>{o['l']}. {o['n']}{' <em>My pick</em>' if o.get('pick') else ''}</h2><div class="big">{w(o,'kb')}</div><p>{o['lead']}</p></div></div>
<div class="in g"><figure class="z"><div>{''.join(app(n) for n in(128,64,32,16))}</div><figcaption>App icon at 128, 64, 32 and 16 pixels</figcaption></figure>
<figure class="u"><div><aside><b>{app(28)}Crust demo</b><i>Dashboard</i><span>Pages</span><span>Posts</span><span>Photos</span></aside><main><header><strong>Dashboard</strong><u>Publish 3 changes</u></header><img src="home.jpg" alt=""></main></div><figcaption>In the new dashboard</figcaption></figure>
<figure class="n"><div>{w(o,'kn')}</div><figcaption>On dark</figcaption></figure><figure class="l"><div>{w(o,'kl')}</div><figcaption>On white</figcaption></figure><figure class="o"><div>{s(o,'')}{w(o,'')}</div><figcaption>One colour, for print</figcaption></figure></div>
<ul class="in cols">{''.join(f'<li style="background:{h};color:{t}"><b>{n}</b><span>{h}</span><span>{C(h,t):.1f}:1</span></li>' for n,h,t in o['cols'])}</ul>
<div class="in why"><p><b>Works well</b>{o['why']}</p><p><b>Watch out</b>{o['watch']}</p></div></section>'''
 open('mark-'+o['id']+'.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="'+';'.join(f'--k{i+1}:{x}' for i,x in enumerate(o['kl']) if x)+f'">{o["m"]}</svg>')
css='''*{box-sizing:border-box;min-width:0}:root{color-scheme:light dark;--bg:light-dark(#fff,#111113);--ink:light-dark(#0c0c0e,#f4f4f5);--mut:light-dark(#55565c,#b0b1b8);--line:light-dark(#dddde2,#34353a)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 Geist,system-ui,sans-serif;overflow-x:clip}.in{max-width:1240px;margin:auto;padding-inline:max(4vw,16px)}
.top{padding-block:40px 28px}h1{font-size:clamp(32px,4.4vw,48px);line-height:1.05;letter-spacing:-.035em;font-weight:600;margin:0 0 12px;text-wrap:balance}.top p{max-width:62ch;margin:0;color:var(--mut)}
.trio{display:grid;grid-template-columns:repeat(3,1fr);margin-top:4px}.trio a{display:grid;place-items:center;padding:clamp(20px,5vw,68px) 8px;text-decoration:none;gap:14px;font-weight:500;font-size:16px}.trio svg{width:min(56%,190px)}.trio a:focus-visible{outline:3px solid var(--ink);outline-offset:-6px}
section{margin-top:clamp(48px,7vw,96px)}.hero{background:var(--bg1);color:var(--on)}.hero .in{padding-block:28px 32px}h2{margin:0;font-size:20px;font-weight:600}em{font-style:normal;font-size:14px;background:var(--on);color:var(--bg1);padding:4px 10px;border-radius:99px;margin-left:8px}
.word{display:inline-flex;align-items:center;gap:.2em;line-height:1}.word svg{width:.86em;height:.86em;flex:none}.big{font-size:clamp(68px,17vw,232px);padding-block:clamp(36px,6vw,84px)}.hero p{font-size:clamp(18px,2vw,23px);line-height:1.35;max-width:36ch;margin:0}
.g{display:grid;grid-template-columns:repeat(6,1fr);gap:16px;padding-top:16px}figure{margin:0;grid-column:span 2}.z,.u{grid-column:span 3}figure>div{height:220px;border-radius:14px;display:flex;align-items:center;justify-content:center;overflow:hidden}.z>div,.u>div{height:330px}figcaption{font-size:14px;color:var(--mut);padding-top:8px}
.z>div{background:var(--soft);gap:clamp(12px,2.4vw,28px)}.app{display:inline-grid;place-items:center;width:var(--s);height:var(--s);border-radius:23%;flex:none}.app svg{width:66%;height:66%}
.n>div{background:var(--nt);color:var(--non)}.l>div{background:#fff;color:var(--in);border:1px solid var(--line)}.o>div{background:#fff;color:#000;border:1px solid var(--line);gap:26px}.o>div>svg{width:76px}.n,.l{font-size:58px}.o{font-size:34px}.n figcaption,.l figcaption,.o figcaption{font-size:14px}
.u>div{background:#f7f7f7;color:#171717;align-items:stretch;font-size:14px;padding:12px;gap:14px;border:1px solid var(--line)}.u aside{width:150px;flex:none;display:grid;gap:4px;align-content:start}.u aside b{display:flex;gap:8px;align-items:center;font-weight:600;padding-bottom:10px}.u aside :is(i,span:not(.app)){font-style:normal;padding:9px 10px;border-radius:9px}.u aside i{background:var(--soft);font-weight:600}.u main{flex:1;background:#fff;border-radius:12px;padding:12px;display:grid;grid-template-rows:auto 1fr;gap:12px}.u header{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.u strong{font-size:17px;font-weight:600}.u u{text-decoration:none;background:var(--btn);color:var(--bon);padding:9px 13px;border-radius:10px;font-weight:500}.u img{width:100%;height:100%;object-fit:cover;object-position:bottom;border-radius:8px}
.cols{list-style:none;margin:16px auto 0;display:grid;grid-template-columns:3fr 2fr 1fr 1fr}.cols li{padding:18px;min-height:120px;display:flex;flex-direction:column;font-size:14px;box-shadow:inset 0 0 0 1px #8883}.cols b{font-size:16px;font-weight:600;margin-bottom:auto}
.why{display:grid;grid-template-columns:1fr 1fr;gap:32px;padding-top:24px}.why p{margin:0;max-width:60ch}.why b{display:block;font-weight:600}.end{padding-block:56px;color:var(--mut)}
@media(prefers-reduced-motion:no-preference){.big g,.trio g{transition:transform .45s cubic-bezier(.2,.8,.2,1)}:is(.big,.trio a):hover .p1{transform:translateX(-7px)}:is(.big,.trio a):hover .p2{transform:translate(6px,-6px)}:is(.big,.trio a):hover .p3{transform:translate(6px,6px)}}
@media(max-width:760px){figure,.z,.u{grid-column:span 6}.z>div{height:200px}.z .app:first-child{--s:96px!important}.u aside{width:112px}.cols{grid-template-columns:1fr 1fr}.why{grid-template-columns:1fr;gap:18px}}'''
trio=''.join(f'<a href="#{o["id"]}" style="background:{o["bg"]};color:{o["on"]}">{s(o,"kb")}<span>{o["l"]}. {o["n"]}</span></a>' for o in D)
open('index.html','w').write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>cRust modern logos</title><meta name="claude:search" content="Second round of logo directions for cRust, a website builder: a cR monogram, a corner and a folded c. Each is shown large, as an app icon, in the dashboard, on dark, on white and in one colour, with its colours and trade-offs."><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Onest:wght@700&family=Sora:wght@600&display=swap"><style>{css}</style></head><body><div class="in top"><h1>Three modern logos for cRust</h1><p>The first round drew pies, layers and toy blocks. This round uses flat, exact shapes and one strong colour each. My pick is A.</p></div><nav class="trio" aria-label="Directions">{trio}</nav>{b}<p class="in end">Sample dashboard content. I haven’t searched for similar trademarks; that comes before the final files.</p></body></html>''')

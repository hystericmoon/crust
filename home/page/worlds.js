// Six living backgrounds for the home page, drawn by the graphics card (WebGL, no library).
// Each template has its own world; changing template spreads the new one out from the place that was pressed.
// A still picture of the same world (img/world-*.webp, made by scripts/home-stills.mjs) lies underneath from the start.
// The moving one takes over after the first paint, and only on a real graphics card: without one the picture stays.

const HEAD = `precision highp float;
uniform vec2 R,M,O;uniform float T,K;uniform int A,B;uniform vec3 C0,C1,C2;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+3.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
const mat2 Q=mat2(.8,.6,-.6,.8);
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ns(p);p=Q*p*2.03+7.1;a*=.5;}return v;}
float f2(vec2 p){return .65*ns(p)+.35*ns(Q*p*2.1+4.);}
float wide(){return step(1.05,R.x/R.y);}
// 1 where the words are, 0 where the picture may be loud.
float quiet(vec2 u){float j=(f2(vec2(u.x*2.2,u.y*3.)+T*.02)-.5);float w=smoothstep(.70,.26,u.x+j*.30+(.5-u.y)*.16),n=smoothstep(.33,.47,u.y+j*.10);return mix(n,w,wide());}
`;

const WORLDS = `
// Silk: folded cloth that catches the light.
float silk(vec2 p){float t=T*.05;p=mat2(.88,-.47,.47,.88)*p;vec2 w=vec2(f2(p*1.1+vec2(t,-t)),f2(p*1.1+vec2(5.-t,2.+t)));p+=(w-.5)*1.15;
 float a=p.y*8.5+f2(p*1.2+9.)*5.5,b=p.y*19.+p.x*3.+w.x*7.+t*3.;return (1.-pow(abs(sin(a*.5+t*2.)),.8))*1.25-.45+sin(b)*.10;}
vec3 w0(vec2 u,vec2 q){vec2 e=vec2(.006,0);float h=silk(q);vec2 g=vec2(silk(q+e)-h,silk(q+e.yx)-h)/e.x;
 vec3 n=normalize(vec3(-g*.17,1.));vec3 l=normalize(vec3((M.x-.5)*1.3+.35,(M.y-.5)*.9+.55,.75));
 float d=max(dot(n,l),0.),s=pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),22.),f=pow(1.-n.z,1.6);
 vec3 c=mix(vec3(.46,.05,.17),vec3(.95,.34,.42),smoothstep(-.8,.5,h));c=mix(c,vec3(1.,.72,.62),smoothstep(.1,.95,h+d*.35-.2));
 c=c*(.42+.80*d)+vec3(1.,.90,.84)*s*.62+vec3(1.,.45,.35)*f*.30;float k=quiet(u);c=mix(c,vec3(1.,.80,.76),smoothstep(0.,.55,k)*.85);return mix(c,vec3(.969,.945,.933),k*.965);}
// Hills: ridge behind ridge at first light.
vec3 w1(vec2 u,vec2 q){float k=R.x/R.y;vec2 sun=vec2(k*mix(.55,.74,wide())+(M.x-.5)*.05,mix(.27,.60,wide()));float d=length(q-sun);
 vec3 c=mix(vec3(.55,.74,.30),vec3(.012,.13,.09),smoothstep(.0,.85,d));c+=vec3(.95,.98,.45)*exp(-d*3.6)*.62;c+=vec3(1.,1.,.82)*smoothstep(.088,.080,d)*.9;
 float cl=fb(vec2(q.x*1.4+T*.02,q.y*5.));c+=vec3(.75,.85,.35)*smoothstep(.5,.85,cl)*exp(-d*2.2)*.30;
 for(int i=0;i<7;i++){float f=float(i),z=f/6.;float x=q.x*(.9+z*1.1)+f*13.7+T*(.004+z*.018)+(M.x-.5)*.10*z;
  float top=mix(.60,.02,z)*mix(.62,1.,wide())+(f2(vec2(x*1.25,f))-.5)*mix(.30,.20,z)+(ns(vec2(x*7.,f))-.5)*.016*(1.+z);
  float in_=smoothstep(.0035,-.0035,u.y-top);vec3 far=vec3(.46,.66,.28),near=vec3(.010,.10,.065);
  vec3 g=mix(far,near,pow(z,.55));float dep=top-u.y;g+=vec3(.80,.95,.22)*exp(-dep*26.)*.36*(1.-z*.65)*exp(-abs(q.x-sun.x)*1.1);
  float mist=fb(vec2(q.x*1.6-T*.03*(1.+z),u.y*4.+f*3.));g=mix(g,vec3(.62,.78,.42),smoothstep(.02,.24,dep)*mist*.62*(1.-z));c=mix(c,g,in_);}
 return mix(c,vec3(.012,.149,.082),quiet(u)*.90);}
// Print: ink drums rolling dots over mint paper.
float dots(vec2 q,float a,float v){float s=sin(a),c=cos(a);vec2 p=mat2(c,-s,s,c)*q*46.;p=fract(p)-.5;float r=sqrt(clamp(v,0.,1.))*.72;return smoothstep(r+.06,r-.06,length(p));}
vec3 w2(vec2 u,vec2 q){float k=R.x/R.y,t=T*.16;vec3 pap=vec3(.624,.898,.784),c=pap;float w=wide();
 vec2 a=vec2(k*mix(.62,.86,w)+sin(t)*.13,mix(.30,.72,w)+cos(t*1.2)*.10),b=vec2(k*mix(.30,.60,w)+cos(t*.8)*.14,mix(.12,.24,w)+sin(t)*.10),e=vec2(k*mix(.95,.97,w)+sin(t*.7+2.)*.10,.12+cos(t)*.12);
 a+=(M-.5)*.08;b-=(M-.5)*.06;float da=length(q-a),db=length(q-b),de=length(q-e);
 float ia=smoothstep(.44,.436,da)*dots(q,.26,1.05-da*1.9+.1*sin(t*3.)),ib=smoothstep(.36,.356,db)*dots(q,1.31,.30+db*2.),ie=smoothstep(.50,.496,de);
 c*=mix(vec3(1),vec3(1.,.93,.30)*1.3,ie*.95);c=mix(c,c*vec3(1.,.36,.32)*1.28,ia);c=mix(c,c*vec3(.02,.42,.48)*1.1,ib);
 float ar=abs(fract(length(q-a)*9.-t*1.5)-.5);c=mix(c,vec3(.04,.31,.29),smoothstep(.06,.03,ar)*smoothstep(.62,.60,da)*smoothstep(.44,.46,da));
 c*=.97+.05*ns(gl_FragCoord.xy*.7);return mix(c,pap,quiet(u)*.97);}
// Embers: the oven, late in the evening.
vec3 w3(vec2 u,vec2 q){float t=T*.22;vec2 p=q*vec2(1.5,1.05);p.y-=t*.75;p+=(vec2(f2(p*1.5+t*.4),f2(p*1.5+8.))-.5)*1.1;float n=fb(p*1.55),m=fb(p*3.1+n*2.);
 float heat=n*.85+m*.42-u.y*.78+.06;heat*=mix(1.,smoothstep(.12,.75,u.x+.12),wide());vec3 c=vec3(.032,.016,.012);
 c+=vec3(.62,.10,.02)*smoothstep(.16,.62,heat);c+=vec3(.95,.42,.06)*pow(smoothstep(.34,.82,heat),1.7);c+=vec3(1.,.86,.48)*pow(smoothstep(.55,.98,heat),2.4);
 for(int i=0;i<4;i++){float f=float(i);vec2 g=q*(5.+f*2.6);g.y-=T*(.42+.16*f);g.x+=sin(g.y*.8+f*2.+T*.3)*.35+(M.x-.5)*.3*f;vec2 id=floor(g),r=h2(id+f*19.);vec2 d=fract(g)-.2-.6*r;
  float on=step(.70,r.x)*(.5+.5*sin(T*(2.+3.*r.y)+r.x*40.));c+=vec3(1.,.55,.16)*on*(.0024/(dot(d,d)+.0012))*smoothstep(1.05,.2,u.y)*.55;}
 c=c/(1.+c*.22);return mix(c,vec3(.031,.020,.016),quiet(u)*.93);}
// Sea: a long swell with the light on it.
float sea(vec2 p){float t=T*.55,h=0.,a=.5;vec2 d=vec2(.35,.94);p+=(vec2(f2(p*.7+t*.2),f2(p*.7+9.-t*.2))-.5)*1.6;for(int i=0;i<7;i++){float x=dot(p,d)*1.7+t*(1.+.22*float(i));float w=exp(sin(x)-1.);p-=d*cos(x)*w*a*.32;h+=a*w;p*=1.42;a*=.62;d=Q*d;}return h*.85;}
vec3 w4(vec2 u,vec2 q){float hz=mix(.60,.80,wide());vec3 sky=mix(vec3(.93,.97,1.),vec3(.60,.79,1.),smoothstep(hz,1.05,u.y));vec2 s=vec2(R.x/R.y*.74,hz+.09);
 sky=mix(sky,vec3(1.,.80,.70),exp(-length((q-s)*vec2(1.,1.5))*3.2)*.85);sky=mix(sky,vec3(1.,.97,.92),smoothstep(.062,.055,length(q-s)));float y=max(hz-u.y,.0);float z=.34/(y+.045);vec2 p=vec2((q.x-R.x/R.y*.5)*z*4.2+(M.x-.5)*.5,z*5.2);
 vec2 e=vec2(.03*(1.+z*.25),0);float h=sea(p);vec2 g=vec2(sea(p+e)-h,sea(p+e.yx)-h)/e.x;vec3 n=normalize(vec3(-g.x*.55,1.,-g.y*.55));
 float fr=pow(1.-clamp(n.y*.92,0.,1.),1.3);vec3 c=mix(vec3(.015,.16,.52),vec3(.10,.45,.90),smoothstep(.15,.85,h));c=mix(c,vec3(.80,.91,1.),clamp(fr*1.15,0.,.75));
 c+=vec3(.55,.80,1.)*pow(smoothstep(.55,1.05,h),3.)*.7;vec3 l=normalize(vec3((q.x-s.x)*.9,.55,-.75));c+=vec3(1.,.86,.74)*pow(max(dot(n,normalize(l+vec3(0,.6,-.2))),0.),70.)*.8*exp(-abs(q.x-s.x)*2.4);
 c=mix(c,sky,smoothstep(.20,.0,y));c=mix(c,sky,step(hz,u.y));return mix(c,vec3(.812,.882,.969),quiet(u)*.94);}
// Orchard: big ripe fruit, tumbling slowly.
vec3 w5(vec2 u,vec2 q){float k=R.x/R.y,w=wide();vec3 base=vec3(1.,.953,.839),c=mix(base,vec3(1.,.80,.36),smoothstep(.25,1.15,u.x+(.5-u.y)*.4));float best=-1.;vec3 hit=c;
 for(int i=0;i<11;i++){float f=float(i);vec2 r=h2(vec2(f*3.7,f+1.3));float rad=mix(.085,.235,r.y)*mix(.72,1.,w);
  vec2 p=vec2(k*mix(mix(.0,.1,r.x)+mod(f*.29,.95),.50+mod(f*.231,.55),w),mix(mod(f*.13,.42),mod(f*.377,1.05)-.02,w));p+=vec2(sin(T*(.14+.10*r.x)+f*2.),cos(T*(.17+.08*r.y)+f*1.3))*.065+(M-.5)*(.03+.12*r.y);
  vec2 d=(q-p)/rad;float l=dot(d,d);c*=1.-.20*exp(-max(length((q-p-vec2(-.03,-.07))/rad)-.62,0.)*3.2)*step(best,.0);
  if(l<1.){float z=sqrt(1.-l),de=z*rad+r.y*.6+f*.012;if(de>best){best=de;vec3 n=vec3(d,z);vec3 L=normalize(vec3(-.45+(M.x-.5),.75,.62));float m=mod(f,5.);
   vec3 a=m<1.?vec3(1.,.42,.10):m<2.?vec3(.96,.22,.48):m<3.?vec3(.40,.24,.95):m<4.?vec3(1.,.74,.08):vec3(.62,.80,.16);
   float df=.5+.5*dot(n,L);float tex=.94+.10*f2(n.xy*9.+f*7.);vec3 o=a*(.34+.86*df*df)*tex;o+=mix(a,vec3(1),.55)*pow(1.-z,2.6)*.55;o+=vec3(1)*pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),38.)*.75;o+=vec3(1.,.93,.82)*smoothstep(.2,1.,-n.y)*.13;hit=mix(c,o,smoothstep(1.,.975,l));}}}
 if(best>-1.)c=hit;return mix(c,base,quiet(u)*.965);}
// Fluted glass: soft colour seen through ribbed glass, in the template's colours.
vec3 w6(vec2 u,vec2 q){float rib=q.x*15.+q.y*2.6,f=fract(rib)-.5;vec2 p=q+vec2(f*.16,f*.03);float t=T*.10;
 vec2 w=vec2(f2(p*1.3+vec2(t,-t)),f2(p*1.3+vec2(7.-t,t)))-.5;p+=w*.9;float k=R.x/R.y;
 float a=smoothstep(.75,.05,length((p-vec2(k*mix(.55,.76,wide())+sin(t*2.)*.18,.62+cos(t*1.6)*.18))*vec2(.9,1.1)));
 float b=smoothstep(.80,.05,length((p-vec2(k*mix(.85,.98,wide())+cos(t*1.7)*.14,.16+sin(t*2.2)*.14))));
 vec3 c=C0;c=mix(c,C2,clamp(b*1.15,0.,1.));c=mix(c,C1,clamp(a*1.1,0.,1.));c*=.90+.20*(1.-abs(f)*2.);c+=smoothstep(.40,.5,abs(f))*.10*(a+b);return mix(c,C0,quiet(u)*.965);}
// Cut paper: sheets of coloured paper, one above the other, each with its shadow.
vec3 w7(vec2 u,vec2 q){float k=R.x/R.y;vec3 c=C0;vec2 o=vec2(k*mix(.70,1.02,wide()),mix(.05,.34,wide()));
 for(int i=0;i<7;i++){float f=float(i),z=f/6.;vec2 d=q-o-(M-.5)*.05*z;float an=atan(d.y,d.x);vec2 s=vec2(cos(an),sin(an))*1.15;
  float rad=mix(.98,.16,z)*(1.+(f2(s+f*3.7+T*(.035+.01*f))-.5)*.72);float l=length(d+vec2(.012,-.018))-rad,e=length(d)-rad;
  c*=1.-.34*exp(-max(l,0.)*26.)*step(0.,e);float m=mod(f,3.);vec3 p=m<1.?mix(C0,C2,.45):m<2.?C2:C1;p=mix(p,p*1.12+.02,smoothstep(.0,-.3,e));p*=.965+.07*ns(q*vec2(210.,230.));
  c=mix(c,p+smoothstep(-.006,0.,e)*.10,smoothstep(.0015,-.0015,e));}
 return mix(c,C0,quiet(u)*.965);}
vec3 world(int i,vec2 u,vec2 q){if(i==0)return w0(u,q);if(i==1)return w1(u,q);if(i==2)return w2(u,q);if(i==3)return w3(u,q);if(i==4)return w4(u,q);if(i==5)return w5(u,q);if(i==6)return w6(u,q);return w7(u,q);}
`;

const MAIN = `
void main(){vec2 u=gl_FragCoord.xy/R;float k=R.x/R.y;vec2 q=vec2(u.x*k,u.y);vec3 c;
 if(K>=1.)c=world(B,u,q);
 else{vec2 o=vec2(O.x*k,O.y),d=q-o;float far=length(vec2(max(o.x,k-o.x),max(o.y,1.-o.y)))+.35;
  float e=length(d)+(f2(q*3.2+T*.4)-.5)*.30-K*far*1.12+.10;float lip=exp(-e*e*160.);
  vec2 s=q-normalize(d+1e-4)*lip*.07;if(e<0.)c=world(B,vec2(s.x/k,s.y),s);else c=world(A,vec2(s.x/k,s.y),s);c+=lip*.22;}
 c+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.022;gl_FragColor=vec4(c,1.);}`;

export const still = matchMedia("(prefers-reduced-motion: reduce)");

/** Graphics worked out by the processor instead of a graphics card: every frame would hold up the whole page. */
export const isSoftware = (renderer) => /swiftshader|llvmpipe|softpipe|software|subzero|basic render/i.test(renderer);

/** True on a real graphics card. Asks a throwaway canvas, and gives its context back at once. */
export function hasGraphicsCard() {
  const gl = document.createElement("canvas").getContext("webgl");
  if (!gl) return false;
  // Firefox names the card here, and warns in the console about the extension; Chrome and Safari need the extension.
  let name = String(gl.getParameter(gl.RENDERER));
  const info = /^webkit webgl$/i.test(name) && gl.getExtension("WEBGL_debug_renderer_info");
  if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !isSoftware(name);
}

/** After the first paint, when the browser has a moment. */
const afterPaint = (run) => requestAnimationFrame(() => {
  if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2000 }); else setTimeout(run, 200);
});

/** `colours`: paper, main and accent (hex), for the two worlds that take a template's own colours. */
export function makeWorld(canvas, first, colours) {
  let world = null, at = first, moving = !still.matches, seen = true;
  afterPaint(() => {
    world = hasGraphicsCard() ? paint(canvas, at, colours, moving, seen) : null;
    if (!world) { canvas.hidden = true; return; }
    canvas.classList.add("on");
    // Once it has faded in, the still picture isn't needed (nor fetched for the next look).
    setTimeout(() => document.documentElement.classList.add("live"), 900);
  });
  return {
    go(next, x, y) { at = next; world?.go(next, x, y); },
    stop() { moving = false; world?.stop(); },
    start() { moving = true; world?.start(); },
    show(on) { seen = on; world?.show(on); },
  };
}

/** The moving picture itself, or null when this browser can't draw it. */
function paint(canvas, first, colours, moving, seen) {
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
  const program = gl.createProgram();
  const frag = shader(gl.FRAGMENT_SHADER, HEAD + WORLDS + MAIN);
  gl.attachShader(program, shader(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(program, frag);
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(frag)); return null; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(["R", "M", "O", "T", "K", "A", "B", "C0", "C1", "C2"].map((n) => [n, gl.getUniformLocation(program, n)]));

  (colours ?? []).forEach((c, i) => gl.uniform3f(U[`C${i}`], ...[1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16) / 255)));

  let from = first, to = first, mix = 1, origin = [0.5, 0], time = 30, last = 0, frame = 0;
  let mouse = [0.5, 0.5], aim = [0.5, 0.5], quality = 0.62, slow = 0;
  const draw = () => {
    gl.uniform2f(U.R, canvas.width, canvas.height); gl.uniform2f(U.M, ...mouse); gl.uniform2f(U.O, ...origin);
    gl.uniform1f(U.T, time); gl.uniform1f(U.K, mix); gl.uniform1i(U.A, from); gl.uniform1i(U.B, to);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2) * quality;
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * d)); canvas.height = Math.max(2, Math.round(canvas.clientHeight * d));
    gl.viewport(0, 0, canvas.width, canvas.height); draw();
  };
  const tick = (now) => {
    const real = (now - last) / 1000, dt = Math.min(0.05, real); last = now;
    // A slow device gets a softer picture, never a stuttering one.
    if (real > 0.028 && real < 0.5) { if (++slow > 20 && quality > 0.26) { quality *= 0.75; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
    time += dt; if (mix < 1) mix = Math.min(1, mix + Math.min(0.12, real) / 1.25);
    for (const i of [0, 1]) mouse[i] += (aim[i] - mouse[i]) * Math.min(1, dt * 3);
    draw(); frame = moving && seen ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame && moving && seen) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const ro = new ResizeObserver(size); ro.observe(canvas);
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") aim = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; }, { passive: true });
  size(); wake();
  return {
    go(next, x = 0.5, y = 0) { from = mix > 0.5 ? to : from; to = next; origin = [x, y]; mix = moving && seen ? 0 : 1; if (!frame) draw(); },
    stop() { moving = false; mix = 1; draw(); },
    start() { moving = true; wake(); },
    // Covered by the page: rest until it shows again.
    show(on) { if (seen !== on) { seen = on; wake(); } },
  };
}

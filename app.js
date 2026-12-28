(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- plain page behaviour ---------- */
if (calm || !('IntersectionObserver' in window)) $$('.dev').forEach(e => e.classList.add('in', 'done'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); setTimeout(() => e.target.classList.add('done'), 1600); }), { threshold: 0.18 });
  $$('.dev').forEach(e => io.observe(e));
}
const vid = $('video[data-src]');
if (vid) new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { if (!vid.src) vid.src = vid.dataset.src; if (calm) vid.controls = true; else vid.play().catch(() => { vid.controls = true; }); } else vid.pause();
}), { threshold: 0.25 }).observe(vid);

const dlg = $('#poster');
$$('[data-p]').forEach(b => b.addEventListener('click', () => {
  const im = $('img', b), sm = $$('small', b);
  $('#pi').src = im.src; $('#pi').alt = im.alt; $('#pt').textContent = $('b', b).textContent;
  $('#po').textContent = sm.map(s => s.textContent).join('، '); $('#px').textContent = b.dataset.x; dlg.showModal();
}));
$('#pc').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

const form = $('#form'), F = form.elements;
$$('[data-prog]').forEach(a => a.addEventListener('click', () => { F.program.selectedIndex = +a.dataset.prog; F.intent.value = a.dataset.intent || 'thinking'; if (dlg.open) dlg.close(); }));
$$('[data-role]').forEach(b => b.addEventListener('click', () => { F.role.selectedIndex = +b.dataset.role; $('#join').scrollIntoView(); F.name.focus({ preventScroll: true }); }));

let glow = 0, joined = 0;
const need = ['name', 'whatsapp', 'country'];
const fill = () => { glow = (need.filter(k => F[k].value.trim() && F[k].checkValidity()).length + (F.consent.checked ? 1 : 0)) / 4; };
form.addEventListener('input', fill); fill();
const say = (t, bad) => { const m = $('#msg'); m.textContent = t; m.className = bad ? 'bad' : ''; };
form.addEventListener('submit', async e => {
  e.preventDefault();
  const names = { name: 'الاسم الكامل', whatsapp: 'رقم الواتساب', email: 'البريد الإلكتروني', country: 'الدولة', consent: 'الموافقة على حفظ البيانات' };
  const bad = [...F].find(x => x.willValidate && !x.checkValidity());
  if (bad) { say('راجع خانة: ' + (names[bad.name] || ''), true); bad.focus(); return; }
  const d = Object.fromEntries(new FormData(form)); d.consent = true;
  const text = ['تسجيل من موقع O.G ACADEMY', 'الاسم: ' + d.name, 'البرنامج: ' + d.program, 'الحالة: ' + (d.intent === 'ready' ? 'جاهز للتسجيل' : 'مهتم وأفكر'), 'الصفة: ' + d.role, 'من: ' + [d.city, d.country].filter(Boolean).join('، ')].join('\n');
  const wa = 'https://wa.me/' + OG.whatsapp + '?text=' + encodeURIComponent(text), b = $('#send');
  $('#wa').href = wa;
  const viaWa = () => { const m = $('#msg'); m.className = 'bad'; m.textContent = 'لم يكتمل الإرسال من الموقع. '; const a = document.createElement('a'); a.href = wa; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'أرسل بياناتك عبر واتساب'; m.append(a); };
  if (!OG.endpoint) return viaWa();
  b.disabled = true; say('جارٍ الإرسال');
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 30000);
    const r = await fetch(OG.endpoint, { method: 'POST', body: JSON.stringify(d), signal: c.signal }); clearTimeout(t);
    const j = await r.json(); if (!j.ok) throw new Error(j.error);
    joined = performance.now(); form.hidden = true; $('#intro').hidden = true; $('#thanks').hidden = false; $('#thanks').focus({ preventScroll: true }); $('#join').scrollIntoView();
  } catch (err) { viaWa(); }
  b.disabled = false;
});

let was = scrollY; const nav = $('#nav');
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - was) < 8) return; nav.classList.toggle('away', y > was && y > innerHeight * .5); nav.classList.toggle('solid', y > innerHeight * .5); was = y; }, { passive: true });

/* ---------- the lights ---------- */
const cv = $('#gl'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
if (!gl) return;
const N = 8790;
// [centre x, centre y, width, height, tilt, resting angle, sway, perspective distance]
const SH = [[0, 0, 3.4, 2.62, 0, 0, .16, 7], [0, .1, 2.6, 3.4, 0, 0, .05, 2.2], [0, .1, 2.3, 3.8, .16, .5, .9, 8], [0, 0, 3.7, 2.6, .5, .55, .22, 8], [-.42, -.5, 5.9, 3.3, 0, 0, .05, 9], [0, 0, 3.4, 3.4, 0, 0, 0, 60], [0, 0, 3.5, 3.5, 0, 0, .1, 8]];
const wide4 = SH[4], near4 = [.85, -.42, 3.1, 3.3, 0, 0, .05, 9];
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 r;
uniform vec4 A1,A2,B1,B2; uniform vec3 Ac,Bc; uniform vec2 R; uniform vec3 P; uniform vec3 G; uniform float T,M,D,Z; uniform vec2 L;
out float e; out float al;
vec3 pose(vec3 p, vec4 s, vec4 q, vec3 c){ // s: px centre, scale, fly  q: rotY,tilt,persp
  p-=vec3(c.xy,0.); float cy=cos(q.x),sy=sin(q.x),cx=cos(q.y),sx=sin(q.y);
  p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy); p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  p.z+=s.w; float d=q.z-p.z; float f=d>.12?q.z/d:0.; return vec3(s.xy+vec2(p.x,-p.y)*s.z*f,f);
}
vec2 arch(float t,float h){ float s=t<.5?-1.:1.; float u=abs(t-.5)*2.; if(u<.45){float y=mix(1.9,0.,u/.45);return vec2(s*h,y*h);} float th=.9273*(u-.45)/.55; return vec2(s*(-1.5+2.5*cos(th))*h,-2.5*sin(th)*h); }
void main(){
  vec4 aa=a/2600.,bb=b/2600.;
  float wa=aa.w>1.5?aa.w-2.:aa.w,wb=bb.w>1.5?bb.w-2.:bb.w,ea=step(1.5,aa.w),eb=step(1.5,bb.w);
  float m=smoothstep(0.,1.,clamp((M*1.5-r.x*.5),0.,1.));
  vec3 pa=pose(aa.xyz,A1,A2,Ac),pb=pose(bb.xyz,B1,B2,Bc);
  vec2 p=mix(pa.xy,pb.xy,m); float f=mix(pa.z,pb.z,m);
  float mid=sin(m*3.14159); float an=r.y*6.283+m*2.6*(r.z-.5);
  p+=mid*vec2(cos(an),sin(an))*R.y*(.06+.34*r.z*r.z);
  p+=vec2(sin(T*.7+r.x*40.),cos(T*.6+r.y*40.))*(.55+mid*3.)*D;
  float k=G.y*step(r.w,.93); vec2 g=R*vec2(.5,.55)+arch(fract(r.x*7.31+r.z),G.x)*(1.+(r.y*r.y*.07)); p=mix(p,g,k);
  vec2 q=p-P.xy; float ql=length(q)+.001; float rad=R.y*.13; p+=q/ql*rad*P.z*pow(max(0.,1.-ql/rad),2.)*.9;
  e=mix(mix(ea,eb,m),1.,k); float w=mix(wa,wb,m);
  float sz=(1.1+w*1.9)*D*clamp(f,.55,3.6)*Z*(1.+.5*k)*(1.+e*.35);
  al=mix(L.x,L.y,m)*(.55+.45*w)*(.82+.18*sin(T*1.6+r.w*60.)); al=mix(al,1.,k*.9); if(f<=0.&&k<.5)al=0.;
  gl_Position=vec4(p/R*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); gl_PointSize=max(1.5,sz);
}`;
const FS = `#version 300 es
precision mediump float; in float e; in float al; uniform vec3 C,E; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5); float s=smoothstep(.5,.28,d); o=vec4(mix(C,E,e),s*al); }`;
const QV = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const QF = `#version 300 es
precision highp float; uniform vec2 R; uniform vec3 c0,c1; uniform float h; out vec4 o;
float n(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 u=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); vec2 p=(u-R*vec2(.5,.55)); float i=0.,glow=0.;
  if(h>1.){ p/=h; float d=p.y>0.?max(abs(p.x)-1.,p.y-1.9):length(vec2(abs(p.x)+1.5,p.y))-2.5; i=smoothstep(1.5/h,-1.5/h,d); glow=exp(-abs(d)*5.)*.16*smoothstep(3.2*R.y/h/3.,.0,.2); }
  vec3 c=mix(c0,c1,i); float v=length((u/R-.5)*vec2(1.,.8)); c*=1.-.16*v*v; c+=glow*vec3(1.,.72,.4); c+=(n(u)-.5)*.012; o=vec4(c,1.); }`;
const YF = `#version 300 es
precision mediump float; uniform vec3 E; uniform float I; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5)*2.; float c=smoothstep(.16,.08,d),h=pow(max(0.,1.-d),3.); o=vec4(mix(E,vec3(1.),c*.8),clamp(c+h*.7,0.,1.)*I); }`;
const YV = `#version 300 es
uniform vec2 R; uniform vec3 Y; void main(){ gl_Position=vec4(Y.xy/R*vec2(2.,-2.)+vec2(-1.,1.),0.,1.); gl_PointSize=Y.z; }`;
const prog = (v, f, at) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } if (at) gl.bindAttribLocation(p, 0, at); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); } return { p, u }; };
const css = n => { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.fillStyle = getComputedStyle(root).getPropertyValue(n).trim(); x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255); };

fetch('shapes.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(start).catch(() => { });

function start(bin) {
  root.classList.add('gl');
  const pts = prog(VS, FS), quad = prog(QV, QF, 'p'), you = prog(YV, YF);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Int16Array(bin), gl.STATIC_DRAW);
  const rnd = new Float32Array(N * 4); let sd = 11; for (let i = 0; i < rnd.length; i++) { sd = (sd * 16807) % 2147483647; rnd[i] = sd / 2147483647; }
  const rb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.bufferData(gl.ARRAY_BUFFER, rnd, gl.STATIC_DRAW);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const vp = gl.createVertexArray(), vq = gl.createVertexArray(), vy = gl.createVertexArray();
  gl.bindVertexArray(vq); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(vp); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
  gl.enable(gl.BLEND);

  const GR = { night: { bg: css('--night'), c: css('--chalk'), e: css('--lamp') }, day: { bg: css('--day'), c: css('--deep'), e: [.62, .2, .1] }, madder: { bg: css('--madder'), c: css('--chalk'), e: css('--lamp') } };
  const stages = $$('[data-shape]').map(el => ({ el, i: +el.dataset.shape, sec: el.closest('section') })), pass = $('#pass'), gates = $$('.gate');
  const beats = $$('.beat'), room = $('#room'), rc = room.getContext('2d'), face = $('#face');
  let W, H, dpr, anchors = [], passTop, passH, small, gateY = [];
  const layout = () => {
    small = innerWidth < 960; SH[4] = innerWidth < 700 ? near4 : wide4; dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
    W = innerWidth; H = cv.clientHeight || innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    room.width = Math.min(1440, W * dpr); room.height = room.width * H / W; last = -1;
    const y = scrollY; const pr = pass.getBoundingClientRect(); passTop = pr.top + y; passH = pr.height - H;
    anchors = stages.map(s => { if (s.i === 1) return [passTop + H * .1, passTop + passH - H * .2]; if (s.i === 0) return [0, H * .12];
      const r = s.sec.getBoundingClientRect(), q = s.el.getBoundingClientRect(); const top = r.top + y, stick = getComputedStyle(s.el).position === 'sticky';
      const c = stick ? top + r.height / 2 : q.top + y + q.height / 2; const half = stick ? Math.max(0, r.height / 2 - H * .5) : 0; return [c - H * .5 - half - H * .12, c - H * .5 + half + H * .12]; });
    gateY = gates.map(g => { const r = g.getBoundingClientRect(); return [r.top + y, r.height, g.dataset.to]; });
    $$('.pinlab').forEach(l => { const r = l.parentElement.getBoundingClientRect(), s = SH[4], k = Math.min(r.width / s[2], r.height / s[3]), [lo, la] = l.dataset.c.split(',').map(Number); const x = (lo - 27) * .075 - s[0], yy = (la - 24) * .081 - s[1]; l.style.left = r.width / 2 + x * k + 'px'; l.style.top = r.height / 2 - yy * k + 'px'; });
  };
  /* room frames */
  const FN = small0() ? 48 : 96, dir = small0() ? 'fm/' : 'f/', fr = []; let last = -1, asked = false;
  function small0() { return innerWidth < 760; }
  const load = async () => { if (asked) return; asked = true; const order = []; for (const st of [12, 6, 3, 1]) for (let i = 0; i < FN; i += st) if (!order.includes(i)) order.push(i); order.push(FN - 1);
    let k = 0; const go = async () => { while (k < order.length) { const i = order[k++]; const im = new Image(); im.src = dir + String(i).padStart(2, '0') + '.webp'; try { await im.decode(); fr[i] = im; last = -1; } catch (e) { } } }; for (let j = 0; j < 6; j++) go(); };
  const archPath = (c, x, y, h) => { c.beginPath(); c.moveTo(x - h, y + 1.9 * h); c.lineTo(x - h, y); c.arc(x + 1.5 * h, y, 2.5 * h, Math.PI, Math.PI + .9273); c.arc(x - 1.5 * h, y, 2.5 * h, -.9273, 0); c.lineTo(x + h, y + 1.9 * h); c.closePath(); };
  const drawRoom = (f, al, h) => { const key = f + al * 1000 + h * 7; if (key === last) return; last = key; const w = room.width, hh = room.height; rc.clearRect(0, 0, w, hh); if (al <= 0) return;
    let i = Math.round(f * (FN - 1)), a = i, b = i; while (!fr[a] && !fr[b] && (a > 0 || b < FN - 1)) { a = Math.max(0, a - 1); b = Math.min(FN - 1, b + 1); } const im = fr[a] || fr[b]; if (!im) return;
    rc.save(); rc.globalAlpha = al; if (h) { archPath(rc, w * .5, hh * .55, h * w / W); rc.clip(); }
    const s = Math.max(w / im.width, hh / im.height); rc.drawImage(im, (w - im.width * s) / 2, (hh - im.height * s) / 2, im.width * s, im.height * s);
    if (!h || h > H) { const g = rc.createLinearGradient(0, hh, 0, hh * .35); g.addColorStop(0, 'rgba(8,19,30,.82)'); g.addColorStop(1, 'rgba(8,19,30,0)'); rc.fillStyle = g; rc.fillRect(0, 0, w, hh); }
    rc.restore(); };

  const ptr = { x: -999, y: -999, k: 0, t: 0 };
  addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.t = 0; });
  let sy = scrollY, on = '', born = performance.now();
  const HM = () => Math.max(H * 1.35, W * .95), big = t => Math.pow(t, 2.2) * HM();
  const setU = (u, n, i, dynFly, T) => { const s = SH[i], r = stages.find(q => q.i === i).el.getBoundingClientRect(); let k = Math.min(r.width / s[2], r.height / s[3]); if (i === 0) k *= small ? .96 : .9;
    const sway = calm ? 0 : Math.sin(T * .25) * s[6]; const px = i === 5 ? 0 : (ptr.x / W - .5) * .22 * ptr.k;
    gl.uniform4f(u[n + '1'], (r.left + r.width / 2) * dpr, (r.top + r.height / 2) * dpr, k * dpr, dynFly); gl.uniform4f(u[n + '2'], s[5] + sway + px, s[4], s[7], 0); gl.uniform3f(u[n + 'c'], s[0], s[1], 0); };

  let vis = true; document.addEventListener('visibilitychange', () => { vis = !document.hidden; if (vis) requestAnimationFrame(tick); });
  function tick(now) {
    if (!vis) return; requestAnimationFrame(tick);
    const T = calm ? 0 : now / 1000, y = scrollY; sy = calm ? y : mix(sy, y, .16); if (Math.abs(sy - y) < .3) sy = y; if (Math.abs(sy - y) > H * 2) sy = y; ptr.k = mix(ptr.k, ptr.t, .08);
    if (y > H * .05 || now - born > 2500) load();
    /* passage */
    const p = clamp((sy - passTop) / passH, -1, 2), fa = ss(.13, .22, p), fp = clamp((p - .16) / .58), cl = clamp((p - .84) / .15);
    const near = p > -.3 && p < 1.1; if (near) drawRoom(fp, fa, cl > 0 ? big(1 - cl) + .001 : 0);
    [[.17, .34], [.4, .58], [.66, .83]].forEach(([a, b], i) => { const o = ss(a, a + .04, p) * (1 - ss(b - .03, b, p)); beats[i].style.opacity = o; beats[i].style.transform = `translateY(${(1 - ss(a, a + .05, p)) * 40}px)`; beats[i].style.visibility = o > .01 ? 'visible' : 'hidden'; });
    /* ground */
    let c0 = 'night', c1 = 'night', h = 0, gk = 0, gh = 0;
    if (p > .8) c0 = c1 = 'day';
    if (cl > 0 && cl < 1) { gh = big(1 - cl); gk = ss(0, .25, cl) * (1 - ss(.86, 1, cl)); }
    for (const [gy, gH, to] of gateY) { const q = (sy - gy + H * .1) / (gH - H * .8); if (q >= 1) { c0 = c1 = to; h = 0; } else if (q > 0) { c1 = to; h = big(q); gh = h; gk = ss(0, .3, q) * (1 - ss(.8, 1, q)); } }
    const lead = h > H * .42 ? c1 : c0; const nowOn = cl > 0 && cl < .3 ? 'night' : lead; if (nowOn !== on) { on = nowOn; root.dataset.on = on; $('#nav').classList.remove('on-night', 'on-day', 'on-madder'); $('#nav').classList.add('on-' + on); }
    /* scenes */
    let ia = 0, m = 0; for (let k = 0; k < stages.length - 1; k++) { if (sy > anchors[k][1]) { ia = k; m = clamp((sy - anchors[k][1]) / Math.max(1, anchors[k + 1][0] - anchors[k][1])); } }
    if (calm) m = Math.round(m);
    const sa = stages[ia], sb = stages[Math.min(ia + 1, stages.length - 1)];
    const dim = i => i === 1 ? 1 - fa : i === 5 ? 1 - faceK : i === 4 ? .95 : i === 0 ? .95 : .92;
    let faceK = 0; const fi = stages.findIndex(s => s.i === 5), fa0 = anchors[fi][0]; faceK = ss(fa0 - H * .02, fa0 + H * .16, sy); face.style.opacity = calm ? 1 : faceK;
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(quad.p); gl.bindVertexArray(vq);
    gl.uniform2f(quad.u.R, cv.width, cv.height); gl.uniform3fv(quad.u.c0, GR[c0].bg); gl.uniform3fv(quad.u.c1, GR[c1].bg); gl.uniform1f(quad.u.h, h * dpr); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(pts.p); gl.bindVertexArray(vp); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.vertexAttribPointer(0, 4, gl.SHORT, false, 0, sa.i * N * 8); gl.vertexAttribPointer(1, 4, gl.SHORT, false, 0, sb.i * N * 8);
    const fly = i => i === 1 ? clamp(p + .12, 0, 1) * 22 : 0, u = pts.u; setU(u, 'A', sa.i, fly(sa.i), T); setU(u, 'B', sb.i, fly(sb.i), T);
    const intro = calm ? 1 : ss(0, 2600, now - born);
    gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.T, T); gl.uniform1f(u.D, dpr); gl.uniform1f(u.Z, small ? .82 : 1); gl.uniform1f(u.M, m); gl.uniform3f(u.G, gh * dpr, calm ? 0 : gk, 0);
    if (intro < 1 && ia === 0 && m === 0) { gl.vertexAttribPointer(0, 4, gl.SHORT, false, 0, 4 * N * 8); gl.vertexAttribPointer(1, 4, gl.SHORT, false, 0, 0); setU(u, 'A', 0, -9, T); setU(u, 'B', 0, 0, T); gl.uniform1f(u.M, intro); }
    gl.uniform3f(u.P, ptr.x * dpr, ptr.y * dpr, calm ? 0 : ptr.k * (sa.i === 5 && m < .1 ? 0 : 1)); gl.uniform2f(u.L, dim(sa.i), dim(sb.i));
    const gc = GR[lead]; gl.uniform3fv(u.C, gc.c); gl.uniform3fv(u.E, gk > .3 && !(h) ? GR.night.e : gc.e); gl.drawArrays(gl.POINTS, 0, N);
    /* the visitor's light */
    const jr = $('#join').getBoundingClientRect(); if (jr.top < H && jr.bottom > 0) {
      const b = joined ? null : $('#send').getBoundingClientRect(), st = $('#star').getBoundingClientRect(), k = joined ? ss(0, 2600, now - joined) : 0;
      if (b) { you.x = b.left - 34; you.y = b.top + b.height / 2; }
      const cx = st.left + st.width / 2, cy = st.top + st.height / 2, x = mix(you.x, cx, k), yy = mix(you.y, cy, k) - Math.sin(k * Math.PI) * H * .22, I = joined ? 1 : .25 + glow * .75;
      gl.useProgram(you.p); gl.bindVertexArray(vy); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.uniform2f(you.u.R, cv.width, cv.height); gl.uniform3f(you.u.Y, x * dpr, yy * dpr, (joined ? 150 + 40 * Math.sin(T * 2) : 34 + glow * 60) * dpr); gl.uniform3fv(you.u.E, GR.night.e); gl.uniform1f(you.u.I, I); gl.drawArrays(gl.POINTS, 0, 1);
    }
  }
  layout(); new ResizeObserver(layout).observe(document.body); addEventListener('resize', layout); document.fonts?.ready.then(layout);
  if (location.hash) $(location.hash)?.scrollIntoView();
  cv.addEventListener('webglcontextlost', () => root.classList.remove('gl'));
  requestAnimationFrame(tick);
}
})();

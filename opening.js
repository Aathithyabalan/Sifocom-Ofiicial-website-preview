// The opening in liquid metal, once for each visit: two drops circle, land and flow out into the arrows of the logo. The logo stays metal, then
// its arrows carry the two halves of a curtain apart. This file is a worker started by first.js: it draws in a thread of its own, so the page can
// load at the same time and neither one makes the other stutter. When a device cannot draw it, first.js shows the simple opening instead.
(function () {
  const UNITS = 300; const N = 256; const START = 0.7; const PACE = 1.4; const OPEN = 1.7; const LAST = 0.7;
  const clamp = (v) => Math.min(1, Math.max(0, v)); const ease = (v) => (v < 0.5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2); const part = (v, a, b) => clamp((v - a) / (b - a));

  const VERTEX = '#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(v,0,1);}';
  const FRAGMENT = `#version 300 es
precision highp float; uniform sampler2D S; uniform vec2 R,MS; uniform float U,T,E,DK,O,SH; out vec4 o;
float sat(float v){return clamp(v,0.,1.);} float es(float v){return v*v*(3.-2.*v);} float seg(float a,float b){return sat((T-a)/(b-a));}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;} float sx(float a,float b,float k){return -sm(-a,-b,k);}
// The skin of an arrow is z * z = h, with h read from the picture made below; this turns it into a distance
float tube(vec2 t,float z){return (z*z-t.x)/(2.*sqrt(z*z+t.y*t.y*.25)+1.5);}
float arrow(vec3 p,bool two){vec2 u=p.xy/${UNITS}.,c=clamp(u,-.495,.495);vec4 t=textureLod(S,c+.5,0.);return tube(two?t.zw:t.xy,p.z)+length((u-c)*${UNITS}.);}
float ball(vec3 p,vec3 c,float r){return length(p-c)-r;}
// Distance to the metal, to the blue part and to the silver part
vec3 map(vec3 p){
  float ld=es(seg(1.,1.75)),sp=es(seg(1.45,2.5)),w=1.-sp;
  if(sp>=1.){float a=arrow(p+vec3(0.,O,0.),false),b=arrow(p-vec3(0.,O,0.),true);return vec3(min(a,b),a,b);}
  vec3 q=p+w*2.6*vec3(sin(p.y*.05+T*2.6),cos(p.x*.045+T*2.1),0.); float a=T*2.5+.9,r=mix(30.,60.,.5+.5*sin(T*2.1+.4)); vec3 go=vec3(cos(a)*r,sin(a)*r*.86,sin(a+.8)*30.);
  vec3 c1=mix(go,vec3(4.,-66.,0.),ld),c2=mix(-go,vec3(-4.,66.,0.),ld); float d1=ball(q,c1,mix(41.,8.,sp)+(1.-ld)*4.*sin(T*3.1)),d2=ball(q,c2,mix(38.,8.,sp)+(1.-ld)*4.*cos(T*2.7));
  if(ld<1.){vec3 e=vec3(cos(-a*1.4)*92.,sin(-a*1.4)*80.,20.)*(1.-ld*.35); d1=sm(d1,ball(q,e,13.*(1.-ld)),30.*(1.-ld)+1.); d2=sm(d2,ball(q,-e*.94,10.*(1.-ld)),30.*(1.-ld)+1.);}
  if(sp>0.){float v=8.*w*sin(p.x*.07+T*2.3)*sin(p.y*.08+T*1.9),k=18.*w+.01; d1=sm(d1,sx(arrow(p,false),length(p.xy-c1.xy)-190.*sp+20.+v,k),24.*w+.01); d2=sm(d2,sx(arrow(p,true),length(p.xy-c2.xy)-190.*sp+20.+v,k),24.*w+.01);}
  return vec3(sm(d1,d2,max(.01,40.*(1.-ld))),d1,d2);
}
float card(vec3 d,vec3 ax,vec2 sz,float bl){vec3 u=normalize(cross(ax,vec3(.01,1.,.02))),v=cross(u,ax);float t=dot(d,ax);if(t<=.02)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,v))/t)-sz;return smoothstep(bl,-bl,max(q.x,q.y));}
// The studio the metal mirrors: a light floor, a dark line at the horizon, lamps, and a card in orange and one in blue
vec3 env(vec3 d){float a=T*.35-.3;d.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*d.xz;float y=d.y;
  vec3 c=mix(mix(vec3(.62,.67,.80),vec3(.035,.045,.10),smoothstep(-.95,-.05,y)),mix(vec3(.72,.80,.95),vec3(.17,.22,.36),smoothstep(0.,.75,y)),smoothstep(-.03,.035,y));
  c+=2.7*card(d,normalize(vec3(.15,1.,.55)),vec2(.62,.30),.05)+2.3*card(d,normalize(vec3(-1.,.25,.55)),vec2(.13,.85),.04)+1.9*card(d,normalize(vec3(1.,.12,.35)),vec2(.09,.7),.03)+1.3*card(d,normalize(vec3(.2,.5,-1.)),vec2(.8,.12),.06);
  return c+vec3(1.5,.55,.12)*card(d,normalize(vec3(.75,-.62,.5)),vec2(.34,.2),.16)+vec3(.08,.38,1.6)*card(d,normalize(vec3(-.7,-.6,.45)),vec2(.42,.24),.18);}
vec3 tint(vec3 m){return mix(vec3(.94,.955,1.),mix(vec3(.10,.24,1.),vec3(.20,.36,1.05),DK),smoothstep(4.,-4.,m.y-m.z));}
void main(){
  vec2 s=(gl_FragCoord.xy-.5*R)/U;s.y=-s.y;vec3 ro=vec3(0.,0.,820.),rd=normalize(vec3(s,0.)-ro);float px=1.1/U;
  float yw=.62*sin(T*1.15+.5)*(1.-E)+MS.x*.3*(1.-SH),pt=.34*cos(T*.95)*(1.-E)+MS.y*.22*(1.-SH);float cy=cos(yw),sy=sin(yw),cp=cos(pt),sp=sin(pt);
  mat3 rot=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,cp,sp,0.,-sp,cp),iv=transpose(rot);vec3 a=iv*ro,b=iv*rd;
  // One loop does it all, because a graphics driver needs seconds to prepare a program that names map() in many places:
  // 0 walks to the metal, 1 reads its slope, 2 the shade in its corners, 3 walks on to what it mirrors, 4 reads the slope there, 5 the shadow
  const vec3 K[4]=vec3[4](vec3(1.,-1.,-1.),vec3(-1.,-1.,1.),vec3(-1.,1.,-1.),vec3(1.,1.,1.));
  float t=640.,best=1e3,al=0.,ao=1.,len=2.5,sd=0.,sh=0.;int ph=0,k=0;bool two=false,lit=SH<1.&&DK<.5;vec2 f=vec2(s.x-6.,s.y-30.);
  vec3 q=a+b*t,p=q,m=vec3(0.),n=vec3(0.,0.,1.),g=vec3(0.),w=b,h=q,hm=m;
  for(int i=0;i<104;i++){
    vec3 d=map(q);
    if(ph==0){
      if(d.x<best){best=d.x;p=q;m=d;} bool hit=d.x<.12;t+=max(d.x*.86,.12);k++;q=a+b*t;
      if(hit||t>1010.||k>=64){al=hit?1.:smoothstep(px*1.6,0.,best);k=0;if(al>.003){ph=1;q=p+K[0]*.9;}else ph=5;}
    }else if(ph==1||ph==4){
      g+=K[k]*d.x;k++;
      if(k<4)q=(ph==1?p:h)+K[k]*.9;
      else if(ph==1){n=normalize(g);w=reflect(b,n);ph=2;q=p+n*12.;}
      else{w=reflect(w,normalize(g));ph=5;k=0;}
    }else if(ph==2){ao=sat(d.x/12.);ph=3;k=0;q=p+n*1.2+w*len;}
    else if(ph==3){
      if(d.x<.5){two=true;h=q;hm=d;g=vec3(0.);ph=4;k=0;q=h+K[0]*.9;}
      else{len+=max(d.x,1.5);k++;q=p+n*1.2+w*len;if(len>150.||k>=12){ph=5;k=0;}}
    }else{sd+=sm(d.y,d.z,30.)*.2;k++;if(k>4){sh=smoothstep(40.,-18.,sd)*.3*(1.-SH)*(1.-al);break;}}
    if(ph==5){if(!lit||al>=1.)break;q=vec3(f+(k==0?vec2(0.):13.*vec2(cos(float(k)*1.57-.97),sin(float(k)*1.57-.97))),0.);}
  }
  vec3 c=vec3(0.);
  if(al>.003){w=rot*w;w.y=-w.y;vec3 e=env(w);if(two)e*=tint(hm)*.85;
    c=e*mix(tint(m),vec3(1.),pow(1.-sat(dot(n,-b)),4.)*.85)*(.42+.58*ao);c=pow(c*(1.+c*.12)/(1.+c*.55),vec3(.86));}
  o=vec4(c*al+vec3(.03,.05,.2)*sh,al+sh);
}`;

  // The body of an arrow, as if a skin was blown up inside its outline. The outline is measured on the real curves of the logo, so the finished
  // metal has exactly its shape. The other arrow is the same one turned by half a circle.
  function body() {
    const step = UNITS / N; const all = N * N; const line = [];
    // The blue arrow of the logo: an arc, the head, and the inner arc back
    const arc = (x1, y1, x2, y2, r, turn) => {
      const dx = (x2 - x1) / 2; const dy = (y2 - y1) / 2; const half = Math.hypot(dx, dy); const k = turn * Math.sqrt(Math.max(0, r * r - half * half)) / half; const cx = (x1 + x2) / 2 - k * dy; const cy = (y1 + y2) / 2 + k * dx;
      const from = Math.atan2(y1 - cy, x1 - cx); let to = Math.atan2(y2 - cy, x2 - cx); if (turn > 0 && to < from) to += Math.PI * 2; if (turn < 0 && to > from) to -= Math.PI * 2;
      for (let n = 0; n <= 28; n += 1) { const a = from + (to - from) * n / 28; line.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    };
    arc(152, 184, 300, 197, 75.75, 1); line.push([324, 197], [281, 246], [239, 197]); arc(262, 197, 196, 184, 39, -1);
    const pieces = line.map(([x, y], n) => { const [u, v] = line[(n + 1) % line.length]; const dx = u - x; const dy = v - y; return [x, y, dx, dy, dx * dx + dy * dy, v]; }).filter((p) => p[4] > 1e-6);
    // How far every point is from the outline: above zero inside, below zero outside
    const far = new Float32Array(all); const inside = [];
    for (let q = 0; q < all; q += 1) {
      const x = (q % N + 0.5) * step - UNITS / 2 + 238; const y = (Math.floor(q / N) + 0.5) * step - UNITS / 2 + 220.5; let best = 1e9; let odd = false;
      for (const p of pieces) { const a = x - p[0]; const b = y - p[1]; const k = clamp((a * p[2] + b * p[3]) / p[4]); const u = a - k * p[2]; const v = b - k * p[3]; const d = u * u + v * v; if (d < best) best = d; if ((p[1] > y) !== (p[5] > y) && a < p[2] * b / p[3]) odd = !odd; }
      far[q] = Math.sqrt(best) * (odd ? 1 : -1); if (odd) inside.push(q);
    }
    // The skin rises from the outline itself, which lies between two points of this grid
    const h = new Float32Array(all); const next = (q, k) => (far[q + k] > 0 ? h[q + k] : h[q] * Math.max(-1.5, far[q + k] / Math.max(far[q], step * 0.4)));
    for (let k = 0; k < 90; k += 1) for (const q of inside) h[q] = Math.max(0, h[q] + 1.75 * ((next(q, 1) + next(q, -1) + next(q, N) + next(q, -N) + 2 * step * step) / 4 - h[q]));
    // Close to the outline it goes on falling outside as steeply as it rose inside
    let o = h.slice();
    for (let q = 0; q < all; q += 1) if (far[q] <= 0) {
      let steep = 36; const near = clamp(1.4 + far[q] / step / 5);
      if (near > 0) { let sum = 0; let n = 0; for (let b = -6; b <= 6; b += 1) for (let a = -6; a <= 6; a += 1) { const e = q + b * N + a; if (far[e] > step * 0.6 && far[e] < step * 4) { const w = 1 / (a * a + b * b); sum += w * h[e] / far[e]; n += w; } } if (n) steep += (sum / n - steep) * near; }
      o[q] = far[q] * steep;
    }
    for (let k = 0; k < 2; k += 1) { const e = o; o = e.slice(); for (let q = N + 1; q < all - N - 1; q += 1) o[q] = (e[q] * 4 + (e[q - 1] + e[q + 1] + e[q - N] + e[q + N]) * 2 + e[q - N - 1] + e[q - N + 1] + e[q + N - 1] + e[q + N + 1]) / 16; }
    const out = new Float32Array(all * 4);
    for (let q = 0; q < all; q += 1) { const i = q % N; const j = (q - i) / N; const rim = i === 0 || j === 0 || i === N - 1 || j === N - 1; const slope = rim ? 36 : Math.hypot(o[q + 1] - o[q - 1], o[q + N] - o[q - N]) / 2 / step; const back = all - 1 - q; out[q * 4] = o[q]; out[q * 4 + 1] = slope; out[back * 4 + 2] = o[q]; out[back * 4 + 3] = slope; }
    return out;
  }

  let seen = { w: 1, h: 1, dpr: 1, dark: false }; const mouse = { x: 0, y: 0, a: 0, b: 0 }; let clock = 0; let ready = false; let scale = 1; let size = () => {};
  async function start(canvas) {
    const g = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!g) { postMessage('unable'); close(); return; }
    let last = 0; let recent = []; let W; let H; let U; let still = 0;
    size = () => { W = seen.w; H = seen.h; U = Math.min(W * 0.62, H * 0.5) / 188; const q = (W < 740 ? Math.min(1.6, seen.dpr) : Math.min(2, Math.max(1.25, seen.dpr))) * scale; canvas.width = Math.round(W * q); canvas.height = Math.round(H * q); };
    const program = g.createProgram(); [[g.VERTEX_SHADER, VERTEX], [g.FRAGMENT_SHADER, FRAGMENT]].forEach(([kind, text]) => { const s = g.createShader(kind); g.shaderSource(s, text); g.compileShader(s); g.attachShader(program, s); }); g.linkProgram(program);
    // Asking for the result before it is ready would stop the graphics of the whole page until it is
    const later = g.getExtension('KHR_parallel_shader_compile'); const data = body(); while (later && !g.getProgramParameter(program, later.COMPLETION_STATUS_KHR)) await new Promise((go) => { setTimeout(go, 8); });
    if (!g.getProgramParameter(program, g.LINK_STATUS)) { postMessage('unable'); close(); return; }
    g.useProgram(program); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, N, N, 0, g.RGBA, g.FLOAT, data);
    [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b));
    const at = Object.fromEntries(['R', 'MS', 'U', 'T', 'E', 'DK', 'O', 'SH'].map((n) => [n, g.getUniformLocation(program, n)])); g.enable(g.SCISSOR_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); size();
    const end = () => { g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); postMessage('done'); };
    const draw = (now) => {
      if (last) { clock += Math.min(0.05, (now - last) / 1000); if (clock > OPEN && !ready && !(still && now - still > 1200)) clock = OPEN; recent.push(now - last); } else postMessage('on'); last = now;
      // A slower device gets fewer points; one that cannot keep up at all gets the page
      // The middle of ten steps counts, so a single hiccup changes nothing
      if (recent.length === 10) { const usual = recent.sort((a, b) => a - b)[5]; recent = []; if (usual > 21 && clock < OPEN) { if (scale < 0.45) { end(); return; } scale *= usual > 40 ? 0.6 : 0.8; size(); } }
      if (clock >= OPEN + LAST) { end(); return; }
      const open = ease(part(clock, OPEN, OPEN + LAST)); const t = START + Math.min(clock, 1.55) * PACE + Math.max(0, clock - 1.55) * 0.7; const far = open * (H / 2 / U + 130); mouse.x += (mouse.a - mouse.x) * 0.08; mouse.y += (mouse.b - mouse.y) * 0.08;
      const w = canvas.width; const h = canvas.height; const q = w / W; const gap = Math.round(far * U * q); const half = Math.ceil(h / 2); const paper = seen.dark ? 0 : 1;
      g.viewport(0, 0, w, h); g.scissor(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.clearColor(paper, paper, paper, 1);
      if (gap < half) { g.scissor(0, half + gap, w, h); g.clear(g.COLOR_BUFFER_BIT); g.scissor(0, 0, w, half - gap); g.clear(g.COLOR_BUFFER_BIT); }
      const wide = Math.min(w, 380 * U * q); const tall = open ? h : Math.min(h, 400 * U * q); g.scissor(Math.floor((w - wide) / 2), Math.floor((h - tall) / 2), Math.ceil(wide), Math.ceil(tall));
      g.uniform2f(at.R, w, h); g.uniform2f(at.MS, mouse.x, mouse.y); g.uniform1f(at.U, U * q); g.uniform1f(at.T, open ? Math.max(t, 2.6) : t); g.uniform1f(at.E, open ? 1 : ease(part(t, 1.75, 2.85))); g.uniform1f(at.DK, seen.dark ? 1 : 0); g.uniform1f(at.O, far); g.uniform1f(at.SH, clamp(open * 5)); g.drawArrays(g.TRIANGLES, 0, 3);
      // The logo is finished and stands still: the page may be painted behind it now, which would make the metal stutter at any other time.
      // The curtain opens when that is done.
      if (!still && clock > 1.54) { still = now; postMessage('still'); }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
  onmessage = ({ data }) => {
    if (data.view) { seen = data.view; size(); }
    if (data.mouse) [mouse.a, mouse.b] = data.mouse;
    if (data.ready) ready = true;
    if (data.skip) clock = Math.max(clock, OPEN);
    if (data.canvas) start(data.canvas).catch(() => postMessage('unable'));
  };
}());

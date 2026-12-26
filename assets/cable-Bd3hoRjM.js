import{c as Re,o as Se,l as Ie,b as _e,a as z,m as Z,s as de,w as J}from"./motion-oTdKkjSV.js";const Pe=`
uniform vec2 uB[4]; uniform vec2 uPin; uniform float uTime, uR, uForce; uniform vec2 uPtr; uniform float uPluck[8]; uniform vec2 uTw;
const float PI = 3.14159265;
// Pair of each pin, side in the pair, and the middle of the pair in pins: 1-2 orange, 3-6 green, 4-5 blue, 7-8 copper
vec3 pairOf(int i) {
  if (i < 2) return vec3(0., float(i), .5);
  if (i == 2) return vec3(1., 0., 3.5);
  if (i == 5) return vec3(1., 1., 3.5);
  if (i < 5) return vec3(2., float(i) - 3., 3.5);
  return vec3(3., float(i) - 6., 6.5);
}
vec2 bez(float t) { float u = 1. - t; return u*u*u*uB[0] + 3.*u*u*t*uB[1] + 3.*u*t*t*uB[2] + t*t*t*uB[3]; }
vec2 dbez(float t) { float u = 1. - t; return 3.*u*u*(uB[1]-uB[0]) + 6.*u*t*(uB[2]-uB[1]) + 3.*t*t*(uB[3]-uB[2]); }
vec3 wire(int i, float t) {
  vec2 c = bez(t); vec2 d = normalize(dbez(t)); vec3 n = vec3(-d.y, d.x, 0.);
  if (i == 8) return vec3(c, 0.);
  vec3 p = pairOf(i);
  float open = smoothstep(.36, .60, t); float part = smoothstep(.52, .84, t);
  float a = t * uTw.x + p.x * PI * .5; float b = t * uTw.y + p.y * PI + p.x * 1.7;
  float pinX = uPin.x + uPin.y * (float(i) + .5); float pairX = uPin.x + uPin.y * (p.z + .5);
  float away = smoothstep(.36, .93, t);
  vec3 q = vec3(mix(c.x, mix(pairX, pinX, smoothstep(.52, .95, t)), away), c.y, 0.);
  q += (n * cos(a) + vec3(0., 0., sin(a))) * uR * 2.83 * (1. - open);
  q += (n * cos(b) + vec3(0., 0., sin(b))) * uR * 1.04 * (1. - part);
  q.z += (p.x == 2. ? 3. : p.x == 1. ? -3. : 0.) * uR * open * (1. - smoothstep(.9, 1., t));
  float loose = smoothstep(.40, .62, t) * (1. - smoothstep(.88, .995, t));
  q.x += sin(uTime * .9 + float(i) * 1.3 + t * 5.) * uR * .8 * loose;
  q.x += uPluck[i] * sin(PI * smoothstep(.46, 1., t));
  vec2 g = q.xy - uPtr; float l = length(g) + .001;
  q.xy += g / l * uForce * exp(-l * l / 9000.) * loose;
  return q;
}`,be=`#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aAt; // place along the wire, angle around it, number of the wire
uniform vec2 uSize; uniform float uShadow, uEnd;
out vec3 vN; out float vT, vA, vZ; flat out int vI;
${Pe}
void main() {
  int i = int(aAt.z + .5); bool jacket = i == 8;
  float t = jacket ? aAt.x * uEnd : mix(uEnd * .9, 1., aAt.x);
  float e = .0025; vec3 p = wire(i, t);
  vec3 dir = normalize(wire(i, min(t + e, 1.)) - wire(i, max(t - e, 0.)));
  vec3 side = normalize(cross(dir, vec3(0., 0., 1.))); vec3 up = cross(side, dir);
  vec3 n = side * cos(aAt.y) + up * sin(aAt.y);
  float r = jacket ? uR * 5.15 : uR;
  if (jacket && aAt.x > .995) { r *= .8; }
  vN = n; vT = t; vA = aAt.y; vI = i; vZ = p.z / (uR * 4.);
  p += n * r * (uShadow > 0. ? 1.9 : 1.);
  if (uShadow > 0.) { p.xy += vec2(-uR * 2.2, uR * 4.4); }
  gl_Position = vec4(p.x / uSize.x * 2. - 1., 1. - p.y / uSize.y * 2., -p.z / 600., 1.);
}`,Be=`#version 300 es
precision highp float; precision highp int;
in vec3 vN; in float vT, vA, vZ; flat in int vI;
uniform vec3 uCol[4]; uniform vec3 uJacket; uniform float uShadow, uGrow, uDark, uEnd; uniform float uPulse[8]; uniform sampler2D uText; uniform vec4 uArc;
out vec4 o;
void main() {
  if (vT > uGrow) discard;
  vec3 n = normalize(vN);
  if (uShadow > 0.) { float a = pow(max(n.z, 0.), 2.6); o = vec4(vec3(.03, .06, .18) * a * uShadow, a * uShadow); return; }
  int pair = vI < 2 ? 0 : (vI == 2 || vI == 5) ? 1 : vI < 5 ? 2 : 3;
  bool striped = vI == 0 || vI == 2 || vI == 4 || vI == 6;
  vec3 col = uJacket; float glow = 0.;
  if (vI < 8) {
    vec3 c = uCol[pair]; col = c;
    if (striped) {
      float v = fract(vA / 6.2831853 + vT * 9.); float w = fwidth(vA / 6.2831853 + vT * 9.) + .002;
      float s = smoothstep(.0, w, v) * (1. - smoothstep(.40, .40 + w, v));
      col = mix(vec3(.965, .97, .985), c, s);
    }
    float h = vT - uPulse[vI]; glow = exp(-h * h * (h > 0. ? 9000. : 420.));
  } else {
    float along = uArc.x * vT + uArc.y * vT * vT; float across = (vA - 1.5707963) / 1.15 + .5;
    if (across > 0. && across < 1.) col = mix(col, vec3(1.), texture(uText, vec2((uArc.w - along) / uArc.z, 1. - across)).r * .94);
    if (vT > uEnd * .996) col *= .45;
  }
  vec3 L = normalize(vec3(-.42, -.74, .62)); vec3 H = normalize(L + vec3(0., 0., 1.));
  float d = dot(n, L) * .5 + .5; float sp = max(dot(n, H), 0.);
  float back = pow(1. - max(n.z, 0.), 2.4);
  vec3 lit = col * mix(vec3(.36, .38, .52), vec3(1.1), smoothstep(.08, .92, d));
  if (vI < 8) lit *= mix(.62, 1., smoothstep(-1.1, .5, vZ + smoothstep(.45, .62, vT)));
  lit += vec3(1.) * (pow(sp, 90.) * .75 + pow(sp, 14.) * .13);
  lit += col * back * (uDark > .5 ? .55 : .22);
  lit = mix(lit, vec3(1.), glow * .9);
  o = vec4(lit, 1.);
}`,he=m=>{const c=parseInt(m.slice(1),16);return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]},D=()=>new Promise(m=>{setTimeout(m,24)});async function Fe(m,{stage:c,words:K,pins:xe,gone:N,onReady:w}){var ue,se,fe;const e=m.getContext("webgl2",{antialias:!0,alpha:!0,premultipliedAlpha:!0,powerPreference:"high-performance"});if(!e)return null;const T=Re(),$=(t,o)=>{const n=e.createShader(t);return e.shaderSource(n,o),e.compileShader(n),n},x=e.createProgram();e.attachShader(x,$(e.VERTEX_SHADER,be)),e.attachShader(x,$(e.FRAGMENT_SHADER,Be)),e.linkProgram(x);const Q=e.getExtension("KHR_parallel_shader_compile");await D();for(let t=0;Q&&t<200&&!N()&&!e.getProgramParameter(x,Q.COMPLETION_STATUS_KHR);t++)await D();if(N())return(ue=e.getExtension("WEBGL_lose_context"))==null||ue.loseContext(),null;if(!e.getProgramParameter(x,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(x));e.useProgram(x);const M={},a=t=>M[t]??(M[t]=e.getUniformLocation(x,t)),C=J()?130:200,U=[],O=[];for(let t=0;t<9;t++){const o=t===8?28:12,n=U.length/3;for(let r=0;r<=C;r++)for(let i=0;i<=o;i++)U.push(r/C,i/o*Math.PI*2,t);for(let r=0;r<C;r++)for(let i=0;i<o;i++){const l=n+r*(o+1)+i,s=l+o+1;O.push(l,s,l+1,l+1,s,s+1)}}e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(U),e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(O),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,0,0);const ee=O.length;await D();const P=document.createElement("canvas");P.width=1024,P.height=128;const d=P.getContext("2d"),Ee=e.createTexture();e.bindTexture(e.TEXTURE_2D,Ee);const we=()=>{d.fillStyle="#000",d.fillRect(0,0,1024,128),d.fillStyle="#fff",d.textBaseline="middle",d.font='700 92px "Mona Sans", "Segoe UI", sans-serif',d.fillText("SIFOCOM",0,68);const t=d.measureText("SIFOCOM").width+34;d.font='500 54px "Mona Sans", "Segoe UI", sans-serif',d.fillText("IT SERVICES",t,72),e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,P),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR)};if(await((se=document.fonts)==null?void 0:se.ready),we(),await D(),N())return(fe=e.getExtension("WEBGL_lose_context"))==null||fe.loseContext(),null;let v=0,p=0,A=8,b=[],E=[0,0],h=.3,H=1,B=!1,te=[],R=T?2:.02,oe=T;const G=t=>{const o=1-t,n=[o*o*o,3*o*o*t,3*o*t*t,t*t*t];return[0,1].map(r=>n.reduce((i,l,s)=>i+l*b[s][r],0))},ne=()=>{B=document.documentElement.dataset.theme==="dark",e.uniform3fv(a("uCol"),["--orange","--green","--blue","--copper"].flatMap(t=>he(_e(t)))),e.uniform3fv(a("uJacket"),he(B?"#1e4fd8":"#0d43d6")),e.uniform1f(a("uDark"),B?1:0),T&&v&&y(0)},q=()=>{const t=c.getBoundingClientRect(),o=K.getBoundingClientRect(),n=xe.getBoundingClientRect();if(!t.width||!t.height)return;v=t.width,p=m.clientHeight;const r=v>=900,i=z(window.devicePixelRatio||1,J()?1:1.5,J()?1.5:2)*H;m.width=Math.round(v*i),m.height=Math.round(p*i),e.viewport(0,0,m.width,m.height),E=[n.left-t.left,n.width/8];const l=E[0]+n.width/2,s=o.bottom-t.top;A=z(n.width/118,4.2,11.5),r?(b=[[v*1.03,-p*.04],[v*.86,p*.46],[l+v*.03,s-p*.06],[l,p+4]],h=.4):(b=[[v+40,s+A*7],[v*.62,s+A*4],[l,s+(p-s)*.22],[l,p+4]],h=.27);let I=0,me=0,W=G(0);for(let g=1;g<=40;g++){const _=G(g/40*h);I+=Math.hypot(_[0]-W[0],_[1]-W[1]),W=_,g===20&&(me=I)}const ve=(I-2*me)/(h*h/2),Ae=(I-ve*h*h)/h;te=[.5,.5,3.5,3.5,3.5,3.5,6.5,6.5].map((g,_)=>Array.from({length:41},(Le,ge)=>{const j=.46+ge/40*.54,pe=G(j);return[Z(pe[0],Z(E[0]+E[1]*(g+.5),E[0]+E[1]*(_+.5),de(.52,.95,j)),de(.36,.93,j)),pe[1]]})),e.uniform2f(a("uSize"),v,p),e.uniform2fv(a("uB"),b.flat()),e.uniform2f(a("uPin"),E[0],E[1]),e.uniform1f(a("uR"),A),e.uniform1f(a("uEnd"),h),e.uniform2f(a("uTw"),r?17:15,r?62:52),e.uniform4f(a("uArc"),Ae,ve,A*1024/128*5.15*1.15,I-A*3),T&&y(0)},X=new Float32Array(8),k=new Float32Array(8),f=new Float32Array(8).fill(-1),u={x:-999,y:-999,f:0,to:0};let ie=0,re=0,L=0,Y=0,ae=0;e.enable(e.DEPTH_TEST),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.clearColor(0,0,0,0);function y(t){ie+=t,u.f+=(u.to-u.f)*Math.min(1,t*7);for(let o=0;o<8;o++){for(let n=0;n<2;n++)k[o]+=(-900*X[o]-5.5*k[o])*t/2,X[o]+=k[o]*t/2;f[o]>=0&&(f[o]+=t*.62,f[o]>1.12&&(f[o]=-1))}T||(R<1.05?(R+=t*(.3+R*.75),R>=1.02&&!oe&&(oe=!0,w==null||w())):(re-=t)<0&&(re=1.5,L=(L+3)%8,f[L]<0&&(f[L]=.34))),e.uniform1f(a("uTime"),ie),e.uniform1f(a("uGrow"),R),e.uniform1f(a("uForce"),u.f),e.uniform2f(a("uPtr"),u.x,u.y),e.uniform1fv(a("uPluck"),X),e.uniform1fv(a("uPulse"),f),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),B||(e.uniform1f(a("uShadow"),.1),e.depthMask(!1),e.enable(e.BLEND),e.disable(e.DEPTH_TEST),e.drawElements(e.TRIANGLES,ee,e.UNSIGNED_SHORT,0),e.enable(e.DEPTH_TEST),e.disable(e.BLEND),e.depthMask(!0)),e.uniform1f(a("uShadow"),0),e.drawElements(e.TRIANGLES,ee,e.UNSIGNED_SHORT,0),t>.021&&(Y+=1),++ae===50&&(Y>24&&H>.55&&(H*=.8,q()),Y=0,ae=0)}const le=(t,o)=>{const n=te[t];if(o<n[0][1]||o>p)return null;let r=1;for(;r<40&&n[r][1]<o;)r++;const[i,l]=[n[r-1],n[r]];return Z(i[0],l[0],z((o-i[1])/Math.max(.01,l[1]-i[1])))},ce=t=>{const o=c.getBoundingClientRect(),n=t.clientX-o.left,r=t.clientY-o.top;if(u.to)for(let i=0;i<8;i++){const l=le(i,r),s=le(i,u.y);l===null||s===null||(u.x-s)*(n-l)<0&&(k[i]+=z((n-u.x)*26,-620,620),f[i]<0&&(f[i]=.5))}u.x=n,u.y=r,u.to=t.pointerType==="touch"?16:26},S=()=>{u.to=0};ne(),q();const V=new ResizeObserver(q);V.observe(c),V.observe(K);const Te=Se(ne);y(0),e.flush();let F=null;return T?w==null||w():(F=Ie(c,y),c.addEventListener("pointermove",ce,{passive:!0}),c.addEventListener("pointerleave",S),c.addEventListener("pointercancel",S),c.addEventListener("pointerup",t=>{t.pointerType==="touch"&&S()})),{send(t){(f[t]<0||f[t]>.7)&&(f[t]=.34)},end(){var t;F==null||F.end(),V.disconnect(),Te(),c.removeEventListener("pointermove",ce),c.removeEventListener("pointerleave",S),c.removeEventListener("pointercancel",S),(t=e.getExtension("WEBGL_lose_context"))==null||t.loseContext()}}}export{Fe as default};

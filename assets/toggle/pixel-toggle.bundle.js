var LeiBoxPixelToggle=(()=>{var fe=Object.defineProperty;var Ae=Object.getOwnPropertyDescriptor;var Le=Object.getOwnPropertyNames;var Ie=Object.prototype.hasOwnProperty;var Pe=(t,n)=>{for(var f in n)fe(t,f,{get:n[f],enumerable:!0})},De=(t,n,f,b)=>{if(n&&typeof n=="object"||typeof n=="function")for(let x of Le(n))!Ie.call(t,x)&&x!==f&&fe(t,x,{get:()=>n[x],enumerable:!(b=Ae(n,x))||b.enumerable});return t};var Oe=t=>De(fe({},"__esModule",{value:!0}),t);var ot={};Pe(ot,{mountPixelToggle:()=>nt});var ce=new Map;function be(t,n,f={}){let b={...f},x=!1,l=1,s=t.ownerDocument,h=s.defaultView,m=s.createElement("div");m.dataset.motionSurface="",m.style.cssText="display:block;position:relative;width:100%;min-width:0;overflow:hidden;isolation:isolate;",t.appendChild(m);let e=m.attachShadow({mode:"open"}),u=s.createElement("style");u.textContent=":host{display:block}[hidden]{display:none!important}*{box-sizing:border-box}.motion-frame{position:relative;transform-origin:top left;overflow:hidden}.motion-body{position:relative;width:100%;min-height:100%;margin:0}.motion-body>.leibox-otp.otp-stage{height:var(--motion-height)}.motion-body>.leibox-share.share-stage{min-height:var(--motion-height)}:host([data-reduced-motion=true]) *{animation-duration:0s!important;animation-iteration-count:1!important;transition-duration:0s!important}"+n.css.replace(/(^|[,\s}>+~])(?:html|body)(?=[\s,{.#:[>])/g,"$1.motion-body").replace(/:root\b/g,".motion-body").replace(/100(?:s|d|l)?vh/g,"var(--motion-height)").replace(/position\s*:\s*fixed/g,"position:absolute");let a=s.createElement("div");a.className="motion-frame";let r=s.createElement("div");r.className="motion-body",r.innerHTML=n.markup,a.appendChild(r),e.append(u,a);let c=new Set,p=new Set,k=!1,M=new Set,S=new Set,v=new Set,E=[];for(let o of n.css.matchAll(/@font-face\s*\{([^}]+)\}/g)){let i=o[1].match(/font-family:\s*["']?([^;"']+)/)?.[1]?.trim(),y=o[1].match(/src:\s*(url\([^)]*\))/)?.[1];if(!i||!y)continue;let I=`${i}:${y}`,N=ce.get(I);if(!N){let d=new FontFace(i,y,{weight:"100 900"});s.fonts.add(d),d.load().catch(()=>{}),N={face:d,users:0},ce.set(I,N)}N.users++,E.push(()=>{let d=ce.get(I);d&&--d.users===0&&(s.fonts.delete(d.face),ce.delete(I))})}let L=[],D=[],R=(o,i,y,I)=>{o.addEventListener(i,y,I),D.push({target:o,type:i,listener:y,options:I})},A=o=>{if(x)return 0;if(s.hidden||k&&q())return p.add(o),0;let i=h.requestAnimationFrame(y=>{c.delete(i),k=!0,x||o(y)});return c.add(i),i},T=o=>{h.cancelAnimationFrame(o),c.delete(o)},C=(o,i)=>{let y=h.setTimeout(()=>{M.delete(y),x||o()},i);return M.add(y),y},O=(o,i)=>{let y=h.setInterval(()=>{x||o()},i);return S.add(y),y},z=o=>{h.clearTimeout(o),M.delete(o)},H=o=>{h.clearInterval(o),S.delete(o)},g=o=>o==="body"||o==="html"?r:e.querySelector(o),U=new Proxy(s,{get(o,i){if(i==="body"||i==="documentElement")return r;if(i==="activeElement")return e.activeElement;if(i==="getElementById")return I=>e.getElementById(I);if(i==="querySelector")return g;if(i==="querySelectorAll")return I=>e.querySelectorAll(I);if(i==="addEventListener")return(I,N,d)=>{I==="DOMContentLoaded"?L.push(N):R(s,I,N,d)};if(i==="removeEventListener")return s.removeEventListener.bind(s);let y=Reflect.get(o,i,o);return typeof y=="function"?y.bind(o):y}}),q=()=>b.reducedMotion??h.matchMedia("(prefers-reduced-motion: reduce)").matches,V=()=>{if(!s.hidden&&!q()){let o=[...p];p.clear(),o.forEach(A)}};R(s,"visibilitychange",V);let F=o=>{let i=h.matchMedia(o);return new Proxy(i,{get(y,I){if(I==="matches"&&o.includes("prefers-reduced-motion"))return q();if(I==="addEventListener")return(d,w)=>R(i,d,w);let N=Reflect.get(y,I,y);return typeof N=="function"?N.bind(y):N}})},W=new Proxy(h,{get(o,i){if(i==="document")return U;if(i==="innerWidth")return a.offsetWidth;if(i==="innerHeight")return n.height;if(i==="requestAnimationFrame")return A;if(i==="cancelAnimationFrame")return T;if(i==="setTimeout")return C;if(i==="clearTimeout")return z;if(i==="setInterval")return O;if(i==="clearInterval")return H;if(i==="matchMedia")return F;if(i==="addEventListener")return(I,N,d)=>R(h,I,N,d);let y=Reflect.get(o,i,o);return typeof y=="function"?y.bind(o):y}}),j=()=>{let o=m.clientWidth||n.width;l=n.responsive?1:Math.min(1,o/n.width);let i=b.height??n.height;m.style.setProperty("--motion-height",`${i}px`),a.style.width=`${n.responsive?o:Math.max(n.width,o)}px`,a.style.height=n.responsive?"auto":`${i}px`,a.style.minHeight=n.responsive?`${i}px`:"0",a.style.transform=`scale(${l})`,r.style.minHeight=`${i}px`,m.style.height=n.responsive?"auto":`${i*l}px`,m.dataset.reducedMotion=String(q())},te=new h.ResizeObserver(j);te.observe(m),j();let se=class extends h.ResizeObserver{constructor(o){super(o),v.add(this)}},Q=class extends h.IntersectionObserver{constructor(o,i){super(o,i),v.add(this)}},Z={element:m,root:e,update(o){x||(b={...b,...o},j(),V())},destroy(){x||(x=!0,c.forEach(o=>h.cancelAnimationFrame(o)),M.forEach(o=>h.clearTimeout(o)),S.forEach(o=>h.clearInterval(o)),te.disconnect(),v.forEach(o=>o.disconnect()),D.forEach(({target:o,type:i,listener:y,options:I})=>o.removeEventListener(i,y,I)),E.reverse().forEach(o=>o()),e.querySelectorAll("dialog[open]").forEach(o=>o.close()),m.remove(),c.clear(),p.clear(),M.clear(),S.clear())}};return{...Z,controller:Z,body:r,frame:a,document:U,window:W,on:R,reduced:q,requestAnimationFrame:A,cancelAnimationFrame:T,setTimeout:C,clearTimeout:z,setInterval:O,clearInterval:H,ResizeObserver:se,IntersectionObserver:Q,matchMedia:F,addCleanup(o){E.push(o)},ready(){L.splice(0).forEach(o=>{let i=new Event("DOMContentLoaded");typeof o=="function"?o.call(U,i):o.handleEvent(i)})},point(o){let i=a.getBoundingClientRect();return{x:(o.clientX-i.x)/l,y:(o.clientY-i.y)/l}},rect(o){let i=o.getBoundingClientRect(),y=a.getBoundingClientRect();return{x:(i.x-y.x)/l,y:(i.y-y.y)/l,left:(i.left-y.left)/l,top:(i.top-y.top)/l,right:(i.right-y.left)/l,bottom:(i.bottom-y.top)/l,width:i.width/l,height:i.height/l}}}}var _e=`#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`,ze=`#version 300 es
precision highp float;
out vec4 color;
uniform vec2 resolution, sceneSize, trackHalf, knobCenter, knobHalf;
uniform float switchScale, theme, angle, impulse, gallery;
uniform sampler2D glyph;

float roundedDistance(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

vec2 roundedNormal(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  vec2 n = max(q, 0.0);
  if (n.x + n.y < 0.001) n = q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  return normalize(n) * sign(p);
}

float ledDistance(vec2 p, float radius) {
  vec2 q = p - knobCenter;
  float offset = atan(q.y, q.x) - angle;
  float around = abs(atan(sin(offset), cos(offset)));
  float beyondTip = max(0.0, around - 0.92) * 122.0;
  float across = roundedDistance(q, knobHalf, radius) - 7.8;
  return length(vec2(beyondTip, across)) - 1.8;
}

vec3 illuminate(vec3 base, vec3 hue, float light) {
  vec3 add = base + hue * light;
  vec3 tint = mix(base, hue + 0.035, 1.0 - exp(-light * 1.18));
  return mix(add, tint, theme);
}

float mask(vec2 relative) {
  return texture(glyph, relative / 256.0 + 0.5).a;
}

float frostedMask(vec2 p, float haze) {
  float soft = (mask(p + vec2(4.0, 0.0)) + mask(p - vec2(4.0, 0.0))
              + mask(p + vec2(0.0, 4.0)) + mask(p - vec2(0.0, 4.0))) * 0.25;
  return mix(mask(p), soft, haze);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) / resolution;
  vec2 p = (uv - 0.5) * sceneSize / switchScale + trackHalf;
  vec2 onTrack = p - trackHalf;
  vec2 onKnob = p - knobCenter;
  float radius = min(69.0, min(knobHalf.x, knobHalf.y) - 1.0);
  vec3 hue = mix(vec3(0.435, 0.525, 1.0), vec3(1.0, 0.659, 0.180), theme);
  float strength = 1.0 + 0.38 * impulse;
  float led = ledDistance(p, radius);
  float distanceToLight = max(led, 0.0);
  float spill = (0.43 * exp(-distanceToLight / 21.0) + 0.33 * exp(-distanceToLight / 85.0)) * strength;
  float track = roundedDistance(onTrack, trackHalf, 86.0);
  float shadow = 1.0 - smoothstep(-10.0, 42.0, roundedDistance(onTrack - vec2(0.0, 17.0), trackHalf, 86.0));
  shadow *= mix(0.48, 0.17, theme);
  vec2 fromSky = (uv - vec2(0.92, -0.08)) / vec2(1.40, 1.55);
  float gradient = smoothstep(0.0, 0.84, length(fromSky));
  vec3 sky = mix(vec3(0.129, 0.129, 0.137), vec3(0.925, 0.925, 0.918), theme);
  vec3 base = mix(vec3(0.051, 0.051, 0.055), vec3(0.804, 0.804, 0.800), theme);
  vec3 background = mix(mix(sky, base, gradient), vec3(0.957), gallery);
  float sceneLight = max(0.0, spill - 0.016) * mix(0.94, 0.66, max(theme, gallery));
  background *= 1.0 - shadow;
  vec3 outside = gallery > 0.5
    ? mix(background, hue, 1.0 - exp(-sceneLight))
    : illuminate(background, hue, sceneLight);

  vec3 surface = outside;
  if (track < 0.65) {
    float floorY = onTrack.y / trackHalf.y;
    float trackWall = smoothstep(-19.0, 0.0, roundedDistance(onTrack - vec2(0.0, 8.0), trackHalf, 86.0));
    vec3 floorColor = vec3(mix(0.035, 0.903, theme) + floorY * mix(0.009, 0.005, theme) - trackWall * mix(0.025, 0.11, theme));
    floorColor = illuminate(floorColor, hue, spill * 0.56);
    float knobShadow = 1.0 - smoothstep(-8.0, 25.0, roundedDistance(onKnob - vec2(0.0, 11.0), knobHalf, radius));
    floorColor *= 1.0 - knobShadow * mix(0.52, 0.14, theme);
    float rim = 1.0 - smoothstep(0.0, 1.5, abs(track + 0.8));
    floorColor += rim * mix(0.047 + floorY * 0.022, floorY * 0.06, theme);
    surface = mix(outside, floorColor, 1.0 - smoothstep(-0.65, 0.65, track));
  }

  float knob = roundedDistance(onKnob, knobHalf, radius);
  if (knob < 1.0) {
    float depth = max(-knob, 0.0);
    vec2 normal = roundedNormal(onKnob, knobHalf, radius);
    float bevel = pow(1.0 - clamp(depth / 31.0, 0.0, 1.0), 2.6);
    vec2 throughGlass = onKnob * 0.945 - normal * bevel * 47.0;
    vec2 fringe = normal * bevel * 3.8 + onKnob * 0.004;
    float haze = 0.06 + 0.74 * bevel;
    vec3 pixels = vec3(frostedMask(throughGlass - fringe, haze),
                       frostedMask(throughGlass, haze),
                       frostedMask(throughGlass + fringe, haze));

    float height = onKnob.y / knobHalf.y * 0.5 + 0.5;
    vec3 glass = mix(vec3(0.17 - height * 0.065), vec3(0.956 - height * 0.014), theme);
    vec3 ink = mix(vec3(1.0, 0.956, 0.906), vec3(0.145, 0.134, 0.123), theme);
    glass = mix(glass, ink, pixels);
    glass += vec3(1.0, 0.80, 0.58) * frostedMask(throughGlass, 1.0) * 0.13 * (1.0 - theme);
    float internal = (exp(-distanceToLight / 28.0) * 0.79 + exp(-distanceToLight / 73.0) * 0.22) * strength;
    float bevelLight = exp(-depth / 2.8) * exp(-distanceToLight / 47.0);
    glass = illuminate(glass, hue, internal * mix(1.25, 1.08, theme) + bevelLight * mix(0.94, 0.62, theme));
    float topReflection = max(0.0, dot(normal, normalize(vec2(-0.35, -1.0))));
    glass += topReflection * topReflection * exp(-depth / 1.55) * mix(0.48, 0.66, theme);
    glass += topReflection * bevel * mix(0.06, 0.12, theme);
    glass -= max(0.0, -normal.y) * bevel * mix(0.035, 0.016, theme);
    surface = mix(surface, glass, 1.0 - smoothstep(-0.7, 0.7, knob));
  }

  float nearLed = exp(-distanceToLight / 5.5) * 0.36;
  surface = illuminate(surface, hue, nearLed * strength);
  surface = mix(surface, mix(hue, vec3(1.0), mix(0.68, 0.4, theme)), 1.0 - smoothstep(-0.6, 0.6, led));
  float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  surface += grain * 0.021 * mix(1.0, 0.0, gallery * smoothstep(130.0, 240.0, max(track, distanceToLight)));
  color = vec4(clamp(surface, 0.0, 1.0), 1.0);
}`;function xe(t,n,f){let b=t.createShader(n);return b?(t.shaderSource(b,f),t.compileShader(b),t.getShaderParameter(b,t.COMPILE_STATUS)?b:(t.deleteShader(b),null)):null}function qe(t,{width:n,height:f,scale:b,dpr:x,gallery:l}){let h=t.ownerDocument.createElement("canvas");h.width=h.height=256;let m=h.getContext("2d"),e=m&&t.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1});if(!e)return null;let u=xe(e,e.VERTEX_SHADER,_e),a=xe(e,e.FRAGMENT_SHADER,ze),r=e.createProgram();if(r&&u&&a&&(e.attachShader(r,u),e.attachShader(r,a),e.linkProgram(r)),u&&e.deleteShader(u),a&&e.deleteShader(a),!r||!e.getProgramParameter(r,e.LINK_STATUS))return r&&e.deleteProgram(r),null;let c=e.createTexture();if(!c)return e.deleteProgram(r),null;let k=Object.fromEntries(["resolution","sceneSize","trackHalf","knobCenter","knobHalf","switchScale","theme","angle","impulse","gallery","glyph"].map(M=>[M,e.getUniformLocation(r,M)]));return e.useProgram(r),e.uniform2f(k.trackHalf,n/2,f/2),e.uniform1f(k.switchScale,b),e.uniform1f(k.gallery,Number(l)),e.uniform1i(k.glyph,0),e.bindTexture(e.TEXTURE_2D,c),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,256,256,0,e.RGBA,e.UNSIGNED_BYTE,null),{resize(M,S){let v=Math.min(x,Math.sqrt(12e5/(M*S)));t.width=Math.max(1,Math.round(M*v)),t.height=Math.max(1,Math.round(S*v)),e.viewport(0,0,t.width,t.height),e.uniform2f(k.resolution,t.width,t.height),e.uniform2f(k.sceneSize,M,S)},draw(M,S,v,E,L,D){m.clearRect(0,0,256,256),L.draw(m,{x:128,y:128},S,D,!0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,h),e.uniform2f(k.knobCenter,M.x+M.width/2,M.y+M.height/2),e.uniform2f(k.knobHalf,M.width/2,M.height/2),e.uniform1f(k.theme,S),e.uniform1f(k.angle,Math.PI/2-v%1*Math.PI*2),e.uniform1f(k.impulse,E),e.drawArrays(e.TRIANGLES,0,3)},destroy(){e.deleteTexture(c),e.deleteProgram(r),e.isContextLost()||e.getExtension("WEBGL_lose_context")?.loseContext()}}}var oe=520,le=272,ie=240,ae=16,Te=248,J=140,ye=.83,pe=69,de=Math.PI*2,Y=(t,n=0,f=1)=>Math.min(f,Math.max(n,t)),_=(t,n,f)=>t+(n-t)*f,ve=(t,n)=>(t%n+n)%n,Me=t=>t.match(/../g).map(n=>parseInt(n,16)),re=(t,n,f)=>t.map((b,x)=>Math.round(_(b,n[x],f))),ee=(t,n=1)=>`rgba(${t.join(",")},${n})`,Ne={background:["0d0d0e","cdcdcc"],halo:["212123","ececea"],focus:["d6d6ff","5d3609"],"track-top":["09090a","dededd"],"track-bottom":["0d0d0e","ebebea"],"track-inset":["000000","bdbdba"],"track-light":["1a1a1d","ffffff"],"track-edge":["242426","f3f3f2"],"track-shadow":["000000","9d9b96"],"knob-top":["53535b","ffffff"],"knob-bottom":["282831","eeede9"],"knob-rim":["ffffff","ffffff"],"knob-shadow":["000000","7c7b77"]},He={"knob-top":[.5,.94],"knob-bottom":[.42,.88],"knob-rim":[.27,.62],"knob-shadow":[.44,.35]},Fe=Object.entries(Ne).map(([t,n])=>({name:t,night:Me(n[0]),day:Me(n[1])})),Ge=[111,134,255],Xe=[255,168,46];function Be(){let t=[];for(let n=-8;n<=8;n++)for(let f=-8;f<=8;f++){if(Math.hypot(f,n)>6.6)continue;Math.hypot(f-3.3,n+2.4)>5.4?t.push([f,n,1]):(f+n)%2===0&&t.push([f,n,.15])}return t.concat([[7,-7,1],[6,-7,.45],[8,-7,.45],[7,-8,.45],[7,-6,.45]])}function Ue(){let t=[];for(let n=-3;n<=3;n++)for(let f=-3;f<=3;f++)Math.hypot(f,n)<=3.7&&t.push([f,n,1]);for(let n=0;n<8;n++){let f=n*Math.PI/4;(n%2?[5.9,7.2]:[5.6,6.6,7.6]).forEach(x=>{t.push([Math.round(Math.cos(f)*x),Math.round(Math.sin(f)*x),1])})}return t}var ge=[{pixels:Be(),size:6.85},{pixels:Ue(),size:6.85}],$e=Math.max(...ge.map(t=>t.pixels.length))+20;function Ye(){let t=0,n=Array.from({length:$e},()=>{let s=Math.random()*de,h=Math.sqrt(Math.random())*74;return{scatterX:Math.cos(s)*h,scatterY:Math.sin(s)*h*.85,x:0,y:0,vx:0,vy:0,tx:0,ty:0,opacity:0,targetOpacity:0,phase:Math.random()*de}});function f(s,h){t=s;let{pixels:m,size:e}=ge[s],u=[...m];for(let a=u.length-1;a>0;a--){let r=Math.floor(Math.random()*(a+1));[u[a],u[r]]=[u[r],u[a]]}n.forEach((a,r)=>{let c=u[r];a.tx=c?c[0]*e:a.scatterX,a.ty=c?c[1]*e:a.scatterY,a.targetOpacity=c?.[2]??0,h&&(a.x=a.tx,a.y=a.ty,a.opacity=a.targetOpacity,a.vx=a.vy=0)})}function b(s){for(let h of n){let m=Math.random()*de,e=(60+Math.random()*200)*s;h.vx+=Math.cos(m)*e,h.vy+=Math.sin(m)*e}}function x(s,h,m,e,u){let a=s>.5?1:0;a!==t&&f(a,!1);let r=Math.max(h,Y(1-Math.abs(2*s-1)*1.6)),c=!1;for(let p of n){p.phase+=u*2;let k=_(p.tx,p.scatterX,r)+Math.sin(p.phase)*r*6,M=_(p.ty,p.scatterY,r)+Math.cos(p.phase*.82)*r*6;if(p.vx+=((k-p.x)*340-p.vx*27)*u,p.vy+=((M-p.y)*340-p.vy*27)*u,m){let v=p.x-(m.x-e.x),E=p.y-(m.y-e.y),L=Math.hypot(v,E);if(L>0&&L<49){let D=(1-(L/49)**2)*2800*u/L;p.vx+=v*D,p.vy+=E*D}}p.x+=p.vx*u,p.y+=p.vy*u;let S=Math.max(p.targetOpacity*(1-r*.25),r*.55);p.opacity=_(p.opacity,S,Math.min(1,u*(S>p.opacity?9:12))),c||(c=Math.abs(k-p.x)+Math.abs(M-p.y)>.15||Math.abs(p.vx)+Math.abs(p.vy)>.8||Math.abs(S-p.opacity)>.005)}return{scatter:r,moving:c}}function l(s,h,m,e,u=!1){let{size:a}=ge[t],r=u?[255,255,255]:re([255,245,233],[37,34,31],m);u||(s.shadowColor="#fff0d9");for(let c of n){if(c.opacity<.02)continue;let p=Y(Math.hypot(c.vx,c.vy)/420),k=a*.82*(1-p*.35)*(1-e*.35);u||(s.shadowBlur=c.targetOpacity>.9?Math.max(0,(1-2*m)*4):0),s.fillStyle=ee(r,c.opacity*(1-p*.2)),s.fillRect(h.x+c.x-k/2,h.y+c.y-k/2,k,k)}}return{assign:f,advance:x,draw:l,burst:b}}function we({x:t,y:n,width:f,height:b},x){let l=t+f,s=n+b,h=t+f/2,m=n+b/2,e=Math.min(x,f/2,b/2),u=Math.PI*e/2,a=f-2*e,r=b-2*e,c=2*(a+r)+4*u,p=a/2+u+r/2,k=a+2*u+r,M=[],S=0,v=(R,A,T,C)=>{let O=Math.hypot(T-R,C-A);O&&(S+=O,M.push({end:S,length:O,point:z=>[_(R,T,z),_(A,C,z)]}))},E=(R,A,T)=>{S+=u,M.push({end:S,length:u,point:C=>{let O=T+C*Math.PI/2;return[R+Math.cos(O)*e,A+Math.sin(O)*e]}})};return v(h,n,l-e,n),E(l-e,n+e,-Math.PI/2),v(l,n+e,l,s-e),E(l-e,s-e,0),v(l-e,s,t+e,s),E(t+e,s-e,Math.PI/2),v(t,s-e,t,n+e),E(t+e,n+e,Math.PI),v(t+e,n,h,n),{point:R=>{let A=ve(R,c),T=M.find(C=>A<=C.end)??M.at(-1);return T.point(1-(T.end-A)/T.length)},phaseDistance:R=>{let A=ve(R,1)*4,T=Math.floor(A),C=[k,p,0,p+k,k];return _(T===2?c:C[T],C[T+1],A-T)},perimeter:c,center:{x:h,y:m}}}function ke(t,n,f){return Array.from({length:49},(b,x)=>{let l=x/48,s=n+(l-.5)*f,[h,m]=t.point(s),[e,u]=t.point(s-1),[a,r]=t.point(s+1),c=Math.hypot(a-e,r-u)||1;return{x:h,y:m,nx:(r-u)/c,ny:(e-a)/c,taper:Math.sin(Math.PI*l)}})}function ne(t,n,{width:f,exponent:b,offset:x=0,color:l,opacity:s=1,blur:h=0}){let m=new Path2D,e=(u,a)=>{let r=x+a*f/2*u.taper**b;return[u.x+u.nx*r,u.y+u.ny*r]};m.moveTo(...e(n[0],1));for(let u of n)m.lineTo(...e(u,1));for(let u=n.length-1;u>=0;u--)m.lineTo(...e(n[u],-1));m.closePath(),t.save(),t.globalAlpha=s,t.fillStyle=ee(l),h&&"filter"in t?t.filter=`blur(${h}px)`:h&&(t.shadowBlur=h*2,t.shadowColor=t.fillStyle),t.fill(m),t.restore()}function Ke(t,n,f,b,x){let l=f.getContext("2d");f.width=Math.round((oe+2*J)*b),f.height=Math.round((le+2*J)*b);let s,h=t.ownerDocument.createElement("canvas");t.style.setProperty("--pixel-switch-scale",ye);let m=qe(h,{width:oe,height:le,scale:ye,dpr:b,gallery:t.hasAttribute("data-preview")}),e=!!m,u;if(m){h.className="pixel-glass",h.setAttribute("aria-hidden","true"),t.prepend(h),f.hidden=!0,t.dataset.glassRenderer="",m.resize(t.clientWidth||720,t.clientHeight||540);let r=new x.ResizeObserver(([c])=>{let{width:p,height:k}=c.contentRect;!e||!p||!k||(m.resize(p,k),u&&a(...u))});r.observe(t),x.on(h,"webglcontextlost",()=>{e=!1,r.disconnect(),delete t.dataset.glassRenderer,h.hidden=!0,f.hidden=!1,u&&a(...u),u=void 0}),x.addCleanup(()=>m.destroy())}function a(r,c,p,k,M,S){if(c!==s){for(let{name:V,night:F,day:W}of Fe){let j=He[V];t.style.setProperty(`--${V}`,ee(re(F,W,c),j?_(...j,c):1))}s=c}if(Object.assign(n.style,{left:`${r.x}px`,top:`${r.y}px`,width:`${r.width}px`,height:`${r.height}px`}),e){u=[r,c,p,k,M,S],m.draw(r,c,p,k,M,S);return}if(!l)return;l.setTransform(b,0,0,b,b*J,b*J),l.clearRect(-J,-J,oe+2*J,le+2*J);let v=8,E=we({x:r.x-v,y:r.y-v,width:r.width+2*v,height:r.height+2*v},pe+v),L=we(r,pe),D=_(.31,.33,c)*(1-.12*Math.sin(de*ve(p,.5))),R=ke(E,E.phaseDistance(p),E.perimeter*D),A=ke(L,L.phaseDistance(p),L.perimeter*D*1.25),T=re(Ge,Xe,c),C=re(T,[255,255,255],.72),O=re(T,C,.48),z=c<.55;l.globalCompositeOperation=z?"lighter":"source-over",ne(l,R,{width:64,exponent:.5,offset:16,color:T,blur:25,opacity:_(.86,.54,c)}),ne(l,R,{width:18,exponent:.6,offset:4,color:T,blur:8,opacity:.74}),ne(l,R,{width:9,exponent:.75,color:O,blur:2,opacity:.94}),ne(l,R,{width:3.5,exponent:.6,color:C,blur:.35}),l.globalCompositeOperation="source-over";let H=new Path2D;H.roundRect(r.x,r.y,r.width,r.height,pe),l.save(),l.clip(H);let g=A[24],U=ie*_(.57,.7,c)*(1+k*.3);l.save(),l.translate(g.x,g.y),l.rotate(Math.atan2(g.nx,-g.ny)),l.scale(ie*.84,U*.62);let q=l.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,ee(C,_(.91,.84,c))),q.addColorStop(.23,ee(T,_(.9,.52,c))),q.addColorStop(.56,ee(T,_(.46,.23,c))),q.addColorStop(1,ee(T,0)),l.fillStyle=q,l.fillRect(-1,-1,2,2),l.restore(),ne(l,A,{width:22,exponent:.5,color:z?C:O,blur:8,opacity:.76-k*.35}),ne(l,A,{width:8,exponent:.6,color:C,blur:2,opacity:.92}),M.draw(l,L.center,c,S),l.restore()}return a}function Ee(t,n,f){let b=Math.max(-t,t-1,0),x=Math.min(.16,b*1.12),l=1-f*.055,s=ie*Y((1+n-x)*l,.82,1.19),h=ie*Y((1-n*.45+x*.42)*l,.85,1.08),m=ae+ie/2+Y(t)*Te;return{x:t>1?oe-ae-s:t<0?ae:Y(m-s/2,ae,oe-ae-s),y:(le-h)/2,width:s,height:h}}var he=.5,Ve=224,je=15.5,We=420,Ze=24,me=t=>t?he:0,Je=t=>t*t*(3-2*t),Qe=t=>1-(1-t)**3;function et(t,n,f,b=!1){let x=be(t,{width:720,height:540,css:f,markup:'<div class="pixel-scene"><button class="pixel-switch" type="button" role="switch" aria-label="Day mode"><span class="pixel-knob" aria-hidden="true"></span><canvas class="pixel-effects" aria-hidden="true"></canvas></button></div>'},n),{root:l,on:s,requestAnimationFrame:h,cancelAnimationFrame:m,reduced:e}=x,u=l.querySelector(".pixel-scene"),a=l.querySelector(".pixel-switch"),r=t.ownerDocument,c=r.defaultView;b&&(u.dataset.preview="");let p=Math.min(b?1:1.5,c.devicePixelRatio||1),k=Ke(u,l.querySelector(".pixel-knob"),l.querySelector("canvas"),p,x),M=Ye(),S={sound:!0,...n},v=!!S.checked,E=Number(v),L=E,D=me(v),R=0,A=0,T=0,C=0,O=0,z,H,g,U,q=0,V=0,F,W=!1,j=!1;function te(d=Ee(E,A,C),w=0,P=0){k(d,Y(L),D,P,M,w)}function se(){q&&m(q),q=0,V=0}function Q(){se(),E=L=Number(v),D=me(v),R=A=T=C=O=0,z=H=void 0,M.assign(E,!0),te()}function Z(){!q&&!r.hidden&&!e()&&(q=h(o))}function o(d){q=0;let w=V?Y((d-V)/1e3,.001,.033):1/60;V=d;let P=w/4,$=0;if(g?.active){let B=1/(1+Math.exp(-(E-.5)/.07));L=_(L,B,1-Math.exp(-w*14)),D=_(D,g.base+Y(E)*he,1-Math.exp(-w*18)),R*=Math.exp(-w*16),$=.5}else{if(z){let B=Y((d-z.start)/z.duration);L=_(z.from,Number(v),Je(B)),B===1&&(z=void 0)}if(H){let B=Y((d-H.start)/H.duration);D=_(H.from,H.to,Qe(B)),$=Math.min(1,B*8)*(1-B)**2.2,B===1&&(H=void 0)}for(let B=0;B<4;B++)R+=((Number(v)-E)*Ve-R*je)*P,E+=R*P;Math.abs(E-Number(v))<1e-4&&Math.abs(R)<.001&&(E=Number(v),R=0)}let K=Math.min(.18,Math.abs(R)*.024);for(let B=0;B<4;B++)T+=((K-A)*We-T*Ze)*P,A+=T*P;!K&&Math.abs(A)<1e-4&&Math.abs(T)<.001&&(A=T=0);let G=+!!g;C=_(C,G,1-Math.exp(-w*(g?30:21))),Math.abs(C-G)<.001&&(C=G),O=Math.max(g&&!g.active?.3:0,O-w*7);let X=Ee(E,A,C),ue={x:X.x+X.width/2,y:X.y+X.height/2},Se=U&&d-U.at<160?U:void 0,{scatter:Re,moving:Ce}=M.advance(Y(L),O,Se,ue,w);te(X,Re,$),Ce||O||E!==Number(v)||A||C!==G||z||H||g?.active?Z():V=0}function i(){if(!(!S.sound||!c.AudioContext))try{F??(F=new c.AudioContext),F.state==="suspended"&&F.resume().catch(()=>{});let d=F.createOscillator(),w=F.createGain(),P=F.currentTime;d.type="triangle",d.frequency.setValueAtTime(v?1500:900,P),d.frequency.exponentialRampToValueAtTime(v?2300:480,P+.06),w.gain.setValueAtTime(1e-4,P),w.gain.exponentialRampToValueAtTime(.1,P+.005),w.gain.exponentialRampToValueAtTime(1e-4,P+.09),d.connect(w).connect(F.destination),d.onended=()=>{d.disconnect(),w.disconnect()},d.start(P),d.stop(P+.1)}catch{}}function y(d,w,P=!1){let $=d!==v;if(v=d,a.setAttribute("aria-checked",String(v)),e()||r.hidden)Q();else{let K=c.performance.now(),G=w==="click",X=me(v),ue=G?Math.ceil(D+.1-X)+X:Math.round(D-X)+X;z={from:L,start:K,duration:G?v?100:70:140},H={from:D,to:ue,start:K+(G?10:0),duration:G?900:700},G&&(C=Math.max(C,.65),O=.8,M.burst(1.1)),Z()}$&&w!=="update"&&w!=="cancel"&&(P&&i(),S.onCheckedChange?.(v))}function I(d){let w=a.getBoundingClientRect(),P=w.width/oe;return{x:(d.clientX-w.left)/P,y:(d.clientY-w.top)/P}}s(a,"pointerdown",d=>{if(!d.isPrimary||d.button!==0||g)return;let w=I(d);g={id:d.pointerId,startX:w.x,startPosition:E,x:w.x,at:c.performance.now(),velocity:0,active:!1,base:0},W=!1,a.setPointerCapture(d.pointerId),e()||(O=.3,M.burst(.35),Z())}),s(a,"pointermove",d=>{if(g&&d.pointerId!==g.id)return;let w=I(d);if(U=d.pointerType==="touch"&&!g?void 0:{...w,at:c.performance.now()},g){let P=w.x-g.startX;if(!g.active&&Math.abs(P)>3&&(g.active=!0,g.base=Math.round(D-E*he),a.dataset.dragging="",z=H=void 0),g.active){let $=g.startPosition+P/Te,K=$<0?-((-$)**.6)*.05:$>1?1+($-1)**.6*.05:$,G=c.performance.now(),X=Math.max(1,G-g.at);g.velocity=_(g.velocity,(w.x-g.x)/X,.5),R=_(R,(K-E)*1e3/X,.5),g.x=w.x,g.at=G,E=K,O=Math.max(O,Y(Math.abs(g.velocity)*1.6)*.9),e()&&(L=+(K>=.5),D=g.base+Y(K)*he,M.assign(L,!0),te())}}Z()}),s(a,"pointerleave",()=>{U=void 0,Z()});function N(d){if(!g||d.pointerId!==g.id)return;let w=d.type==="pointerup",{active:P,velocity:$,at:K}=g;if(g=void 0,(d.pointerType==="touch"||!w)&&(U=void 0),delete a.dataset.dragging,!P)return;W=!0;let G=c.performance.now()-K<=120&&Math.abs($)>.6,X=w?G?$>0:E>=.5:v;y(X,w?"drag":"cancel",d.isTrusted)}return s(a,"pointerup",N),s(a,"pointercancel",N),s(a,"lostpointercapture",N),s(a,"click",d=>{d.detail&&W||y(!v,"click",d.isTrusted)}),s(r,"visibilitychange",()=>{r.hidden&&(g=U=void 0,delete a.dataset.dragging,Q())}),s(c.matchMedia("(prefers-reduced-motion: reduce)"),"change",()=>{e()&&Q()}),x.addCleanup(()=>{F&&F.close().catch(()=>{})}),a.setAttribute("aria-checked",String(v)),Q(),{...x.controller,update(d){j||(S={...S,...d},x.controller.update(d),typeof d.checked=="boolean"&&d.checked!==v?(g&&a.hasPointerCapture(g.id)&&(W=!0,a.releasePointerCapture(g.id)),g=U=void 0,delete a.dataset.dragging,y(d.checked,"update")):e()&&!g&&Q())},destroy(){j||(j=!0,se(),x.controller.destroy())}}}var tt=`.pixel-scene {
  position: relative;
  display: grid;
  min-height: var(--motion-height, 540px);
  place-items: center;
  isolation: isolate;
  overflow: hidden;
  background: radial-gradient(ellipse 140% 155% at 92% -8%, var(--halo), var(--background) 84%);
}

.pixel-scene[data-preview] { background: #f4f4f4; }

.pixel-switch {
  position: relative;
  width: 520px;
  height: 272px;
  padding: 0;
  border: 0;
  border-radius: 86px;
  background: linear-gradient(180deg, var(--track-top), var(--track-bottom));
  box-shadow: inset 0 12px 24px var(--track-inset), inset 0 -2px 4px var(--track-light),
    0 1.5px 0 var(--track-edge), 0 26px 46px -20px var(--track-shadow);
  transform: scale(var(--pixel-switch-scale, .83));
  outline-offset: 8px;
  cursor: grab;
  touch-action: pan-y;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.pixel-switch[data-dragging] { cursor: grabbing; }
.pixel-switch:focus-visible { outline: 2px solid var(--focus); }
.pixel-switch > * { pointer-events: none; }

.pixel-knob {
  position: absolute;
  display: block;
  border-radius: 69px;
  background: linear-gradient(180deg, var(--knob-top), var(--knob-bottom));
  box-shadow: inset 0 0 0 1px var(--knob-rim), inset 0 0 5px #ffffff2e,
    0 16px 22px -9px var(--knob-shadow), 0 4px 9px var(--knob-shadow);
}

.pixel-effects {
  position: absolute;
  display: block;
  width: 800px;
  height: 552px;
  left: -140px;
  top: -140px;
}

.pixel-glass {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.pixel-scene[data-glass-renderer] .pixel-switch {
  background: transparent;
  box-shadow: none;
}

.pixel-scene[data-glass-renderer] .pixel-knob { visibility: hidden; }
`;function nt(t,n={}){return et(t,n,tt)}return Oe(ot);})();

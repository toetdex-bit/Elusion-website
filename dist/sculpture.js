// Parametric liquid metal sculpture. Coordinates are normalized across the mesh.
const vertexShader = `
#version 300 es
precision highp float;
layout(location=0) in vec2 st;
out vec3 pos;
out vec3 normal;
out vec2 param;
uniform vec3 angle;
uniform float t, sc, varn;
const float TAU = 6.28318530718;
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
vec3 spine(float u) {
    float a=2.*u;
    float r=1.16+.63*cos(3.*u)+.082*sin(5.*u);
    return vec3(r*cos(a), r*sin(a),.68*sin(3.*u)+.12*sin(2.*u));
}
vec3 surface(float u,float v) {
    vec3 C=spine(u);
    vec3 T=normalize(spine(u+.001)-spine(u-.001));
    vec3 X=normalize(cross(T,vec3(0,0,1.)));
    vec3 Y=cross(X,T);
    float wave=.24*sin(t*.4+u*2.)+.1*sin(t*.72-u*4.);
    float twist=u+.62+wave;
    vec2 d=rot(twist)*vec2(.54*cos(v),.26*sin(v));
    d*=1.+.105*cos(3.*v+3.*u+t*.18)+.045*sin(5.*v-2.*u+wave)+.215*sin(4.*u+.25*t);
    d*=1.+.008*sin(v*9.+u*4.+wave)+.003*cos(12.*v-5.*u+2.*wave);
    return C+X*d.x+Y*d.y;
}
vec3 turn(vec3 v) {
    v.yz=rot(angle.x)*v.yz;
    v.xz=rot(angle.y)*v.xz;
    v.xy=rot(angle.z)*v.xy;
    return v;
}
void main() {
    float u=st.x*TAU, v=st.y*TAU;
    if(varn>0.){
        float phase=varn*3.1+t*.67;
        float lat=(st.y-.5)*TAU*.5;
        vec3 n=vec3(cos(u)*cos(lat),sin(u)*cos(lat),sin(lat));
        float size=varn==1.?.082:varn==2.?.14:varn==3.?.056:.032;
        vec3 p=n;
        p.y*=1.17+.12*sin(phase);
        p.x+=.12*p.y*p.y;
        p.xy=rot(phase)*p.xy;
        n.y/=1.17+.12*sin(phase);
        n.xy=rot(phase)*n.xy;
        normal=n; param=vec2(u,v);
        vec2 center=varn==1.?vec2(-1.28,1.64):varn==2.?vec2(1.43,-1.47):varn==3.?vec2(1.91,.92):vec2(-1.58,1.44);
        center+=vec2(.09*sin(phase*.75),.11*sin(phase));
        center+=vec2(.3*sin(.52-angle.y),.2*sin(angle.x-.45));
        pos=vec3(center,.46)+size*p;
        gl_Position=vec4((pos.xy)*.4*sc,-pos.z*.24,1.);
        return;
    }
    vec3 p=surface(u,v);
    vec3 U=surface(u+.001,v)-surface(u-.001,v);
    vec3 V=surface(u,v+.001)-surface(u,v-.001);
    normal=turn(normalize(cross(U,V)));
    pos=turn(p);
    param=vec2(u,v);
    gl_Position=vec4((pos.xy)*.4*sc,-pos.z*.24,1.);
}
`, fragmentShader = `
#version 300 es
precision highp float;
in vec3 pos;
in vec3 normal;
in vec2 param;
out vec4 color;
uniform float t, light;
float band(float x, float a, float b, float c, float d) {
   return smoothstep(a,b,x)*(1.-smoothstep(c,d,x));
}
float studio(vec3 r) {
    float x=r.x,y=r.y,z=r.z;
    float f=.016+.039*(1.+y);
    float u=y-.14*x+.15*z;
    f+=.86*band(u,.12,.59,.63,.66)*smoothstep(-.86,.52,z);
    f+=.52*band(u,.67,.68,.68,.91)*smoothstep(-.3,.52,z);
    f+=.65*band(y+.32*x,.3,.86,.92,.99)*smoothstep(.0,.8,-z+.6);
    f+=1.2*band(x+.26*y,-.96,-.73,-.62,-.607)*smoothstep(-.28,.25,-z);
    f+=.7*band(x+.26*y,-.6,-.58,-.58,-.52)*smoothstep(-.28,.25,-z);
    f+=.84*band(y+.22*z,-.87,-.86,-.84,-.43)*smoothstep(-.9,.55,x);
    f+=.8*band(y+.1*x,-.23,-.22,-.217,-.18)*smoothstep(-.25,.25,z);
    f+=.56*band(z-.16*y,-.94,-.83,-.83,-.81)*smoothstep(-.75,.8,y);
    f+=1.05*band(z-.22*y,.05,.31,.35,.365)*smoothstep(.2,.8,x);
    f+=.7*band(z-.22*y,.39,.41,.42,.49)*smoothstep(.2,.8,x);
    f+=.61*band(x+.28*y,-.96,-.9,-.88,-.62)*smoothstep(.08,.38,z);
    f+=.24*band(x+.26*y,-.51,-.49,-.485,-.36)*smoothstep(-.28,.25,-z);
    f+=.37*band(y+.1*x,-.29,-.28,-.275,-.263)*smoothstep(-.25,.25,z);
    f+=.26*band(u,.02,.1,.104,.12)*smoothstep(-.84,.38,z);
    f+=.68*pow(max(0.,dot(r,normalize(vec3(-.4,.75,.47)))),68.);
    f+=.4*band(z+.3*y,.68,.69,.693,.72)*smoothstep(.0,.8,-x);
    return f;
}
void main(){
    vec3 n=normalize(normal);
    if(n.z<0.) n=-n;
    vec3 r=reflect(normalize(vec3(.045*pos.xy,-1.)),n);
    float k=.14*pos.x+.07*pos.z+light+.09*sin(.41*t);
    r.xz=mat2(cos(k),sin(k),-sin(k),cos(k))*r.xz;
    float ao=smoothstep(-1.36,.3,pos.z+.1*length(pos.xy));
    float l=studio(r)*(.22+.78*ao);
    l+=.35*pow(1.-n.z,4.)+max(0.,n.y)*.035;
    vec3 chrome=mix(vec3(.80,.86,.97),vec3(1.),smoothstep(.1,1.,l))*l;
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    color=vec4(chrome+(grain-.5)*.032,1.);
}
`;

// A small regular grid is sufficient. The vertex shader generates the surface,
// its normals and the four drops. A separate grid keeps the drops inexpensive.
function grid(gl, columns, rows) {
  const vertices = new Float32Array((columns+1)*(rows+1)*2);
  const indices = new Uint16Array(columns*rows*6);
  let i=0, j=0;
  for(let u=0; u<=columns; u++) for(let v=0; v<=rows; v++) {
    vertices[i++]=u/columns;
    vertices[i++]=v/rows;
    if(u===columns || v===rows) continue;
    const a=u*(rows+1)+v, b=a+rows+1;
    indices[j++]=a; indices[j++]=b; indices[j++]=a+1;
    indices[j++]=a+1; indices[j++]=b; indices[j++]=b+1;
  }
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  return {vao, count:indices.length};
}

function metal(canvas, low) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl) return null;
  const program=gl.createProgram();
  for(const [type, source] of [[gl.VERTEX_SHADER,vertexShader],[gl.FRAGMENT_SHADER,fragmentShader]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source.trim());
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const body=low?grid(gl,185,64):grid(gl,324,104);
  const drop=grid(gl,36,24);
  const uniform=name=>gl.getUniformLocation(program,name);
  const angle=uniform('angle'), time=uniform('t'), object=uniform('varn'),
        light=uniform('light'), scale=uniform('sc');
  return (t,x,y,z,shine,size)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(time,t);
    gl.uniform1f(scale,size);
    gl.uniform1f(light,shine);
    gl.uniform3f(angle,x,y,z);
    for(let i=0;i<5;i++){
      const mesh=i?drop:body;
      gl.uniform1f(object,i);
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
    }
  };
}

function mountSculpture(){
  const shell=document.querySelector('.sculpture');
  const canvas=shell.querySelector('canvas');
  const low = (navigator.hardwareConcurrency||6)<=4 || (navigator.deviceMemory||8)<=4 ||
      matchMedia('(max-width: 760px)').matches || navigator.connection?.saveData;
  let software=false, draw, limit=low?820:1580;
  let visible=true, frame=0, last=0, t=0, paused=document.body.classList.contains('paused');
  let clientX=0, clientY=0, px=0, py=0, lastX=0, lastY=0;
  let aimX=0,aimY=0,spinX=0,spinY=0,progress=0, dragId=null;
  let samples=0, cost=0, interval=low?32:15;
  function size(){
    const width=Math.min(limit, Math.ceil(shell.clientWidth*Math.max(devicePixelRatio,low?1.12:1.55)));
    if(width>0 && width!==canvas.width) canvas.width=canvas.height=width;
    request();
  }
  function request(){
    if(!frame && visible && !document.hidden) frame=requestAnimationFrame(render);
  }
  function render(now){
    frame=0;
    if(!visible || document.hidden) return;
    if(!paused && now-last<interval && last) return request();
    const dt=last?Math.min((now-last)*.001,.07):0;
    if(!paused && !software && dt && samples<36) {
      cost+=dt; samples++;
      if(samples===36 && cost/samples>.044) {
        limit=low?600:900;
        interval=1000/26;
        size();
      }
    }
    last=now;
    const follow=paused?1:1-Math.exp(-dt*7);
    if(!paused) t+=dt*.48;
    px+=(clientX-px)*follow;
    py+=(clientY-py)*follow;
    spinX+=(aimX-spinX)*follow;
    spinY+=(aimY-spinY)*follow;
    progress+=((paused?0:Math.min(1,Math.max(0,scrollY/innerHeight)))-progress)*follow;
    const x=.45+.075*Math.sin(.63*t)+.18*py+spinX+progress*.48;
    const y=.52+.092*Math.sin(.51*t)+.235*px+spinY+progress*1.14;
    const z=1.24+.17*Math.sin(.35*t)-progress*.61;
    if(draw) {
      draw(t,x,y,z,px*.18+py*.06,1.-progress*.08);
      if(!software)shell.classList.add('rendered');
      canvas.style.transform='translate3d('+ (px*1.2)+'%,'+ (Math.sin(t*.85)*.8+py*.95)+'%,0)';
    } else {
      shell.querySelector('img').style.transform='perspective(1100px) rotateY('+((y-.52)*21)+'deg) rotateX('+((x-.45)*19)+'deg) rotate('+((z-1.24)*17+spinY*22)+'deg)';
    }
    if(!paused) request();
  }
  function cpuRenderer(){
    if(!('Worker' in window) || location.protocol==='file:')return null;
    const ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx)return null;
    const worker=new Worker('metal-worker.js');
    software=true;
    limit=low?690:1072;
    interval=low?46:37;
    let busy=false, queue=null, spare, since=0, slow=0;
    function send(pose){
      if(busy){queue=pose;return;}
      if(!visible || document.hidden)return;
      const side=canvas.width;
      const buffer=spare?.byteLength===side*side*4?spare:null;
      busy=true;since=performance.now();
      worker.postMessage({pose,side,buffer},buffer?[buffer]:[]);
    }
    worker.onmessage=({data})=>{
      const {buffer,side}=data;
      if(side===canvas.width){
        ctx.putImageData(new ImageData(new Uint8ClampedArray(buffer),side,side),0,0);
        shell.classList.add('rendered');
      }
      spare=buffer;busy=false;
      if(performance.now()-since>88 && visible && ++slow===7){
        limit=low?510:800;
        size();
      }
      if(queue){const pose=queue;queue=null;send(pose);}
    };
    worker.onerror=()=>{
      worker.terminate(); draw=null; software=false;
      shell.classList.remove('rendered');
    };
    return (...pose)=>send(pose);
  }
  function init() {
    try { draw=metal(canvas,low); }
    catch { draw=null; }
    if(!draw) {try{draw=cpuRenderer();}catch {draw=null;}}
    size();
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    draw=null; shell.classList.remove('rendered');
  });
  canvas.addEventListener('webglcontextrestored',init);
  window.addEventListener('pointermove',ev=>{
    if(paused || !visible || ev.pointerType!=='mouse' || dragId!==null) return;
    clientX=ev.clientX/innerWidth*2-1;
    clientY=ev.clientY/innerHeight*2-1;
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{clientX=clientY=0;});
  shell.addEventListener('pointerdown',ev=>{
    if(!ev.isPrimary || ev.button!==0) return;
    dragId=ev.pointerId;
    lastX=ev.clientX;lastY=ev.clientY;
    shell.setPointerCapture(dragId);
    shell.classList.add('held');
  });
  shell.addEventListener('pointermove',ev=>{
    if(ev.pointerId!==dragId) return;
    const f=4.8/shell.clientWidth;
    aimX-=(ev.clientY-lastY)*f;
    aimY-=(ev.clientX-lastX)*f;
    lastX=ev.clientX;lastY=ev.clientY;
    request();
  });
  function release(){dragId=null; shell.classList.remove('held');}
  shell.addEventListener('lostpointercapture',release);
  shell.addEventListener('pointercancel',release);
  shell.addEventListener('dblclick',()=>{aimX=aimY=0;request();});
  shell.addEventListener('keydown',ev=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(ev.key)) return;
    ev.preventDefault();
    if(ev.key==='Home') aimX=aimY=0;
    else if(ev.key==='ArrowLeft') aimY+=.28;
    else if(ev.key==='ArrowRight') aimY-=.28;
    else aimX+=ev.key==='ArrowUp'?.28:-.28;
    request();
  });
  document.addEventListener('motionchange',()=>{
    paused=document.body.classList.contains('paused');
    clientX=clientY=0; last=0;
    request();
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    last=0; request();
  }).observe(shell);
  document.addEventListener('visibilitychange',()=>{last=0;request();});
  new ResizeObserver(size).observe(shell);
  init();
}
mountSculpture();

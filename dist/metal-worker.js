/* CPU renderer for browsers without WebGL 2. A depth buffer, smooth normals
   and a two-sided environment map keep the object rotatable on those devices.
   Work runs outside the UI thread, with at most one frame in flight. */
'use strict';
const {sin,cos,sqrt,max,min,ceil,floor,PI}=Math;
const tau=2*PI;
function smoothstep(a,b,x){
  const k=min(1,max(0,(x-a)/(b-a)));
  return k*k*(3-2*k);
}
function band(x,a,b,c,d){return smoothstep(a,b,x)*(1-smoothstep(c,d,x));}
function studio(x,y,z){
  const u=y-.14*x+.15*z;
  let f=.016+.039*(1+y);
  f+=.86*band(u,.12,.59,.63,.66)*smoothstep(-.86,.52,z);
  f+=.52*band(u,.67,.68,.68,.91)*smoothstep(-.3,.52,z);
  f+=.65*band(y+.32*x,.3,.86,.92,.99)*smoothstep(0,.8,-z+.6);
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
  f+=.68*max(0,(-.4*x+.75*y+.47*z)*1.029)**68;
  f+=.4*band(z+.3*y,.68,.69,.693,.72)*smoothstep(0,.8,-x);
  return f;
}
// Map each hemisphere onto a unit disk through stereographic projection.
const R=248, env=new Float32Array(512*1024);
for(let y=-R-2;y<=R+2;y++)for(let x=-R-2;x<=R+2;x++){
  const i=(y+256)*512+x+256;
  const r=x*x+y*y, f=2*R/(R*R+r);
  if(r>(R+2)*(R+2))continue;
  env[i]=studio(x*f,y*f,f*R-1);
  env[i+262144]=studio(x*f,y*f,1-f*R);
}
const colors=new Uint32Array(2048);
for(let i=0;i<2048;i++){
  const l=i/1024, d=1-smoothstep(.1,1,l);
  const channel=dim=>min(255,Math.round((1-d*dim)*l*255));
  colors[i]=channel(.2)|(channel(.14)<<8)|(channel(.03)<<16)|0xff000000;
}

const M=280,N=92,count=M*N;
const px=new Float32Array(count),py=new Float32Array(count),pz=new Float32Array(count);
const nx=new Float32Array(count),ny=new Float32Array(count),nz=new Float32Array(count);
let side=0,depth,pixels,scale,shine;
function shade(x,y,z,a,b,c){
  const sign=c<0?-1:1;
  const h=2*(c-.045*(a*x+b*y))/(a*a+b*b+c*c);
  const rx=.045*x+a*h, ry=.045*y+b*h, rz=c*h-1;
  const k=.14*x+.07*z+shine, sk=k*(1-k*k/6),ck=1-.5*k*k;
  const X=rx*ck-rz*sk, Z=rx*sk+rz*ck;
  const radius=R/(1+Math.abs(Z));
  const ix=256.5+X*radius|0, iy=256.5+ry*radius|0;
  const specular=env[ix+iy*512+(Z<0?262144:0)];
  const occlusion=.22+.78*smoothstep(-1.36,.3,z+.1*sqrt(x*x+y*y));
  const rim=1-c*sign;
  const l=specular*occlusion+.35*rim*rim*rim*rim+.035*max(0,b*sign);
  return colors[min(2047,(l*1024)|0)];
}
function triangle(i,j,k){
  let swap;
  if(py[i]>py[j]){swap=i;i=j;j=swap;}
  if(py[j]>py[k]){swap=k;k=j;j=swap;}
  if(py[i]>py[j]){swap=i;i=j;j=swap;}
  const x0=px[i],y0=py[i],dx=px[j]-x0,dy=py[j]-y0,ex=px[k]-x0,ey=py[k]-y0;
  const det=dx*ey-dy*ex;
  if(Math.abs(det)<.00001 || ceil(y0)>=ceil(py[k]))return;
  const ax=ey/det,bx=-dy/det;
  const dz=(pz[j]-pz[i])*ax+(pz[k]-pz[i])*bx;
  const du=(nx[j]-nx[i])*ax+(nx[k]-nx[i])*bx;
  const dv=(ny[j]-ny[i])*ax+(ny[k]-ny[i])*bx;
  const dw=(nz[j]-nz[i])*ax+(nz[k]-nz[i])*bx;
  const yEnd=min(side,ceil(py[k])), half=side/2;
  for(let y=max(0,ceil(y0));y<yEnd;y++){
    const L=x0+ex*(y-y0)/ey;
    const H=y<py[j]?x0+dx*(y-y0)/dy:px[j]+(ex-dx)*(y-py[j])/(ey-dy);
    const start=max(0,ceil(min(L,H))),end=min(side,ceil(max(L,H)));
    if(start>=end)continue;
    const alpha=((start-x0)*ey-(y-y0)*ex)/det;
    const beta=((y-y0)*dx-(start-x0)*dy)/det;
    const base=1-alpha-beta;
    let z=pz[i]*base+pz[j]*alpha+pz[k]*beta;
    let a=nx[i]*base+nx[j]*alpha+nx[k]*beta;
    let b=ny[i]*base+ny[j]*alpha+ny[k]*beta;
    let c=nz[i]*base+nz[j]*alpha+nz[k]*beta;
    let address=y*side+start;
    for(let x=start;x<end;x++,address++,z+=dz,a+=du,b+=dv,c+=dw){
      if(z<=depth[address])continue;
      depth[address]=z;
      pixels[address]=shade((x-half)/scale,(half-y)/scale,z,a,b,c);
    }
  }
}
function draw(t,ax,ay,az,light,s){
  scale=.2*side*s;shine=light+.09*sin(.41*t);
  const ca=cos(ax),sa=sin(ax),cb=cos(ay),sb=sin(ay),cc=cos(az),sc=sin(az);
  for(let i=0;i<M;i++){
    const u=tau*i/M;
    const r=1.16+.63*cos(3*u)+.082*sin(5*u);
    const dr=-1.89*sin(3*u)+.41*cos(5*u);
    const C=cos(2*u),S=sin(2*u);
    const ox=r*C,oy=r*S,oz=.68*sin(3*u)+.12*sin(2*u);
    const dx=dr*C-2*r*S,dy=dr*S+2*r*C,dz=2.04*cos(3*u)+.24*cos(2*u);
    const m=sqrt(dx*dx+dy*dy), d=sqrt(m*m+dz*dz);
    const xx=dy/m,xy=-dx/m,yx=xy*dz/d,yy=-xx*dz/d,yz=m/d;
    const wave=.24*sin(t*.4+u*2)+.1*sin(t*.72-u*4);
    const tw=u+.62+wave, ct=cos(tw), st=sin(tw);
    for(let j=0;j<N;j++){
      const v=tau*j/N, k=i*N+j;
      let radius=1+.105*cos(3*v+3*u+t*.18)+.045*sin(5*v-2*u+wave)+.215*sin(4*u+.25*t);
      radius*=1+.008*sin(v*9+u*4+wave)+.003*cos(12*v-5*u+2*wave);
      const a=.54*cos(v)*radius, b=.26*sin(v)*radius;
      const X=ct*a-st*b, Y=st*a+ct*b;
      const x=ox+xx*X+yx*Y, y=oy+xy*X+yy*Y,z=oz+yz*Y;
      const y1=y*ca-z*sa,z1=y*sa+z*ca,x1=x*cb-z1*sb;
      px[k]=side/2+scale*(x1*cc-y1*sc);
      py[k]=side/2-scale*(x1*sc+y1*cc);
      pz[k]=x*sb+z1*cb;
    }
  }
  for(let i=0;i<count;i++){
    const left=i<N?i+count-N:i-N,right=i+N<count?i+N:i+N-count;
    const top=i%N===0?i+N-1:i-1,bottom=i%N===N-1?i-N+1:i+1;
    const A=(px[right]-px[left])/scale,B=(py[left]-py[right])/scale,C=pz[right]-pz[left];
    const D=(px[bottom]-px[top])/scale,E=(py[top]-py[bottom])/scale,F=pz[bottom]-pz[top];
    const x=B*F-C*E,y=C*D-A*F,z=A*E-D*B;
    const f=1/sqrt(x*x+y*y+z*z);
    nx[i]=x*f;ny[i]=y*f;nz[i]=z*f;
  }
  for(let i=0;i<count;i++){
    const j=(i+N)%count,step=i%N===N-1?1-N:1;
    triangle(i,j,i+step);
    triangle(j,j+step,i+step);
  }
  const drops=[[-1.28,1.64,.082],[1.43,-1.47,.14],[1.91,.92,.056],[-1.58,1.44,.032]];
  drops.forEach(([x,y,r],j)=>{
    const phase=(j+1)*3.1+t*.67,u=sin(phase),v=cos(phase),stretch=1.17+.12*u;
    const cx=side*.5+scale*(x+.09*sin(phase*.75)+.3*sin(.52-ay));
    const cy=side*.5-scale*(y+.11*u+.2*sin(ax-.45));
    const R=r*scale;
    for(let row=max(0,ceil(cy-1.6*R));row<min(side,cy+1.6*R);row++){
      for(let col=max(0,ceil(cx-1.6*R));col<min(side,cx+1.6*R);col++){
        const X=(col-cx)/R,Y=(cy-row)/R;
        const b=(Y*v-X*u)/stretch,a=X*v+Y*u-.12*b*b*stretch*stretch;
        if(a*a+b*b>1)continue;
        const c=sqrt(1-a*a-b*b),k=row*side+col;
        if(depth[k]>.46+c*r) continue;
        pixels[k]=shade(x,y,.46+c*r,a*v-b*u/stretch,a*u+b*v/stretch,c);
      }
    }
  });
}
self.onmessage=({data})=>{
  if(side!==data.side){
    side=data.side;
    depth=new Float32Array(side*side);
  }
  depth.fill(-5);
  pixels=data.buffer?new Uint32Array(data.buffer):new Uint32Array(side*side);
  pixels.fill(0);
  draw(...data.pose);
  self.postMessage({buffer:pixels.buffer,side},[pixels.buffer]);
};

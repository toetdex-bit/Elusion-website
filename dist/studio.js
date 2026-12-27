'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const clamp = (x, low=0, high=1) => Math.min(high,Math.max(low,x));
const body = document.body;
const header = $('#header');
const menu = $('#menu');
const motion = $('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;

function setMotion(value){
  paused=value;
  if(value) body.classList.add('entered');
  body.classList.toggle('paused',paused);
  body.classList.toggle('resume',!paused && reduced.matches);
  const label=paused?'Animaties hervatten':'Animaties pauzeren';
  motion.setAttribute('aria-label',label);
  motion.title=label;
  document.dispatchEvent(new Event('motionchange'));
}
setMotion(paused);
motion.onclick=()=>setMotion(!paused);
reduced.addEventListener('change',ev=>setMotion(ev.matches));
if(location.hash || paused) $('.intro').remove();
else setTimeout(()=>$('.intro')?.remove(),1200);
setTimeout(()=>body.classList.add('entered'),1650);

function setMenu(open){
  header.classList.toggle('opened',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Menu sluiten':'Menu openen');
}
menu.onclick=ev=>{
  const opening=!header.classList.contains('opened');
  setMenu(opening);
  if(opening && ev.detail===0) requestAnimationFrame(()=>$('#nav a').focus({preventScroll:true}));
};
document.addEventListener('click',ev=>{
  if(ev.target.closest('a') || !header.contains(ev.target)) setMenu(false);
});
document.addEventListener('focusin',ev=>{if(!header.contains(ev.target)) setMenu(false);});
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape' && header.classList.contains('opened')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width:930px)').addEventListener('change',()=>setMenu(false));

const reveal = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add('in');
    reveal.unobserve(entry.target);
  }
},{rootMargin:'0px 0px -3% 0px',threshold:.04});
for(const el of $$('[data-reveal]')){
  el.classList.add('watch');
  reveal.observe(el);
}

const emblem=$('.emblem');
const source=emblem.firstElementChild;
source.style.setProperty('--i','0');
for(let i=1;i<12;i++){
  const layer=source.cloneNode(true);
  layer.style.setProperty('--i',i);
  emblem.append(layer);
}
const sections=$$('main>section');
const links=$$('#nav a');
const steps=$$('.steps li');
const pin=$('.process-pin');
const scene=$('.scene');
let current=-1, stepIndex=-1, pending=false;
function onScroll(){
  pending=false;
  const h=innerHeight;
  const bounds=sections.map(section=>section.getBoundingClientRect());
  const stepBox=steps.map(step=>step.getBoundingClientRect());
  const logoBox=emblem.getBoundingClientRect();
  const readingLine=innerWidth<=760?Math.min(h*.42,300):h*.48;
  const first=stepBox[0].top+stepBox[0].height/2;
  const last=stepBox[4].top+stepBox[4].height/2;
  let active=0, headerIndex=0, closest=Infinity, stage=0;
  bounds.forEach((rect,i)=>{
    if(rect.top<Math.min(h*.36,245)) active=i;
    if(rect.top<40) headerIndex=i;
  });
  stepBox.forEach((rect,i)=>{
    const distance=Math.abs(rect.top+rect.height*.5-readingLine);
    if(distance<closest){closest=distance;stage=i;}
  });
  header.classList.toggle('compact',scrollY>24);
  header.classList.toggle('on-paper',sections[headerIndex].classList.contains('light'));
  if(current!==active) {
    current=active;
    links.forEach((link,i)=>{
      if(i===active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  if(bounds[0].bottom>-20 || paused) {
    scene.style.setProperty('--lift',(paused?0:Math.max(scrollY,0)*.24)+'px');
    sections[1].style.setProperty('--bend',(paused?0:clamp(bounds[0].bottom/h)*5)+'vw');
  }
  if(bounds[2].top<h && bounds[2].bottom>0){
    const progress=paused?.5:clamp((h-logoBox.top)/(h+logoBox.height));
    emblem.style.setProperty('--a',progress);
  }
  if(stage!==stepIndex){
    stepIndex=stage;
    pin.style.setProperty('--step',stage);
    steps.forEach((el,i)=>el.classList.toggle('active',i===stage));
  }
  pin.style.setProperty('--completed',.2+.8*clamp((readingLine-first)/(last-first)));
}
function schedule(){
  if(!pending){ pending=true; requestAnimationFrame(onScroll); }
}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
addEventListener('pageshow',schedule);
document.addEventListener('motionchange',schedule);
new ResizeObserver(schedule).observe(body);
onScroll();

// Each service has a matching volume in the line drawing.
function serviceDrawings() {
  const panel=$('#line-art');
  const ctx=panel.getContext('2d');
  const rows=$$('.service-list details');
  const forms=[
    [2, .16, .43, .32, .94, -.54],
    [4, .19, .26, .38, .95, .19],
    [3, .29, .41, .15, .81, .28],
    [5, .15, .51, .25, .79, -.23],
    [4, .09, .39, .16, .63, -.14]
  ];
  let hover=-1,selected=0,visible=false,raf=0,previous=0,time=0;
  const weights=forms.map((_,i)=>i===0?1:0);
  const tau=Math.PI*2;
  const draw=now=>{
    raf=0;
    if(!visible || document.hidden) return;
    if(!paused && now-previous<38){request();return;}
    const dt=clamp((now-previous)/1000,0,.07);
    previous=now;
    if(!paused) time+=dt;
    const dest=hover<0?selected:hover;
    weights.forEach((w,i)=>{weights[i]+=((dest===i?1:0)-w)*(paused?1:1-Math.exp(-7*dt));});
    const w=panel.width,h=panel.height;
    const unit=Math.min(w/2.95,h/2.58);
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w/2,h/2);
    ctx.scale(unit,unit);
    ctx.rotate(weights.reduce((a,b,i)=>a+b*forms[i][5],0)+.16*Math.sin(time*.49));
    ctx.lineWidth=Math.max(.0048,1.23/unit);
    const count=w<600?76:108;
    for(let i=0;i<count;i++){
      const angle=tau*i/count;
      let radius=0, rx=0, ry=0, phi=0, aspect=0;
      forms.forEach(([n,k,width,bend,height],idx)=>{
        const weight=weights[idx];
        if(weight<.001) return;
        const phase=n*angle+time*.34;
        radius+=weight*(.71+k*Math.cos(phase));
        rx+=weight*(width+.08*Math.sin(phase));
        ry+=weight*(.24+bend*.78+.10*Math.cos(phase));
        phi+=weight*.82*Math.sin(phase);
        aspect+=height*weight;
      });
      const x=radius*Math.cos(angle), y=aspect*radius*Math.sin(angle);
      ctx.strokeStyle='rgba(20,22,25,'+(.63+.27*Math.sin(angle*3+time*.33))+')';
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,angle+phi,0,tau);
      ctx.stroke();
    }
    ctx.restore();
    if(!paused) request();
  };
  function request(){if(!raf && visible) raf=requestAnimationFrame(draw);}
  rows.forEach((row,i)=>{
    row.addEventListener('toggle',()=>{
      if(row.open){
        rows.forEach(other=>{if(row!==other) other.open=false;});
        selected=i;
        request();
      }
      schedule();
    });
    row.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse'){hover=i;request();}});
    row.addEventListener('pointerleave',()=>{hover=-1;request();});
  });
  new ResizeObserver(()=>{
    const ratio=Math.min(2,devicePixelRatio);
    panel.width=Math.round(panel.clientWidth*ratio);
    panel.height=Math.round(panel.clientHeight*ratio);
    request();
  }).observe(panel);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request();}).observe(panel);
  document.addEventListener('motionchange',request);
  document.addEventListener('visibilitychange',request);
}
serviceDrawings();

function cursor(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const dot=$('#pointer');
  const stage=$('.sculpture');
  let tx=0,ty=0,x=0,y=0,id=0,idle;
  function follow(){
    x+=(tx-x)*.31; y+=(ty-y)*.31;
    dot.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
    id=Math.hypot(tx-x,ty-y)>.4?requestAnimationFrame(follow):0;
  }
  function hide(){dot.classList.remove('moving');}
  document.addEventListener('pointermove',ev=>{
    if(paused || ev.pointerType!=='mouse' || ev.target.closest('input,textarea,select'))return hide();
    tx=ev.clientX;ty=ev.clientY;
    if(!dot.classList.contains('moving')){x=tx;y=ty;}
    dot.classList.add('moving');
    const onArt=ev.target===stage && !ev.target.closest('a');
    dot.classList.toggle('over',!!ev.target.closest('a,button,summary'));
    dot.classList.toggle('grab',onArt);
    dot.classList.toggle('hold',stage.classList.contains('held'));
    clearTimeout(idle);
    idle=setTimeout(hide,950);
    if(!id)follow();
  });
  document.documentElement.addEventListener('pointerleave',hide);
  addEventListener('scroll',hide,{passive:true});
}
cursor();

// A quiet chord with a slow envelope. The audio context only starts on request.
function soundControl(){
  const button=$('#sound');
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio){button.hidden=true;$('.separator').hidden=true;return;}
  let ctx,bus,playing=false,timer;
  function create(){
    ctx=new Audio();
    bus=ctx.createGain();
    bus.gain.value=0;
    bus.connect(ctx.destination);
    [110,164.81,220.3,277.18,329.63,493.88].forEach((freq,i)=>{
      const tone=ctx.createOscillator(), envelope=ctx.createGain();
      const depth=ctx.createGain(),slow=ctx.createOscillator();
      tone.frequency.value=freq;
      envelope.gain.value=.18/(i+1);
      slow.frequency.value=.043+i*.016;
      depth.gain.value=envelope.gain.value*.8;
      slow.connect(depth).connect(envelope.gain);
      tone.connect(envelope).connect(bus);
      slow.start();tone.start();
    });
  }
  button.addEventListener('click',async()=>{
    try {
      clearTimeout(timer);
      if(!ctx)create();
      if(!playing) await ctx.resume();
      playing=!playing;
      bus.gain.setTargetAtTime(playing?.36:0,ctx.currentTime,.14);
      if(!playing) timer=setTimeout(()=>ctx.suspend(),820);
      button.setAttribute('aria-pressed',String(playing));
      button.lastElementChild.textContent=playing?'Geluid aan':'Geluid uit';
    } catch {button.lastElementChild.textContent='Geen audio';}
  });
  document.addEventListener('visibilitychange',()=>{
    if(playing && ctx) document.hidden?ctx.suspend():ctx.resume();
  });
}
soundControl();

// A provider must acknowledge acceptance as JSON. A static host may serve
// index.html with HTTP 200 on an unknown route, which is not an acknowledgement.
function quoteForm(){
  const form=$('#offerte'), submit=form.querySelector('button[type=submit]');
  const method=$('#method'), status=$('#result'), fallback=$('.fallback');
  const draft=$('#draft'), mail=$('#mail-link'), copy=$('#copy');
  const names={name:'Naam',company:'Bedrijfsnaam',email:'E-mailadres',phone:'Telefoonnummer',website:'Gewenste type website',budget:'Geschat budget (excl. btw)',message:'Beschrijving van het project'};
  const address='elusionsites@gmail.com';
  let endpoint;
  try {
    const url=new URL(window.ELUSION_FORM_ENDPOINT);
    if(url.protocol==='https:')endpoint=url.href;
  } catch { /* Without an endpoint, keep the explicit email handoff. */ }
  if(endpoint){
    submit.textContent='Aanvraag versturen';
    method.textContent='Je aanvraag wordt rechtstreeks naar Elusion verstuurd.';
  } else {
    submit.textContent='Open in e-mailapp';
    method.textContent='Je verstuurt de aanvraag zelf vanuit je e-mailapp.';
  }
  submit.disabled=false;
  const budget=form.elements.namedItem('budget');
  budget.addEventListener('invalid',()=>{
    budget.setCustomValidity(budget.value.trim()
      ? 'Gebruik cijfers voor je geschatte budget.'
      : 'Vul je geschatte budget in.');
  });
  form.addEventListener('input',ev=>{
    ev.target.setCustomValidity('');
    fallback.hidden=true;
    status.textContent='';
  });
  function prepareMail(data){
    const text=Object.entries(names).map(([field,label])=>{
      const value=String(data.get(field)||'').trim();
      return value?label+': '+value:'';
    }).filter(Boolean).join('\r\n');
    draft.value=text;
    mail.href='mailto:'+address+'?subject='+encodeURIComponent('Offerteaanvraag — '+data.get('company'))+'&body='+encodeURIComponent(text);
    fallback.hidden=false;
    draft.hidden=true;
    copy.textContent='Kopieer aanvraag';
  }
  copy.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(draft.value);
      copy.textContent='Aanvraag gekopieerd';
    } catch {
      draft.hidden=false;draft.focus();draft.select();
      copy.textContent='Selecteer en kopieer de tekst';
    }
  };
  form.addEventListener('submit',async ev=>{
    ev.preventDefault();
    if(submit.disabled)return;
    for(const field of form.querySelectorAll('[required]')){
      if(!field.value.trim()){
        field.setCustomValidity('Vul dit veld in.');
        field.reportValidity();return;
      }
    }
    const data=new FormData(form);
    if(!endpoint){
      prepareMail(data);
      status.textContent='Er is nog niets verzonden. Verstuur de e-mail in je e-mailapp. Opent die niet? Kopieer de aanvraag en mail deze naar '+address+'.';
      location.href=mail.href;
      return;
    }
    let failureMessage='De verzending is niet bevestigd.';
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    submit.disabled=true;
    const inputs=[...form.querySelectorAll('input,textarea:not([readonly]),select')];
    inputs.forEach(el=>el.disabled=true);
    fallback.hidden=true;
    status.textContent='Aanvraag wordt verstuurd…';
    try {
      const response=await fetch(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal});
      if(!response.ok){
        if(response.status===429)failureMessage='Er zijn te veel aanvragen in korte tijd verstuurd. Wacht even voordat je opnieuw probeert.';
        else if(response.status===400 || response.status===422)failureMessage='De aanvraag kon niet worden verwerkt. Controleer je gegevens.';
        throw Error('Request rejected');
      }
      const confirmation=await response.json();
      if(confirmation.ok!==true && confirmation.success!==true)throw Error('No confirmation');
      status.textContent='Bedankt! Je aanvraag is ontvangen. We nemen zo snel mogelijk contact met je op.';
      form.reset();
    } catch {
      status.textContent=failureMessage+' Je gegevens staan nog in het formulier. Probeer het opnieuw of mail je aanvraag naar '+address+'.';
      prepareMail(data);
    } finally {
      clearTimeout(timeout);
      submit.disabled=false;
      inputs.forEach(el=>el.disabled=false);
    }
  });
}
quoteForm();

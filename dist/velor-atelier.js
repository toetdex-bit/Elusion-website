'use strict';
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const small = matchMedia('(max-width: 900px)');
  const move = () => motion.matches ? 'instant' : 'smooth';
  const clamp = (n, min=0, max=1) => Math.min(max, Math.max(min, n));

  // Header and navigation
  const mast = $('#mast'), menu = $('#menu'), nav = $('#nav');
  const menuOpen = () => mast.classList.contains('expanded');
  function openMenu(open) {
    mast.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
  }
  menu.addEventListener('click', event => {
    openMenu(!menuOpen());
    if (menuOpen() && event.detail === 0) $('a',nav).focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if(menuOpen() && !menu.contains(event.target)) openMenu(false);
  });
  document.addEventListener('focusin', e => { if(menuOpen() && !mast.contains(e.target))openMenu(false); });
  document.addEventListener('keydown', e => {
    if(e.key==='Escape' && menuOpen()){openMenu(false);menu.focus();}
  });
  small.addEventListener('change', () => openMenu(false));
  const curtain=$('.curtain');
  if (motion.matches || location.hash) curtain.remove();
  else curtain.addEventListener('animationend', e => { if(e.animationName==='open')curtain.remove(); });

  // One animation frame for all currently visible scroll effects.
  const scene=$('.stage'), hero=$('#home'), scenes=all('[data-parallax]');
  const anchors=all('a[href^="#"]',nav).map(link=>({link,section:$(link.hash)}));
  const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(items=>{
    for(const {target,isIntersecting} of items) if(isIntersecting){
      target.classList.add('seen');
      reveal.unobserve(target);
    }
  },{rootMargin:'0px 0px -5% 0px'}) : null;
  let active=null, requested=false;
  function paint(){
    requested=false;
    const h=innerHeight, y=scrollY, heroHeight=hero.offsetHeight;
    const next=anchors.reduce((last,entry)=>entry.section.getBoundingClientRect().top<=Math.min(h*.36,245)?entry:last,null);
    const boxes=scenes.map(img=>img.parentElement.getBoundingClientRect());
    mast.classList.toggle('solid',y>45);
    if(next!==active){
      active?.link.removeAttribute('aria-current');
      next?.link.setAttribute('aria-current','location');
      active=next;
    }
    if(motion.matches)return;
    if(y<heroHeight+40){
      scene.style.setProperty('--drift',Math.max(0,y)*.22+'px');
      scene.style.setProperty('--typeShift',-Math.max(0,y)*.108+'px');
    }
    boxes.forEach((rect,i)=>{
      if(rect.top<h && rect.bottom>0)scenes[i].style.setProperty('--offset',((h-rect.top)/(h+rect.height)-.5)*11+'%');
    });
  }
  function queue(){ if(!requested){requested=true;requestAnimationFrame(paint);} }
  function setMotion(){
    const enable=!motion.matches && !!reveal;
    document.documentElement.classList.toggle('motion',enable);
    for(const el of all('[data-reveal]')){
      if(enable && !el.classList.contains('seen'))reveal.observe(el);
      else if(!enable){el.classList.add('seen');reveal?.unobserve(el);}
    }
    if(!enable){
      scene.style.removeProperty('--drift');
      scene.style.removeProperty('--typeShift');
      curtain.remove();
    }
    queue();
  }
  motion.addEventListener('change',setMotion);
  setMotion();
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  window.addEventListener('pageshow',queue);
  all('.magnet').forEach(button=>{
    button.addEventListener('pointermove',ev=>{
      if(!fine.matches||motion.matches||ev.pointerType!=='mouse')return;
      const r=button.getBoundingClientRect();
      button.style.setProperty('--mx',clamp((ev.clientX-r.left-r.width/2)*.12,-6,6)+'px');
      button.style.setProperty('--my',clamp((ev.clientY-r.top-r.height/2)*.16,-4,4)+'px');
    });
    button.addEventListener('pointerleave',()=>{button.style.removeProperty('--mx');button.style.removeProperty('--my');});
  });
  all('.treatments details').forEach(item=>item.addEventListener('toggle',queue));

  // Native swipe and trackpad scrolling. Keyboard and buttons advance one photograph.
  const reel=$('.reel'), photos=all('.look'), meter=$('.track div');
  const previous=$('#prev'), next=$('#next');
  function updateReel(){
    const max=reel.scrollWidth-reel.clientWidth;
    const ratio=clamp(reel.clientWidth/reel.scrollWidth);
    meter.style.width=ratio*100+'%';
    meter.style.transform='translateX('+(100*clamp(reel.scrollLeft,0,max)/reel.clientWidth)+'%)';
    previous.disabled=reel.scrollLeft<=2;
    next.disabled=reel.scrollLeft>=max-2;
  }
  function turn(direction){
    const max=reel.scrollWidth-reel.clientWidth;
    const points=photos.map(el=>clamp(el.offsetLeft-photos[0].offsetLeft,0,max));
    const target=direction>0?points.find(n=>n>reel.scrollLeft+5)??max:points.reverse().find(n=>n<reel.scrollLeft-5)??0;
    reel.scrollTo({left:target,behavior:move()});
  }
  previous.onclick=()=>turn(-1);next.onclick=()=>turn(1);
  reel.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1);}
  };
  reel.addEventListener('scroll',updateReel,{passive:true});
  window.addEventListener('resize',updateReel);
  updateReel();

  const viewer=$('#viewer'), booking=$('#booking'), chosenLook=$('#look-choice');
  const treatments=all('.treatment').map(btn=>({
    id:btn.dataset.book, price:Number(btn.dataset.price), length:Number(btn.dataset.min),
    name:btn.firstElementChild.textContent
  }));
  function show(dialog) {
    openMenu(false);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  for(const d of [viewer,booking]){
    $('.close',d).onclick=()=>d.close();
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const rect=d.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close();
    });
  }
  let look=0;
  function showLook(index) {
    look=(index+photos.length)%photos.length;
    const photo=photos[look], src=$('img',photo), full=$('.full-photo');
    full.src=src.src;full.alt=src.alt;
    $('#look-title').textContent=$('b',photo).textContent;
    $('.body-text',viewer).textContent=photo.dataset.desc;
    const choice=treatments.find(t=>t.id===photo.dataset.choice);
    chosenLook.textContent='Boek '+choice.name.toLowerCase();
    chosenLook.onclick=()=>{viewer.close();startBooking(choice.id);};
    show(viewer);
  }
  all('[data-photo]').forEach(btn=>btn.onclick=()=>showLook(Number(btn.dataset.photo)));
  $('#earlier').onclick=()=>showLook(look-1);
  $('#later').onclick=()=>showLook(look+1);
  viewer.onkeydown=ev=>{
    if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();showLook(look+(ev.key==='ArrowLeft'?-1:1));}
  };
  let touchStart;
  $('.full-photo').addEventListener('touchstart',ev=>{touchStart=ev.touches[0].clientX;},{passive:true});
  $('.full-photo').addEventListener('touchend',ev=>{
    const distance=touchStart-ev.changedTouches[0].clientX;
    if(Math.abs(distance)>45)showLook(look+(distance>0?1:-1));
  },{passive:true});

  const compare=$('.comparison'), range=$('input',compare);
  range.addEventListener('input',()=>{
    const percent=Number(range.value);
    compare.style.setProperty('--pos',percent+'%');
    range.setAttribute('aria-valuetext',percent+' procent voor, '+(100-percent)+' procent na');
    $('.tag:not(.end)',compare).hidden=percent<25;
    $('.tag.end',compare).hidden=percent>75;
  });
  const reviews=all('#quotes figure'), tabs=all('.review-nav button');
  tabs.forEach((button,index)=>button.onclick=()=>{
    tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===index));reviews[i].hidden=i!==index;});
  });

  // Demo only. Times are local to the Amsterdam salon. No form data is collected or sent.
  const hourRanges=[null,null,[9,18],[9,18],[10,20],[10,20],[9,17]];
  const title=$('#appointment-title'), days=$('#days'), slots=$('#slots');
  const confirm=$('#reserve'), future=$('#new-month'), past=$('#last-month');
  const timeFormatter=(opts)=>new Intl.DateTimeFormat('nl-NL',{...opts,timeZone:'UTC'});
  const monthFormat=timeFormatter({month:'long',year:'numeric'});
  const dateFormat=timeFormatter({weekday:'long',month:'long',day:'numeric',year:'numeric'});
  const briefDate=timeFormatter({weekday:'short',day:'numeric',month:'short'});
  const amsterdam=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'});
  const nowInSalon=()=>{
    const p=Object.fromEntries(amsterdam.formatToParts(new Date()).map(o=>[o.type,Number(o.value)]));
    return {day:Date.UTC(p.year,p.month-1,p.day),minutes:p.hour*60+p.minute};
  };
  const makeDay=(month,day=1)=>Date.UTC(2000,month,day);
  const monthOf=d=>(new Date(d).getUTCFullYear()-2000)*12+new Date(d).getUTCMonth();
  const daySize=86400000;
  const timeLabel=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  let chosen=null, date=null, time=null, month=0, from=0, today;
  function times(day){
    const hours=hourRanges[new Date(day).getUTCDay()];
    if(!hours||day<today.day)return [];
    const result=[];
    for(let i=hours[0]*60;i+chosen.length<=hours[1]*60;i+=30){
      if(day===today.day&&i<=today.minutes+30)continue;
      if((Math.floor(day/daySize)+i/30)%4===0)continue;
      result.push(i);
    }
    return result;
  }
  function step(id,heading){
    for(const section of all('.book-in section'))section.hidden=section.id!==id;
    title.textContent=heading;
    show(booking);
    title.focus({preventScroll:true});
  }
  function addButton(host,label,onClick){
    const btn=document.createElement('button');
    btn.type='button';btn.textContent=label;btn.onclick=onClick;host.append(btn);return btn;
  }
  function renderSlots(){
    slots.replaceChildren();
    confirm.disabled=time===null;
    $('#slot-heading').textContent=date===null?'Tijdstip':'Tijdstip · '+briefDate.format(date);
    if(date===null){
      const label=document.createElement('p');label.textContent='Kies een datum om de tijden te zien.';slots.append(label);
      return;
    }
    times(date).forEach(m=>{
      const slot=addButton(slots,timeLabel(m),()=>{
        time=m;
        all('button',slots).forEach(b=>b.setAttribute('aria-pressed',String(b===slot)));
        confirm.disabled=false;
      });
      slot.setAttribute('aria-pressed',String(time===m));
    });
  }
  function renderCalendar(){
    days.replaceChildren();
    $('#period').textContent=monthFormat.format(makeDay(month));
    past.disabled=month<=from;future.disabled=month>=from+5;
    for(let d=makeDay(month);d<makeDay(month+1);d+=daySize){
      const day=new Date(d),num=day.getUTCDate();
      const btn=addButton(days,String(num),()=>{
        date=d;time=null;
        all('button',days).forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
        renderSlots();
      });
      btn.setAttribute('aria-label',dateFormat.format(d));
      btn.disabled=times(d).length===0;
      if(num===1)btn.style.gridColumnStart=String((day.getUTCDay()+6)%7+1);
      btn.setAttribute('aria-pressed',String(d===date));
    }
    renderSlots();
  }
  function shiftMonth(diff){
    month=clamp(month+diff,from,from+5);time=null;date=null;
    renderCalendar();
  }
  past.onclick=()=>shiftMonth(-1);
  future.onclick=()=>shiftMonth(1);
  function chooseTreatment(service){
    chosen=service;time=null;date=null;today=nowInSalon();
    let first=today.day;
    for(let i=0;i<8&&!times(first).length;i++)first+=daySize;
    from=monthOf(first);month=from;
    $('.chosen p').textContent=chosen.name+' · '+chosen.length+' min · € '+chosen.price;
    renderCalendar();
    step('schedule','Datum & tijd');
  }
  function startBooking(id){
    const service=treatments.find(t=>t.id===id);
    if(service)chooseTreatment(service);
    else step('pick','Afspraak maken');
  }
  for(const service of treatments){
    const option=addButton($('#options'),'',()=>chooseTreatment(service));
    for(const value of [service.name,service.length+' min','€ '+service.price]){
      const cell=document.createElement('span');cell.textContent=value;option.append(cell);
    }
  }
  all('[data-book]').forEach(btn=>btn.addEventListener('click',()=>startBooking(btn.dataset.book)));
  $('#change').onclick=()=>startBooking();
  $('#revise').onclick=()=>step('schedule','Datum & tijd');
  $('#done').onclick=()=>booking.close();
  confirm.onclick=()=>{
    today=nowInSalon();
    if(!chosen||date===null||time===null||!times(date).includes(time)){
      time=null;date=null;renderCalendar();return;
    }
    const list=$('#recap dl');list.replaceChildren();
    for(const [label,value] of [
      ['Behandeling',chosen.name],['Datum',dateFormat.format(date)],['Tijd',timeLabel(time)+' – '+timeLabel(time+chosen.length)],
      ['Duur',chosen.length+' minuten'],['Voorbeeldprijs','€ '+chosen.price]
    ]){
      const entry=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=label;dd.textContent=value;entry.append(dt,dd);list.append(entry);
    }
    step('recap','Demoafspraak');
  };
})();

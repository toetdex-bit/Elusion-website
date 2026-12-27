const $ = s=>document.querySelector(s)
const $$ = s=>[...document.querySelectorAll(s)]
const menus=[
  ['Uitgelicht','Highlights',[]],
  ['Vooraf','Starters',[
    ['Gỏi cuốn mix',20,'Zes verse lenterolletjes met garnaal, kip of een vegetarische vulling, met pindasaus.','Six fresh summer rolls with prawn, chicken or vegetarian fillings and peanut sauce.'],
    ['Gỏi cuốn tôm',8,'Twee lenterolletjes met garnaal, rijstnoedels, kruiden en pindasaus.','Two fresh rolls with prawns, rice noodles, herbs and peanut sauce.'],
    ['Gỏi cuốn thịt gà',7,'Twee verse lenterolletjes met kip, sla, rijstnoedels en pindasaus.','Two fresh rolls with chicken, lettuce, rice noodles and peanut sauce.'],
    ['Loempia’s met krab|Crab spring rolls',9,'Twee krokante loempia’s met sneeuwkrab.','Two crispy snow crab spring rolls.'],
    ['Hanoi chicken',8,'Twee gebakken loempia’s met kip.','Two fried chicken spring rolls.'],
    ['Loempiamix|Mixed spring rolls',21,'Zes gefrituurde loempia’s met krab, kip of een vegetarische vulling.','Six fried spring rolls with crab, chicken and vegetarian fillings.']
  ]],
  ['Phở','Phở',[
    ['Phở bò tái',17,'Rijstnoedelsoep met flinterdunne plakjes biefstuk.','Rice noodle soup with thin slices of steak.'],
    ['Phở bò tái lăn',19,'Gewokte biefstuk met knoflook, op z’n Hanois.','Steak stir-fried with garlic, Hanoi style.'],
    ['Phở bò sốt vang',20,'Gestoofd rundvlees met rode wijn, tomaat en kruiden.','Beef braised with red wine, tomato and spices.'],
    ['Phở chín',16,'Langzaam gegaarde runderborst met rijstnoedels.','Slow-cooked beef brisket with rice noodles.'],
    ['Phở gà',15,'Rijstnoedelsoep met kipfilet.','Rice noodle soup with chicken breast.'],
    ['Phở bò viên',17,'Met huisgemaakte rundergehaktballetjes.','With homemade beef meatballs.'],
    ['Phở tôm',18,'Rijstnoedelsoep met garnalen.','Rice noodle soup with prawns.'],
    ['Extra topping',3,'Kies uit biefstuk, runderborst, rundergehaktballetjes of kip.','Choose steak, brisket, beef meatballs or chicken.']
  ]],
  ['Bún','Bún',[
    ['Bún chả',26,'Gegrild buikspek en gehaktballetjes van varkensvlees met rijstnoedels, kruiden en ingelegde wortel.','Grilled pork belly and pork patties with rice noodles, fresh herbs and pickled carrot.'],
    ['Bún chả lá lốt',25,'Rundergehakt gegrild in betelblad met rijstnoedels en kruiden. Seizoensgerecht.','Minced beef grilled in betel leaves with rice noodles and herbs. Seasonal.'],
    ['Bún nem · krab|Bún nem · crab',24,'Vier gefrituurde krabloempia’s met noedels, groente en vissaus.','Four fried crab spring rolls with noodles, vegetables and fish sauce.'],
    ['Bún nem · kip|Bún nem · chicken',23,'Vier krokante kiploempia’s met noedels, groente en vissaus.','Four crispy chicken spring rolls with noodles, vegetables and fish sauce.'],
    ['Bún bò',20,'Noedelsalade met gewokte biefstuk, knoflook, pinda en bosui.','Noodle salad with stir-fried steak, garlic, peanuts and spring onion.'],
    ['Bún gà',18,'Noedelsalade met kip, verse kruiden, pinda en bosui.','Noodle salad with chicken, herbs, peanuts and spring onion.'],
    ['Bún tôm',20,'Noedelsalade met garnalen, verse kruiden, pinda en bosui.','Noodle salad with prawns, herbs, peanuts and spring onion.']
  ]],
  ['Rijst','Rice',[
    ['Rode curry|Red curry',20,'Gestoofd rundvlees in kokosmelk met wortel, aardappel, ui en rijst.','Beef in coconut milk with carrot, potato, onion and rice.'],
    ['Gele curry|Yellow curry',19,'Kip met verse gember, sjalot, knoflook, vissaus en rijst.','Chicken with ginger, shallot, garlic, fish sauce and rice.'],
    ['Thịt kho',20,'Gekaramelliseerd buikspek met gebakken ei, rijst, komkommer en sla.','Caramelised pork belly with a fried egg, rice, cucumber and lettuce.'],
    ['Gebakken rijst met rund|Beef fried rice',20,'Met wortel, mais, bosui, gebakken ei en krokante ui.','With carrot, corn, spring onion, fried egg and crispy onion.'],
    ['Gebakken rijst met kip|Chicken fried rice',18,'Met wortel, mais, bosui, gebakken ei en krokante ui.','With carrot, corn, spring onion, fried egg and crispy onion.'],
    ['Gebakken rijst met garnalen|Prawn fried rice',19,'Met wortel, mais, bosui, gebakken ei en krokante ui.','With carrot, corn, spring onion, fried egg and crispy onion.']
  ]],
  ['Vegetarisch','Vegetarian',[
    ['Vegetarische phở|Vegetarian phở',16,'Rijstnoedelsoep met tofu, shiitake, paksoi, peultjes, taugé en bosui.','Rice noodle soup with tofu, shiitake, pak choi, snow peas, bean sprouts and spring onion.'],
    ['Nem chay',7,'Twee krokante vegetarische loempia’s met pindasaus. Vier stuks voor € 12.','Two fried vegetarian spring rolls with peanut sauce. Four for €12.'],
    ['Gỏi cuốn chay',7,'Twee verse rolletjes met rijstnoedels, kruiden en pindasaus. Vier stuks voor € 12.','Two summer rolls with rice noodles, herbs and peanut sauce. Four for €12.'],
    ['Bún trộn',19,'Rijstnoedels met twee vegetarische loempia’s, kruiden, bosui en pinda’s. Kies pindasaus voor de vegetarische versie.','Rice noodles with two vegetable rolls, herbs, spring onion and peanuts. Choose peanut sauce for a vegetarian meal.'],
    ['Bánh mì',9,'Vietnamees stokbrood met krokante tofu, koriander, zoetzuur, chilisaus en mayonaise.','Vietnamese baguette with crispy tofu, coriander, pickles, chilli sauce and mayonnaise.'],
    ['Tofu in tomatensaus|Tofu in tomato sauce',18,'Met rijst, verse tomaat, sla, komkommer, bosui en taugé.','With rice, tomato, lettuce, cucumber, spring onion and bean sprouts.']
  ]],
  ['Dranken','Drinks',[
    ['Cà phê đen nóng',6.5,'Zwarte Vietnamese filterkoffie.','Black Vietnamese drip coffee.'],
    ['Cà phê nâu nóng',7.5,'Warme Vietnamese koffie met gecondenseerde melk.','Hot Vietnamese coffee with condensed milk.'],
    ['Cà phê đen đá',8,'Zwarte Vietnamese ijskoffie.','Black Vietnamese iced coffee.'],
    ['Cà phê nâu đá',9,'Vietnamese ijskoffie met gecondenseerde melk.','Vietnamese iced coffee with condensed milk.'],
    ['Thee|Tea',4,'Groene of zwarte thee, verse munt of gember.','Green tea, black tea, fresh mint or ginger.'],
    ['Fris, sap en water|Soft drinks, juice and water',4.5,'Cola Zero, Fanta, 7-Up, appel-, peren- of sinaasappelsap en water met of zonder prik.','Cola Zero, Fanta, 7-Up, apple, pear or orange juice and still or sparkling water.'],
    ['Saigon 333',5.5,'Vietnamees bier.','Vietnamese beer.'],
    ['Wijn|Wine',6.5,'Rode of witte wijn per glas. Een fles kost € 32.','Red or white wine by the glass. A bottle is €32.']
  ]]
]
menus[0][2]=[menus[1][2][0],menus[5][2][0],menus[3][2][0]]
let language=0, category=0
function drawItems(){
  $$('#categories button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===category)))
  $('#items').classList.toggle('feature',category===0)
  $('#items').innerHTML=menus[category][2].map(d=>{
    const name=d[0].split('|')[language]||d[0].split('|')[0]
    const price=d[1].toLocaleString(language?'en-GB':'nl-NL',{minimumFractionDigits:Number.isInteger(d[1])?0:2})
    return '<article><div class="dishName"><h3>'+name+'</h3><strong>€ '+price+'</strong></div><p>'+d[language+2]+'</p></article>'
  }).join('')
}
function preview(){
  const n=$('#guests').value, hour=$('#hour').value
  $('.sample').textContent=language
    ? 'Example: '+n+(n==='1'?' guest':' guests')+' at '+hour
    : 'Voorbeeld: '+n+(n==='1'?' persoon':' personen')+' om '+hour
}
for(const field of document.querySelectorAll(".choices select")) field.addEventListener("change", preview)
function render(){
  document.documentElement.lang=language?'en':'nl'
  document.title=language?'Hanoi Old Quarter · Restaurant demo by Elusion':'Hanoi Old Quarter · Restaurantdemo van Elusion'
  $$('[data-t]').forEach(el=>{
    el.dataset.nl??=el.textContent
    el.textContent=language?el.dataset.t:el.dataset.nl
  })
  $('#categories').innerHTML=menus.map(m=>'<button>'+m[language]+'</button>').join('')
  $$('#categories button').forEach((b,i)=>b.onclick=()=>{category=i;drawItems()})
  drawItems()
  preview()
}
$('.lang select').onchange=e=>{language=Number(e.target.value==='en');render()}
$('.lang select').value='nl'
render()
const toggle=$('.toggle')
function hideNav(){toggle.setAttribute('aria-expanded','false')}
toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideNav()})
document.addEventListener('click',e=>{
  if(!toggle.contains(e.target))hideNav()
  if(e.target.closest('[data-reserve]'))$('dialog').showModal()
  if(e.target.closest('.close, .dismiss'))e.target.closest('dialog').close()
  if(e.target.tagName==='DIALOG'){
    const r=e.target.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
  }
})

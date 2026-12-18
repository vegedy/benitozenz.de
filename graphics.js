const ink='#22231f',gray='#7d7e76',red='#c4391c',paper='#f8f6ee',hair='#bfc0b6'
const clamp=x=>Math.min(1,Math.max(0,x)), lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>(t=clamp(t),t*t*(3-2*t)), mix=(x,a,b)=>ease((x-a)/(b-a))
// Mehr Tempo in der Mitte, mit ruhigen Endpunkten beim Vor- und Zurückscrollen.
function accelerate(t){
 t=clamp(t)
 return t*t/(t*t+(1-t)**2)
}
// Nur die Illustrationen dürfen kurz über ihre Zielgröße hinausgehen.
const settle=t=>1+(t-1)**2*(2.15*t-1)
function pen(){
 let svg=''
 const add=s=>svg+=s, g=(op=1,t='')=>add('<g opacity="'+clamp(op)+'" transform="'+t+'">'),end=()=>add('</g>')
 const text=(x,y,v,size=20,c='',anchor='middle')=>add('<text x="'+x+'" y="'+y+'" class="'+c+'" text-anchor="'+anchor+'" font-size="'+size+'">'+v+'</text>')
 const path=(d,c=ink,w=1,o=1,dash='')=>add('<path d="'+d+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>')
 const line=(x,y,a,b,...k)=>path('M'+x+' '+y+'L'+a+' '+b,...k)
 const node=(x,y,r=4,c=ink,f=paper)=>add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+c+'" />')
 const rect=(x,y,w,h,r=0,c=hair,f='none',dash='')=>add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+c+'" fill="'+f+'" stroke-dasharray="'+(dash||'none')+'"/>')
 function model(x,y,angle){
  g(1,'translate('+x+' '+y+')')
  for(let i=0;i<16;i++) add('<ellipse rx="87" ry="48" transform="rotate('+(i*11.25+angle)+')" stroke="'+ink+'" fill="none" opacity=".7"/>')
  node(0,0,45,paper);text(0,9,'LLM',26);end()
 }
 // Jede Sprachzeile bildet eine oder zwei Kurven. Die Endpunkte benachbarter
 // Abschnitte treffen sich exakt, sobald die Verteilung vollständig ist.
 function waveform(t,fold){
  for(let j=0;j<4;j++){
   const y=-45+j*30,c=j%2?ink:red,write=mix(t,.12*j,.6+.12*j)
   if(fold<1){
    g(1-mix(fold,0,.45))
    node(24,y,3,c,c)
    line(36,y,36+(j===3?39:60)*write,y,c,2,write)
    line(36,y+8,36+44*write,y+8,gray,1,write)
    end()
   }
   const count=j%2?16:8
   let d=''
   for(let k=0;k<16;k++){
    const x=-114+4*k+(j%2)*23,h=2+10*Math.sin(k*.7+j+t*3)**2
    if(!fold){line(x,y-h,x,y+h,c,2);continue}
    const curve=[5,3,2,0][j]-Math.floor(k/count)
    const color=curve===5?red:j%2?ink:'color-mix(in srgb,'+ink+' '+fold*100+'%,'+red+')'
    // Fertige Teilstücke pro Kurve zu einem einzigen SVG-Pfad verbinden.
    if(fold<1||k%count===0)d=''
    for(let n=0;n<=8;n++){
     const u=n/8,a=-46+92*((k%count)+u)/count
     const b=8-(23+4*curve)*Math.exp(-.5*(a/(22-3*curve))**2)
     d+=(d?'L':'M')+lerp(x,a,fold)+' '+lerp(y+(2*u-1)*h,b,fold)
    }
    if(fold<1||(k+1)%count===0)path(d,color,2-fold)
   }
  }
 }
 function papers(p){
  const fold=mix(p,33.85,36.15),bars=mix(p,38,40),house=mix(p,42,44)
  // Das Protokoll wird zum vorderen Blatt des gemeinsamen Papierstapels.
  g(fold)
  for(let j=2;j>0;j--)rect(-63+7*j,-74-5*j,126,153,3,gray,paper)
  end()
  rect(8-71*fold,-72-2*fold,106+20*fold,144+9*fold,5-2*fold,gray,paper)
  g(mix(fold,.55,1))
  line(-46,-52,33,-52,ink,3)
  for(let j=0;j<4;j++)line(-46,23+j*12,j===3?14:44,23+j*12,gray)
  end()
  if(bars<1){
   g(1-bars)
   waveform(mix(p,30.1,35.9),fold)
   end()
  }
  if(bars>0){
   // Jeder Balken verengt sich zu einer Kante von Dach, Wänden oder Tür.
   const edges=[[-25,8,-25,-14],[-25,-14,0,-33],[-5,8,-5,-7],[-5,-7,5,-7],[5,8,5,-7],[25,-14,0,-33],[25,8,25,-14]]
   g(bars)
   edges.forEach(([a,b,c,d],j)=>{
    const x=-46+j*13,y=7-bars*[13,29,18,37,23,42,33][j]
    const corners=[[x,7,a,b],[x,y,c,d],[x+8,y,c,d],[x+8,7,a,b]]
    const outline=corners.map(([x,y,u,v])=>lerp(x,u,house)+' '+lerp(y,v,house))
    path('M'+outline.join('L')+'Z',j===5?red:ink,1+.5*house)
   })
   line(-25,8,25,8,ink,1.5,house)
   end()
  }
  const scan=-69+144*mix(p,35,47)
  line(-71,scan,70,scan,red,2,fold)
 }
 function rings(p){
  const split=mix(p,49.9,52.1),distance=31-6*mix(p,46.1,51.9)
  const grow=3*mix(p,50.1,55.9)
  for(let k=-1;k<=1;k++){
   g(k?1:split)
   for(let j=0;j<10;j++){
    const r=lerp(47+Math.floor(j/2)*2.3,17+j*(k?2.4:4)+grow,split)
    g(j%2?split:1)
    node(k*lerp(distance,49,split),(k?6:-13)*split,r,j===0?red:ink,'none')
    end()
   }
   end()
  }
 }
 function sketch(i,t,p){
  if(i===0){
   for(let j=0;j<4;j++){g(1,'rotate('+j*90+')');path('M-65 -43V-65H-43',gray,2);end()}
   g(1,'translate(0 '+(6-10*t)+')');path('M0 -50L47 -24V27L0 53L-47 27V-24Z M-47 -24L0 2L47 -24M0 2V53',ink,2)
   path('M0 -50V0M-47 27L0 0L47 27',red,1.3,1,'4 4');end()
  }else if(i===1){
   for(let j=0;j<73;j++){let a=j*2.4,r=Math.sqrt(j)*8.6;node(1.35*r*Math.sin(a),r*Math.cos(a),2.3,j<8?red:gray,j<8?red:paper)}
   node(0,0,23+5*t,red,'none')
  }else if(i===2){
   papers(p)
  }else if(i===6){
   rings(p)
  }else{
   for(let j=0;j<13;j++){g(1,'rotate('+(-32+j*2+t*7)+')');path('M-100 0H-50L-25 -37L0 45L33 -60L56 0H100',j===6?red:ink,j===6?2:1);end()}
  }
 }
 return {add,g,end,text,path,line,node,rect,model,sketch,markup:()=>svg}
}

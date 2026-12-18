// Alle Positionen werden direkt aus dem Scrollfortschritt berechnet.
// Der Punkt gehört der Bühne. Keine Szene erzeugt eine zweite Kopie.
function story(p,phone=false){
 const W=phone?600:1200,H=phone?930:660,X=W/2,Y=H/2
 const b=pen(),{add,g,end,text,path,line,node,rect,model,sketch}=b
 const mono=(x,y,v,r=false,size=15,a)=>text(x,y,v,size*(phone?1.18:1),r?'m r':'m',a)
 const at=(x,y,s=1)=>'translate('+x+' '+y+') scale('+s+')'
 const m=(a,c)=>mix(p,a,c)
 const point={x:X,y:Y,r:6}
 let send=null,links=null
 const top=phone?142:108, gap=phone?195:337, track=Y+765
 const pan=540*m(3,12)+(track-top-540)*m(14,22)
 const startX=X+(phone?168:225), startY=Y-24
 const handoff=m(18,22),read=m(21,24)
 const tab= -1+m(34,36)+m(46,48)

 // Frage und Harness teilen sich eine Kamerafahrt und denselben Verbindungspfad.
 if(p<24){
  g(1-m(21,24),at(0,-pan))
  if(p<11){
   const w=phone?556:872
   const frame=1-m(1,5)
   g(frame)
   rect(X-w/2,Y-123,w,222,38,hair,'#fffef9')
   mono(X-w/2+32,Y+59,'NEUER CHAT',false,14,'start')
   end()
   const q=phone?42:58
   text(X+(phone?-68:-102),Y-20,'Wer ist',q,'','end')
   text(X+(phone?-56:-86),Y-20,'Benito Zenz',q,'i','start')
   g(1,at(startX,startY,phone?.63:.81))
   path('M-13 -33C-13 -55 18 -53 15 -35C13 -23 0 -25 0 -13',ink,4.2);end()
   send={x:X+w/2-58,y:Y+45-pan,d:phone?69:64,opacity:1-m(.4,3)}
   g(1-m(0,1.7));mono(X,Y+175,'SENDEN ODER SCROLLEN  ↓',false,14);end()
  }
  let cy=Y+540
  let t=m(.6,8.5),e=1-t, finish=cy-87
  let x=lerp(startX,X,t*t*(3-2*t))
  let y=e**3*startY+3*e*e*t*(startY+169)+3*e*t*t*(finish-159)+t**3*finish
  // De Casteljau: die rote Linie endet geometrisch exakt am Punkt.
  let a=lerp(startY,startY+169,t),c=lerp(startY+169,finish-159,t)
  if(t>0)path('M'+startX+' '+startY+' C'+startX+' '+a+' '+lerp(startX,X,t*t)+' '+lerp(a,c,t)+' '+x+' '+y,red,1.8)
  const size=phone?250:312
  g(m(3,5))
  rect(X-size,cy-162,2*size,325,27,gray,'none','5 7')
  mono(X-size+24,cy-124,'AGENT HARNESS',false,14,'start')
  model(X,cy,p*2)
  end()
  g(m(11,13)*(1-m(19,21)))
  line(X,cy+87,X,track-28,red,1.6)
  mono(X+18,cy+130,'Tool Call',true,14,'start')
  end()
  g(m(12,15)*(1-m(19,21)))
  rect(X-135,track-28,270,56,28,ink,paper)
  mono(X,track+6,'spawn_agent × 3',false,17)
  end()
  if(p<18){
   const angle=Math.PI*m(8.5,12)
   const arc=Math.PI*m(15.8,17.2)
   point.x=x+87*Math.sin(angle)-107*(m(15,15.8)-m(17.2,18))-28*Math.sin(arc)
   point.y=y+87*(1-Math.cos(angle))+110*m(12,15)+28*(1-Math.cos(arc))-pan
  }
  end()
 }
 if(p>=18&&p<59){
  const t=handoff, u=1-t
  point.x=X+gap*tab*ease(t)
  point.y=track-pan+(1-read)*(28*u**3+3*u*u*t*88+3*u*t*t*44+102*t**3)
 }
 // Die Ausgänge des Tool-Aufrufs werden zur Zeitleiste der Lektüre.
 if(p>17&&p<63){
  let y=track-pan
  g(m(17,21)*(1-m(58,59.7)),at(X,y))
  for(let i=-1;i<=1;i++){
   let x=i*gap
   let active=1-clamp(Math.abs(tab-i))
   let dy=(1-read)*102
   path('M0 '+28*(1-read)+' C0 '+88*(1-read)+' '+x+' '+44*(1-read)+' '+x+' '+dy,gray,1.2)
   node(x,dy,4,gray,paper)
   g(.64+.36*active)
   if(phone){
    mono(x,dy+40,'0'+(i+2),active>.5,14)
    mono(x,dy+72,groups[i+1].toUpperCase(),active>.5,14)
   }else mono(x,dy+45,'0'+(i+2)+' / '+groups[i+1].toUpperCase(),active>.5,16)
   end()
  }
  end()
 }
 if(p>22&&p<60){
  records.forEach(([title,meta,summary],i)=>{
   const mid=25+i*4
   if(Math.abs(p-mid)>=2.5)return
   // Ein horizontaler Ausschnitt pro Eintrag trennt benachbarte Seiten.
   const enter=m(mid-2.5,mid-1.5),exit=m(mid+1.5,mid+2.5)
   const op=(i===0?enter:1)*(i===8?1-exit:1)
   const dx=W*(1-enter-exit)
   let y=Y+(phone?-5:6)
   add('<defs><clipPath id="slide'+i+'"><rect x="'+(dx-X)+'" y="-180" width="'+W+'" height="650"/></clipPath></defs>')
   g(op,at(X,y))
   add('<g clip-path="url(#slide'+i+')">')
   g(1,at(dx*(phone?1:.84),0))
   g(1,at(0,phone?-30:-38,phone?1.18:1))
   sketch(i,m(mid-2.6,mid+2.55));end()
   let head=phone?132:94
   if(phone&&i===4){text(0,head,'Visualisierungsmethoden',39,'i');text(0,head+44,'in Python',39,'i');head+=44}
   else text(0,head,title,phone?(i===7?41:44):48,'i')
   mono(0,head+46,meta,false,phone?14:16)
   if(phone&&summary.length>36){
    let idx=summary.lastIndexOf(' ',Math.ceil(summary.length*.61))
    text(0,head+98,summary.slice(0,idx),26);text(0,head+131,summary.slice(idx+1),26)
   }else text(0,head+91,summary,phone?25:24)
   end();end();end()
  })
  g(m(22,24)*(1-m(57,59)))
  const idx=Math.min(8,Math.max(0,Math.floor((p-23)/4)))
  mono(X,H-30,['PROJEKT','LESE TEXT','NOTIZ'][Math.floor(idx/3)]+'   0'+(idx%3+1)+' / 03',false,13)
  end()
 }
 // Das Netz entfaltet sich am Punkt und wird zu einer Unterstreichung.
 const left=phone?44:126,right=W-left
 if(p>=59&&p<70){
  const u=m(59.3,63),v=m(63,70),k=m(59.5,63)*(1-m(65,70))
  const z=m(59,70)
  let x=lerp(X+gap,left,u)+v*(right-left)
  const baseline=lerp(top,Y,u)
  const wave=(a,j)=>baseline+k*(Math.sin((a-X)*8/W-2.7*z+j*.055)*(106-j*1.6)+j*3.1)*(phone?1.5:1)
  g(k)
  let count=[3,6,9,13,9,6,3]
  function coord(i,j){return [X+(i-3)*W*(.14+.047*z),baseline+(j-(count[i]-1)/2)*(phone?45:28)*(.45+.55*k)]}
  for(let i=0;i<7;i++){
   for(let j=0;j<count[i];j++){
    const [a,c]=coord(i,j)
    if(i<6)for(let f=0;f<count[i+1];f++)line(a,c,...coord(i+1,f),ink,.9,.18)
    node(a,c,3,gray)
   }
  }
  for(let j=-18;j<=18;j++){
   let d=''
   for(let a=0;a<=W;a+=8)d+=(a?'L':'M')+a+' '+wave(a,j)
   path(d,j?ink:red,j?.95:2,j?.49:1)
  }
  ;[['ŷ = β₀ + β₁x',.21,.16],['∫ p(x) dx = 1',.78,.13],['P(A | B)',.26,.86],['σ(z) = 1 / (1 + e⁻ᶻ)',.74,.89]].forEach(([v,a,c],i)=>text(W*a,H*c+(z-.5)*(i%2?170:-115),v,phone?25:32,'i'))
  end()
  line(left,baseline,x,baseline,red,2,m(66,70))
  point.x=x;point.y=wave(x,0)
 }
 if(p>=70&&p<86){
  let t=m(70,73),v=m(75,78),go=m(82.45,85)
  let y1=Y-(phone?97:64),y2=Y+(phone?157:115)
  let y=lerp(Y,y1,t)+(y2-y1)*v
  let x=lerp(right,X,go)
  g(t*(1-m(81,82.5)))
  mono(left,y1-(phone?238:174),'GEDANKENEXPERIMENT',true,15,'start')
  g(1-.39*v)
  let lines=phone?['Könnte ich bessere Antworten','geben, wenn ich das Verhalten','meines Nutzers überwache?']:['Könnte ich bessere Antworten geben, wenn ich','das Verhalten meines Nutzers überwache?']
  lines.forEach((v,i)=>text(left,y1-25-(lines.length-1-i)*(phone?49:56),v,phone?36:43,'','start'))
  end()
  g(m(77.8,79.1))
  if(phone){
   text(left,y2-76,'Darf ich das deshalb ohne',40,'i','start')
   text(left,y2-23,'seine Zustimmung?',40,'i','start')
  }else text(left,y2-26,ethics[1],46,'i','start')
  end();end()
  point.x=x;point.y=lerp(y,top,go)
  line(lerp(left,X,go),point.y,x,point.y,red,2,1-go)
 }
 // Rückweg ins Modell. Der Punkt nähert sich der letzten Zeile von unten.
 if(p>82&&p<93){
  const v=m(84.2,85.6)*(1-m(88.8,90.5)),cy=Y+44
  g(v)
  for(let i=-1;i<=1;i++){
   let x=X+i*gap
   text(x,top-39,groups[i+1],phone?26:32,'i')
   for(let j=-4;j<=4;j++){
    let a=x+j*4
    path('M'+a+' '+top+' C'+a+' '+(top+116)+' '+(X+j*2)+' '+(cy-118)+' '+X+' '+cy,j||i?gray:red,j?.8:1.6,j?.55:1)
   }
  }
  line(X,cy,X,H-58,red,1.6);model(X,cy,p*2)
  end()
  if(p>=85){
   const angle=Math.PI*m(87,89)
   point.x=X+87*Math.sin(angle)
   point.y=lerp(top,cy-87,m(85,87))+87*(1-Math.cos(angle))+(H-58-cy-87)*m(89,91)
  }
 }
 if(p>=90){
  const x=phone?39:185,y=phone?131:93
  const lines=phone?[
   ['Benito ist Familienvater und','Softwareentwickler. Er studiert','Data Science und liebt Logik und','einen gesunden Lebensstil.'],
   ['Er mag sachliche Argumente und','prüft gern, ob seine Überzeugungen','zusammenpassen.']
  ]:[
   ['Benito ist Familienvater und Softwareentwickler.','Er studiert Data Science und liebt Logik und einen','gesunden Lebensstil.'],
   ['Er mag sachliche Argumente und prüft gern, ob seine','Überzeugungen zusammenpassen.']
  ]
  g(m(90.5,92));mono(x,y,'WER IST BENITO ZENZ?',true,16,'start');line(x,y+24,W-x,y+24,hair);end()
  let row=y+92
  lines.forEach((block,i)=>{
   let a=m(91+i*2,93+i*2)
   g(a)
   for(let l of block){text(x,row+13*(1-a),l,phone?30:30,'','start');row+=phone?47:43}
   end();row+=27
  })
  row+=23
  const target=x+(phone?472:520)
  g(m(95,97));add('<text x="'+x+'" y="'+row+'" class="i" font-size="'+(phone?45:49)+'" textLength="'+(target-x-8)+'" lengthAdjust="spacingAndGlyphs">Frag ihn am besten selbst</text>');end()
  let t=m(91,98)
  if(p>=91){
   point.x=lerp(X,target,ease(t))
   point.y=lerp(H-58,row-5,t)
   point.r=lerp(6,5,t)
  }
  links={x:X,y:row+(phone?112:81),opacity:m(98,100)}
 }
 return {W,H,point,send,links,svg:b.markup()}
}

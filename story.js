// Alle Positionen werden direkt aus dem Scrollfortschritt berechnet.
// Der Punkt gehört der Bühne. Keine Szene erzeugt eine zweite Kopie.
function story(p,phone=false){
 const W=phone?600:1200,H=phone?930:660,X=W/2,Y=H/2
 const b=pen(),{add,g,end,text,path,line,node,rect,model,sketch}=b
 const mono=(x,y,v,r=false,size=15,a)=>text(x,y,v,size*(phone?1.18:1),r?'m r':'m',a)
 const at=(x,y,s=1)=>'translate('+x+' '+y+') scale('+s+')'
 const m=(a,c)=>accelerate((p-a)/(c-a))
 const point={x:X,y:Y,r:6}
 let send=null,links=null
 const top=phone?142:108, gap=phone?195:337, track=Y+765
 const pan=540*m(2,10)+(track-top-540)*m(14,22)
 const startX=X+(phone?168:225), startY=Y-24
 const handoff=m(18,22),read=m(20.6,23.8)
 const tab= -1+m(34,36)+m(46,48)

 // Frage und Harness teilen sich eine Kamerafahrt und denselben Verbindungspfad.
 if(p<24){
  g(1-m(21,24),at(0,-pan))
  if(p<11){
   g(1-m(6,10))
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
   end()
  }
  let cy=Y+540
  let t=m(.15,8.5),e=1-t, finish=cy-87
  let x=lerp(startX,X,t*t*(3-2*t))
  let y=e**3*startY+3*e*e*t*(startY+169)+3*e*t*t*(finish-159)+t**3*finish
  // De Casteljau: die rote Linie endet geometrisch exakt am Punkt.
  let a=lerp(startY,startY+169,t),c=lerp(startY+169,finish-159,t)
  if(t>0)path('M'+startX+' '+startY+' C'+startX+' '+a+' '+lerp(startX,X,t*t)+' '+lerp(a,c,t)+' '+x+' '+y,red,1.8)
  const size=phone?250:312
  const zoom=.94+.06*settle(m(3,6))
  g(m(3,5),at(X*(1-zoom),cy*(1-zoom),zoom))
  rect(X-size,cy-162,2*size,325,27,gray,'none','5 7')
  mono(X-size+24,cy-124,'AGENT HARNESS',false,14,'start')
  line(X,cy-87,X,cy+87,red,1.8,m(8,10))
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
   // Eine Wegstrecke für beide Geraden und den Halbkreis, ohne Halt an den Tangenten.
   const perimeter=214+28*Math.PI,distance=perimeter*m(15,18)
   const arc=clamp((distance-107)/(28*Math.PI))*Math.PI
   point.x=x-Math.min(distance,107,perimeter-distance)-28*Math.sin(arc)
   point.y=y+(track-28-finish)*m(8.5,15)+28*(1-Math.cos(arc))-pan
   if(p>=8.5&&p<=15)point.modelY=cy-pan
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
   const label=groups[i+1].toUpperCase()
   g(.64+.36*active)
   add('<g style="--active:'+active*100+'%">')
   if(phone){
    mono(x,dy+40,'0'+(i+2),true,14)
    mono(x,dy+72,label,true,14)
   }else mono(x,dy+45,'0'+(i+2)+' / '+label,true,16)
   end()
   end()
  }
  end()
 }
 if(p>22&&p<60){
  // Zusammenhängende Illustrationen teilen sich eine Bühne. Nur an den
  // Gruppengrenzen fährt die gesamte Illustration ein oder aus.
  for(const [first,last] of [[0,0],[1,1],[2,5],[6,7],[8,8]]){
   const start=25+first*4,finish=25+last*4
   if(p<=start-2.65||p>=finish+2.65)continue
   const enter=m(start-2.65,start-1.35),exit=m(finish+1.35,finish+2.65)
   const size=.76+.24*settle(mix(p,start-2.7,start-.9))-.12*exit
   const dx=W*.36*(1-enter-exit)
   g(enter*(1-exit),at(X+dx,Y+(phone?-35:-32)+16*(1-enter),size*(phone?1.18:1)))
   sketch(first,mix(p,start-2.9,start+2.9),p)
   end()
  }
  const idx=Math.min(8,Math.max(0,Math.floor((p-23)/4)))
  if(p>=23&&p<59){
   const i=idx,[title,meta,summary]=records[i],mid=25+i*4
   const reveal=m(mid-2,mid-1.35),exit=m(mid+1.35,mid+2)
   const visible=m(23,23.5)*(1-m(58.5,59))
   g(visible*(.76+.24*(reveal-exit)),at(X,Y+(phone?-5:6)+5*(1-reveal-exit)))
   let head=phone?132:94
   if(phone&&i===4){text(0,head,'Visualisierungsmethoden',39,'i');text(0,head+44,'in Python',39,'i');head+=44}
   else text(0,head,title,phone?(i===7?41:44):48,'i')
   g(reveal*(1-exit),at(0,12*(1-reveal-exit)))
   if(meta)mono(0,head+46,meta,false,phone?14:16)
   if(phone&&summary?.length>36){
    let idx=summary.lastIndexOf(' ',Math.ceil(summary.length*.61))
    text(0,head+98,summary.slice(0,idx),26);text(0,head+131,summary.slice(idx+1),26)
   }else if(summary)text(0,head+91,summary,phone?25:24)
   end();end()
  }
  g(m(22,24)*(1-m(57,59)))
  mono(X,H-30,['PROJEKT','LESE TEXT','NOTIZ'][Math.floor(idx/3)]+'   0'+(idx%3+1)+' / 03',false,13)
  end()
 }
 // Das Netz entfaltet sich am Punkt und wird zu einer Unterstreichung.
 const left=phone?44:126,right=W-left
 if(p>=59&&p<70){
  const u=m(59.3,63),v=m(63,70),k=m(59.5,63)*(1-m(65,70))
  const z=mix(p,59,70)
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
  g(1-.39*v,at(0,20*(1-t)))
  let lines=phone?['Könnte ich bessere Antworten','geben, wenn ich das Verhalten','meines Nutzers überwache?']:['Könnte ich bessere Antworten geben, wenn ich','das Verhalten meines Nutzers überwache?']
  lines.forEach((v,i)=>text(left,y1-25-(lines.length-1-i)*(phone?49:56),v,phone?36:43,'','start'))
  end()
  const answer=m(76.8,78.8)
  g(answer,at(0,18*(1-answer)))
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
   point.x=X
   point.y=lerp(top,H-58,m(85,91))
   point.modelY=cy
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
  g(m(89.9,92));mono(x,y,'WER IST BENITO ZENZ?',true,16,'start');line(x,y+24,W-x,y+24,hair);end()
  let row=y+92
  lines.forEach((block,i)=>{
   let a=m(91+i*1.65,92.65+i*1.65)
   g(a)
   for(let l of block){text(x,row+13*(1-a),l,phone?30:30,'','start');row+=phone?47:43}
   end();row+=27
  })
  row+=23
  const target=x+(phone?472:520)
  const prompt=m(94.6,96.4)
  g(prompt,at(0,16*(1-prompt)));add('<text x="'+x+'" y="'+row+'" class="i" font-size="'+(phone?45:49)+'" textLength="'+(target-x-8)+'" lengthAdjust="spacingAndGlyphs">Frag ihn am besten selbst</text>');end()
  const t=m(91,96.7)
  if(p>=91){
   point.x=lerp(X,target,t*t)
   // Ein einziger kleiner Sprung, auch beim Rückwärtsscrollen an derselben Stelle.
   const bounce=clamp((p-96.7)/.7)
   point.landed=t===1
   point.y=lerp(H-58,row-5,t)-6*Math.sin(Math.PI*bounce)**2
   point.r=lerp(6,5,t)
  }
  const reveal=[0,1,2].map(i=>m(97.9+i*.5,98.65+i*.5))
  links={x:X,y:row+(phone?112:81),opacity:reveal[0]>0?1:0,reveal}
 }
 return {W,H,point,send,links,svg:b.markup()}
}

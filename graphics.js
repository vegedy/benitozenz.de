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
 function sketch(i,t){
  if(i===0){
   for(let j=0;j<4;j++){g(1,'rotate('+j*90+')');path('M-65 -43V-65H-43',gray,2);end()}
   g(1,'translate(0 '+(6-10*t)+')');path('M0 -50L47 -24V27L0 53L-47 27V-24Z M-47 -24L0 2L47 -24M0 2V53',ink,2)
   path('M0 -50V0M-47 27L0 0L47 27',red,1.3,1,'4 4');end()
  }else if(i===1){
   for(let j=0;j<73;j++){let a=j*2.4,r=Math.sqrt(j)*8.6;node(1.35*r*Math.sin(a),r*Math.cos(a),2.3,j<8?red:gray,j<8?red:paper)}
   node(0,0,23+5*t,red,'none')
  }else if(i===2){
   // Zwei Stimmen werden zeilenweise zum Protokoll.
   rect(8,-72,106,144,5,gray,paper)
   for(let j=0;j<4;j++){
    const y=-45+j*30,c=j%2?ink:red,write=mix(t,.12*j,.6+.12*j)
    for(let k=0;k<16;k++){
     const x=-114+4*k+(j%2)*23,h=2+10*Math.sin(k*.7+j+t*3)**2
     line(x,y-h,x,y+h,c,2)
    }
    node(24,y,3,c,c)
    line(36,y,36+(j===3?39:60)*write,y,c,2,write)
    line(36,y+8,36+44*write,y+8,gray,1,write)
   }
  }else if(i<=5){
   for(let j=2;j>=0;j--)rect(-63+7*j,-74-5*j,126,153,3,gray,paper)
   line(-46,-52,33,-52,ink,3)
   for(let j=0;j<4;j++)line(-46,23+j*12,j===3?14:44,23+j*12,gray)
   if(i===3)for(let k=0;k<6;k++){let d='';for(let x=-46;x<=46;x++)d+=(d?'L':'M')+x+' '+(8-(23+4*k)*Math.exp(-.5*(x/(22-3*k))**2));path(d,k===5?red:ink)}
   if(i===4)for(let j=0;j<7;j++)rect(-46+j*13,7-[13,29,18,37,23,42,33][j],8,[13,29,18,37,23,42,33][j],0,j===5?red:ink)
   if(i===5)path('M-25 8V-14L0 -33L25 -14V8Z M-5 8V-7H5V8',ink,1.5)
   line(-71,-69+t*144,70,-69+t*144,red,2)
  }else if(i===6){
   for(let j=-1;j<=1;j+=2)for(let n=0;n<5;n++)node(j*(31-6*t),0,47+n*2.3,n===0?red:ink,'none')
  }else if(i===7){
   for(let k=0;k<3;k++)for(let j=0;j<10;j++)node((k-1)*49,Math.abs(k-1)*19-13,17+j*(k===1?4:2.4)+3*t,j===0?red:ink,'none')
  }else{
   for(let j=0;j<13;j++){g(1,'rotate('+(-32+j*2+t*7)+')');path('M-100 0H-50L-25 -37L0 45L33 -60L56 0H100',j===6?red:ink,j===6?2:1);end()}
  }
 }
 return {add,g,end,text,path,line,node,rect,model,sketch,markup:()=>svg}
}

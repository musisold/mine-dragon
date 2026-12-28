// ANIMATIONS DES CALCULS : des tas de pièces qui se rassemblent, s'en vont, forment un rectangle ou se partagent.
// animer(boite, x, signe, y, {v: vitesse, sous: [élément sous lequel poser le tas x, idem y]}) rend la durée en ms.
function animer(box,x,o,y,opt){
  opt=opt||{};const v=opt.v||1,W=box.clientWidth||300,dizaines=(o==="+"||o==="-"),r=o==="+"?x+y:o==="-"?x-y:o==="x"?x*y:x/y;
  const jeton=box.dataset.run=String(Math.random()),apres=(ms,f)=>setTimeout(()=>{if(box.isConnected&&box.dataset.run===jeton)f()},ms/v);
  box.innerHTML="";box.className="anim";box.style.setProperty("--v",1/v+"s");
  const met=(cls,X,Y,t)=>{const e=document.createElement(t===undefined?"i":"b");e.className=cls;if(t!==undefined)e.textContent=t;e.style.transform=`translate(${X}px,${Y}px)`;box.appendChild(e);return e};
  const va=(e,X,Y)=>{e.style.transform=`translate(${X}px,${Y}px)`};
  const montre=(l,t0,pas)=>l.forEach((e,i)=>apres(t0+i*pas,()=>e.classList.add("vu")));
  const etiq=(t,X,Y,t0,cls)=>{const e=met("etiq "+(cls||""),X-30,Y,t);apres(t0,()=>e.classList.add("vu"));return e};
  let fin;
  if(dizaines){
    const max=o==="+"?r:x,un=n=>n<10?Math.min(n,5):Math.ceil(n/10)*5.6,s=max>40?Math.min(10,Math.floor((W-40)/26)):max>20?Math.min(13,Math.floor((W-24)/16)):Math.min(24,Math.floor((W-26)/Math.max(un(max),o==="+"?un(x)+un(y):0))),G=Math.round(s*.6),P=max>40?5:max>20?3:4,TOP=26;
    const pos=i=>{const p=Math.floor(i/10),k=i%10;return[(p%P)*(5*s+G)+(k%5)*s,Math.floor(p/P)*(2*s+G)+Math.floor(k/5)*s]};
    const larg=n=>Math.max(...Array.from({length:n},(_,i)=>pos(i)[0]))+s,haut=n=>Math.max(...Array.from({length:n},(_,i)=>pos(i)[1]))+s;
    box.style.setProperty("--s",s-1+"px");
    const cadre=(p,X,Y,t0)=>{const q=pos(p*10),e=met("dix",X+q[0]-3,Y+q[1]-3);e.style.width=5*s+5+"px";e.style.height=2*s+5+"px";apres(t0,()=>e.classList.add("vu"));return e};
    if(o==="+"){
      const M=Math.max(x,y),m=Math.min(x,y),gauche=x>=y,wM=larg(M),wm=larg(m),serre=wM+wm+16>W; // trop large : le petit tas se pose dessous
      const c=e=>{if(!e)return null;const a=e.getBoundingClientRect(),b=box.getBoundingClientRect();return a.left+a.width/2-b.left};
      const S0=opt.sous||[],cx=c(S0[0])||W*.28,cy=c(S0[1])||W*.72,w1=gauche?wM:wm,w2=gauche?wm:wM;
      let x1=Math.max(0,Math.min(W-w1,cx-w1/2)),x2=Math.max(x1+w1+16,cy-w2/2);if(x2+w2>W){x2=W-w2;x1=Math.max(0,Math.min(x1,x2-w1-16))}
      let xM=gauche?x1:x2,xm=gauche?x2:x1,yM=TOP,ym=TOP;if(serre){xM=(W-wM)/2;xm=(W-wm)/2;ym=TOP+haut(M)+30}
      const wR=larg(r),xF=(W-wR)/2,A=[],B=[];box.style.height=TOP+Math.max(haut(r),haut(M),ym-TOP+haut(m))+6+"px";
      for(let i=0;i<M;i++){const q=pos(i);A.push(met("pc a",xM+q[0],yM+q[1]))}
      for(let i=0;i<m;i++){const q=pos(i);B.push(met("pc b",xm+q[0],ym+q[1]))}
      const pas=t=>Math.min(30,420/t),t1=gauche?0:550,t2=gauche?550:0;montre(A,t1,pas(M));montre(B,t2,pas(m));
      const lM=etiq(M,xM+wM/2,0,t1),lm=etiq(m,xm+wm/2,ym-TOP,t2),cad=[];for(let p=0;p<Math.floor(M/10);p++)cad.push(cadre(p,xM,yM,t1+450));
      const manque=(10-M%10)%10,passe=manque>0&&manque<m; // on complète d'abord la dizaine
      const bouge=(de,a)=>{for(let i=de;i<a;i++){const q=pos(M+i);va(B[i],xF+q[0],TOP+q[1])}};
      apres(1250,()=>{lM.classList.remove("vu");lm.classList.remove("vu");A.forEach((e,i)=>{const q=pos(i);va(e,xF+q[0],TOP+q[1])});cad.forEach((e,p)=>{const q=pos(p*10);va(e,xF+q[0]-3,TOP+q[1]-3)});bouge(0,passe?manque:m)});
      let t=1250;if(passe){t=2050;apres(t,()=>bouge(manque,m))}
      for(let p=Math.floor(M/10);p<Math.floor(r/10);p++)cadre(p,xF,TOP,(p===Math.floor(M/10)?1250:t)+500);
      etiq(r,W/2,0,t+550,"res");fin=t+1500;
    }else{
      const X=(W-larg(x))/2,A=[],cad=[];box.style.height=TOP+haut(x)+6+"px";
      for(let i=0;i<x;i++){const q=pos(i);A.push(met("pc a",X+q[0],TOP+q[1]))}
      montre(A,0,Math.min(25,450/x));for(let p=0;p<Math.floor(x/10);p++)cad.push(cadre(p,X,TOP,450));
      const l=etiq(x,W/2,0,0),u=x%10,passe=u>0&&u<y,part=(de,a,t0)=>{for(let i=de;i<a;i++)apres(t0+(i-de)*70,()=>{const e=A[x-1-i],q=pos(x-1-i);e.classList.add("parti");va(e,X+q[0]+8,TOP+q[1]+34);const p=Math.floor((x-1-i)/10);if(cad[p])cad[p].classList.remove("vu")})};
      let t=950;part(0,passe?u:y,t);t+=(passe?u:y)*70+250;if(passe){t+=250;part(u,y,t);t+=(y-u)*70+250}
      apres(t,()=>l.classList.remove("vu"));etiq(r,W/2,0,t+100,"res");fin=t+1000;
    }
  }else{
    // x fois y : x groupes de y. x divisé par y : y groupes de r. Le grand côté est toujours à l'horizontale.
    const g=o==="x"?x:y,n=o==="x"?y:r,col=g>=n,C=col?g:n,L=col?n:g,E=12,s=Math.min(20,Math.floor((W-60-(col?(g-1)*E:0))/C)),TOP=26,ec=t=>(col?[t*E,0]:[0,t*E]);
    box.style.setProperty("--s",s-1+"px");const wT=C*s,hT=L*s,ex=col?(g-1)*E:0,ey=col?0:(g-1)*E,X=(W-wT)/2,Y=TOP;
    box.style.height=TOP+hT+ey+8+"px";const pcs=[];
    for(let k=0;k<g;k++)for(let i=0;i<n;i++){const[cx,cy]=col?[k,i]:[i,k],q=ec(k),un=[X+cx*s,Y+cy*s],sep=[X-ex/2+cx*s+q[0],Y+cy*s+q[1]];pcs.push({k,un,sep,e:met("pc "+(k%2?"b":"a"),...(o==="x"?sep:un))})}
    const bord=(X0,Y0,w,h,t0)=>{const e=met("dix",X0-3,Y0-3);e.style.width=w+5+"px";e.style.height=h+5+"px";apres(t0,()=>e.classList.add("vu"));return e};
    if(o==="x"){
      const p=Math.min(450,1500/g);pcs.forEach(q=>apres(q.k*p,()=>q.e.classList.add("vu")));let t=g*p+350;
      apres(t,()=>pcs.forEach(q=>va(q.e,...q.un)));bord(X,Y,wT,hT,t+500);
      etiq(C,W/2,0,t+500);etiq(L,X-18,Y+hT/2-13,t+500);etiq("= "+r,X+wT+26,Y+hT/2-13,t+950,"res");fin=t+2000;
    }else{
      pcs.forEach(q=>apres(0,()=>q.e.classList.add("vu")));const b=bord(X,Y,wT,hT,250),l=etiq(x,W/2,0,100);
      for(let k=1;k<g;k++){const c=met("coupe",...(col?[X+k*s-2,Y-5]:[X-5,Y+k*s-2]));c.style[col?"height":"width"]=(col?hT:wT)+10+"px";c.style[col?"width":"height"]="3px";apres(900+k*120,()=>c.classList.add("vu"));apres(1350+g*120,()=>c.classList.remove("vu"))}
      const t=1350+g*120;apres(t,()=>{b.classList.remove("vu");l.classList.remove("vu");pcs.forEach(q=>va(q.e,...q.sep))});
      for(let k=0;k<g;k++)etiq(r,col?X-ex/2+k*(s+E)+s/2:X+wT+18,col?0:Y+k*(s+E)+s/2-13,t+550,"res mini");fin=t+1700;
    }
  }
  return fin/v;
}

// Grands nombres : plaques de 100, barres de 10, unités. 10 unités deviennent une barre, 10 barres une plaque (et l'inverse pour enlever).
function animerBlocs(box,x,o,y,opt){
  const v=(opt&&opt.v)||1,jeton=box.dataset.run=String(Math.random()),apres=(ms,f)=>setTimeout(()=>{if(box.isConnected&&box.dataset.run===jeton)f()},ms/v);
  const ch=n=>[Math.floor(n/100),Math.floor(n/10)%10,n%10],r=o==="+"?x+y:x-y,A=ch(x),B=ch(y),cl=["pl","ba","un"];
  // une rangée : c = [plaques, barres, unités] ; moins = combien s'en vont ; neuf = combien viennent d'être échangées ; groupe = colonne où entourer 10 pièces
  const rang=(c,k)=>{k=k||{};return`<div class="rang">${c.map((n,i)=>`<span class="col">${Array.from({length:n},(_,j)=>`<i class="${cl[i]} ${k.coul||(k.deux&&j>=k.deux[i]?"b":"a")}${k.moins&&j>=n-k.moins[i]?" part":""}${(k.neuf&&j>=n-k.neuf[i])||(k.groupe===i&&j<10)?" neuf":""}"></i>`).join("")}</span>`).join("")}</div>`};
  const dit=(t,h)=>{box.innerHTML=`<div class="tot">${t}</div>${h}`};box.className="blocs";box.style.height="";let t=0;const pas=(d,f)=>{apres(t,f);t+=d};
  if(o==="+"){
    let c=A.map((n,i)=>n+B[i]);pas(1400,()=>dit(`${x} + ${y}`,rang(A,{coul:"a"})+rang(B,{coul:"b"})));
    {const d=c.slice();pas(1100,()=>dit("On rassemble",rang(d,{deux:A})))}
    for(const i of[2,1])if(c[i]>=10){const d=c.slice(),nom=i===2?"10 unités = 1 dizaine":"10 dizaines = 1 centaine";pas(1100,()=>dit(nom,rang(d,{groupe:i})));c=c.slice();c[i]-=10;c[i-1]++;const e=c.slice(),ne=[0,0,0];ne[i-1]=1;pas(900,()=>dit(nom,rang(e,{neuf:ne})))}
    const f=c;pas(1000,()=>dit(`<b>${r}</b>`,rang(f)));
  }else{
    let c=A.slice();pas(1100,()=>dit(`${x}`,rang(A)));
    const casse=i=>{if(c[i-1]===0&&i===2)casse(1);c=c.slice();c[i-1]--;c[i]+=10;const e=c.slice(),ne=[0,0,0];ne[i]=10;pas(1100,()=>dit(i===2?"1 dizaine = 10 unités":"1 centaine = 10 dizaines",rang(e,{neuf:ne})))};
    if(c[2]<B[2])casse(2);if(c[1]<B[1])casse(1);
    const d=c.slice();pas(1500,()=>dit(`On enlève ${y}`,rang(d,{moins:B})));const f=c.map((n,i)=>n-B[i]);pas(1000,()=>dit(`<b>${r}</b>`,rang(f)));
  }
  return t/v;
}

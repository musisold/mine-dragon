{
const A=document.getElementById("app"),$=s=>A.querySelector(s),$$=s=>[].slice.call(A.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),al=t=>t[Math.floor(Math.random()*t.length)],ent=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const jour=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const ecart=(a,b)=>Math.round((Date.UTC(...b.split("-").map((x,i)=>i==1?x-1:+x))-Date.UTC(...a.split("-").map((x,i)=>i==1?x-1:+x)))/864e5);
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- Sauvegarde : téléphone + base en ligne ---------- */
const CLE="mine-dragon-joueurs";let J={},S=null,ses=null,ecran="",tour=0;
try{J=JSON.parse(localStorage.getItem(CLE))||{}}catch(e){}
const net={db:null,pret:false,etat:"attente",sale:{},occupe:false,t:0};
function valide(d){return!!d&&d.v>=1&&typeof d.id==="string"&&/^j[a-z0-9]+$/.test(d.id)&&typeof d.nom==="string"&&typeof d.rev==="number"}
function neuf(nom){return{v:1,id:"j"+Date.now().toString(36)+ent(100,999),nom,rev:0,exp:0,or:0,gem:{},os:{},drag:{nom:"",peau:"emeraude",acc:[]},ach:["emeraude"],cof:0,sansOs:0,
 jours:{},fl:{n:0,best:0,der:"",bou:2},f:{},pas:{l:0,run:0,rate:0,n:0,ok:0,p:{}},rap:{l:0,run:0,rate:0,n:0,ok:0,p:{}},mots:{jn:0,jok:0,kn:0,kok:0,vn:0,vok:0,vus:{},der:[],apo:false},
 opt:{sou:true,mul:false,div:false,apo:"auto",son:true,lim:2.5,vrai:true,mots:true},prog:{},mes:[],cal:"20",age:0,ecl:0,bons:[],rec:clone(RECOMPENSES)}}
// COMPATIBILITÉ : une partie d'une ancienne version reçoit les champs qui lui manquent ; rien de ce qu'elle contient n'est effacé.
// Règles : ne jamais renommer un champ, un calcul ("7+2") ou un objet ; seulement en ajouter dans neuf(). Sinon, convertir ici.
const objet=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const complete=(d,b)=>{Object.keys(b).forEach(k=>{if(d[k]===undefined||d[k]===null||objet(b[k])!==objet(d[k]))d[k]=clone(b[k]);else if(objet(b[k]))complete(d[k],b[k])});return d};
const migre=d=>complete(clone(d),neuf(d.nom));
Object.keys(J).forEach(i=>{if(valide(J[i]))J[i]=migre(J[i]);else delete J[i]});
const local=()=>{try{localStorage.setItem(CLE,JSON.stringify(J))}catch(e){}};
function sauve(){S.rev++;S.up=Date.now();J[S.id]=S;local();net.sale[S.id]=1;clearTimeout(net.t);net.t=setTimeout(pousse,2000)}
async function pousse(){
  if(!net.pret||net.occupe)return;const id=Object.keys(net.sale)[0];if(!id)return;
  net.occupe=true;delete net.sale[id];let ok=true;
  try{await net.db.doc("joueurs/"+id).set(clone(J[id]));net.etat="ok";copie(id)}catch(e){ok=false;net.sale[id]=1;net.etat="erreur"}
  net.occupe=false;if(Object.keys(net.sale).length)net.t=setTimeout(pousse,ok?500:15000);
}
// une copie de secours en ligne par jour de la semaine
const copies={};function copie(id){const j=jour();if(copies[id]===j||net.db.sansCopies)return;copies[id]=j;net.db.doc((net.db.copies||"joueurs/"+id+"/copies/")+(net.db.copies?id+"-":"")+new Date().getDay()).set(clone(J[id])).catch(()=>{delete copies[id]})}
addEventListener("pagehide",pousse);document.addEventListener("visibilitychange",()=>{if(document.hidden)pousse()});
function recu(snap){
  let change=false;
  snap.docs.forEach(x=>{const d=x.data();if(!valide(d))return;const l=J[d.id];
    if(!l||d.rev>l.rev){if(ses&&S&&S.id===d.id)return;J[d.id]=migre(d);if(S&&S.id===d.id)S=J[d.id];change=true}});
  if(!snap.metadata.fromCache){const r={};snap.docs.forEach(x=>r[x.id]=(x.data()||{}).rev||0);
    if(!net.pret){net.pret=true;net.etat="ok";Object.keys(J).forEach(i=>{if(!(i in r)||J[i].rev>r[i])net.sale[i]=1});pousse()}
    change=change||ecran==="joueurs"}
  if(change){local();if(ecran==="joueurs"&&!$("#nom"))joueurs();else if(ecran==="joueurs"&&Object.keys(J).length&&!$("#nom").value)joueurs();else if(ecran==="maison")maison()}
}
const cap=n=>window.claude&&window.claude.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
let voix=null;cap("tts").then(v=>{voix=v});
setTimeout(()=>{if(net.etat==="attente"){net.etat="local";if(ecran==="joueurs")joueurs()}},10000);
const brancher=()=>cap("db").then(db=>{if(!db){net.etat="local";if(ecran==="joueurs")joueurs();return}net.db=db;
  db.collection("joueurs").onSnapshot(recu,()=>{net.pret=false;net.etat="erreur";if(ecran==="joueurs")joueurs()})});
brancher();

/* ---------- Son et voix ---------- */
let ac;function bip(notes,type){if(S&&!S.opt.son)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();
  notes.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.22)})}catch(e){}}
const sons={ok:()=>bip([150,520,780],"triangle"),non:()=>bip([300,260]),tic:()=>bip([440]),fete:()=>bip([523,659,784,1047,1319])};
const voixNav=()=>{try{return speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang))[0]}catch(e){return null}};
const parle=()=>!!(typeof VOIX!=="undefined"||voix||window.speechSynthesis);
let lecteur=null;
async function dis(t){
  if(typeof VOIX!=="undefined"&&VOIX[t]){lecteur=lecteur||new Audio();try{lecteur.pause();lecteur.src=VOIX[t];await lecteur.play();return true}catch(e){if(e&&e.name==="AbortError")return true}}
  if(voix)try{await voix.speak(t,{language:"fr",rate:.85});return true}catch(e){if(e&&/viewer_stopped|replaced|cancel/i.test(e.code||""))return true}
  if(!window.speechSynthesis)return false;
  return new Promise(ok=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=voixNav();if(v)u.voice=v;u.lang=v?v.lang.replace("_","-"):"fr-FR";u.rate=.8;
    const g=setTimeout(()=>ok(false),4000);u.onstart=()=>{clearTimeout(g);ok(true)};u.onerror=e=>{clearTimeout(g);ok(e.error==="interrupted"||e.error==="canceled")};speechSynthesis.speak(u)}catch(e){ok(false)}})}

/* ---------- Calculs : répétition espacée ---------- */
// Façon Anki. S.f[calcul] = [vus, justes, prochaine révision, intervalle en jours, facilité, dernière note, ms]
// note 0 = faux (revient tout de suite), 1 = juste mais réfléchi (revient vite), 2 = par cœur (revient de moins en moins).
const MIN=6e4,JOURMS=864e5;
const lire=k=>{const m=k.match(/(\d+)(\D)(\d+)/);return{a:+m[1],o:m[2],b:+m[3]}};
const rep=k=>{const{a,o,b}=lire(k);return o==="+"?a+b:o==="-"?a-b:o==="x"?a*b:a/b};
const SIG={"+":"+","-":"−","x":"×",":":"÷"};
const petit=()=>S.cal==="20",NV=()=>NIVEAUX[S.cal]||NIVEAUX[20];
function etapes(){return(ETAPES_PAR[S.cal]||ETAPES).filter(e=>(S.opt.sou||e.id.indexOf("sou"))&&(e.id!=="mul"||S.opt.mul)&&(e.id!=="div"||S.opt.div))}
const boite=k=>{const f=S.f[k];return!f?-1:f[5]===0?0:f[5]===1?(f[3]>=1?2:1):f[3]>=1?3:2}; // 3 = su par cœur
const solide=k=>boite(k)>=2||(S.f[k]&&S.f[k][1]>=3);
const nbCoeur=()=>Object.keys(S.f).filter(k=>boite(k)===3).length;
// Une étape est franchie quand 60 % des calculs sont solides, ou tout de suite si 8 calculs variés sont presque tous rapides, ou si les 4 premiers le sont tous. Elle le reste.
const vusDe=e=>e.f.filter(k=>boite(k)>=0),aise=(e,min)=>{const v=vusDe(e);return v.length>=min&&v.filter(k=>boite(k)===3).length>=v.length*.85};
const vif=e=>aise(e,1)&&vusDe(e).every(k=>boite(k)===3);
const franchie=e=>S.prog[e.id]>=1||(vif(e)&&vusDe(e).length>=4)||e.f.filter(solide).length>=e.f.length*.6||aise(e,8);
function ouvertes(){const r=[];const t=etapes();for(const e of t){r.push(e);if(e.id!=="mul"&&e.id!=="div"&&!franchie(e))break}
  t.forEach(e=>{if((e.id==="mul"||e.id==="div")&&r.indexOf(e)<0)r.push(e)});return r}
// La paroi des dizaines s'ouvre quand 90 % des calculs jusqu'à 20 sont sus par cœur (ou si le parent l'ouvre), puis reste ouverte.
const partCoeur=()=>{const l=[].concat(...etapes().filter(e=>e.id!=="mul"&&e.id!=="div").map(e=>e.f));return l.filter(k=>boite(k)===3).length/l.length};
const paroiOuverte=()=>petit()&&(S.opt.par===true||partCoeur()>=.9);
let recents=[];
// Progrès total : un morceau par étape, le dernier pour « tout ≤ 20 par cœur ». S.prog garde le meilleur niveau atteint, la barre ne recule donc jamais.
function progres(){
  const t=etapes().filter(e=>e.id!=="mul"&&e.id!=="div"),P=S.prog,v=[];let libre=true;
  const garde=(id,x)=>{P[id]=Math.max(P[id]||0,x);v.push(P[id]);if(P[id]<1)libre=false};
  t.forEach(e=>{if(!libre){v.push(0);return}const but=e.f.length*.6;let n=0;e.f.forEach(k=>{const b=boite(k);n+=solide(k)?1:b===1?.6:b===0?.25:0});garde(e.id,franchie(e)?1:Math.min(.95,Math.max(n/but,vif(e)?vusDe(e).length/4:aise(e,1)?vusDe(e).length/8:0)))});
  if(libre)garde(petit()?"coeur":"coeur"+S.cal,paroiOuverte()||partCoeur()>=.9?1:Math.min(.95,partCoeur()/.9));else v.push(0);
  const i=v.findIndex(x=>x<1);return{v,niv:i<0?v.length:i+1}}
const barreHtml=(g,mini)=>`<div class="prog${mini?" mini":""}" role="img" aria-label="Niveau ${g.niv} sur ${g.v.length}">${mini?"":`<b class="nv">${g.niv}</b>`}<div class="seg">${g.v.map((x,i)=>`<i class="${i===g.niv-1?"ici":""}"><u style="width:${Math.round(x*100)}%"></u></i>`).join("")}</div>${mini?"":`<span>${couronne}</span>`}</div>`;
const couronne=`<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M4 9l8 7 8-13 8 13 8-7-4 20H8z" fill="#ffc021" stroke="#c98500" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="20" r="3" fill="#e0243f"/></svg>`;
// Ordre : ce qui est à revoir, puis du nouveau. Un calcul su par cœur ne revient pas avant sa date, sauf s'il ne reste rien d'autre.
function choisir(facile){
  const n=Date.now(),o=ouvertes(),tous=[].concat(...o.map(e=>e.f)),t=tous.filter(k=>recents.indexOf(k)<0);
  const app=t.filter(k=>boite(k)>=0&&boite(k)<2),pr=app.filter(k=>S.f[k][2]<=n),su=t.filter(k=>boite(k)>=2),du=su.filter(k=>S.f[k][2]<=n).sort((x,y)=>S.f[x][2]-S.f[y][2]).slice(0,6);
  const enCours=tous.filter(k=>boite(k)>=0&&boite(k)<2).length,ne=o.filter(e=>e.f.some(k=>boite(k)<0&&recents.indexOf(k)<0)),der=o.filter(e=>e.id!=="mul"&&e.id!=="div").pop();
  const vieux=()=>al(su.slice().sort((x,y)=>S.f[x][0]-S.f[y][0]||S.f[x][2]-S.f[y][2]).slice(0,5)); // les moins souvent vus
  // Nouveau calcul : surtout dans la dernière étape ouverte ; du plus simple au plus dur, ou directement plus dur si tout va vite
  const nouveau=simple=>{const av=o[o.indexOf(der)-1],e=ne.indexOf(der)>=0&&Math.random()<(av&&vif(av)?.92:.65)?der:al(ne),c=e.f.filter(k=>boite(k)<0&&recents.indexOf(k)<0).sort((x,y)=>rep(x)-rep(y));
    if(simple||!aise(e,3))return c[ent(0,Math.min(simple?2:5,c.length-1))];return c[ent(Math.floor(c.length*.4),c.length-1)]};
  let k;const x=Math.random();
  if(facile)k=du.length?al(du):ne.length&&(!su.length||enCours<3)?nouveau(true):su.length?vieux():al(t);
  else if(pr.length&&(x<.6||!ne.length))k=al(pr);
  else if(du.length&&(x<.8||!ne.length))k=al(du);
  else if(ne.length&&enCours<6)k=nouveau();
  else if(app.length)k=app.sort((a,b)=>S.f[a][2]-S.f[b][2])[0];
  else k=ne.length?nouveau():su.length?vieux():al(t);
  recents.push(k);while(recents.length>8)recents.shift();return k}
// Mesures pour l'adulte : [calcul, ms avant le premier toucher, réponse donnée, 1 si clavier, minute]. Les 600 dernières premières réponses.
function mesurer(k,ms,v){S.mes.push([k,Math.round(ms/10)*10,v,S.opt.clav===true?1:0,Math.floor(Date.now()/6e4)]);if(S.mes.length>600)S.mes.splice(0,S.mes.length-600)}
const mediane=l=>{const t=l.slice().sort((a,b)=>a-b),n=t.length;return n?n%2?t[(n-1)/2]:(t[n/2-1]+t[n/2])/2:0};
const sec=x=>(x/1000).toFixed(1).replace(".",",")+" s";
function tempsHtml(){
  const cl=S.opt.clav===true?1:0,ici=[].concat(...(ETAPES_PAR[S.cal]||ETAPES).map(e=>e.f)),M=S.mes.filter(m=>m[1]<60000&&m[3]===cl&&ici.indexOf(m[0])>=0),B=M.filter(m=>m[2]===rep(m[0])),L=S.opt.lim*1000;
  const fz=petit()?1:S.cal==="100"?2:3;if(B.length<5)return`<h2>Temps de réponse</h2><p class="note">Les temps s'afficheront après quelques calculs.</p>`;
  const lb=x=>String(x*fz).replace(".",","),bd=[0,1,1.5,2,2.5,3,4,6,10],bornes=bd.map((x,i)=>i<8?[x*fz*1000,bd[i+1]*fz*1000,lb(x)+"–"+lb(bd[i+1])]:[x*fz*1000,1e9,lb(x)+" +"]).map(b=>({t:b[2],vite:b[1]<=L,n:B.filter(m=>m[1]>=b[0]&&m[1]<b[1]).length})),mx=Math.max(...bornes.map(b=>b.n));
  const F=M.filter(m=>m[2]!==rep(m[0]));
  return`<h2>Temps de réponse</h2><p>Temps habituel : <b>${sec(mediane(B.map(m=>m[1])))}</b> pour une bonne réponse${F.length>2?`, ${sec(mediane(F.map(m=>m[1])))} pour une erreur`:""}. Du premier coup : ${Math.round(B.length/M.length*100)} % sur ${M.length} calculs.</p>
  <div class="tps">${bornes.map(b=>`<div><span>${b.t} s</span><i><u class="${b.vite?"vite":""}" style="width:${b.n/mx*100}%"></u></i><b>${b.n}</b></div>`).join("")}</div><p class="note">${petit()?"En vert : compté « par cœur ». Deux bosses séparées montrent où finit le par cœur et où commence le calcul.":"En vert : compté « rapide »."}</p>
  ${etapes().map(e=>{const x=B.filter(m=>e.f.indexOf(m[0])>=0).map(m=>m[1]);return x.length<3?"":`<div class="lig"><span>${e.nom}</span><span>${sec(mediane(x))}</span></div>`}).join("")}
  <button class="btn" id="cm">Copier les mesures</button><p class="note" id="cn">Sans prénom. À coller dans une conversation pour les faire analyser.</p>`}
const mesuresTexte=()=>"Mesures La mine du dragon ; limite "+S.opt.lim+" s\ncalcul;ms;réponse;juste;clavier;date\n"+S.mes.map(m=>{const d=new Date(m[4]*6e4);return[m[0],m[1],m[2],m[2]===rep(m[0])?1:0,m[3],jour(d)+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")].join(";")}).join("\n");
function noter(k,ok,t1,t2){ // t1 = première touche, t2 = dernière touche
  const L=S.opt.lim*1000,coeur=ok&&t1<=L&&t2<=L+1200,f=S.f[k],n=Date.now();
  let [vus,js,,iv,fa]=f||[0,0,0,0,2.5];const av=boite(k);
  if(!ok){iv=0;fa=Math.max(1.3,fa-.2)}
  else if(coeur&&iv>=1&&f[2]>n){S.f[k]=[vus+1,js+1,f[2],iv,fa,2,Math.round(t1/100)*100];if(ses)ses.coeur++;return true}
  else if(coeur){iv=!f?2+Math.random()*2:iv<.5?(f[5]===2?1:.007):iv<1?1:iv<2?3:Math.min(180,iv*fa);if(f)fa=Math.min(2.8,fa+.05)}
  else{iv=iv>=1?Math.max(.5,iv*.4):.003;fa=Math.max(1.3,fa-.1)}
  S.f[k]=[vus+1,js+(ok?1:0),n+Math.round(iv*JOURMS),Math.round(iv*1000)/1000,Math.round(fa*100)/100,ok?(coeur?2:1):0,Math.round(t1/100)*100];
  if(coeur&&ses)ses.coeur++;if(boite(k)>av&&ok&&ses)ses.plus++;return coeur}

/* ---------- Écrans ---------- */
const peut=(n,f)=>{const e=$("#"+n);if(e)e.addEventListener("click",f)};
// Touche retour du téléphone : 0 = joueurs, 1 = accueil, 2 = jeu, trésors, cadeaux, adultes, 3 = au-dessus de l'espace adulte
const NIV={joueurs:0,maison:1};let niv=0,cur=0,enRoute=0;
function cale(){if(enRoute)return;try{while(cur<niv)history.pushState({d:++cur},"");
  if(cur>niv){const n=niv-cur;cur=niv;enRoute=setTimeout(()=>{enRoute=0;cale()},700);history.go(n)}}catch(e){}}
try{history.scrollRestoration="manual";history.replaceState({d:0},"")}catch(e){}
addEventListener("popstate",e=>{const d=(e.state&&e.state.d)||0;
  if(enRoute){clearTimeout(enRoute);enRoute=0;cur=d;cale();return}
  cur=d;
  if(ecran==="jeu"&&ses&&!$("#oui")){if($("#q").style.pointerEvents!=="none")quitter();cale();return}
  ses=null;if(d>=2&&S)parent();else if(d===1&&S)maison();else{S=null;joueurs()}});
function pose(nom,h,n){ecran=nom;tour++;niv=n!==undefined?n:nom in NIV?NIV[nom]:2;cale();A.innerHTML=h;scrollTo(0,0)}
const fl=()=>{const f=S.fl;if(!f.der)return 0;const m=ecart(f.der,jour())-1;return m>f.bou?Math.max(1,Math.floor(f.n/2)):f.n};
const auj=()=>S.jours[jour()]||(S.jours[jour()]={s:0,q:0,ok:0,e:0});
const drag=(st)=>dragon(st===undefined?stade(S.exp):st,S.drag.peau,S.drag.acc);

function joueurs(creer){
  const l=Object.keys(J).map(i=>J[i]).sort((a,b)=>(b.up||0)-(a.up||0)),att=net.etat==="attente"&&!l.length;
  pose("joueurs",`<div class="scene respire">${decor}<div class="drag" style="width:170px;height:160px">${dragon(l.length?2:0,"emeraude",l.length?["casque"]:[])}</div></div><div class="corps"><h1>La mine du dragon</h1>
  ${att?`<p>Je cherche les joueurs déjà enregistrés…</p>`:l.length&&!creer?`<p>Qui part creuser ?</p>${l.map(p=>`<button class="gros" data-j="${esc(p.id)}">${esc(p.nom)}</button>`).join("")}<button class="btn" id="aj">Ajouter un enfant</button><button class="btn" id="imp">${window.FAMILLE?FAMILLE.code()?"Changer de code secret":"Code secret":"Récupérer un joueur d'un autre téléphone"}</button>`
  :`<label for="nom">Ton prénom</label><input class="champ" id="nom" maxlength="14" autocomplete="off"><button class="gros" id="go">C'est parti !</button>${l.length?`<button class="btn" id="ret">Retour</button>`:`<button class="btn" id="imp">${window.FAMILLE?"J'ai un code secret":"J'ai déjà joué sur un autre téléphone"}</button>`}`}</div>`,creer&&l.length?1:0);
  $$("[data-j]").forEach(b=>b.onclick=()=>{S=J[b.dataset.j];sons.tic();maison()});
  peut("aj",()=>joueurs(true));peut("ret",()=>joueurs());peut("imp",importer);
  peut("go",()=>{const n=$("#nom").value.trim();if(!n){$("#nom").focus();return}demandeAge(n)});
}
function demandeAge(nom){
  pose("age",`<div class="corps nouv"><h1>Quel âge as-tu, ${esc(nom)} ?</h1><div class="ages">${[5,6,7,8,9,10,11,12].map(a=>`<button class="touche" data-a="${a}">${a}</button>`).join("")}<button class="touche large" data-a="13">13 et plus</button></div><button class="btn" id="r">Retour</button></div>`,1);
  $$("[data-a]").forEach(b=>b.onclick=()=>{sons.tic();demandeCalc(nom,+b.dataset.a)});peut("r",()=>joueurs(true))}
function demandeCalc(nom,age){
  const l=Object.keys(NIVEAUX),bon=l.filter(k=>age>=NIVEAUX[k].age).pop();
  pose("calculs",`<div class="corps nouv"><h1>Quels calculs veux-tu faire ?</h1>${l.map(k=>`<button class="gros niv ${k===bon?"":"doux"}" data-c="${k}"><b>${NIVEAUX[k].ex}</b><span>${NIVEAUX[k].nom}</span></button>`).join("")}<button class="btn" id="r">Retour</button></div>`,1);
  $$("[data-c]").forEach(b=>b.onclick=()=>{S=neuf(nom);S.age=age;S.cal=b.dataset.c;S.opt.lim=NV().lim;sauve();sons.tic();maison()});peut("r",()=>demandeAge(nom))}
function maison(){
  const dn=auj().e,e=dn?(dn-1)%3+1:0,st=stade(S.exp),gr=[150,190,220,245,260][st],tr=S.opt.modes===true;
  pose("maison",`<div class="scene respire grande">${decor}<div class="hud"><div class="pil flam" aria-label="Flamme : ${fl()} jours">${flamme}${fl()}</div><button class="pil qui" id="chg">${esc(S.nom)}</button><button class="pil fin" id="par" aria-label="Espace adulte, garder le doigt appuyé">${roue}</button></div>
  <div class="drag" style="width:min(${gr}px,72vw);height:min(${gr*.9}px,40vh)">${drag()}</div></div>
  <div class="corps simple">${S.exp?barreHtml(progres()):""}<button class="gros jouer" id="go">${pioche}Jouer</button>
  <div class="jour" aria-label="${e} coffre sur 3 aujourd'hui">${[0,1,2].map(i=>`<i class="${i<e?"on":""}">${coffre(i<e,i===2)}</i>`).join("")}</div>
  ${S.exp?`<div class="deux"><button class="btn tuile" id="tre">${gemme("#e0243f")}Trésors</button>${S.opt.vrai?`<button class="btn tuile" id="vra">${cadeau}Cadeaux</button>`:""}</div>`:""}
  ${tr&&S.exp?`<div class="trois"><button class="btn" data-m="c">Calculs</button><button class="btn" data-m="p" ${paroiOuverte()?"":"disabled"}>Paroi</button><button class="btn" data-m="m">Mots</button></div>`:""}</div>`);
  peut("go",()=>partir("x"));$$("[data-m]").forEach(b=>b.onclick=()=>partir(b.dataset.m));peut("tre",tresors);peut("vra",bons);peut("chg",()=>{S=null;joueurs()});
  const g=$("#par");let t;const lache=()=>clearTimeout(t);
  g.oncontextmenu=e=>e.preventDefault();g.onpointerdown=()=>{t=setTimeout(parent,900)};g.onpointerup=g.onpointerleave=lache;g.onclick=e=>{if(e.detail===0)parent();else if(ecran==="maison"&&!$("#ast")){const n=document.createElement("p");n.id="ast";n.className="note";n.textContent="Pour les adultes : garder le doigt appuyé sur la roue.";$(".corps").appendChild(n)}};
}

/* ---------- Expédition ---------- */
const PLANS={x:"FcjcpccKpF",c:"FcccFccccF",p:"pppppp",m:"jKjKjK"};
function partir(m){let plan=PLANS[m];if(m==="x"&&!S.exp)plan="FFjFpF";if(!paroiOuverte())plan=plan.replace(/p/g,S.exp?"c":"F");else if(!S.opt.par)S.opt.par=true;if(S.opt.mots===false&&m!=="m")plan=plan.replace(/[jK]/g,"c");ses={m,plan:plan.split(""),i:0,or:0,gem:[],plus:0,coeur:0,prem:0,rev:[],aide:false,av:progres()};sons.tic();question()}
let debut=0;
function question(){
  if(lecteur)lecteur.pause();
  if(ses.i>=ses.plan.length)return fin();
  pose("jeu",`<div class="top"><button class="x" id="x" aria-label="Arrêter">×</button><div class="chemin" aria-label="${ses.i} sur ${ses.plan.length}">${ses.plan.map((z,i)=>`<i class="${i<ses.i?"fait":i===ses.i?"ici":""}"></i>`).join("")}<b>${coffre(0)}</b></div></div>${barreHtml(progres(),true)}
  <div class="fosse"><div class="drag">${drag()}</div>${S.exp||1?pioche:""}<div class="bulle" id="bulle"></div><div class="roc">${rocher(ses.i+S.exp)}</div><div class="butin" id="butin"></div></div><section class="q" id="q"></section>`);
  peut("x",quitter);debut=Date.now();ses.aide=false;const t=ses.plan[ses.i];
  if(t==="p")qPas();else if(t==="j")(parle()?qJetons:qCoupe)();else if(t==="K")qCoupe();else qCalc(t==="F");
}
function quitter(){const q=$("#q"),av=[].slice.call(q.childNodes);if($("#oui")||q.style.pointerEvents==="none")return;q.innerHTML=`<div class="calc" style="font-size:28px;white-space:normal">On remonte ?</div><button class="gros" id="non">Je continue</button><button class="btn" id="oui">Je remonte</button>`;
  peut("non",()=>{q.innerHTML="";av.forEach(n=>q.appendChild(n))});peut("oui",()=>{ses=null;maison()})}
const bulle=t=>{const b=$("#bulle");if(b)b.textContent=t};
function gagne(prem,coeur,duree){ // le rocher casse toujours : juste du premier coup = un peu plus d'or
  const d=auj();d.q++;if(prem){d.ok++;ses.prem++}d.s+=Math.min(90,Math.round((Date.now()-debut)/1000));
  let g=prem?ent(2,4):2,gm=null;const r=Math.random();if(r<.1)gm=tireGemme();else if(r<.2)g+=8;if(coeur)g+=3;
  S.or+=g;ses.or+=g;if(gm){S.gem[gm[0]]=(S.gem[gm[0]]||0)+1;ses.gem.push(gm[0])}
  $("#butin").innerHTML=gm?gemme(gm[2]):coeur?coeurSvg:piece;const z=$(".chemin .ici");if(z)z.className="fait";bulle(coeur&&!gm?(petit()?"Par cœur !":"Rapide !"):gm?gm[1]+" !":prem?al(BRAVO):"On l'a eue ensemble !");
  $(".fosse").classList.add("casse");sons.ok();try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}
  ses.i++;sauve();const n=tour,base=gm?1900:1350,suite=()=>{if(n===tour&&ses)question()};$("#q").style.pointerEvents="none";setTimeout(suite,Math.max(base,duree||0));
  if(duree>base)setTimeout(()=>{if(n===tour&&$(".fosse"))A.addEventListener("click",suite,{once:true})},base); // toucher l'écran pour passer
}
function tireGemme(rare){const l=rare?GEMMES.slice(3):GEMMES;let r=Math.random()*l.reduce((s,g)=>s+g[3],0);for(const g of l){r-=g[3];if(r<=0)return g}return l[0]}

// Six réponses possibles, un seul toucher. Les pièges ressemblent à de vraies erreurs (à 1 ou 2 près, signe confondu, dizaine).
function reponses(bon,a,o,b){
  const melange=l=>l.sort(()=>Math.random()-.5);
  if((o==="+"||o==="-")&&Math.max(a,b,bon)>20&&ses&&!petit()){ // grands nombres : erreurs de dizaine, de centaine ou d'unité, avec souvent le même dernier chiffre
    const g=[a,b].every(x=>x%100===0)?100:[a,b].every(x=>x%10===0)?10:1,d=x=>[x,-x],gros=Math.max(a,b,bon)>=100;
    const loin=g===1?[...d(10),...d(20),...(gros?d(100):[])]:g===10?(gros?[...d(100),...d(50)]:[...d(20),...d(30)]):[...d(200),...d(300)],pres=g===1?[...d(1),...d(2)]:g===10?[...d(10),...d(20)]:[...d(100),...d(50)];
    const s=[bon],met=(l,n)=>{for(const x of melange(l.map(z=>bon+z)))if(n&&x>=0&&s.indexOf(x)<0){s.push(x);n--}};met(loin,3);met(pres,2);for(let k=1;s.length<6;k++)if(s.indexOf(bon+k*g)<0)s.push(bon+k*g);
    return s.sort((x,y)=>x-y)}
  const pieges=[bon+1,bon-1,bon+2,bon-2];if(o==="+")pieges.push(Math.abs(a-b));if(o==="-")pieges.push(a+b);if(o==="x")pieges.push(a+b,bon+b,bon-b);if(bon>=10)pieges.push(bon-10,bon+10);
  const s=[bon],l=pieges.filter(x=>x>=0&&x!==bon).sort(()=>Math.random()-.5);let k=3;
  while(s.length<6){const x=l.length?l.pop():bon+k++;if(s.indexOf(x)<0)s.push(x)}
  return s.sort((x,y)=>x-y)}
function saisie(sortie,bon,a,o,b,ok){
  if(S.opt.clav===true)return pave(sortie,ok);
  touches=null;const t0=Date.now(),d=document.createElement("div");d.className="clav choix";
  d.innerHTML=reponses(bon,a,o,b).map(n=>`<button class="touche" data-c="${n}">${n}</button>`).join("");
  d.querySelectorAll("button").forEach(e=>e.onclick=()=>{const t=Date.now()-t0,n=+e.dataset.c;if(t<250)return;sortie.textContent=n;ok(n,t,()=>{sortie.textContent="\u00a0";e.disabled=true},t)});
  sortie.textContent="\u00a0";return d}
// Pavé numérique : ok(valeur, ms avant la première touche)
let touches=null;
function pave(sortie,ok){let v="",t1=0,t2=0;const t0=Date.now(),maj=()=>{sortie.textContent=v||"\u00a0"};
  const f=k=>{if(!sortie.isConnected)return;if(k==="ok"){if(v)ok(+v,t1-t0,()=>{v="";maj()},t2-t0);return}if(k==="eff")v=v.slice(0,-1);else if(v.length<4){v+=k;t2=Date.now();t1=t1||t2}maj()};
  touches=f;const d=document.createElement("div");d.className="clav";d.innerHTML=[1,2,3,4,5,6,7,8,9,0].map(n=>`<button class="touche" data-k="${n}">${n}</button>`).join("")+`<button class="touche eff" data-k="eff">Effacer</button><button class="touche ok" data-k="ok">OK</button>`;
  d.querySelectorAll("button").forEach(b=>b.onclick=()=>f(b.dataset.k));maj();return d}
addEventListener("keydown",e=>{if(ecran!=="jeu"||!touches)return;if(/^\d$/.test(e.key))touches(e.key);else if(e.key==="Backspace")touches("eff");else if(e.key==="Enter"&&e.target.tagName!=="BUTTON")touches("ok")});
function etapesCalc(a,o,b){let c=a;const l=[],f=p=>{const d=c;c=o==="+"?c+p:c-p;l.push(`${l.length?"":d+" "}${SIG[o]} ${p} = ${c}`)};
  for(const s of[100,10,1]){const p=Math.floor(b/s)%10*s;if(!p)continue;const x=c%(10*s),bord=o==="+"?10*s-x:x;if(s<100&&x>0&&bord>0&&p>bord){f(bord);f(p-bord)}else f(p)}
  return l.join(", puis ").replace(/= (\d+)$/,"= <b>$1</b>")+"."}
function aideCalc(k){const{a,o,b}=lire(k),r=rep(k);let t="";if(!petit()&&(o==="+"||o==="-"))return etapesCalc(a,o,b);
  if(o==="+"){if(a<10&&a+b>10)t=`${a} + ${10-a} = 10, puis encore ${b-10+a}. Ça fait <b>${r}</b>.`;else if(a>10)t=`${a-10} + ${b} = ${a-10+b}, avec la dizaine : <b>${r}</b>.`;else t=`${a} et encore ${b}, ça fait <b>${r}</b>.`;return t}
  if(o==="-"){if(a>10&&b<10&&a%10<b&&a<20)t=`${a} − ${a-10} = 10, puis encore − ${b-a+10}. Il reste <b>${r}</b>.`;else t=`On enlève ${b}. Il reste <b>${r}</b>.`;return t}
  const n=o==="x"?a:b,m=o==="x"?b:r;return(o==="x"?`${a} fois ${b}, ça fait <b>${r}</b>.`:`${b} × <b>${r}</b> = ${a}, donc ${a} ÷ ${b} = <b>${r}</b>.`)}
function qCalc(facile){
  let k=null;const r=ses.rev.filter(x=>x.a<=ses.i)[0];if(r&&!facile){k=r.k;ses.rev.splice(ses.rev.indexOf(r),1)}
  k=k||choisir(facile);let{a,o,b}=lire(k);if((o==="+"||o==="x")&&Math.random()<.5)[a,b]=[b,a];
  const bloc=!petit()&&(o==="+"||o==="-"),anime=bloc?animerBlocs:animer;const q=$("#q");q.innerHTML=`<div class="calc${petit()?"":" grand"}"><em id="n1">${a}</em> ${SIG[o]} <em id="n2">${b}</em> = <span id="r"></span></div><div id="ai" hidden class="aide"><p id="at"></p><div id="an"></div></div>`;let rate=false;
  q.appendChild(saisie($("#r"),rep(k),a,o,b,(v,ms,vide,der)=>{
    if(!rate)mesurer(k,ms,v);
    if(v===rep(k)){let c=false;if(!rate)c=noter(k,true,ms,der);let du=0;if(!rate&&S.opt.anim!==false){q.querySelector(".clav").style.display="none";const x=$("#ai");x.hidden=false;x.className="";$("#at").hidden=true;q.querySelector(".calc").style.margin="14px 0";du=anime($("#an"),a,o===":"?":":o,b,{v:c?(bloc?2.2:1.6):bloc?1.3:1,sous:[$("#n1"),$("#n2")]})}
      gagne(!rate,c,du)}
    else{if(!rate){rate=true;noter(k,false,ms,der);if(ses.i+3<ses.plan.length)ses.rev.push({k,a:ses.i+3})}
      sons.non();bulle(al(PRESQUE));const x=$("#ai");x.hidden=false;$("#at").innerHTML=aideCalc(k);anime($("#an"),a,o,b,{v:.8,sous:[$("#n1"),$("#n2")]});vide()}}));
}

/* ---------- Paroi : passage de la dizaine ---------- */
function paroi(p){ // p:{a,b,d,moins,x,y,r,pos}
  const P=p.moins?[[52,52],[160,92],[268,132]]:[[52,132],[160,92],[268,52]],D=p.d,n=[p.a,D,p.r!==null?p.r:"?"],c=P[p.pos];
  const arc=(i,t)=>{const A=P[i],B=P[i+1],mx=(A[0]+B[0])/2,my=Math.min(A[1],B[1])-(p.moins?16:22);return`<path d="M${A[0]+20} ${A[1]-14}Q${mx} ${my-14} ${B[0]-20} ${B[1]-14}" fill="none" stroke="#33152d" stroke-width="3" stroke-dasharray="6 5"/><rect x="${mx-25}" y="${my-18}" width="50" height="26" rx="13" fill="#33152d"/><text x="${mx}" y="${my+2}" fill="#fff">${p.moins?"−":"+"}${t}</text>`};
  return`<svg viewBox="0 0 320 170" preserveAspectRatio="xMidYMax slice"><rect x="-200" width="720" height="170" fill="#86d8d6"/>${P.map(([x,y],i)=>`<path d="M${i?x-54:-200} ${y}H${i<2?x+54:520}V170H${i?x-54:-200}Z" fill="${["#e2683c","#c9502d","#b34526"][i]}"/><path d="M${i?x-54:-200} ${y}H${i<2?x+54:520}v7H${i?x-54:-200}Z" fill="#ffc37a"/><text x="${x}" y="${y+27}" fill="#fff" style="font-size:24px">${n[i]}</text>`).join("")}${p.x!==null?arc(0,p.x):""}${p.y!==null?arc(1,p.y):""}<svg x="${c[0]-27}" y="${c[1]-47}" width="54" height="48">${drag(Math.max(1,stade(S.exp)))}</svg></svg>`}
function qPas(){
  const rapOk=S.opt.sou&&S.pas.l===2&&S.pas.ok>=12,moins=rapOk&&Math.random()<.4,E=moins?S.rap:S.pas;
  const c=[];for(let u=1;u<=9;u++)for(let b=2;b<=9;b++)if(moins?b>u:u+b>10&&u>1)c.push([u,b]);
  let t=0;const pd=c.map(x=>{const w=4-Math.min(3,E.p[x.join("+")]||0);t+=w;return w});let r=Math.random()*t,i=0;while((r-=pd[i])>0&&i<c.length-1)i++;
  const [u,b]=c[i],cle=u+"+"+b,T=ent(E.l?1:2,8)*10,a=T+u,D=moins?T:T+10,x=moins?u:10-u,y=b-x,res=moins?a-b:a+b,s=moins?"−":"+",p={a,b,d:D,moins,x:null,y:null,r:null,pos:0};
  const e1={t:moins?`Combien pour descendre à ${D} ?`:`Combien pour grimper à ${D} ?`,r:x,h:moins?`De ${a} à ${D}, on enlève ${x}.`:`De ${a} à ${D}, il manque ${x}.`,f(){p.x=x;p.pos=1}},
   e2={t:`${b}, c'est ${x} et… ?`,r:y,h:`${b} = ${x} + ${y}. Il reste ${y}.`,f(){p.y=y}},e3={t:`${D} ${s} ${y} = ?`,r:res,h:`${D} ${s} ${y} = ${res}.`,f(){p.r=res;p.pos=2}},dir={t:"Et tout en haut, combien ?",r:res,direct:true,f(){p.x=x;p.y=y;p.r=res;p.pos=2}};
  if(moins)dir.t="Et tout en bas, combien ?";
  let et=E.l===0?[e1,e2,e3]:E.l===1?[e1,dir]:[dir],n=0,rate=false;const q=$("#q");
  $(".fosse").style.height="0";
  const montre=()=>{const e=et[n];touches=null;q.innerHTML=`<div class="paroi">${paroi(p)}</div><div class="calc" style="font-size:36px;margin:0">${a} ${s} ${b}</div><p class="cons">${e.t} <b id="r" style="display:inline-block;min-width:44px;border-bottom:4px solid var(--or);color:var(--vert);font-size:25px"></b></p><div id="ai" class="aide" hidden></div>`;
    q.appendChild(saisie($("#r"),e.r,a,e.r===res?(moins?"-":"+"):"",b,(v,ms,vide)=>{
      if(v===e.r){e.f();n++;if(n<et.length){sons.tic();montre()}else{$(".paroi").innerHTML=paroi(p);
          E.n++;if(!rate){E.ok++;E.run++;E.rate=0;E.p[cle]=(E.p[cle]||0)+1}else{E.run=0;E.rate++;E.p[cle]=0}
          if(E.run>=5&&E.l<2){E.l++;E.run=0;ses.plus++}else if(E.rate>=2&&E.l>0){E.l--;E.rate=0}
          $(".fosse").style.height="";q.querySelector(".clav").remove();q.querySelector(".cons").innerHTML=`<b>${a} ${s} ${b} = ${res}</b>`;let du=0;if(S.opt.anim!==false){const z=document.createElement("div");$("#ai").hidden=true;q.appendChild(z);du=animer(z,a,moins?"-":"+",b,{v:rate?.9:1.2})}gagne(!rate,false,du)}}
      else{rate=true;sons.non();if(e.direct){et=E.l===1?[e1,e2,e3].slice(1):[e1,e2,e3];n=0;montre();const h=$("#ai");h.hidden=false;h.textContent="On grimpe ensemble, une prise à la fois."}else{const h=$("#ai");h.hidden=false;h.textContent=e.h;vide()}}}))};
  montre();
}

/* ---------- Mots : jetons, verbe, coups de pioche ---------- */
// Apostrophes : seulement quand les phrases simples sont maîtrisées (18 des 20 dernières justes du premier coup). Une fois ouvertes, elles le restent.
let avecApo=false;
const apoOuvert=()=>S.opt.apo==="oui"||S.mots.apo===true;
function noterMots(ok){const m=S.mots;if(avecApo)return;m.der.push(ok?1:0);if(m.der.length>20)m.der.shift();if(m.der.length===20&&m.der.filter(Boolean).length>=18)m.apo=true}
function prendrePhrase(){
  const m=S.mots,apo=apoOuvert();let l=PHRASES,d=0;avecApo=apo&&Math.random()<.4;if(avecApo){l=PHRASES_APO;d=1000}
  const n=l===PHRASES?Math.min(l.length,12+m.jn+m.kn):l.length,c=[];for(let i=0;i<n;i++)c.push(i);c.sort((x,y)=>(m.vus[d+x]||0)-(m.vus[d+y]||0)||Math.random()-.5);
  const i=c[ent(0,Math.min(4,c.length-1))];m.vus[d+i]=(m.vus[d+i]||0)+1;return lirePhrase(l[i])}
const syll=p=>{const x=p.mots.filter(m=>m.s.length>1)[0];return(p.mots.some(m=>m.colle)?`« ${esc(p.mots.filter(m=>m.colle)[0].t)} » est un petit mot tout seul : il a son jeton. `:"")+(x?`« ${esc(x.s.join(" · "))} » : ${x.s.length} syllabes, mais <b>un seul mot</b>.`:"")};
const ecoute=()=>parle()?`<button class="btn ecou" id="ec">${hp}Écouter</button>`:"";
function qJetons(){
  const p=prendrePhrase(),N=p.mots.length,q=$("#q"),t=tour;let n=0,rate=false;touches=null;
  q.innerHTML=`<p class="cons">Écoute. <b>1 mot = 1 jeton</b></p><button class="btn ecou grand" id="ec">${hp}Écouter</button><div class="jets" id="js"></div><div id="ai" class="aide" hidden></div><div class="deux" style="margin-top:auto"><button class="touche" id="plus" style="font-size:21px">+ 1 jeton</button><button class="touche" id="ok" style="background:var(--vert);color:#fff;box-shadow:0 4px 0 #065a50">OK</button></div>`;
  const js=()=>{$("#js").innerHTML=Array(n).fill(`<button aria-label="Retirer un jeton">${piece}</button>`).join("");$$("#js button").forEach(b=>b.onclick=()=>{n--;js()})};
  const lire=async()=>{const ok=await dis(p.texte);if(ok||t!==tour||!$("#js"))return;const h=$("#ai");h.hidden=false;h.innerHTML=`Je n'arrive pas à parler. Tape sur « Écouter ».<br><button class="btn" id="pas" style="margin-top:8px">Faire un autre exercice</button>`;peut("pas",qCoupe)};
  peut("ec",()=>{$("#ai").hidden=true;lire()});lire();
  peut("plus",()=>{if(n<12){n++;sons.tic();js()}});
  peut("ok",()=>{if(!n)return;if(!rate){S.mots.jn++;noterMots(n===N)}
    if(n===N){if(!rate)S.mots.jok++;sons.fete();verbe(p,!rate,`${N} mots, ${N} jetons !`,true)}
    else if(!rate){rate=true;sons.non();bulle("Presque ! Écoute encore.");const h=$("#ai");h.hidden=false;h.textContent="Dis la phrase dans ta tête, un doigt par mot. Un mot long, c'est un seul jeton.";lire()}
    else{sons.non();bulle(al(PRESQUE));guide(p)}});
}
const motsHtml=(p,c,muet)=>`<div class="mots">${p.mots.map((m,i)=>`<button class="mot ${c}" data-i="${i}" ${muet?`aria-label="Jeton ${i+1}"`:""}><i>${piece}</i><span ${muet?"hidden":""}>${esc(m.t)}</span></button>`).join("")}</div>`;
function guide(p){const q=$("#q");let n=0;q.innerHTML=`<p class="cons"><b>Touche chaque mot</b></p>${motsHtml(p,"pose")}<div class="aide">${syll(p)||"Un mot, un jeton."}</div>`;
  $$(".mot").forEach(b=>b.onclick=()=>{if(!b.classList.contains("pose"))return;b.classList.remove("pose");sons.tic();n++;if(n===p.mots.length){const t=tour;setTimeout(()=>{if(t===tour&&ses)verbe(p,false,`${n} mots, ${n} jetons !`)},600)}})}
function verbe(p,prem,msg,muet){const q=$("#q");let rate=false;bulle(msg);
  q.innerHTML=`<p class="cons">Touche le <b>verbe</b></p>${ecoute()}${motsHtml(p,"",muet)}<div id="ai" class="aide" hidden></div>`;peut("ec",()=>dis(p.texte));
  const montre=()=>$$(".mot span").forEach(x=>{x.hidden=false});
  $$(".mot").forEach(b=>b.onclick=()=>{const m=p.mots[+b.dataset.i];if(m.v){S.mots.vn++;if(!rate)S.mots.vok++;montre();b.classList.add("verbe");b.querySelector("i").innerHTML=gemme("#e0243f");gagne(prem&&!rate)}
    else{rate=true;sons.non();bulle(al(PRESQUE));montre();const h=$("#ai");h.hidden=false;h.innerHTML=`Aujourd'hui : « ${esc(p.texte)} »<br>Hier : « ${esc(p.hier)} »<br><b>Quel mot a changé ?</b> C'est le verbe.`;dis("Hier, "+p.hier)}})}
function qCoupe(){
  const p=prendrePhrase(),q=$("#q"),sy=[],bon=[];touches=null;p.mots.forEach((m,i)=>m.s.forEach((s,k)=>{sy.push(i===0&&k===0?s.toLowerCase():s);bon.push(k===m.s.length-1)}));bon.pop();
  q.innerHTML=`<p class="cons"><b>Coupe</b> entre les mots</p>${ecoute()}<div class="syl">${sy.map((s,i)=>`<span>${esc(s)}</span>${i<bon.length?`<button data-i="${i}" aria-label="Couper après ${esc(s)}"></button>`:""}`).join("")}</div><div id="ai" class="aide" hidden></div><button class="gros" id="ok" style="margin-top:auto">OK</button>`;
  peut("ec",()=>dis(p.texte));let rate=false;const bs=$$(".syl button");const z=q.querySelector(".syl");
  // Lignes fixées d'avance, à la largeur « tout coupé » : rien ne saute à la ligne quand un espace s'ouvre
  const large=z.clientWidth-4,sp=[...z.querySelectorAll("span")],lg=sp.map(e=>e.offsetWidth);let li=null,w=1e9;
  // On ne va à la ligne qu'entre deux mots, jamais au milieu d'un mot ; le bout de ligne compte comme déjà coupé (« bout »)
  const mot=i=>{let t=lg[i]+34;for(let k=i;k<bon.length&&!bon[k];k++)t+=lg[k+1]+8;return t};
  sp.forEach((e,i)=>{if((!i||bon[i-1])&&w+mot(i)>large){if(i)bs[i-1].classList.add("on","bout");li=document.createElement("div");li.className="ligne";z.appendChild(li);w=0}w+=lg[i]+(i<bon.length&&!bon[i]?8:34);li.appendChild(e);if(bs[i])li.appendChild(bs[i])});
  const serre=()=>{const n=bs.filter(b=>b.classList.contains("on")&&!b.classList.contains("bout")).length;z.style.setProperty("--e",Math.max(3,8-2*n)+"px");
    sp.forEach((e,i)=>{e.classList.toggle("deb",!i||bs[i-1].classList.contains("on"));e.classList.toggle("fin",!bs[i]||bs[i].classList.contains("on"))});
    // Trop de coupures dans une ligne : elle rétrécit un peu au lieu de sortir de l'écran
    z.querySelectorAll(".ligne").forEach(l=>{let t=0;l.querySelectorAll("span").forEach(e=>{t+=lg[sp.indexOf(e)]+(e.classList.contains("deb")?4:0)+(e.classList.contains("fin")?4:0)});l.querySelectorAll("button:not(.bout)").forEach(b=>{t+=b.classList.contains("on")?26:b.classList.contains("faux")?14:8});l.style.transform=t>large?`scale(${(large/t).toFixed(3)})`:""})};serre();
  const bascule=b=>{b.classList.toggle("on");b.classList.remove("faux");sons.tic();serre()};
  // L'espace est étroit : un toucher à côté choisit le plus proche de la même ligne
  z.onclick=e=>{let b=e.target.closest("button");if(!b||e.detail){const l=e.target.closest(".ligne");if(!l)return;let m=32;b=null;l.querySelectorAll("button:not(.bout)").forEach(c=>{const k=c.getBoundingClientRect(),d=Math.abs(e.clientX-(k.left+k.width/2));if(d<m){m=d;b=c}})}if(b)bascule(b)};
  peut("ok",()=>{const f=bs.filter((b,i)=>b.classList.contains("on")!==bon[i]);if(!rate){S.mots.kn++;noterMots(!f.length)}
    if(!f.length){if(!rate)S.mots.kok++;q.querySelector(".cons").textContent=p.texte;gagne(!rate)}
    else{rate=true;sons.non();bulle(al(PRESQUE));f.forEach(b=>b.classList.add("faux"));const h=$("#ai");h.hidden=false;h.innerHTML=`${syll(p)?syll(p)+"<br>":""}Change les endroits en rouge.`}});
}

/* ---------- Fin d'expédition, coffre ---------- */
// Bilan : 3 diamants sans faute, 2 si au moins 70 % du premier coup, sinon 1. Jamais zéro : finir la manche mérite déjà un bravo.
const bilan=(prem,n)=>prem>=n?3:prem>=n*.7?2:1;
const FELIC={3:["Sans faute, NOM !","Parfait, NOM !","Zéro erreur, NOM !"],2:["Presque tout juste !","Super, NOM !","Tout près du sans-faute !"],1:["Bravo NOM, tu as tenu bon !","Tu as fini, NOM !","Mine creusée, bravo NOM !"]};
const confettis=()=>`<div class="conf" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="left:${ent(2,96)}%;background:${["#ffc021","#e0243f","#3fc9c0","#bff0ff","#9b5fd0"][i%5]};animation-delay:${(Math.random()*.9+.5).toFixed(2)}s;animation-duration:${(Math.random()*1.2+1.8).toFixed(2)}s"></i>`).join("")}</div>`;
const bilanHtml=(b,prem,n)=>`${b===3?confettis():""}<div class="bil b${b}" role="img" aria-label="${b} diamant${b>1?"s":""} sur 3">${[1,2,3].map(i=>`<span class="${i<=b?"gagne":""}" style="animation-delay:${i*.3}s">${gemme("#7fe3ff",i>b)}</span>`).join("")}</div><h1>${esc(al(FELIC[b]).replace("NOM",S.nom))}</h1>${b!==2?"":`<p>${prem} sur ${n} du premier coup</p>`}`;
function fin(){
  const s=ses,d=auj(),avant=stade(S.exp);d.e++;S.exp++;const f=S.fl,j=jour();let nf=false;
  if(f.der!==j){nf=true;const m=f.der?ecart(f.der,j)-1:0;if(!f.der||m<0)f.n=Math.max(1,f.n+(f.der?0:1));else if(m<=f.bou){f.bou-=m;f.n++}else{f.n=Math.max(1,Math.floor(f.n/2)+1)}f.der=j;f.best=Math.max(f.best,f.n);if(f.n%5===0)f.bou=Math.min(2,f.bou+1)}
  const gros=d.e%3===0;S.cof++;S.ecl++;let g;
  const donneGemme=()=>{const x=tireGemme(gros);S.gem[x[0]]=(S.gem[x[0]]||0)+1;return{h:gemme(x[2]),t:x[1]}};
  const donneOs=()=>{const c=DINOS.filter(x=>(S.os[x[0]]||[]).filter(Boolean).length<5).slice(0,2);if(!c.length)return donneGemme();const x=al(c),l=S.os[x[0]]=S.os[x[0]]||[0,0,0,0,0],v=l.map((z,i)=>z?-1:i).filter(i=>i>=0);l[al(v)]=1;S.sansOs=0;return{h:dino(x[0],l),t:x[1]+(l.every(Boolean)?" complet !":""),dino:1}};
  const donneTenue=()=>{const c=BOUTIQUE.filter(b=>S.ach.indexOf(b[0])<0).slice(0,3);if(!c.length)return donneGemme();const b=al(c);S.ach.push(b[0]);if(b[3]==="peau")S.drag.peau=b[0];else S.drag.acc.push(b[0]);return{h:dragon(Math.max(1,stade(S.exp)),S.drag.peau,S.drag.acc),t:b[1],dino:1}};
  if(gros)g=donneTenue();else if(S.sansOs>=2||Math.random()<.5)g=donneOs();else{S.sansOs++;g=donneGemme()}
  const cles=Object.keys(S.jours).sort();while(cles.length>90)delete S.jours[cles.shift()];
  const nq=s.plan.length,bi=bilan(s.prem,nq),bonus=bi===3?donneGemme():null; // sans faute : une gemme en plus du coffre
  ses=null;sauve();let n=0;for(let i=1;i<=bi;i++)setTimeout(()=>bip([420+i*130,560+i*160]),i*300);if(bi===3)setTimeout(()=>sons.fete(),1300);
  pose("fin",`<div class="corps fete">${bilanHtml(bi,s.prem,nq)}<button class="cof" id="cof" aria-label="Ouvrir le coffre">${coffre(0,gros)}</button><p id="ct">Tape !</p></div>`);
  peut("cof",()=>{n++;bip([200+n*120,300+n*120]);if(n<3){$("#cof").style.transform=`scale(${1+n*.12})`;return}if(n>3)return;sons.fete();
    const ev=stade(S.exp)>avant;
    $(".corps").innerHTML=`<div class="cado ${g.dino?"large":""}">${g.h}</div><h1>${esc(g.t)}</h1><div class="petits">${bonus?`<div aria-label="Cadeau du sans-faute">${bonus.h}+1</div>`:""}${S.opt.vrai?`<div>${gemme("#bff0ff")}+1</div>`:""}${nf?`<div>${flamme}${f.n}</div>`:""}</div>${barreHtml(s.av)}<p id="np" role="status">&nbsp;</p><button class="gros jouer" id="enc">${ev?"Oh !":pioche+"Encore !"}</button>${ev?"":`<button class="btn rond" id="m" aria-label="Retour à l'accueil">${maisonSvg}</button>`}`;
    const ap=progres(),ici=tour;setTimeout(()=>{if(ici!==tour)return;$$(".prog u").forEach((u,i)=>{u.style.width=Math.round(ap.v[i]*100)+"%"});
      if(ap.niv>s.av.niv){$(".prog .nv").textContent=ap.niv;$(".prog").classList.add("monte");$("#np").textContent="Niveau "+ap.niv+" !";sons.fete()}},700);
    peut("enc",()=>ev?evolue(avant):partir(s.m));peut("m",maison)});
}
function evolue(av){
  const st=stade(S.exp);sons.fete();
  pose("evo",`<div class="scene respire" style="height:46vh">${decor}<div class="drag" style="width:220px;height:200px">${drag(st)}</div></div><div class="corps"><h1>${av===0?"L'œuf a éclos !":["","","Il a grandi : ses ailes poussent !","C'est un grand dragon !","Dragon légendaire !"][st]}</h1>${av===0?`<label for="nd">Comment s'appelle-t-il ?</label><div class="deux">${["Braise","Pépite","Griffe","Quartz"].map(n=>`<button class="btn" data-n="${n}">${n}</button>`).join("")}</div><input class="champ" id="nd" maxlength="14" placeholder="Ou un autre nom" autocomplete="off"><button class="gros" id="ok">C'est son nom</button>`:`<button class="gros" id="ok">Génial !</button>`}</div>`);
  $$("[data-n]").forEach(b=>b.onclick=()=>{$("#nd").value=b.dataset.n;sons.tic()});
  peut("ok",()=>{if(av===0){S.drag.nom=$("#nd").value.trim()||"Braise";sauve()}maison()});
}
const tete=t=>`<div class="top"><button class="btn rond" id="x" aria-label="Retour à l'accueil">${maisonSvg}</button><h1 style="font-size:29px;flex:1">${t}</h1></div>`;
function tresors(){
  const hab=[["emeraude","Écailles émeraude",0,"peau"]].concat(BOUTIQUE).filter(b=>S.ach.indexOf(b[0])>=0),met=b=>b[3]==="peau"?S.drag.peau===b[0]:S.drag.acc.indexOf(b[0])>=0;
  pose("tresors",tete("Trésors")+`<div class="corps"><div class="respire" style="height:150px;width:170px;margin:auto">${drag(Math.max(1,stade(S.exp)))}</div>
  ${hab.length>1?`<div class="gem4">${hab.map(b=>`<button class="btn hab ${met(b)?"mis":""}" data-b="${b[0]}" aria-label="${b[1]}" aria-pressed="${met(b)}">${dragon(1,b[3]==="peau"?b[0]:"emeraude",b[3]==="acc"?[b[0]]:[])}</button>`).join("")}</div>`:""}
  <div class="gem4">${GEMMES.map(g=>`<div class="g1" aria-label="${g[1]} : ${S.gem[g[0]]||0}">${gemme(g[2],!S.gem[g[0]])}${S.gem[g[0]]>1?`<b>${S.gem[g[0]]}</b>`:""}</div>`).join("")}</div>
  <div class="deux">${DINOS.map(d=>`<div class="carte" aria-label="${d[1]}">${dino(d[0],S.os[d[0]]||[0,0,0,0,0])}</div>`).join("")}</div></div>`);
  peut("x",maison);$$("[data-b]").forEach(e=>e.onclick=()=>{const b=hab.filter(x=>x[0]===e.dataset.b)[0];
    if(b[3]==="peau")S.drag.peau=b[0];else{const i=S.drag.acc.indexOf(b[0]);i<0?S.drag.acc.push(b[0]):S.drag.acc.splice(i,1)}
    sons.tic();const y=scrollY;sauve();tresors();scrollTo(0,y)});
}

/* ---------- Bons pour la vraie vie ---------- */
function bons(){
  const at=S.bons.filter(b=>!b.ok);
  pose("bons",tete("Cadeaux")+`<div class="corps">${at.map(b=>`<div class="bon">${imageCadeau(b.t)}<b>${esc(b.t)}</b></div>`).join("")}
  ${S.rec.map((x,i)=>`<div class="carte recomp">${imageCadeau(x[0])}<div><b>${esc(x[0])}</b>${S.ecl>=x[1]?`<button class="gros" data-r="${i}">Je le veux !</button>`:`<div class="diams ${x[1]>30?"mini":""}" aria-label="${S.ecl} sur ${+x[1]}">${Array.from({length:Math.min(100,x[1])},(_,k)=>`<i class="${k<S.ecl?"on":""}"></i>`).join("")}</div>`}</div></div>`).join("")}</div>`);
  peut("x",maison);$$("[data-r]").forEach(b=>b.onclick=()=>{if(!b.dataset.sur){b.dataset.sur=1;b.textContent="Sûr ?";return}const x=S.rec[+b.dataset.r];if(S.ecl<x[1])return;S.ecl-=x[1];S.bons.push({t:x[0],d:jour()});S.bons=S.bons.slice(-40);sauve();sons.fete();bons()});
}

/* ---------- Espace parent ---------- */
function parent(){
  const js=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const x=S.jours[jour(d)];js.push([["D","L","M","M","J","V","S"][d.getDay()],x?Math.ceil(x.s/60):0])}
  const mx=Math.max(10,...js.map(x=>x[1])),pc=(a,b)=>b?Math.round(a/b*100)+" %":"pas encore vu",dur=Object.keys(S.f).filter(k=>boite(k)<3&&S.f[k][0]>S.f[k][1]).sort((a,b)=>S.f[a][1]/S.f[a][0]-S.f[b][1]/S.f[b][0]).slice(0,8),nv=["avec toutes les étapes","avec une étape d'aide","de tête"],m=S.mots;
  let tab="";for(let a=1;a<=10;a++)for(let b=1;b<=10;b++){const x=boite(Math.max(a,b)+"+"+Math.min(a,b));tab+=`<span class="${x>=3?"n3":x>=2?"n2":x>=0?"n1":""}">${a+b}</span>`}
  const o=(id,t,v)=>`<label class="opt"><input type="checkbox" data-o="${id}" ${v?"checked":""}>${t}</label>`;
  pose("parent",`<div class="par corps"><div class="top" style="padding:0"><button class="x" id="x" aria-label="Retour">‹</button><h1 style="font-size:27px">Progrès de ${esc(S.nom)}</h1></div>
  ${window.FAMILLE?`<h2>Code secret</h2><p>${FAMILLE.code()?"Ce téléphone est relié. Tapez le même code sur un autre téléphone pour y retrouver tous les joueurs.":"Choisissez une phrase secrète et tapez-la sur chaque téléphone : tous les joueurs y seront."}</p><button class="btn" id="fam" style="width:100%">${FAMILLE.code()?"Changer de code":"Entrer un code secret"}</button>${FAMILLE.code()?`<button class="btn" id="fc" style="width:100%;margin-top:8px">Copier le lien d'accès</button><p class="note" id="fs">Ce lien donne accès à tous les joueurs, sans code à taper. À n'envoyer qu'à la famille.</p>`:""}`:""}<h2>Minutes de jeu, 7 derniers jours</h2><div class="sem">${js.map(x=>`<div>${x[1]||""}<i style="height:${x[1]/mx*68}px"></i>${x[0]}</div>`).join("")}</div>
  <p>${S.exp} parties finies. Record de flamme : ${S.fl.best} jour${S.fl.best>1?"s":""}. Protections : ${S.fl.bou} (un jour manqué n'éteint pas la flamme).${net.etat==="ok"?"":" Progrès gardés sur ce téléphone seulement."}</p><h2>${petit()?"Calculs sus par cœur":"Calculs rapides"}</h2><label class="opt">Niveau <select id="cal" class="champ" style="width:auto">${Object.keys(NIVEAUX).map(k=>`<option value="${k}" ${k===S.cal?"selected":""}>${NIVEAUX[k].nom}</option>`).join("")}</select></label><p class="note">${petit()?"Par cœur":"Rapide"} : réponse en moins de ${String(S.opt.lim).replace(".",",")} s. Le calcul revient alors après 1 jour, 3 jours, une semaine, etc. Juste mais plus lent : il revient vite. Faux : il revient tout de suite.</p><label class="opt">Limite « ${petit()?"par cœur":"rapide"} » <select id="lim" class="champ" style="width:auto">${NV().lims.map(x=>`<option value="${x}" ${x===S.opt.lim?"selected":""}>${String(x).replace(".",",")} s</option>`).join("")}</select></label>${etapes().map(e=>{const n=e.f.filter(k=>boite(k)>=3).length;return`<div><div class="lig"><span>${e.nom}</span><span>${n} / ${e.f.length}</span></div><div class="barre"><b style="width:${n/e.f.length*100}%"></b></div></div>`}).join("")}${tempsHtml()}
  <p>${dur.length?`<b>À revoir :</b> ${dur.map(k=>k.replace(/\D/,x=>" "+SIG[x]+" ")).join(", ")}`:"Aucun calcul difficile repéré pour l'instant."}</p>
  ${petit()?`<h2>Table d'addition de 1 à 10</h2><div class="tab">${tab}</div><p class="note">Ligne + colonne. Gris : pas vu. Orange : en apprentissage. Vert clair : presque. Vert foncé : par cœur.</p>
  <h2>Passage de la dizaine</h2><div>${o("par","Paroi des dizaines ouverte",paroiOuverte())}</div>${paroiOuverte()?"":`<p class="note">Elle s'ouvrira toute seule quand 90 % des calculs jusqu'à 20 seront sus par cœur (${Math.round(partCoeur()*100)} % aujourd'hui).</p>`}<p ${S.pas.n?"":"hidden"}>Additions : ${nv[S.pas.l]} (${pc(S.pas.ok,S.pas.n)} du premier coup). ${S.rap.n?`Soustractions : ${nv[S.rap.l]} (${pc(S.rap.ok,S.rap.n)}).`:"Les soustractions s'ouvrent quand les additions sont sues de tête."}</p>`:""}
  <h2>Mots</h2><p>Bon nombre de jetons : ${pc(m.jok,m.jn)}. Mots séparés : ${pc(m.kok,m.kn)}. Verbe trouvé : ${pc(m.vok,m.vn)}. (Du premier coup.)</p><p class="note">Apostrophes : ${apoOuvert()?"ouvertes":`elles viendront quand 18 des 20 dernières phrases simples seront justes du premier coup (${m.der.filter(Boolean).length} sur ${m.der.length} pour l'instant)`}.</p>
  <h2>Contenu</h2><div>${o("sou","Soustractions",S.opt.sou)}${o("mul",petit()?"Multiplications jusqu'à 20":"Tables de multiplication jusqu'à 10 × 10",S.opt.mul)}${o("div",petit()?"Divisions jusqu'à 20":"Divisions (tables jusqu'à 10)",S.opt.div)}${o("mots","Exercices de mots",S.opt.mots!==false)}${o("apo","Phrases avec apostrophe dès maintenant",S.opt.apo==="oui")}${o("modes","Boutons séparés Calculs, Paroi et Mots sur l'accueil",S.opt.modes===true)}${o("clav","Taper la réponse au clavier au lieu des 6 choix",S.opt.clav===true)}${o("anim","Animations avec les tas de pièces",S.opt.anim!==false)}${o("son","Sons",S.opt.son)}</div>
  <h2>Bons pour la vraie vie</h2><div>${o("vrai","Proposer des bons à "+esc(S.nom),S.opt.vrai)}</div>${S.opt.vrai?`${S.bons.map((b,i)=>b.ok?"":`<div class="opt"><span style="flex:1"><b>${esc(b.t)}</b>, choisi le ${esc(b.d.split("-").reverse().join("/"))}</span><button class="btn" data-d="${i}">C'est fait</button></div>`).join("")}<p class="note">Une expédition finie donne 1 éclat (${S.ecl} en réserve). Changez les idées et leur prix en éclats. Une idée vidée disparaît.</p>${S.rec.concat([["",30]]).map((x,i)=>`<div style="display:flex;gap:8px"><input class="champ" style="flex:1" maxlength="40" data-rn="${i}" value="${esc(x[0])}" aria-label="Récompense ${i+1}" placeholder="Autre idée"><input class="champ" style="width:84px" type="number" min="1" max="999" data-rp="${i}" value="${+x[1]}" aria-label="Prix en éclats"></div>`).join("")}`:""}
  <h2>Sauvegarde</h2><p>${net.etat==="ok"?"Sauvegarde en ligne active. "+(window.FAMILLE?"Les parties sont partagées entre les téléphones reliés.":"Ouvrez ce même jeu avec le même compte sur un autre téléphone : les joueurs y seront."):window.FAMILLE?"Les progrès sont gardés sur ce téléphone seulement. Entrez un code secret, en haut de cette page, pour les partager.":"Sauvegarde en ligne indisponible ici : les progrès sont gardés sur ce téléphone. Le code ci-dessous permet de les déplacer."}</p>
  <div class="deux"><button class="btn" id="cop">Copier le code</button><button class="btn" id="imp">Coller un code</button></div><div id="zc"></div>
  <label for="nn">Prénom du joueur</label><input class="champ" id="nn" maxlength="14" value="${esc(S.nom)}"></div>`);
  peut("x",maison);peut("imp",importer);$("#lim").onchange=e=>{S.opt.lim=+e.target.value;sauve();parent()};$("#cal").onchange=e=>{S.cal=e.target.value;S.opt.lim=NV().lim;recents=[];sauve();const y=scrollY;parent();scrollTo(0,y)};$("#nn").onchange=e=>{const v=e.target.value.trim();if(v){S.nom=v;sauve()}};
  $$("[data-o]").forEach(c=>c.onchange=()=>{const k=c.dataset.o;S.opt[k]=k==="apo"?(c.checked?"oui":"auto"):c.checked;sauve();const y=scrollY;parent();scrollTo(0,y)});
  $$("[data-d]").forEach(b=>b.onclick=()=>{S.bons[+b.dataset.d].ok=1;sauve();const y=scrollY;parent();scrollTo(0,y)});
  $$("[data-rn],[data-rp]").forEach(e=>e.onchange=()=>{const l=$$("[data-rn]").map((n,i)=>[n.value.trim(),Math.max(1,Math.min(999,Math.round(+$$("[data-rp]")[i].value)||30))]).filter(x=>x[0]),plus=l.length!==S.rec.length;S.rec=l;sauve();if(plus){const y=scrollY;parent();scrollTo(0,y)}});
  peut("fam",importer);
  peut("fc",()=>{const l=FAMILLE.lien(),rate=()=>{$("#fs").textContent=l};try{navigator.clipboard.writeText(l).then(()=>{$("#fs").textContent="Lien copié. Collez-le dans un message."},rate)}catch(e){rate()}});
  peut("cm",()=>{const t=mesuresTexte(),rate=()=>{$("#cn").innerHTML=`Copiez tout ce texte :<textarea class="champ" id="ct2" rows="4" readonly></textarea>`;$("#ct2").value=t;$("#ct2").select()};try{navigator.clipboard.writeText(t).then(()=>{$("#cn").textContent="Mesures copiées."},rate)}catch(e){rate()}});
  peut("cop",()=>{const c="MINE1:"+btoa(unescape(encodeURIComponent(JSON.stringify(S))));$("#zc").innerHTML=`<p id="zm" class="note">Copiez tout ce texte et envoyez-le à l'autre téléphone.</p><textarea class="champ" id="zt" rows="3" readonly></textarea>`;$("#zt").value=c;$("#zt").select();try{navigator.clipboard.writeText(c).then(()=>{$("#zm").textContent="Code copié. Envoyez-le à l'autre téléphone par message."},()=>{})}catch(e){}});
}
function importer(){return window.FAMILLE?secret():transfert()}
function secret(){const deS=S;
  pose("import",`<div class="corps"><h1>Code secret</h1><p>Le même code sur chaque téléphone donne accès à tous les joueurs.</p><input class="champ" id="ic" aria-label="Code secret" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="note">Majuscules, accents et espaces ne comptent pas.</p><p id="im" role="status"></p><button class="gros" id="ok">Entrer</button><button class="btn" id="r">Retour</button></div>`,deS?3:1);
  peut("r",()=>deS?parent():joueurs());$("#ic").onkeydown=e=>{if(e.key==="Enter")$("#ok").click()};
  let neuf="";const dit=t=>{$("#im").textContent=t};
  $("#ic").oninput=()=>{neuf="";$("#ok").textContent="Entrer";dit("")};
  peut("ok",async()=>{const b=$("#ok"),t=$("#ic").value,ici=tour;if(/^\s*MINE1:/.test(t)){transfert(t);return}
    if(neuf){FAMILLE.rejoindre(neuf);location.reload();return}
    if(FAMILLE.net(t).length<12){dit("Ce code est trop court : prenez une phrase de plusieurs mots.");return}
    b.disabled=true;dit("Je cherche…");
    try{const c=await FAMILLE.depuis(t),n=await FAMILLE.compte(c);if(ici!==tour)return;
      if(n){FAMILLE.rejoindre(c);location.reload();return}
      neuf=c;b.textContent="Créer ce code";dit(Object.keys(J).length?"Aucun joueur avec ce code pour l'instant. Vérifiez l'orthographe, ou créez ce code : les joueurs de ce téléphone y seront ajoutés.":"Aucun joueur avec ce code. Vérifiez l'orthographe. Si c'est un nouveau code, créez-le.")
    }catch(e){if(ici===tour)dit("Pas de connexion. Vérifiez Internet et réessayez.")}
    if(ici===tour)b.disabled=false});
}
function transfert(texte){const deS=S;pose("import",`<div class="corps"><h1>Récupérer un joueur</h1><label for="ic">Collez ici le code copié sur l'autre téléphone</label><textarea class="champ" id="ic" rows="5"></textarea><p id="im" role="status"></p><button class="gros" id="ok">Récupérer</button><button class="btn" id="r">Retour</button></div>`,deS?3:1);
  peut("r",()=>deS?parent():joueurs());peut("ok",()=>{try{const d=JSON.parse(decodeURIComponent(escape(atob($("#ic").value.trim().replace(/^MINE1:/,"").replace(/\s/g,"")))));if(!valide(d))throw 0;
    const l=J[d.id];if(l&&l.rev>d.rev){$("#im").textContent="Ce téléphone a déjà une partie plus avancée pour ce joueur. Rien n'a été changé.";return}S=migre(d);sauve();maison()}catch(e){$("#im").textContent="Ce code n'est pas complet. Recopiez-le en entier."}})}

/* ---------- Démarrage ---------- */
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({id:S&&S.id,ses}));
const demarre=d=>{if(d&&d.id&&J[d.id]){S=J[d.id];if(d.ses){ses=d.ses;question()}else maison()}else joueurs()};
hot&&hot.ready?hot.ready(demarre):demarre(hot&&hot.data);
}

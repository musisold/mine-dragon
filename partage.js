// Version en ligne : parties partagées par une base Firebase « Realtime Database », sous un code famille secret.
// On tape la même phrase secrète une fois sur chaque téléphone (les anciens liens .../#f-CODE marchent encore).
{
const BASE=window.BASE_FIREBASE||"",CLE="mine-dragon-famille",bon=c=>/^[a-z0-9]{24,60}$/.test(c||"");
let code="";try{const h=location.hash.replace(/^#f-/,"");if(/^#f-/.test(location.hash)&&bon(h)){localStorage.setItem(CLE,h);history.replaceState(null,"",location.pathname)}code=localStorage.getItem(CLE)||""}catch(e){}
if(!bon(code))code="";
addEventListener("hashchange",()=>{if(/^#f-/.test(location.hash))location.reload()});
if(!window.claude&&BASE){
  const u=x=>BASE.replace(/\/+$/,"")+"/familles/"+code+"/"+x+".json",lit=async x=>{const r=await fetch(u(x));if(!r.ok)throw new Error("HTTP "+r.status);return r.json()};
  window.FAMILLE={code:()=>code,lien:()=>location.origin+location.pathname+"#f-"+code,
    // la phrase secrète n'est jamais envoyée ni enregistrée : on en calcule un code de 48 caractères
    net:t=>t.toLowerCase().replace(/œ/g,"oe").normalize("NFD").replace(/[^a-z0-9]/g,""),
    async depuis(t){const e=new TextEncoder(),k=await crypto.subtle.importKey("raw",e.encode(this.net(t)),"PBKDF2",false,["deriveBits"]);
      const b=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:e.encode("mine-du-dragon-v1"),iterations:200000},k,192);return[...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,"0")).join("")},
    async compte(c){const r=await fetch(BASE.replace(/\/+$/,"")+"/familles/"+c+"/joueurs.json?shallow=true");if(!r.ok)throw new Error("HTTP "+r.status);return Object.keys(await r.json()||{}).length},
    rejoindre(c){if(bon(c))localStorage.setItem(CLE,c)}};
  window.claude={use:async n=>n!=="db"||!code?null:{copies:"copies/",
    // les parties sont rangées en texte, pour que Firebase n'en retire pas les listes vides
    doc:p=>({set:async d=>{const x=await lit(p+"/rev");if(x&&!/copies/.test(p)&&x>d.rev)throw new Error("plus récent en ligne");
      const r=await fetch(u(p),{method:"PUT",body:JSON.stringify({rev:d.rev,j:JSON.stringify(d)})});if(!r.ok)throw new Error("HTTP "+r.status)}}),
    collection:c=>({onSnapshot:suite=>{
      const lire=async()=>{if(document.hidden)return;try{const o=await lit(c)||{};suite({docs:Object.keys(o).map(i=>{let d;try{d=JSON.parse(o[i].j)}catch(e){}return{id:i,data:()=>d}}),metadata:{fromCache:false}})}catch(e){}};
      lire();setInterval(lire,20000);document.addEventListener("visibilitychange",lire)}})}};
}
}

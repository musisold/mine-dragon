// Version en ligne : parties partagées par une base Firebase « Realtime Database », sous un code famille secret.
// Le lien .../#f-CODE, ouvert une fois, suffit à relier un téléphone.
{
const BASE=window.BASE_FIREBASE||"",CLE="mine-dragon-famille",bon=c=>/^[a-z0-9]{24,60}$/.test(c||"");
let code="";try{const h=location.hash.replace(/^#f-/,"");if(/^#f-/.test(location.hash)&&bon(h)){localStorage.setItem(CLE,h);history.replaceState(null,"",location.pathname)}code=localStorage.getItem(CLE)||""}catch(e){}
if(!bon(code))code="";
addEventListener("hashchange",()=>{if(/^#f-/.test(location.hash))location.reload()});
if(!window.claude&&BASE){
  const u=x=>BASE.replace(/\/+$/,"")+"/familles/"+code+"/"+x+".json",lit=async x=>{const r=await fetch(u(x));if(!r.ok)throw new Error("HTTP "+r.status);return r.json()};
  window.FAMILLE={code:()=>code,rejoindre(c){if(bon(c))localStorage.setItem(CLE,c)},lien(){if(!code){code=[...crypto.getRandomValues(new Uint8Array(28))].map(n=>"abcdefghijkmnpqrstuvwxyz23456789"[n%32]).join("");localStorage.setItem(CLE,code)}return location.origin+location.pathname+"#f-"+code}};
  window.claude={use:async n=>n!=="db"||!code?null:{copies:"copies/",
    // les parties sont rangées en texte, pour que Firebase n'en retire pas les listes vides
    doc:p=>({set:async d=>{const x=await lit(p+"/rev");if(x&&!/copies/.test(p)&&x>d.rev)throw new Error("plus récent en ligne");
      const r=await fetch(u(p),{method:"PUT",body:JSON.stringify({rev:d.rev,j:JSON.stringify(d)})});if(!r.ok)throw new Error("HTTP "+r.status)}}),
    collection:c=>({onSnapshot:suite=>{
      const lire=async()=>{if(document.hidden)return;try{const o=await lit(c)||{};suite({docs:Object.keys(o).map(i=>{let d;try{d=JSON.parse(o[i].j)}catch(e){}return{id:i,data:()=>d}}),metadata:{fromCache:false}})}catch(e){}};
      lire();setInterval(lire,20000);document.addEventListener("visibilitychange",lire)}})}};
}
}

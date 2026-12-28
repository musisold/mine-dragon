// CONTENU DU JEU : c'est ici qu'on ajoute des phrases et des calculs.
// Phrase : espace = nouveau mot, "-" = syllabes d'un même mot, "*...*" = le verbe,
// "_" = apostrophe collée au mot suivant (deux mots, deux jetons). Puis le verbe à l'imparfait (l'aide « Hier »).
const PHRASES = [
 ["Le dra-gon *dort*","dormait"],["Tho-mas *creu-se* la ter-re","creusait"],["Ju-lie *trou-ve* un ru-bis","trouvait"],
 ["Le dra-gon *cra-che* du feu","crachait"],["Pa-pa *por-te* le sac","portait"],["Tu *man-ges* une pom-me","mangeais"],
 ["Le chat *sau-te* sur le mur","sautait"],["Ma sœur *chan-te* très bien","chantait"],["Nous *grim-pons* sur le ro-cher","grimpions"],
 ["Tho-mas et Ju-lie *vont* au parc","allaient"],["Le di-no-sau-re *a* faim","avait"],["Je *cher-che* un dia-mant","cherchais"],
 ["Mon frè-re *est* dans la grot-te","était"],["Les en-fants *jou-ent* dans la cour","jouaient"],["Vous *cas-sez* la gros-se pier-re","cassiez"],
 ["Un la-pin *court* dans le jar-din","courait"],["Ma-man *a-chè-te* du cho-co-lat","achetait"],["La pe-ti-te fil-le *des-si-ne* un dra-gon","dessinait"],
 ["Le mi-neur *al-lu-me* sa lam-pe","allumait"],["Tu *tiens* la cor-de","tenais"],["Mes co-pains *gar-dent* le tré-sor","gardaient"],
 ["Le vol-can *est* très grand","était"],["Ju-lie *lit* un li-vre de di-no-sau-res","lisait"],["Je *vois* une pier-re bleue","voyais"],
 ["Le roi *por-te* une cou-ron-ne","portait"],["Nous *a-vons* deux pel-les","avions"],["Tho-mas *mon-te* sur la mon-ta-gne","montait"],
 ["Le pe-tit dra-gon *vo-le* très haut","volait"],["Les pi-ra-tes *ca-chent* le cof-fre","cachaient"],["Tu *es* mon meil-leur co-pain","étais"],
 ["La sou-ris *man-ge* du fro-ma-ge","mangeait"],["Mon pa-pi *ra-con-te* une his-toi-re","racontait"],["Le tri-cé-ra-tops *a* trois cor-nes","avait"],
 ["Ju-lie *met* son cas-que rou-ge","mettait"],["Vous *re-gar-dez* les é-toi-les","regardiez"],["Le train *en-tre* dans le tun-nel","entrait"],
 ["Je *bois* un ver-re de lait","buvais"],["Les dra-gons *ai-ment* les pier-res pré-ci-eu-ses","aimaient"],["Un hi-bou *dort* dans la grot-te","dormait"],
 ["Tho-mas *fait* un gros nœud","faisait"]
].map(x=>x.slice());
const PHRASES_APO = [
 ["Ju-lie *ai-me* l'_é-co-le","aimait"],["Ju-lie *trou-ve* de l'_or","trouvait"],["L'_oi-seau *chan-te*","chantait"],
 ["J'_*ai* un dra-gon","avais"],["Le mi-neur *boit* de l'_eau","buvait"],["J'_*ai-me* les dia-mants","aimais"],
 ["L'_ours *dort* dans la grot-te","dormait"],["Papa *ou-vre* l'_ar-moi-re".replace("Papa","Pa-pa"),"ouvrait"],
 ["Tho-mas et Ju-lie *vont* à l'_é-co-le","allaient"],["Le chat d'_A-li-ce *sau-te* sur le lit","sautait"],
 ["L'_œuf *est* dans le nid","était"],["Tu *grim-pes* sur l'_é-chel-le","grimpais"]
];
function lirePhrase(p){
  const mots=[];
  p[0].split(" ").forEach(b=>b.split("_").forEach((m,i,t)=>{
    const v=m[0]==="*"; const s=m.replace(/\*/g,"").split("-");
    mots.push({t:s.join(""),s,v,colle:i<t.length-1});
  }));
  const dire=f=>mots.map(m=>(f&&m.v?f:m.t)+(m.colle?"":" ")).join("").trim()+".";
  let hier=dire(p[1]); 
  return {mots,texte:dire(),hier};
}
// CALCULS, par étapes. Une étape s'ouvre quand la précédente devient solide.
const ETAPES=(()=>{
  const e=[["add10","Additions jusqu'à 10",[]],["dbl","Doubles et 10 + …",[]],["sou10","Soustractions jusqu'à 10",[]],
   ["add20","Additions qui passent par 10",[]],["dix","Additions entre 11 et 20",[]],["sou20","Soustractions entre 11 et 20",[]],
   ["sou20p","Soustractions qui passent par 10",[]],["mul","Multiplications jusqu'à 20",[]],["div","Divisions jusqu'à 20",[]]];
  const o={};e.forEach(x=>o[x[0]]=x[2]);
  for(let a=1;a<=19;a++)for(let b=1;b<=a&&a+b<=20;b++){
    const k=a+"+"+b;
    if(a+b<=10)o.add10.push(k);else if(a===b||a===10)o.dbl.push(k);else if(a<10)o.add20.push(k);else o.dix.push(k);
  }
  for(let a=2;a<=20;a++)for(let b=1;b<a&&b<=10;b++){
    const k=a+"-"+b;
    if(a<=10)o.sou10.push(k);else if(a%10>=b||b===10)o.sou20.push(k);else o.sou20p.push(k);
  }
  for(let a=2;a<=10;a++)for(let b=2;b<=a&&a*b<=20;b++)o.mul.push(a+"x"+b);
  for(let a=2;a<=10;a++)for(let b=2;b<=10&&a*b<=20;b++)o.div.push(a*b+":"+b);
  return e.map(x=>({id:x[0],nom:x[1],f:x[2]}));
})();
const GEMMES=[["quartz","Quartz","#f3b6cf",30],["amethyste","Améthyste","#9b5bd6",22],["topaze","Topaze","#ff9d2e",16],["emeraude","Émeraude","#19b36b",12],
 ["saphir","Saphir","#2f6df0",9],["rubis","Rubis","#e0243f",7],["opale","Opale","#6fe0d4",4],["diamant","Diamant","#d8f3ff",2]];
const BOUTIQUE=[["foulard","Foulard rouge",100,"acc"],["casque","Casque de mineur",200,"acc"],["corde","Corde d'escalade",300,"acc"],["lunettes","Lunettes d'aventurier",450,"acc"],
 ["couronne","Couronne en or",1200,"acc"],["rubis","Écailles rubis",250,"peau"],["saphir","Écailles saphir",250,"peau"],["amethyste","Écailles améthyste",500,"peau"],["or","Écailles d'or",1500,"peau"]];
const DINOS=[["trex","T-rex"],["trice","Tricératops"],["diplo","Diplodocus"],["stego","Stégosaure"],["ptera","Ptéranodon"],["ankylo","Ankylosaure"]];
const BRAVO=["Bien creusé !","Crac ! Joli coup !","Tu l'as eu !","Solide !","Beau travail !","Le rocher n'a rien vu venir !","Quel mineur !"];
const PRESQUE=["Roche dure ! On la casse ensemble.","Pas encore. Regarde, je t'aide.","Celle-là est coriace. À deux, on l'aura.","Presque ! Regarde bien."];
// Récompenses de la vraie vie proposées au départ : [nom, prix en éclats]. Modifiables dans l'espace parent.
const RECOMPENSES=[["Choisir le repas du soir",15],["Choisir le film",20],["Inviter un copain",40],["Choisir le restaurant",60]];

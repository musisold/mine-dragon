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
// Autres niveaux de calcul, choisis à la création du joueur. Les listes sont tirées avec une graine fixe : toujours les mêmes calculs sur tous les téléphones.
// Ne pas changer une graine, un nombre ou une règle d'une étape existante (les parties enregistrées y sont liées) ; ajouter plutôt une étape.
const ETAPES_PAR=(()=>{
  const tire=(graine,n,fait)=>{let g=graine;const h=(a,b)=>{g=(g*1103515245+12345)%2147483648;return a+Math.floor(g/2147483648*(b-a+1))},l=[];for(let i=0;i<4000&&l.length<n;i++){const x=fait(h);if(x&&l.indexOf(x)<0)l.push(x)}return l};
  const ch=n=>[Math.floor(n/100)%10,Math.floor(n/10)%10,n%10],plus=(a,b,max)=>a+b<=max?Math.max(a,b)+"+"+Math.min(a,b):"",moins=(a,b)=>a>b?a+"-"+b:"";
  const sans=(a,b)=>ch(a).every((x,i)=>x+ch(b)[i]<10),avec=(a,b)=>a%10+b%10>9,sansM=(a,b)=>ch(a).every((x,i)=>x>=ch(b)[i]);
  const N=26,tables=[["mul","Tables de multiplication",[]],["div","Divisions (tables)",[]]];
  for(let a=2;a<=10;a++)for(let b=2;b<=10;b++){if(b<=a)tables[0][2].push(a+"x"+b);tables[1][2].push(a*b+":"+b)}
  const cent=[
    ["add100a","Dizaines rondes : 30 + 40",tire(11,20,h=>plus(h(1,8)*10,h(2,8)*10,100))],
    ["add100b","Petits ajouts : 43 + 5",tire(12,N,h=>{const a=h(21,97),b=h(2,8);return a%10&&sans(a,b)?plus(a,b,100):""})],
    ["sou100a","Dizaines rondes : 80 − 30",tire(13,20,h=>moins(h(3,10)*10,h(1,8)*10))],
    ["sou100b","Petits retraits : 47 − 5",tire(14,N,h=>{const a=h(23,99),b=h(2,8);return sansM(a,b)?moins(a,b):""})],
    ["add100c","Sans retenue : 43 + 25",tire(15,N,h=>{const a=h(21,78),b=h(11,68);return a%10&&b%10&&sans(a,b)?plus(a,b,99):""})],
    ["add100d","On passe la dizaine : 47 + 8",tire(16,N,h=>{const a=h(23,89),b=h(3,9);return avec(a,b)?plus(a,b,100):""})],
    ["sou100c","On casse une dizaine : 52 − 7",tire(17,N,h=>{const a=h(21,95),b=h(3,9);return a%10<b?moins(a,b):""})],
    ["add100e","Avec retenue : 47 + 35",tire(18,N,h=>{const a=h(16,79),b=h(14,69);return avec(a,b)?plus(a,b,100):""})],
    ["sou100d","Avec retenue : 63 − 28",tire(19,N,h=>{const a=h(31,98),b=h(12,79);return a%10<b%10&&a-b>3?moins(a,b):""})]];
  const mille=[
    ["add1000a","Centaines rondes : 300 + 400",tire(21,20,h=>plus(h(1,8)*100,h(1,8)*100,1000))],
    ["add1000b","Centaines et petits nombres : 300 + 45",tire(22,N,h=>h(0,1)?plus(h(1,9)*100,h(11,99),1000):plus(h(11,79)*10,h(1,4)*100,999))],
    ["sou1000a","Centaines rondes : 900 − 400",tire(23,20,h=>moins(h(3,10)*100,h(1,8)*100))],
    ["add1000c","Dizaines : 340 + 250",tire(24,N,h=>{const a=h(12,78)*10,b=h(11,68)*10;return a%100&&b%100&&sans(a,b)?plus(a,b,999):""})],
    ["sou1000b","Dizaines : 680 − 240",tire(25,N,h=>{const a=h(23,99)*10,b=h(11,78)*10;return a%100&&b%100&&sansM(a,b)?moins(a,b):""})],
    ["add1000d","On passe la centaine : 370 + 250",tire(26,N,h=>{const a=h(13,79)*10,b=h(3,69)*10;return a%100+b%100>100?plus(a,b,1000):""})],
    ["sou1000c","On casse une centaine : 620 − 250",tire(27,N,h=>{const a=h(21,100)*10,b=h(3,79)*10;return a%100<b%100&&a-b>30?moins(a,b):""})],
    ["add1000e","Sans retenue : 342 + 215",tire(28,N,h=>{const a=h(111,787),b=h(111,687);return a%10&&b%10&&sans(a,b)?plus(a,b,999):""})],
    ["sou1000d","Sans retenue : 768 − 325",tire(29,N,h=>{const a=h(233,999),b=h(111,787);return b%10&&sansM(a,b)&&a-b>9?moins(a,b):""})],
    ["add1000f","Avec retenue : 347 + 285",tire(30,N,h=>{const a=h(115,789),b=h(105,699);return avec(a,b)?plus(a,b,1000):""})],
    ["sou1000e","Avec retenue : 623 − 287",tire(31,N,h=>{const a=h(221,998),b=h(105,789);return a%10<b%10&&a-b>20?moins(a,b):""})]];
  const o=l=>l.concat(tables).map(x=>({id:x[0],nom:x[1],f:x[2]}));
  return{20:ETAPES,100:o(cent),1000:o(mille)}})();
// Niveaux proposés : limite « rapide » en secondes, choix possibles pour l'adulte, âge conseillé à partir de
const NIVEAUX={20:{nom:"Jusqu'à 20",ex:"7 + 5",lim:2.5,lims:[2,2.5,3,4],age:0},100:{nom:"Jusqu'à 100",ex:"47 + 35",lim:5,lims:[3,4,5,6,8],age:9},1000:{nom:"De 100 à 1000",ex:"347 + 285",lim:8,lims:[4,6,8,10,15],age:10}};
const GEMMES=[["quartz","Quartz","#f3b6cf",30],["amethyste","Améthyste","#9b5bd6",22],["topaze","Topaze","#ff9d2e",16],["emeraude","Émeraude","#19b36b",12],
 ["saphir","Saphir","#2f6df0",9],["rubis","Rubis","#e0243f",7],["opale","Opale","#6fe0d4",4],["diamant","Diamant","#d8f3ff",2]];
const BOUTIQUE=[["foulard","Foulard rouge",100,"acc"],["casque","Casque de mineur",200,"acc"],["corde","Corde d'escalade",300,"acc"],["lunettes","Lunettes d'aventurier",450,"acc"],
 ["couronne","Couronne en or",1200,"acc"],["rubis","Écailles rubis",250,"peau"],["saphir","Écailles saphir",250,"peau"],["amethyste","Écailles améthyste",500,"peau"],["or","Écailles d'or",1500,"peau"]];
const DINOS=[["trex","T-rex"],["trice","Tricératops"],["diplo","Diplodocus"],["stego","Stégosaure"],["ptera","Ptéranodon"],["ankylo","Ankylosaure"]];
const BRAVO=["Bien creusé !","Crac ! Joli coup !","Tu l'as eu !","Solide !","Beau travail !","Le rocher n'a rien vu venir !","Quel mineur !"];
const PRESQUE=["Roche dure ! On la casse ensemble.","Pas encore. Regarde, je t'aide.","Celle-là est coriace. À deux, on l'aura.","Presque ! Regarde bien."];
// Récompenses de la vraie vie proposées au départ : [nom, prix en éclats]. Modifiables dans l'espace parent.
const RECOMPENSES=[["Choisir le repas du soir",15],["Choisir le film",20],["Inviter un copain",40],["Choisir le restaurant",60]];

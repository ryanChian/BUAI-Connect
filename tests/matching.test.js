const M=require('../site/match.js'),{list,missing}=require('../site/students.js');
const by=Object.fromEntries(list.map(p=>[p.id,p])),pr=M.match(list);
const t=x=>x.reduce((s,p)=>s+M.score(by[p.l],by[p.b]),0);
pr.forEach(x=>console.log(x.l,'<-',x.b,M.score(by[x.l],by[x.b])));
console.log('early',list.filter(p=>p.early).length,'avg',t(pr)/pr.length,'min',Math.min(...pr.map(x=>M.score(by[x.l],by[x.b]))),'gaps',M.gaps(list,pr).length);
// solver correctness: compare with brute force on small random problems
let wrong=0;const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));const P6=perms([0,1,2,3,4,5]);
for(let k=0;k<300;k++){const c=Array.from({length:6},()=>Array.from({length:6},()=>Math.floor(Math.random()*100)));const h=M.assign(c).reduce((s,j,i)=>s+c[i][j],0);if(h!==Math.min(...P6.map(p=>p.reduce((s,j,i)=>s+c[i][j],0))))wrong++}
let fails=0;for(let q=0;q<2000;q++){const n=[0,1,2,3].map(()=>Math.floor(Math.random()*13));const P=[];n.forEach((c,y)=>{for(let i=0;i<c;i++)P.push({...list[Math.floor(Math.random()*list.length)],id:y+'-'+i,year:y})});const r=M.match(P);if(M.gaps(P,r).length||r.some(x=>x.b[0]<=x.l[0]))fails++}
console.log('solver wrong',wrong,'/300; coverage fails',fails,'/2000');
const all=[...list,...missing];console.log(M.gaps(all,pr),M.suggest(all,pr,'riley','big').map(p=>p.name));
const over=list.filter(p=>[p.ind,p.role,p.path,p.want].some(a=>a.length>3)).map(p=>p.id);console.log('over the limit of 3:',over.length?over:'none');
// every tag a sample student has must exist in tags.js, and no default user may come back
const Tags=new Function(require('fs').readFileSync(require('path').join(__dirname,'../site/tags.js'),'utf8')+';return Tags')();
const stray=list.flatMap(p=>['ind','role','path'].flatMap(k=>p[k].filter(t=>!Tags.inGroup(k).includes(t)).map(t=>p.id+': '+t)));console.log('unknown tags:',stray.length?stray:'none');
const gone=['Food','Law','Government'].filter(t=>Tags.ALL[t]),noStartups=!Tags.inGroup('ind').includes('Startups'),maya=list.some(p=>p.id==='maya');
if(gone.length||noStartups||maya)console.log('industry list or default user is wrong',{gone,noStartups,maya});
if(wrong||fails||over.length||stray.length||gone.length||noStartups||maya)process.exitCode=1;

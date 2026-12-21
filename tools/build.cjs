// Monta estudo/<livro>.json a partir de estudos/*.js e grava index.html.
// Uso: node tools/build.cjs <pasta-do-projeto> <saida-index.html> <vc.json> <mrk.json> <books.json> [pasta-de-saida-do-estudo]
// Sem o último argumento, estudo/<livro>.json vai para <pasta-do-projeto>/estudo.
const fs=require('fs'),path=require('path'),vm=require('vm');
const [D,OUT,VCF,MRKF,BKF,ESTA]=process.argv.slice(2);const EST=ESTA||path.join(D,'estudo');
const VC=JSON.parse(fs.readFileSync(VCF,'utf8')),BK=JSON.parse(fs.readFileSync(BKF,'utf8'));
const slugOf=f=>{const m=f.match(/^(.+?)(-\d{2,3}(-\d{2,3})?)?\.js$/);return m[1]};
const books={};const warn=[];const PL=[],GL=[],SK=[],DI=[];
for(const f of fs.readdirSync(path.join(D,'estudos')).filter(f=>f.endsWith('.js')).sort()){
  const b=slugOf(f);if(!VC[b]){warn.push('livro desconhecido: '+f);continue}
  const ctx={STUDY:{},NOTES:{},GLOSS:[],PLACES:[],REFSTUDY:{},INTRO:{},SKIP:[],DICT:[]};vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(D,'estudos',f),'utf8'),ctx,{filename:f});
  const B=books[b]||(books[b]={s:{},n:{},r:{}});
  const ch=(k,what)=>{const m=k.match(/^(.+)-(\d+)$/);if(!m||m[1]!==b){warn.push(`${f}: chave ${what} ${k} fora do livro`);return null}return +m[2]};
  for(const k in ctx.STUDY){const c=ch(k,'STUDY');if(c)B.s[c]=ctx.STUDY[k]}
  for(const k in ctx.NOTES){const c=ch(k,'NOTES');if(c)B.n[c]=ctx.NOTES[k]}
  ctx.GLOSS.forEach(x=>{if(!GL.some(y=>y[0].toLowerCase()===x[0].toLowerCase()))GL.push([x[0],x[1],b]);else warn.push(f+': termo repetido '+x[0])});ctx.PLACES.forEach(x=>{if(!PL.some(y=>y.n.toLowerCase()===x.n.toLowerCase()))PL.push(Object.assign({b},x));else warn.push(f+': lugar repetido '+x.n)});Object.assign(B.r,ctx.REFSTUDY);
  if(ctx.INTRO[b])B.i=ctx.INTRO[b];
  ctx.SKIP.forEach(x=>SK.push([x[0],x[1]||b,f]));
  ctx.DICT.forEach(x=>DI.push(Object.assign({b0:b,f},x)));
}
// DICIONÁRIO: junta origem (língua, escrita, transliteração, sentido literal) aos termos do glossário; termos novos entram com a definição d.
DI.forEach(x=>{const m={l:x.l};['o','tr','lit'].forEach(k=>{if(x[k])m[k]=x[k]});if(x.nl)m.nl=1;
  const g=GL.find(y=>y[0].toLowerCase()===x.t.toLowerCase());
  if(g){g[4]=Object.assign(g[4]||{},m);if(x.d)warn.push(x.f+': '+x.t+' já existe no glossário; d ignorado')}
  else if(x.d)GL.push([x.t,x.d,x.b||x.b0,null,m]);else warn.push(x.f+': termo sem definição e fora do glossário: '+x.t)});
// Lugar com o mesmo nome de um termo do glossário: o lugar vence (tem mapa); o termo sai do glossário.
{const PN=new Set(PL.map(p=>p.n.toLowerCase()));for(let i=GL.length-1;i>=0;i--)if(PN.has(GL[i][0].toLowerCase()))GL.splice(i,1)}
// SKIP: termo do glossário/lugar que não deve virar link num livro (homônimos)
SK.forEach(([t,bk,f])=>{const g=GL.find(y=>y[0].toLowerCase()===t.toLowerCase()),p=PL.find(y=>y.n.toLowerCase()===t.toLowerCase());if(g)(g[3]=g[3]||[]).push(bk);if(p)(p.no=p.no||[]).push(bk);if(!g&&!p)warn.push(f+': SKIP de termo inexistente '+t)});
// validação
const names=Object.keys(BK.bkn).sort((a,b)=>b.length-a.length);
const RRE=new RegExp('(?<![\\p{L}\\d])('+names.join('|')+') (\\d+)\\.(\\d+)(?:[-–](\\d+))?','gu');
const chkRefs=(t,where)=>{for(const m of String(t).matchAll(RRE)){const code=BK.bkn[m[1]],b=BK.c2s[code],c=+m[2],v1=+m[3];const v=VC[b]&&VC[b][c-1];if(!v||v1>v)warn.push(`${where}: referência inválida ${m[0]}`)}};
for(const [b,B] of Object.entries(books)){
  for(const [c,S] of Object.entries(B.s)){const w=`${b} ${c}`,n=VC[b][c-1];
    if(!n){warn.push(w+': capítulo não existe');continue}
    for(const f of ['sum','ctx','outline','exp','keys','refs','q'])if(!S[f])warn.push(w+': falta '+f);
    if(S.outline&&S.exp&&S.outline.length!==S.exp.length)warn.push(w+': outline e exp com tamanhos diferentes');
    let last=0;(S.outline||[]).forEach(o=>{if(o[0]!==last+1)warn.push(`${w}: esboço começa em ${o[0]}, esperado ${last+1}`);if(o[1]<o[0])warn.push(w+': trecho invertido');last=o[1]});
    if(S.outline&&last!==n)warn.push(`${w}: esboço termina em ${last}, capítulo tem ${n}`);
    chkRefs(S.ctx,w);(S.exp||[]).forEach(e=>chkRefs(e,w));(S.refs||[]).forEach(r=>{chkRefs(r[0],w);if(!String(r[0]).match(RRE))warn.push(`${w}: ref não reconhecida "${r[0]}"`)});
    if(S.q)for(const k of ['obs','int','apl'])if(!S.q[k]||!S.q[k].length)warn.push(w+': faltam perguntas '+k);
  }
  for(const [c,N] of Object.entries(B.n)){const n=VC[b][c-1];let last=0;N.forEach(x=>{if(x[0]!==last+1)warn.push(`${b} ${c}: nota começa em ${x[0]}, esperado ${last+1}`);last=x[1];chkRefs(x[2],b+' '+c)});if(last!==n)warn.push(`${b} ${c}: notas até ${last} de ${n}`)}
}
fs.mkdirSync(EST,{recursive:true});
const HAS={};
for(const [b,B] of Object.entries(books)){
  const j=JSON.stringify(B);fs.writeFileSync(path.join(EST,b+'.json'),j);
  HAS[b]=Object.keys(B.s).map(Number).sort((a,b)=>a-b);
}
let s=fs.readFileSync(path.join(D,'src.html'),'utf8');
const parts={'__VC__':fs.readFileSync(VCF,'utf8'),'__MRK__':fs.readFileSync(MRKF,'utf8'),'__HAS__':JSON.stringify(HAS),'__PLACES__':JSON.stringify(PL),'__GLOSS__':JSON.stringify(GL),'__LINKS__':fs.readFileSync(path.join(D,'links.js'),'utf8')};
for(const [k,v] of Object.entries(parts)){if(s.split(k).length!==2)throw Error('placeholder '+k);if(k!=='__LINKS__'&&v.includes('</'))throw Error('</ em '+k);s=s.replace(k,()=>v)}
fs.writeFileSync(OUT,s);
const tot=Object.values(HAS).reduce((a,x)=>a+x.length,0);
console.log(`ok index ${s.length} B · lugares ${PL.length} · glossário ${GL.length} · livros com estudo ${Object.keys(HAS).length} · capítulos ${tot}`);
for(const [b,B] of Object.entries(books))console.log(' ',b,Object.keys(B.s).length,'cap',Object.keys(B.n).length,'notas',(fs.statSync(path.join(EST,b+'.json')).size/1024).toFixed(0)+'KB');
if(warn.length){console.log('AVISOS ('+warn.length+'):');warn.slice(0,80).forEach(w=>console.log(' -',w))}

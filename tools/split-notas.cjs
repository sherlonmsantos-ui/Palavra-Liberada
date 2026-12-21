const fs=require('fs'),vm=require('vm');
for(const f of process.argv.slice(2)){
  const ctx={NOTES:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
  const by={};for(const k of Object.keys(ctx.NOTES)){const m=k.match(/^(.+)-(\d+)$/);(by[m[1]]=by[m[1]]||{})[k]=ctx.NOTES[k];}
  for(const b in by){const ks=Object.keys(by[b]);const n=ks.map(k=>+k.split('-').pop());
    const name=`estudos/${b}-${String(Math.min(...n)).padStart(2,'0')}-${String(Math.max(...n)).padStart(2,'0')}.js`;
    const body=ks.map(k=>` '${k}':[\n`+by[b][k].map(r=>`  [${r[0]},${r[1]},${JSON.stringify(r[2]).replace(/'/g,"\\'").replace(/^"|"$/g,"'").replace(/\\"/g,'"')}]`).join(',\n')+'\n ]').join(',\n');
    fs.writeFileSync(name,'Object.assign(NOTES,{\n'+body+'\n});\n');console.log(name);}
  fs.unlinkSync(f);
}

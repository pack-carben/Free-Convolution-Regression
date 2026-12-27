const fs=require('node:fs');
global.window={};
require('./assets/catalog.js');
const {notes,topics,guide,details}=window.FCR;
const pad=n=>String(n).padStart(3,'0');
const valid=n=>Number.isInteger(n)&&n>0&&n<=notes.length;
const ref=n=>'['+pad(n)+'](#n'+pad(n)+')';
const output=['# 自由卷积回归 · 研究卡片','[回到首页](README.md) · [理论导读](GUIDE.md)','这是按问题重写的研究摘要和选定推导。关联编号指向被原文提及的其他研究。'];
if(notes.length!==181||topics.length!==8)throw Error('Missing research cards');
for(const [k,topic] of topics.entries()){
 const [slug,name,q,intro,ids]=topic;
 if(!ids.every(n=>valid(n)&&notes[n-1][1]===k))throw Error(slug);
 output.push('## '+name,q+' '+intro);
 notes.forEach(([title,g,refs,text],j)=>{
  if(g!==k)return;
  const id=j+1;
  if(!text||!refs.every(valid))throw Error(id);
  output.push('<a id="n'+pad(id)+'"></a>','### '+pad(id)+'　'+title,text);
  if(details[id])output.push(details[id].replace(/^## /gm,'#### '));
  const back=notes.flatMap((r,b)=>r[2].includes(id)?[b+1]:[]);
  if(refs.length)output.push('引用　'+refs.map(ref).join(' · '));
  if(back.length)output.push('被引用　'+back.map(ref).join(' · '));
 })
}
fs.writeFileSync('INDEX.md',output.join('\n\n')+'\n');
fs.writeFileSync('GUIDE.md',guide.replace(/notes\/[a-z]+\/(\d+)\.md/g,'INDEX.md#n$1')+'\n');
console.log(notes.length,'cards,',notes.reduce((a,r)=>a+r[2].length,0),'references,',Object.keys(details).length,'extended explanations');

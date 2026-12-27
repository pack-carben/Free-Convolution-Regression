const fs=require('node:fs');
global.window={};
require('./assets/catalog.js');
const {notes,topics,guide,details}=window.FCR;
const pad=n=>String(n).padStart(3,'0');
const valid=n=>Number.isInteger(n)&&n>0&&n<=notes.length;
const ref=n=>'['+pad(n)+'](#n'+pad(n)+')';
require('./assets/book.js');
const book=window.FCRBook,owner=new Map();
const parts=['# 自由卷积回归的基本理论','[交互模型](https://pack-carben.github.io/Free-Convolution-Regression/) · [原编号索引](INDEX.md) · [观测距离与自由响应](FRAMEWORK.md)','同一对候选分布能否解释训练谱，却给出不同的新谱？从第 1 章的反例出发，第 2 章改变设计以消除歧义，第 3 章将总体等式换成样本容差，第 4 章推导系数误差，第 5 章把误差传到新输入。专题 A 至 D 分别改变观测方式或作用机制。本文为研究稿，证明与适用条件仍待独立复核。',book.map((c,i)=>'- ['+(i<5?'第 '+(i+1)+' 章':'专题 '+'ABCD'[i-5])+'　'+c[1]+'](#ch'+(i+1)+')').join('\n'),'[复算第 3 章模拟实验](example.cjs)'];
const tex=require('./assets/katex.min.js');
let count=0;
for(const c of book)for(const m of c[4].matchAll(/(\$\$?)([\s\S]+?)\1/g)){
 tex.renderToString(m[2].trim(),{throwOnError:true,output:'mathml',strict:'ignore',displayMode:m[1].length===2});
 count++;
}
console.log('Checked',count,'formulas');
book.forEach(([name,title,desc,ranges,body],j)=>{
 const ids=ranges.split(' ').flatMap(v=>{const [a,b=a]=v.split('-').map(Number);return Array.from({length:b-a+1},(_,i)=>a+i)});
 for(const id of ids){
  if(!valid(id)||owner.has(id))throw Error('Invalid grouping '+id);
  owner.set(id,j+1);
 }
 parts.push('<a id="ch'+(j+1)+'"></a>','## '+(j<5?'第 '+(j+1)+' 章':'专题 '+'ABCD'[j-5])+'　'+title,desc,body.replace(/^(##+) /gm,'#$1 '),'<details><summary>关联研究记录（'+ids.length+'）</summary>\n\n'+ids.map(i=>'['+pad(i)+'](INDEX.md#n'+pad(i)+')').join(' · ')+'\n\n</details>');
});
if(owner.size!==notes.length)throw Error('Missing chapter assignments');
fs.writeFileSync('GUIDE.md',parts.join('\n\n')+'\n');
const output=['# 原始研究编号索引','[回到首页](README.md) · [阅读理论正文](GUIDE.md)','下列记录沿用原来的领域分组。每条记录都链接到归并后的章节。'];
if(notes.length!==181||topics.length!==8)throw Error('Missing research cards');
for(const [k,topic] of topics.entries()){
 const [slug,name,q,intro,ids]=topic;
 if(!ids.every(n=>valid(n)&&notes[n-1][1]===k))throw Error(slug);
 output.push('## '+name,q+' '+intro);
 notes.forEach(([title,g,refs,text],j)=>{
  if(g!==k)return;
  const id=j+1;
  if(!text||!refs.every(valid))throw Error(id);
  output.push('<a id="n'+pad(id)+'"></a>','### '+pad(id)+'　'+title,'[所属章节 · '+book[owner.get(id)-1][0]+'](GUIDE.md#ch'+owner.get(id)+')',text);
  if(details[id])output.push(details[id].replace(/^## /gm,'#### '));
  const back=notes.flatMap((r,b)=>r[2].includes(id)?[b+1]:[]);
  if(refs.length)output.push('引用　'+refs.map(ref).join(' · '));
  if(back.length)output.push('被引用　'+back.map(ref).join(' · '));
 })
}
fs.writeFileSync('INDEX.md',output.join('\n\n')+'\n');
fs.writeFileSync('FRAMEWORK.md',guide.replace(/notes\/[a-z]+\/(\d+)\.md/g,'INDEX.md#n$1')+'\n');
console.log(notes.length,'cards,',notes.reduce((a,r)=>a+r[2].length,0),'references,',Object.keys(details).length,'extended explanations');

'use strict';
const {topics, notes} = window.FCR;
const main = document.querySelector('#main');
const repo = 'https://github.com/pack-carben/Free-Convolution-Regression';
const pad = n => String(n).padStart(3,'0');
const file = i => 'INDEX.md#n'+pad(i);
const href = f => repo+'/blob/main/'+f;
const all = notes.map((_,k)=>k+1);
const groups = topics.map((_,k)=>all.filter(i=>notes[i-1][1]===k));
const back = n=>all.filter(i=>notes[i-1][2].includes(n));
const escapeHTML = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const row = (i,full=false)=>`<a class="row" href="#note/${i}"><span class="number">${pad(i)}</span><strong>${notes[i-1][0]}</strong>${full?'<span class="dim">'+topics[notes[i-1][1]][1]+'</span><span class="num">'+notes[i-1][2].length+' 条引用</span>':''}<span class="arr">↗</span></a>`;
const label = (s)=>'<div class="eyebrow">'+s+'</div>';
const book=window.FCRBook;
const idsFor=s=>s.split(' ').flatMap(v=>{const [a,b=a]=v.split('-').map(Number);return Array.from({length:b-a+1},(_,i)=>a+i)});
const chapters=book.map(([name,title,desc,ranges,body],i)=>({name,title,desc,ids:idsFor(ranges),body,n:i+1}));
const owner=i=>chapters.find(c=>c.ids.includes(i));
const chapterName=c=>c.n<=5?'第 '+c.n+' 章 · '+c.name:'专题 '+('ABCD'[c.n-6])+' · '+c.name;
const list=(start,end)=>chapters.slice(start,end).map(c=>`<a class="chapter" href="#chapter/${c.n}"><span class="step">${c.n<=5?'0'+c.n:'ABCD'[c.n-6]}</span><div><small>${c.name}</small><h3>${c.title}</h3><p>${c.desc}</p></div><span class="arr">→</span></a>`).join('');
const formula='<div class="equation" aria-label="G i 等于 A 自由加卷积 H i 与 beta 的自由乘卷积"><i>G</i><sub>i</sub> = <i>A</i> ⊞ (<i>H</i><sub>i</sub> ⊠ <em>β</em>)</div>';
const hero=`<section class="hero"><div>${label('Free Convolution Regression')}<h1>自由卷积回归</h1><p>给定几组输入谱与输出谱，学习它们共享的系数分布 β，再预测一组新输入的输出谱。</p>${formula}
<div class="meaning"><span><b>Hᵢ</b> 输入谱</span><span><b>β</b> 系数分布</span><span><b>A</b> 背景谱</span><span><b>Gᵢ</b> 输出谱</span></div>
<div class="actions"><a class="cta" href="#chapter/1">从模型读起 <b>→</b></a><a class="textlink" href="#guide">理论总览 ↗</a></div></div>
${experiment()}</section>`;
function experiment(){
 return `<figure class="lab"><div class="labHead"><span>两套模型，哪一套能预测新输入？</span><output id="hval" for="level"></output></div>
 <div class="keys"><span>甲 · 双点系数，单峰背景</span><span>乙 · 常数系数，双峰背景</span></div>
 <svg class="spectrum" role="img" viewBox="0 0 570 222" aria-label="两套模型在给定输入强度下的输出谱密度"></svg>
 <div class="levels"><label for="level">输入 H = δₕ</label><input id="level" type="range" min="0" max="2" step=".02" value="2"><div>${['背景','训练','预测'].map((t,n)=>'<button data-level="'+n+'">'+n+' '+t+'</button>').join('')}</div></div>
 <figcaption id="result" aria-live="polite"></figcaption></figure>`
}
// Density of the free sum of S_(1/4) and the equal two-point law at ±d, translated by 3+2h.
function curves(h,d){
 const t=.25,disc=Math.sqrt(t*t+8*t*d*d),lo=Math.sqrt(Math.max(0,(2*d*d+t-disc)/2)),hi=Math.sqrt((2*d*d+t+disc)/2);
 let line='',area='';
 for(const side of [-1,1]){
  let half='';
  for(let j=0;j<=240;j++){
   const u=side*((lo+hi)/2+(hi-lo)/2*Math.cos(Math.PI*j/240));
   const w=(t+Math.sqrt(t*t+16*d*d*u*u))/2;
   const density=Math.sqrt(Math.max(0,w-u*u-d*d))/(Math.PI*t);
   const x=3+2*h+2*u*(1-d*d/w);
   half+=(j?'L':'M')+(44+46*x).toFixed(3)+' '+(184-246*density).toFixed(3);
  }
  line+=half;
  // The inner endpoint can be above zero for a connected support.
  area+=half+'L'+half.split('L').pop().split(' ')[0]+' 184L'+half.slice(1).split(' ')[0]+' 184Z';
 }
 return {line,area};
}
function plot(){
 const svg=main.querySelector('.spectrum'),slider=main.querySelector('#level');
 if(!svg)return;
 const axes=[0,.2,.4,.6].map(y=>`<g transform="translate(44 ${184-y*246})"><path d="M0 0H506" stroke="#c7d3ca" stroke-dasharray="${y? '4 5':'none'}"/><text x="-9" y="5" text-anchor="end">${y}</text></g>`).join('')+[0,2,4,6,8,10].map(n=>`<text x="${44+46*n}" y="207" text-anchor="middle">${n}</text>`).join('');
 slider.oninput=()=>{
  const h=Number(slider.value),a=curves(h,h),b=curves(h,1);
  svg.innerHTML=`<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#0f8679" stop-opacity=".4"/><stop offset="1" stop-color="#0f8679" stop-opacity=".05"/></linearGradient></defs>
  <g fill="#526865" font-size="14">${axes}<text x="44" y="18">输出密度</text><text x="550" y="18" text-anchor="end">谱值</text></g>
  <path d="${a.area}" fill="url(#wash)"/><path d="${b.area}" fill="#e7793c" opacity=".13"/>
  <path d="${a.line}" fill="none" stroke="#00685f" stroke-width="3.2"/><path d="${b.line}" fill="none" stroke="#c34f24" stroke-width="2.5" stroke-dasharray="7 4"/>`;
  main.querySelector('#hval').textContent='h = '+h.toFixed(2);
  main.querySelector('#result').textContent=h===1?'两条输出谱完全重合。只有这一组，无法辨别哪一套系数是真的。':h===0?'输入归零，只剩背景。甲是单峰，乙的双峰来自背景。':h===2?'在 h = 1 时两套模型完全同谱。换到 h = 2，甲的双峰比乙分得更远。':h<.5?'甲的两段谱已合为一段，乙仍有谱隙。':h===.5?'甲的两段谱刚好在中心接触，乙仍有谱隙。':h<1?'甲的两段谱更靠近中心。两套系数的平均值都是 2。':'甲的两段谱向外分开，乙只随输入平移。';
  main.querySelectorAll('[data-level]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.level===h)));
 };
 main.querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>{slider.value=el.dataset.level;slider.oninput()});slider.oninput();
}
function home(){
 main.innerHTML=hero+`<section class="section mainline"><div class="chapterintro">${label('The model')}<h2>从一条回归式出发</h2><p>先问哪些数据能分辨系数，再推导怎样估计。最后回到同一个例子，检验新输入的预测。</p><a class="textlink" href="#guide">查看整套理论 →</a></div><div>${list(0,5)}</div></section>
 <section class="section"><div class="bar"><h2>改变一个假设</h2><a class="textlink" href="#branches">四个扩展专题 ↗</a></div><div class="branchlist">${list(5,9)}</div></section>`;
 plot()
}
function intro(branch=false){
 main.innerHTML=branch?`<div class="intro compact">${label('Model extensions')}<h1>改变一个假设</h1><p class="lead">基础回归观察多组输入谱和输出谱。以下四个专题分别改变可见数据、记录精度、作用路径和自由性假设。每个专题都说明原来的结论还能用到哪里。</p></div><div class="branchlist">${list(5,9)}</div><p class="actions"><a class="textlink" href="#map">按文献关联查看研究图谱 ↗</a></p>`:
 `<div class="intro compact">${label('Theory · 01 — 05')}<h1>自由卷积回归的基本理论</h1><p class="lead">每组实验给出一对谱。让同一条系数分布和同一条背景谱解释所有组，再用没有参与拟合的新组检验预测。</p>${formula}</div>
 <div class="section mainline"><div class="chapterintro"><h2>三个层次</h2><p><b>总体。</b> 如果知道每个谱的精确形状，β 是否唯一？</p><p><b>样本。</b> 只看到相关的特征值，怎样恢复 β，误差多大？</p><p><b>预测。</b> 如果只关心新组输出，必须准确恢复系数吗？</p></div><div>${list(0,5)}</div></div><div class="bar"><a class="textlink" href="#branches">四个扩展专题 →</a><a href="#framework">延伸阅读 · 观测距离与自由响应 ↗</a></div>`
}
function markdown(raw,typeset=false){
 const math=[];
 if(typeset) raw=raw.replace(/(\$\$?)([\s\S]*?)\1/g,(_,mark,x)=>'`FCRMATH'+(math.push([x.trim(),mark.length===2])-1)+'`');
 const result=document.createElement('template');
 result.innerHTML=marked.parse(raw.replace(/</g,'&lt;'),{gfm:true});
 const allowed='A H1 H2 H3 H4 H5 H6 STRONG EM BR HR P PRE CODE TABLE THEAD TBODY TR TH TD BLOCKQUOTE LI OL UL DEL'.split(' ');
 result.content.querySelectorAll('*').forEach(el=>{
  if(!allowed.includes(el.tagName)){el.replaceWith(document.createTextNode(el.textContent));return}
  const to=el.getAttribute('href')||'';
  for(const a of [...el.attributes])el.removeAttribute(a.name);
  if(el.tagName==='A'&&/^notes\/[a-z]+\/\d{3}\.md$/.test(to))el.href='#note/'+parseInt(to.split('/').pop());
  if(el.tagName==='A'&&/^https?:\/\//.test(to)){el.href=to;el.target='_blank';el.rel='noopener noreferrer'}
 });
 const walk=document.createTreeWalker(result.content,NodeFilter.SHOW_TEXT);
 const chunks=[];while(walk.nextNode())chunks.push(walk.currentNode);
 for(const node of chunks){
  if(!node.data.includes('_'))continue;
  const fragment=document.createDocumentFragment();
  const reg=/_\{([^{}]+)\}|_([A-Za-zβθ])/g;let pos=0;
  for(const m of node.data.matchAll(reg)){
   fragment.append(node.data.slice(pos,m.index));const sub=document.createElement('sub');
   sub.textContent=m[1]||m[2];fragment.append(sub);pos=m.index+m[0].length;
  }
  fragment.append(node.data.slice(pos));node.replaceWith(fragment);
 }
 if(typeset)result.content.querySelectorAll('code').forEach(el=>{
  const id=/^FCRMATH(\d+)$/.exec(el.textContent);
  if(!id)return;
  const [expr,displayMode]=math[+id[1]];
  const parent=el.parentElement,solo=displayMode&&parent?.tagName==='P'&&parent.childNodes.length===1;
  const box=document.createElement(solo?'div':'span');
  box.className=displayMode?'displayMath':'inlineMath';
  if(displayMode)box.tabIndex=0;
  katex.render(expr,box,{output:'mathml',displayMode,throwOnError:true,strict:'ignore',trust:false});
  (solo?parent:el).replaceWith(box);
 });
 return result.content;
}
function chapter(n){
 const c=chapters[n-1],prior=chapters[n-2],next=chapters[n],ext=n>5;
 const refs=[[2,6,9],[1,3,7],[2,4,6],[3,5,9],[4,8,7],[1,3,9],[2,5,9],[1,5,6],[1,6,7]][n-1];
 const jump=d=>'<a href="#chapter/'+d.n+'">'+chapterName(d)+'</a>';
 main.innerHTML=`<div class="crumb"><a href="#${ext?'branches':'guide'}">${ext?'扩展专题':'理论正文'}</a> / ${chapterName(c)} <span class="dim">研究稿</span></div>
 <div class="paper"><div style="min-width:0"><article><h1>${c.title}</h1></article>
 <div class="pager">${prior?jump(prior):'<a href="#guide">理论总览</a>'}${n===5?'<a href="#branches">下一步 · 扩展专题 →</a>':next?jump(next)+' →':'<a href="#guide">返回理论总览 →</a>'}</div>
 <details><summary>查阅本章合并的 ${c.ids.length} 条研究记录</summary>${c.ids.map(i=>row(i)).join('')}</details></div>
 <aside><h4>理论主线</h4>${chapters.slice(0,5).map(jump).join('')}<h4>扩展专题</h4>${chapters.slice(5).map(jump).join('')}<h4>与本章相连</h4>${refs.map(r=>'<a href="#chapter/'+r+'">'+chapters[r-1].title+' ↗</a>').join('')}</aside></div>`;
 const a=main.querySelector('article');a.append(markdown(c.body,true));
 const toc=document.createElement('div');toc.className='sectionList';
 const heads=[...a.querySelectorAll('h2')];
 heads.forEach((h,i)=>{
  h.id='section-'+(i+1);
  const link=document.createElement('a');link.href='#chapter/'+n+'/'+(i+1);link.textContent=h.textContent;toc.append(link)
 });
 a.querySelector('h1').after(toc);
 a.querySelectorAll('p>strong:first-child').forEach(el=>el.parentNode.classList.add('claim'));
 main.querySelectorAll('aside a').forEach(link=>link.classList.toggle('current',link.hash==="#chapter/"+n));
 if([2,5,7].includes(n)){heads[n===2?4:n===5?5:1].insertAdjacentHTML('beforebegin',experiment());plot()}
}
const links=Array.from({length:8},()=>Array(8).fill(0));
for(const [,a,refs] of notes)for(const i of refs){const b=notes[i-1][1];links[a][b]++;links[b][a]++}
const coord=[[300,182],[132,111],[286,58],[472,87],[505,212],[392,302],[137,290],[112,201]];
function network(k){
 const small=window.innerWidth<600;
 let g='',count=0;
 coord.forEach(([x,y],i)=>coord.slice(i+1).forEach(([u,v],offset)=>{
  let j=i+1+offset,w=links[i][j];if(!w)return;
  const lit=i===k||j===k;
  g+=`<path d="M${x} ${y} Q${(x+u)/2+12} ${(y+v)/2-13} ${u} ${v}" stroke="${lit?'#39857b':'#9aafa7'}" stroke-width="${.75+Math.min(w,10)*.18}" opacity="${lit?.8:.48}" fill="none"><title>${topics[i][1]} ↔ ${topics[j][1]} · ${w} 次跨篇引用</title></path>`;
 }));
 coord.forEach(([x,y],i)=>{
  const selected=k===i,color=selected?'#bf4c23':'#075f5c';
  let dots=groups[i].map((id,o)=>{
   let a=o*2.39996,r=14+Math.sqrt(o+1)*4.3,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
   return `<a href="#note/${id}" tabindex="-1" aria-label="${pad(id)} ${notes[id-1][0]}"><circle cx="${dx}" cy="${dy}" r="${2.15+Math.min(2,back(id).length*.32)}" fill="${color}" opacity=".58"><title>${pad(id)} ${notes[id-1][0]}</title></circle></a>`;
  }).join('');
  let wide=topics[i][1].length*(small?21:15)+19;
  g+=`<g transform="translate(${x} ${y})">${dots}<g class="node" data-k="${i}" tabindex="0" role="button" aria-pressed="${selected}" aria-label="${topics[i][1]}"><circle class="core" r="${selected?12:9}" fill="${color}" stroke="#fcfcf8" stroke-width="2.5"/><rect x="${-wide/2}" y="15" width="${wide}" height="${small?31:25}" fill="${selected?'#fff3e6':'#f1f5ef'}" rx="4"/><text text-anchor="middle" y="${small?38:33}" font-size="${small?21:15}" font-weight="600" fill="${color}">${topics[i][1]}</text></g></g>`;
 });
 const [slug,name,q,s,top]=topics[k];
 main.querySelector('#graph').innerHTML=g;
 main.querySelector('.detail').innerHTML=label('0'+(k+1)+'　/　'+name+'　·　'+groups[k].length+' 篇')+'<h3>'+q+'</h3><p>'+s+'</p>'+top.slice(0,4).map(i=>row(i)).join('')+'<a class="textlink" href="#index/'+k+'">查看本主题全部摘要 →</a>';
 main.querySelectorAll('.node').forEach(n=>{
   n.onclick=()=>{network(+n.dataset.k); if(small)main.querySelector('.detail').scrollIntoView({block:'nearest'})};
   n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();n.onclick();main.querySelector('[data-k="'+n.dataset.k+'"]').focus()}};
 });
}

function atlas(k){
 main.innerHTML='<div class="intro"><a href="#index" class="back">← 研究索引</a><h1>原稿引用图谱</h1><p class="lead">这里保留原稿按八个研究领域划分的引用网络。小点指向记录，线宽反映跨领域提及的次数。按模型阅读请进入<a class="textlink" href="#guide">理论正文</a>。</p></div><div class="grid"><div class="graph"><div class="legend">● 领域　· 记录　─ 跨领域提及</div><svg id="graph" role="group" viewBox="0 0 610 364" aria-label="按引用关系连接的八个研究领域"></svg></div><div class="detail"></div></div>';network(k);
}
function library(k,keyword){
 main.innerHTML=`<div class="intro">${label('Research library')}<h1>研究索引</h1><p class="lead">按题目、编号、主题或摘要内容检索。本页保留原始研究编号与领域标签。每条记录都可以回到对应章节。</p></div><div class="bar"><a class="textlink" href="#guide">按理论章节阅读 →</a><a class="textlink" href="#map">原稿引用图谱 ↗</a></div><div class="filters"><input type="search" placeholder="搜索题目或编号，例如 175、谱隙、热流" aria-label="检索摘要"><select aria-label="筛选主题"><option value="-1">全部主题</option>${topics.map((t,i)=>'<option value="'+i+'">'+t[1]+'</option>').join('')}</select><button>重置</button></div><div id="hits" class="micro" aria-live="polite"></div><div class="indexRows"></div>`;
 const input=main.querySelector('input'),select=main.querySelector('select');
 select.value=String(k);input.value=keyword;
 function filter(){
  const q=input.value.trim().toLowerCase().replaceAll('beta','β');
  const ids=all.filter(i=>{
   const [t,g,,f]=notes[i-1];return (+select.value===-1||g===+select.value)&&[pad(i),t,topics[g][1],f].join(' ').toLowerCase().includes(q);
  });
  main.querySelector('#hits').textContent=ids.length+' / '+notes.length+' 篇';
  main.querySelector('.indexRows').innerHTML=ids.map(i=>row(i,true)).join('')||'<p class="empty">没有找到对应摘要，请更换关键词或重置筛选。</p>';
  history.replaceState(null,'','#index/'+select.value+'/'+encodeURIComponent(input.value));
 }
 input.oninput=select.onchange=filter; main.querySelector('.filters button').onclick=()=>{input.value='';select.value='-1';filter()};filter();
}

function reader(i){
 const [title,k,refs,summary]=notes[i-1],c=owner(i);
 const refLinks=ids=>ids.length?ids.map(n=>'<a href="#note/'+n+'">'+pad(n)+'　'+notes[n-1][0]+'</a>').join(''):'<span class="dim">未标出轮次</span>';
 main.innerHTML=`<div class="crumb"><a href="#index">研究索引</a> / <a href="#chapter/${c.n}">${chapterName(c)}</a> / ${pad(i)}</div>
 <div class="paper"><div style="min-width:0"><article></article><a class="cta" href="#chapter/${c.n}">回到本章 · ${c.title} →</a></div>
 <aside><a class="textlink" href="${href(file(i))}">在 GitHub 查看 ↗</a><h4>原稿引用</h4>${refLinks(refs)}<h4>引用这条记录</h4>${refLinks(back(i))}<h4>同一章节</h4>${refLinks(c.ids.filter(n=>n!==i&&!refs.includes(n)&&!back(i).includes(n)).slice(0,3))}</aside></div>`;
 main.querySelector('article').append(markdown('# '+title+'\n\n'+summary+'\n\n'+(window.FCR.details[i]||'')+'\n\n> 这是原稿的简要记录。完整的问题背景与前后关系请参看所属章节。'));
}
function render(){
 const [page,id,q]=location.hash.slice(1).split('/');
 const k=+id,valid=Number.isInteger(k);let title='自由卷积回归',active=page||'home';
 if(page==='guide'||page==='branches'){intro(page==='branches');title=page==='guide'?'理论正文':'扩展专题'}
 else if(page==='chapter'&&valid&&chapters[k-1]){chapter(k);title=chapters[k-1].title;active=k<=5?'guide':'branches'}
 else if(page==='framework'){main.innerHTML='<div class="crumb"><a href="#guide">← 理论正文</a> / 延伸阅读</div><article class="about"></article>';main.querySelector('article').append(markdown(window.FCR.guide));title='观测距离与自由响应';active='guide'}
 else if(page==='note'&&valid&&notes[k-1]){reader(k);title=notes[k-1][0];active='index'}
 else if(page==='index'){let term='';try{term=decodeURIComponent(q||'')}catch{}library(valid&&topics[k]?k:-1,term);title='研究索引'}
 else if(page==='map'){atlas(valid&&topics[k]?k:0);title='原稿引用图谱';active='index'}
 else if(page==='route'&&[0,1,2].includes(k)){location.replace('#chapter/'+[4,6,9][k]);return}
 else if(page==='about'){
  title='关于项目';main.innerHTML=`<article class="about"><h1>关于自由卷积回归</h1>
 <p>本站按建模、识别、估计、风险和预测组织理论正文。扩展专题逐项解释不同的观测与算子假设。原始研究编号只用于追溯，编辑分类不代表逻辑依赖。</p>
 <h2>交互图怎样计算</h2><p>模型甲的背景为中心 3、方差 t = 1/4 的半圆律，系数是等权的 1 与 3。模型乙的系数恒为 2，背景是甲的背景与等权 ±1 分布的自由和。两者的输入均为 δₕ。</p>
 <p>甲取 d = h，乙取 d = 1。令 w = (t + √(t² + 16d²u²))/2。在 w ≥ d² + u² 的范围，谱值为 3 + 2h + 2u(1 − d²/w)，相应密度为 √(w − d² − u²)/(πt)。这是半圆自由卷积的解析参数曲线，参见<a href="https://arxiv.org/abs/1006.3684">半圆自由卷积的从属表示</a>。</p>
 <h2>引用与局限</h2><p>本文集由 AI 辅助推导与整理。正文给出选定推导、例子和研究稿结论，尚未经过同行评议或完整的优先权核查。研究索引保留 181 条摘要及原稿中的轮次关联，未包含全部证明、数据与实验代码。引用请注明章节、原编号及版本。</p><a href="${repo}">GitHub 仓库 ↗</a></article>`}
 else{home();active='home'}
 document.title=title+' · FCR Atlas';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+active));window.scrollTo(0,0);if(page==="chapter"&&q)document.getElementById("section-"+q)?.scrollIntoView()
}
window.addEventListener('hashchange',render);render();

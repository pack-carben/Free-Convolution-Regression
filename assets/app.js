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
const hero = `<section class="hero"><div>${label('Free Convolution Regression')}<h1>自由卷积回归</h1><p>当自变量、系数与因变量都是分布，能从有限的谱观测中，恢复一整条系数分布吗？</p><div class="actions"><a class="cta" href="#note/8">从模型开始 <b>→</b></a><a class="textlink" href="#guide">理论导读 ↗</a></div></div>
<figure><svg class="plot" viewBox="0 0 640 302" aria-label="等权二点律与方差为 t 的半圆分布的自由加卷积密度，临界值为 1" role="img"></svg>
<figcaption class="figline"><span>图 01　自由热流中的谱带合并</span><label><input type="range" id="time" aria-label="半圆分布方差" min="0.12" max="2.88" step="0.02" value="0.72"><output for="time"></output></label></figcaption></figure></section>`;
// Biane parametrization for the equal two-atom source at ±1. Do not connect through a gap.
function wave(){
 const svg=main.querySelector('.plot'),slider=main.querySelector('#time');
 const points=(t)=>{
  let path='';
  const gap=Math.sqrt(t*t+8*t),lo=Math.sqrt(Math.max(0,(2+t-gap)/2)),hi=Math.sqrt((2+t+gap)/2);
  for(const side of [-1,1]){
   for(let j=0;j<=175;j++){
    const u=side*((lo+hi)/2+(hi-lo)/2*Math.cos(Math.PI*j/175));
    const w=(t+Math.sqrt(t*t+16*u*u))/2,y2=Math.max(0,w-1-u*u);
    const x=2*u*(1-1/w),d=Math.sqrt(y2)/(Math.PI*t);
    path+=(j===0?'M':'L')+(244+42*t+x*62).toFixed(2)+' '+(180+37*t-202*d).toFixed(2);
   }
  }
  return path;
 };
 let p='';
 for(let i=0;i<=46;i++){
  const t=.12+i*.06;
  p+='<path d="'+points(t)+'" fill="#faf9f4" stroke="none"/><path d="'+points(t)+'" fill="none" stroke="#00645e" stroke-width="1.12" opacity="'+(.55+i*.009)+'"/>';
 }
 svg.innerHTML=`<g fill="none" stroke="#bacac0" stroke-dasharray="2 5" stroke-width=".8"><path d="M34 175H501M58 197H531M87 223H559M115 249H588M145 276H619M244 42V180L365 287"/></g>
 <g font-family="Georgia,serif" fill="#476560" font-size="17"><text x="12" y="23">μ<tspan baseline-shift="sub" font-size="12">t</tspan> = ½ (δ₋₁ + δ₁) ⊞ S<tspan baseline-shift="sub" font-size="12">t</tspan></text></g>
 ${p}<path id="slice" stroke="#d95726" stroke-width="3" fill="none" stroke-linejoin="round"/><text id="state" x="608" y="57" text-anchor="end" font-size="15" fill="#9c461f"></text>`;
 slider.oninput=()=>{let t=+slider.value;svg.querySelector('#slice').setAttribute('d',points(t));main.querySelector('output').textContent='t = '+t.toFixed(2);svg.querySelector('#state').textContent=t<1?'双谱带':t>1?'单谱带':'临界合并'};
 slider.oninput();
}
const routes=[['整条 β 能恢复到多准？','从两档输入的统计下界，看到任意输入设计的极限。',[57,58,169,170]],['为什么恰好需要三读？','从条件谱的存在性出发，比较三读估计和二读反例。',[173,174,175,176,177]],['观测能改变预测吗？','改变读谱时刻，再用一位实验检验自由性。',[178,179,180,181]]];
function paths(){return '<section class="section"><div class="bar"><h2>专题阅读</h2></div><div class="paths">'+routes.map(([t,s,ids],k)=>`<a href="#route/${k}"><small>0${k+1}　/　${ids.length} 篇</small><h3>${t} ↗</h3><p>${s}</p></a>`).join('')+'</div></section>'}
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
function atlas(home,k){
 main.innerHTML=(home?hero:'<div class="intro">'+label('Research network')+'<h1>研究图谱</h1><p class="lead">选择主题查看代表摘要，点选小圆点打开对应摘要。主题间的连线依据正文中明确引用的轮次生成，线越粗，跨主题引用越多。</p></div>')+
 `<section class="section"><div class="bar"><div><h2 style="display:inline">${home?'研究图谱':'主题关系'}</h2><span class="count">8 个主题　·　181 篇摘要</span></div><a class="textlink" href="${home?'#map':'#index'}">${home?'探索图谱':'研究索引'} ↗</a></div>
 <div class="grid"><div class="graph"><div class="legend">● 主题　· 摘要　─ 跨主题引用</div><svg id="graph" role="group" viewBox="0 0 610 364" aria-label="按引用关系连接的八个研究主题"></svg></div><div class="detail" aria-live="polite"></div></div></section>`+paths();
 if(home)wave(); network(k);
}
function library(k,keyword){
 main.innerHTML=`<div class="intro">${label('Research library')}<h1>研究索引</h1><p class="lead">按题目、编号、主题或摘要内容检索。每张研究卡片都可以沿引用关系继续阅读。</p></div><div class="filters"><input type="search" placeholder="搜索题目或编号，例如 175、谱隙、热流" aria-label="检索摘要"><select aria-label="筛选主题"><option value="-1">全部主题</option>${topics.map((t,i)=>'<option value="'+i+'">'+t[1]+'</option>').join('')}</select><button>重置</button></div><div id="hits" class="micro" aria-live="polite"></div><div class="indexRows"></div>`;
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
async function reader(i){
 const [title,k,refs,summary]=i===0?['统一原理导读',0,[8,57,58,155,169,175,176,177,178,181],'']:notes[i-1],src=i===0?'GUIDE.md':file(i),stamp=location.hash;
 const refLinks=ids=>ids.length?ids.map(n=>'<a href="#note/'+n+'">'+pad(n)+'　'+notes[n-1][0]+'</a>').join(''):'<span class="dim">未标出轮次</span>';
 const route=routes.find(r=>r[2].includes(i));
 main.innerHTML=`<div class="crumb"><a href="#index">研究索引</a> / <a href="#index/${k}">${topics[k][1]}</a> / ${pad(i)}　研究卡片</div><div class="paper"><div style="min-width:0"><article>正在读取摘要…</article><div class="pager">${i>1?'<a href="#note/'+(i-1)+'">← 上一篇</a>':''}<a href="#index/${k}">同主题摘要</a>${i<notes.length?'<a href="#note/'+(i+1)+'">下一篇 →</a>':''}</div></div><aside>
 <a class="textlink" href="${href(src)}" target="_blank" rel="noopener">在 GitHub 查看 ↗</a>
  <h4>本文引用</h4>${refLinks(refs)}<h4>引用本文</h4>${refLinks(back(i))}
 ${route?'<h4>同一专题</h4><a href="#route/'+routes.indexOf(route)+'">'+route[0]+'</a>':''}
 <h4>其他阅读</h4>${refLinks(topics[k][4].filter(n=>n!==i&&!refs.includes(n)&&!back(i).includes(n)).slice(0,3))}</aside></div>`;
 try{
  const raw=i===0?window.FCR.guide:'# '+title+'\n\n'+summary+'\n\n'+(window.FCR.details[i]||'')+'\n\n## 所属主题\n\n'+topics[k][2]+' '+topics[k][3]+'\n\n> 研究摘要 · 这张卡片用于定位问题，不包含完整证明。';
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
  main.querySelector('article').replaceChildren(result.content);
 }catch(e){if(location.hash===stamp)main.querySelector('article').innerHTML='<h1>'+title+'</h1><p>卡片未能载入。<a href="'+href(src)+'">在 GitHub 打开 →</a></p>'}
}
function render(){
 const [page='home',id,query]=location.hash.slice(1).split('/');
 const k=+id,group=Number.isInteger(k)&&topics[k]?k:-1;
 let title='自由卷积回归';
 if(page==='guide'){reader(0);title='理论导读';main.querySelector('.crumb').innerHTML='<a href="#home">首页</a> / 理论导读　·　研究框架';main.querySelector('.pager').innerHTML='<a href="#note/8">进入回归模型 →</a>'}
 else if(page==='note'&&Number.isInteger(k)&&notes[k-1]){reader(k);title=notes[k-1][0]}
 else if(page==='index'){let term='';try{term=decodeURIComponent(query||'')}catch{}library(group,term);title='研究索引'}
 else if(page==='about'){title='关于项目';main.innerHTML=`<article class="about"><h1>关于自由卷积回归</h1>
 <p>如果输入和输出都是谱分布，怎样学习它们之间的作用规律？这个项目从模型 Gᵢ = A ⊞ (Hᵢ ⊠ β) 出发。Hᵢ 是输入分布，A 是共同背景，β 是未知系数分布。符号 ⊞ 与 ⊠ 分别表示自由加卷积与自由乘卷积。</p>
 <h2>如何阅读</h2><p>先看<a href="#note/8">第 008 篇的估计问题</a>。再看<a href="#note/57">第 057 篇的抽样模型</a>，比较它与<a href="#note/175">第 175 篇的条件三读</a>。独立谱读数、同一矩阵的特征值和条件复测提供的信息不同，结论不能直接互换。</p>
 <h2>首页的曲线</h2><p>从 ±1 各半的分布出发，加上方差 t 的自由半圆噪声。图中颜色较深的橙线表示当前截面。t &lt; 1 时两段谱之间有空隙，t = 1 时在零点接触，t &gt; 1 时成为一段。横向是谱位置，纵向为密度，各截面沿深度方向平移。</p>
 <p>参数 u 下令 w = (t + √(t² + 16u²))/2。在 w ≥ 1 + u² 的范围，横坐标 x = 2u(1 − 1/w)，密度为 √(w − 1 − u²)/(πt)。详见<a href="https://arxiv.org/abs/1006.3684">半圆自由卷积的从属表示</a>。</p>
 <h2>资料与引用</h2><p>这是由 AI 辅助推导与整理的开放研究笔记，以研究卡片整理尚待复核的推导、数值问题和反例。原始轮次编号保留。图谱按原稿中明确提及的轮次建立关联，主题分类和专题顺序由编辑整理。引用请注明篇名、编号及 Git 提交版本。摘要未经过同行评议，尚未系统核实首创性。</p>
 <p>本站发布按问题重新撰写的摘要与选定推导，未公开实验原件与完整证明。<a href="${repo}">查看项目仓库</a>。</p></article>`}
 else if(page==='route'&&Number.isInteger(k)&&routes[k]){const [t,s,ids]=routes[k];title=t;main.innerHTML='<div class="intro">'+label('Reading path 0'+(k+1))+'<h1>'+t+'</h1><p class="lead">'+s+'</p></div>'+ids.map(n=>row(n)).join('')+paths()}
 else{atlas(page!=='map',group<0?0:group);if(page==='map')title='研究图谱'}
 document.title=title+' · FCR Atlas';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+(page==='note'?'index':page||'home')));window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
render();


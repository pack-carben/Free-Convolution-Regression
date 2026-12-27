// Chapter 3.5. Independent scalar spectrum readings, no data files or packages.
'use strict';
const t=.25, J=24, M=7, K=4, seed=20261227;
let state=seed;
function uniform(){state=(Math.imul(1664525,state)+1013904223)>>>0;return (state+.5)/4294967296}
// Parametric density of the free sum of the equal pair at ±d and a semicircle.
function density(x,d){
 const disc=Math.sqrt(t*t+8*t*d*d);
 let lo=Math.sqrt(Math.max(0,(2*d*d+t-disc)/2)),hi=Math.sqrt((2*d*d+t+disc)/2);
 const W=u=>(t+Math.sqrt(t*t+16*d*d*u*u))/2;
 const pos=u=>2*u*(1-d*d/W(u));
 x=Math.abs(x);
 if(x<pos(lo)||x>pos(hi))return 0;
 for(let i=0;i<55;i++){
  const u=(lo+hi)/2;
  if(pos(u)<x)lo=u;else hi=u;
 }
 return Math.sqrt(Math.max(0,W(lo)-lo*lo-d*d))/(Math.PI*t);
}
function sample(h){
 const peak=1/(Math.PI*Math.sqrt(t));
 for(;;){
  const x=(2*uniform()-1)*(1+h);
  if(uniform()*peak<density(x,h))return 3+2*h+x;
 }
}
// Solving z <- z + 1/w - 1/C(z). Return R(w) = z - 1/w.
function R(xs,j){
 const arg=2*Math.PI*j/J, x0=20*M*Math.cos(arg), y0=-20*M*Math.sin(arg);
 let x=x0,y=y0;
 for(let iter=0;iter<64;iter++){
  let a=0,b=0;
  for(const v of xs){const u=x-v,r=u*u+y*y;a+=u/r;b-=y/r}
  const c=xs.length/(a*a+b*b), dx=x0-a*c,dy=y0+b*c;
  x+=dx;y+=dy;
  if(Math.hypot(dx,dy)<1e-10)return [x-x0,y-y0]
 }
 throw Error('No convergence')
}
const frequencies=Array.from({length:J},(_,i)=>i);
const transform=q=>frequencies.map(i=>R(q,i));
const candidates=[];
function grid(q=[],start=0){
 if(q.length===K){candidates.push({q,R:transform(q)});return}
 for(let l=start;l<=8;l++)grid([...q,1+l/4],l)
}
grid();
function estimate(a,b){
 const u=transform(a),v=transform(b);
 let min=Infinity,best;
 for(const p of candidates){
  const loss=Math.max(...frequencies.map(j=>Math.hypot(v[j][0]-u[j][0]-p.R[j][0],v[j][1]-u[j][1]-p.R[j][1])));
  if(loss<min){best=p.q;min=loss}
 }
 return [best,min]
}
// Integrate the CDF distance to the true blank semicircle.
// On [-1,1], total variation of the absolute difference is at most 2.
function blankError(xs,m=65536){
 const y=xs.map(x=>x-3).sort((a,b)=>a-b);
 let j=0,sum=0;
 for(let i=0;i<m;i++){
  const x=2*i/m-1;
  while(j<y.length&&y[j]<=x)j++;
  const F=.5+(Math.asin(x)+x*Math.sqrt(1-x*x))/Math.PI;
  sum+=Math.abs(j/y.length-F);
 }
 return [2*sum/m,4/m]
}
const data=[0,1].map(h=>Array.from({length:8192},()=>sample(h)));
for(const n of [32,128,512,2048,8192]){
 const [q,loss]=estimate(...data.map(xs=>xs.slice(0,n)));
 const distance=q.reduce((v,x,i)=>v+Math.abs(x-(i<K/2?1:3)),0)/K;
 const [blank,err]=blankError(data[0].slice(0,n));
 console.log(n,q.join(' '),loss.toPrecision(6),distance,'blank W1 approx',blank,'h=2 prediction bound',blank+err+2*distance)
}

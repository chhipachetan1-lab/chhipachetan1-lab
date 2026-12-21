import fs from 'fs';
const J=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const cfg=J('config.json'),photo=J('photo.json'),icons=J('icons.json');
const user=process.env.GITHUB_REPOSITORY_OWNER||'', token=process.env.GITHUB_TOKEN;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const cut=(s,n)=>s&&s.length>n?s.slice(0,n-1)+'…':s||'';
const RED=['#161b22','#2b0b0e','#4a0d12','#6e1117','#96151c','#bd1c22','#e5282c','#ff5a52','#ff9d94'];

let d={stats:{Commits:0,PRs:0,Issues:0,Stars:0,Repos:0},langs:[],days:Array(371).fill(0),total:0,repos:[]};
if(token&&user){
  const q=`query($u:String!){user(login:$u){contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}
  repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:PUSHED_AT,direction:DESC}){totalCount nodes{name description url stargazerCount primaryLanguage{name} languages(first:10){edges{size node{name}}}}}}}`;
  const r=await(await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`bearer ${token}`},body:JSON.stringify({query:q,variables:{u:user}})})).json();
  if(!r.data?.user)throw new Error(JSON.stringify(r));
  const u=r.data.user,c=u.contributionsCollection,n=u.repositories.nodes,L={};
  n.forEach(x=>x.languages.edges.forEach(e=>L[e.node.name]=(L[e.node.name]||0)+e.size));
  d={stats:{Commits:c.totalCommitContributions,PRs:c.totalPullRequestContributions,Issues:c.totalIssueContributions,Stars:n.reduce((a,x)=>a+x.stargazerCount,0),Repos:u.repositories.totalCount},
   langs:Object.entries(L).sort((a,b)=>b[1]-a[1]),days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(x=>x.contributionCount)),total:c.contributionCalendar.totalContributions,
   repos:n.filter(x=>x.name.toLowerCase()!==user.toLowerCase())};
}

fs.mkdirSync('cards',{recursive:true});
const rect=(x,y,s,f,extra='',inner='')=>`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="1.5" fill="${f}" ${extra}>${inner}</rect>`;
const text=(x,y,t,size=14,fill='#e6edf3',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(t)}</text>`;
const fade=t=>`class="f" style="animation-delay:${t.toFixed(2)}s"`;
const save=(n,w,h,body)=>fs.writeFileSync(`cards/${n}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="ui-monospace,Consolas,monospace"><style>.f{opacity:0;animation:f .5s forwards}@keyframes f{to{opacity:1}}.p{opacity:0;animation:p 14s infinite}@keyframes p{0%{opacity:0}4%,85%{opacity:1}92%,100%{opacity:0}}</style><rect width="${w}" height="${h}" rx="10" fill="#05070a"/>${body}</svg>`);
const head=t=>rect(24,20,10,RED[6])+text(42,30,t,15,'#ff7b72');

// header: photo + name
const F={A:'01110 10001 10001 11111 10001 10001 10001',B:'11110 10001 11110 10001 10001 10001 11110',C:'01111 10000 10000 10000 10000 10000 01111',D:'11110 10001 10001 10001 10001 10001 11110',E:'11111 10000 11110 10000 10000 10000 11111',F:'11111 10000 11110 10000 10000 10000 10000',G:'01111 10000 10000 10111 10001 10001 01111',H:'10001 10001 11111 10001 10001 10001 10001',I:'11111 00100 00100 00100 00100 00100 11111',J:'00111 00010 00010 00010 00010 10010 01100',K:'10001 10010 11100 10010 10001 10001 10001',L:'10000 10000 10000 10000 10000 10000 11111',M:'10001 11011 10101 10101 10001 10001 10001',N:'10001 11001 10101 10011 10001 10001 10001',O:'01110 10001 10001 10001 10001 10001 01110',P:'11110 10001 10001 11110 10000 10000 10000',Q:'01110 10001 10001 10001 10101 10010 01101',R:'11110 10001 10001 11110 10100 10010 10001',S:'01111 10000 01110 00001 00001 00001 11110',T:'11111 00100 00100 00100 00100 00100 00100',U:'10001 10001 10001 10001 10001 10001 01110',V:'10001 10001 10001 10001 10001 01010 00100',W:'10001 10001 10001 10101 10101 11011 10001',X:'10001 01010 00100 00100 00100 01010 10001',Y:'10001 01010 00100 00100 00100 00100 00100',Z:'11111 00001 00010 00100 01000 10000 11111'};
let h='';
photo.forEach((row,y)=>row.forEach((v,x)=>{if(v)h+=rect(20+x*6,20+y*6,5,RED[v],`class="p" style="animation-delay:${(y*.11+Math.random()*.35).toFixed(2)}s"`)}));
const word=cfg.name.split(' ')[0].toUpperCase().replace(/[^A-Z]/g,''), cols=Math.max(word.length*6-1,1), c=Math.min(18,560/cols), nx=290, ny=60;
for(let x=0;x<cols;x++)for(let y=0;y<7;y++){
  const on=F[word[Math.floor(x/6)]]?.split(' ')[y][x%6]==='1', start=RED[Math.floor(Math.random()*5)];
  h+=rect(nx+x*c,ny+y*c,c-2,start,'',`<animate attributeName="fill" from="${start}" to="${on?RED[6]:RED[0]}" begin="${(1+x*.05+Math.random()*.5).toFixed(2)}s" dur=".6s" fill="freeze"/>`);
}
h+=text(nx,ny+7*c+35,cfg.name,20,'#fff')+text(nx,ny+7*c+60,cfg.tagline,14,'#9da7b3');
save('header',880,280,h);

// about: git log
let a=head('git log --about-me'), n=cfg.about.length;
a+=`<line x1="29" y1="55" x2="29" y2="${55+(n-1)*30}" stroke="${RED[5]}" stroke-width="2" stroke-dasharray="600" stroke-dashoffset="600"><animate attributeName="stroke-dashoffset" to="0" dur="${n*.6}s" fill="freeze"/></line>`;
cfg.about.forEach((t,i)=>a+=`<g ${fade(i*.6)}><circle cx="29" cy="${55+i*30}" r="5" fill="${RED[6]}"/>${text(48,60+i*30,cut(t,90))}</g>`);
save('about',880,75+n*30,a);

// stack
let s=head('ls ~/stack');
cfg.stack.forEach((k,i)=>{const I=icons[k],x=24+(i%8)*105,y=48+Math.floor(i/8)*90,col=!I||['#000000','#181717','#092E20'].includes(I.c)?'#fff':I.c;
  s+=`<g ${fade(i*.25)}><rect x="${x}" y="${y}" width="94" height="80" rx="8" fill="#11151c"/>${I?`<path transform="translate(${x+31},${y+12}) scale(1.33)" fill="${col}" d="${I.p}"/>`:''}${text(x+47,y+66,k,11,'#c9d1d9','text-anchor="middle"')}</g>`});
save('stack',880,55+Math.ceil(cfg.stack.length/8)*90,s);

// stats towers
let t=head('stats --public --last-year');const max=Math.max(...Object.values(d.stats),1);
Object.entries(d.stats).forEach(([k,v],i)=>{const x=70+i*165,blocks=v?Math.max(1,Math.round(v/max*8)):0;
  for(let j=0;j<blocks;j++)t+=rect(x,170-j*16,14,RED[6],fade(i*.2+j*.12))+rect(x+16,170-j*16,14,RED[5],fade(i*.2+j*.12));
  t+=text(x+15,208,v,18,'#fff','text-anchor="middle"')+text(x+15,228,k,12,'#9da7b3','text-anchor="middle"')});
save('stats',880,245,t);

// languages: 100 squares
let l=head('languages'), i=0;const tot=d.langs.reduce((a,x)=>a+x[1],0), pal=['#ff5a52','#bd1c22','#ff9d94','#6e1117','#e6edf3'];
const top=d.langs.slice(0,4);if(d.langs.length>4)top.push(['Other',d.langs.slice(4).reduce((a,x)=>a+x[1],0)]);
let acc=0;top.forEach(([name,size],k)=>{acc+=size;const end=Math.round(acc/tot*100);
  l+=rect(560,52+k*24,12,pal[k])+text(582,63+k*24,`${name} ${(size/tot*100).toFixed(1)}%`,13);
  for(;i<end;i++)l+=rect(24+(i%25)*20,48+Math.floor(i/25)*20,17,pal[k],fade(i*.02))});
if(!tot)l+=text(24,70,'No public code yet',13,'#9da7b3');
save('languages',880,185,l);

// streak
let best=[0,0],run=0;d.days.forEach((v,k)=>{run=v?run+1:0;if(run>best[0])best=[run,k-run+1]});
let g=head(`${d.total} contributions · longest streak: ${best[0]} days`);const m=Math.max(...d.days,1);
d.days.forEach((v,k)=>{const x=24+Math.floor(k/7)*15.7,y=48+(k%7)*15.7,inS=k>=best[1]&&k<best[1]+best[0];
  g+=rect(x,y,13,v?RED[2+Math.ceil(v/m*4)]:RED[0],'',inS?`<animate attributeName="fill" to="${RED[8]}" begin="${(1+(k-best[1])*.15).toFixed(2)}s" dur=".3s" fill="freeze"/>`:'')});
save('streak',880,175,g);

// projects
const P=(cfg.projects.length?cfg.projects.map(p=>d.repos.find(r=>r.name===p)).filter(Boolean):d.repos).slice(0,50);
P.forEach((r,k)=>save(`project${k}`,435,120,rect(20,22,10,RED[6])+text(38,32,cut(r.name,38),16,'#ff7b72')+text(20,65,cut(r.description||'No description yet',48),13,'#c9d1d9')+text(20,100,`${r.primaryLanguage?.name||''}  ★ ${r.stargazerCount}`,12,'#9da7b3')));

const url={Instagram:v=>`https://instagram.com/${v}`,GitHub:v=>`https://github.com/${v}`,LinkedIn:v=>`https://linkedin.com/in/${v}`,Email:v=>`mailto:${v}`};
const links=Object.entries({...cfg.links,GitHub:cfg.links.GitHub||user}).filter(([k,v])=>v&&url[k]);
links.forEach(([k])=>save(`link-${k}`,160,44,text(80,28,k,14,'#ff7b72','text-anchor="middle"')));

let f=head('git push origin main');
for(let k=0;k<40;k++)f+=rect(24+k*16,48,13,RED[6],fade(.5+k*.06));
f+=`<g ${fade(3.2)}>${text(24,88,'Everything up-to-date',13,'#9da7b3')}</g>`;
save('footer',880,105,f);

const img=(n,w='100%')=>`<img src="cards/${n}.svg" width="${w}" alt="${n}">`;
fs.writeFileSync('README.md',[...['header','about','stack','stats','languages','streak'].map(x=>img(x)),
 P.map((r,k)=>`<a href="${r.url}">${img(`project${k}`,'49%')}</a>`).join('\n'),
 `<p align="center">${links.map(([k,v])=>`<a href="${esc(url[k](v))}">${img(`link-${k}`,'140')}</a>`).join(' ')}</p>`,img('footer')].join('\n\n')+'\n');

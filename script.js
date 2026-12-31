const $ = s => document.querySelector(s);
const experience = $('#experience');
const flowersHost = $('#flowers');
const opening = $('#opening');
const replay = $('#replay');
const startScreen = $('#startScreen');
const startButton = $('#startButton');
const canvas = $('#fireworks');
const ctx = canvas.getContext('2d');

// x, y = centro de cada rosa; s = tamaño. Todos los tallos nacen en (300,500).
const roses = [
  {x:300,y:90,s:1.15},{x:195,y:150,s:1},{x:405,y:145,s:1},
  {x:100,y:250,s:.85},{x:500,y:250,s:.85},{x:232,y:275,s:.9},{x:368,y:270,s:.9}
];
const sleep = ms => new Promise(r=>setTimeout(r,ms));

const petals = [
  'M0 46C-30 46 -52 22 -48 -10C-38 -12 -28 -6 -22 2',
  'M0 46C30 46 52 22 48 -10C38 -12 28 -6 22 2',
  'M-42 -10C-44 -36 -24 -50 -6 -40C6 -54 34 -48 42 -10',
  'M-30 0C-30 24 -10 32 4 30C24 28 34 10 30 -12C20 -32 -12 -34 -22 -14C-28 4 -10 18 6 16C22 12 22 -12 8 -16C-6 -20 -14 -4 -4 2C4 6 10 -2 6 -6',
  'M-32 4C-16 28 20 30 34 2'
];
function buildFlowers(){
  flowersHost.innerHTML=roses.map(({x,y,s})=>{
    const mid=300+(x-300)*.25, base=y+46*s;
    const leafX=300+(x-300)*.42, leafY=500-(500-base)*.45, d=x<300?-1:1;
    return `<g class="rose">
      <path class="stem" pathLength="1" d="M300 500C${mid} 430 ${x} ${base+80} ${x} ${base}"/>
      <path class="stem" pathLength="1" d="M${leafX} ${leafY}q${d*34} -30 ${d*52} -8q${-d*22} 26 ${-d*52} 8"/>
      <g transform="translate(${x} ${y}) scale(${s})">${petals.map(p=>`<path class="bloom" pathLength="1" d="${p}"/>`).join('')}</g>
    </g>`;
  }).join('');
}
function makeStars(){
  const host=$('#stars'); host.innerHTML='';
  for(let i=0;i<145;i++){
    const s=document.createElement('i');s.className='star';
    s.style.left=(Math.random()*100)+'%';s.style.top=(Math.random()*76)+'%';
    s.style.opacity=(.25+Math.random()*.75).toFixed(2);
    s.style.setProperty('--d',(2+Math.random()*4)+'s');
    s.style.animationDelay=(-Math.random()*5)+'s';
    if(Math.random()>.88){s.style.width='3px';s.style.height='3px'}
    host.appendChild(s);
  }
}
let particles=[], raf=0, lastBurst=0, started=false;
function resize(){canvas.width=Math.floor(innerWidth*devicePixelRatio);canvas.height=Math.floor(innerHeight*devicePixelRatio);ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}
window.addEventListener('resize',resize);resize();
function burst(x,y){
  const colors=['#ffd9a8','#ff577c','#b6fff0','#d5b8ff','#ffffff'];
  const color=colors[Math.floor(Math.random()*colors.length)];
  const count=55+Math.floor(Math.random()*35);
  for(let i=0;i<count;i++){
    const a=Math.PI*2*i/count+Math.random()*.08, speed=1.1+Math.random()*3.2;
    particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:55+Math.random()*35,max:90,color,size:.7+Math.random()*1.6});
  }
}
function animateFireworks(t){
  const w=innerWidth,h=innerHeight;
  ctx.clearRect(0,0,w,h);
  if(t-lastBurst>850 && experience.classList.contains('sky-on')){
    burst(w*(.12+Math.random()*.76),h*(.12+Math.random()*.43));lastBurst=t;
  }
  particles=particles.filter(p=>p.life>0);
  for(const p of particles){
    p.x+=p.vx;p.y+=p.vy;p.vy+=.018;p.vx*=.992;p.vy*=.992;p.life--;
    ctx.globalAlpha=Math.max(0,p.life/p.max);
    ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  raf=requestAnimationFrame(animateFireworks);
}
let runId=0;
function reset(){
  experience.classList.remove('sky-on');
  opening.classList.remove('on','fall','impact');
  flowersHost.innerHTML='';
  particles=[];ctx.clearRect(0,0,innerWidth,innerHeight);
}
async function run(){
  const id=++runId;               // si se repite, la secuencia anterior se detiene
  const wait=async ms=>{await sleep(ms);return id===runId};
  reset();makeStars();
  if(!await wait(300))return;
  opening.classList.add('on');
  if(!await wait(500))return;
  opening.classList.add('fall');  // cae la gota
  if(!await wait(1400))return;
  opening.classList.add('impact'); // choque y ondas
  if(!await wait(1100))return;
  buildFlowers();                  // rosas desde el centro de las ondas
  for(const rose of flowersHost.querySelectorAll('.rose')){
    rose.classList.add('grow');
    if(!await wait(350))return;
  }
  if(!await wait(2800))return;
  experience.classList.add('sky-on');
  if(!started){started=true;raf=requestAnimationFrame(animateFireworks)}
}
replay.addEventListener('click',run);
startButton.addEventListener('click',()=>{
  startScreen.classList.add('leaving');
  // La pantalla de bienvenida se desvanece antes de que aparezca la chispa.
  setTimeout(()=>run(),650);
});
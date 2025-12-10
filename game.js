// ---------------------
// CONST & ELEMENTS
// ---------------------
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const FIELD_W = 1200, FIELD_H = 700;

const startScreen = document.getElementById('startScreen');
const startBtn = document.getElementById('startBtn');
const teamSelectDiv = document.getElementById('teamSelect');
const teamButtonsDiv = document.getElementById('teamButtons');
const gameWrap = document.getElementById('gameWrap');

const teams = [
    { name: "France", color: "blue" },
    { name: "Brésil", color: "yellow" },
    { name: "Allemagne", color: "black" },
    { name: "Argentine", color: "skyblue" },
    { name: "Espagne", color: "red" },
    { name: "Italie", color: "green" }
];

let playerTeam=null, enemyTeam=null;
const players = [];
let controlled=null;
let ball=null;
let keys = {};
let running=true;
let scoreA=0, scoreB=0;
let gameSeconds=0;

// ---------------------
// START SCREEN
// ---------------------
startBtn.addEventListener('click', ()=>{
    startScreen.style.display='none';
    teamSelectDiv.style.display='block';
});

// ---------------------
// MENU ÉQUIPE
// ---------------------
teams.forEach((team, i)=>{
    const btn = document.createElement('div');
    btn.textContent = team.name;
    btn.className='teamBtn';
    btn.style.backgroundColor = team.color;
    btn.addEventListener('click', ()=> selectTeam(i));
    teamButtonsDiv.appendChild(btn);
});

function selectTeam(idx){
    playerTeam = teams[idx];
    enemyTeam = teams[(idx+1)%teams.length];
    teamSelectDiv.style.display='none';
    gameWrap.style.display='block';
    initGame();
}

// ---------------------
// INPUT
// ---------------------
document.addEventListener('keydown', e=>keys[e.key.toLowerCase()]=true);
document.addEventListener('keyup', e=>keys[e.key.toLowerCase()]=false);

// ---------------------
// CLASSES
// ---------------------
class Ball {
    constructor(x,y){ this.x=x; this.y=y; this.vx=0; this.vy=0; this.radius=12; this.lastTouch=null; }
    update(){
        this.x+=this.vx; this.y+=this.vy;
        this.vx*=0.95; this.vy*=0.95;
        if(this.x<20){this.x=20; this.vx*=-0.5;}
        if(this.x>FIELD_W-20){this.x=FIELD_W-20; this.vx*=-0.5;}
        if(this.y<20){this.y=20; this.vy*=-0.5;}
        if(this.y>FIELD_H-20){this.y=FIELD_H-20; this.vy*=-0.5;}
    }
    draw(){
        ctx.beginPath(); ctx.arc(this.x,this.y,this.radius,0,Math.PI*2);
        ctx.fillStyle="#fff"; ctx.fill(); ctx.strokeStyle="#888"; ctx.stroke();
    }
}

class Player {
    constructor(x,y,color,isControlled=false){
        this.x=x; this.y=y; this.vx=0; this.vy=0;
        this.radius=20; this.color=color; this.control=isControlled; this.speed=3;
    }
    update(){
        this.x+=this.vx; this.y+=this.vy;
        this.vx*=0.8; this.vy*=0.8;
        this.x=Math.max(20, Math.min(FIELD_W-20, this.x));
        this.y=Math.max(20, Math.min(FIELD_H-20, this.y));
    }
    draw(){
        ctx.beginPath(); ctx.arc(this.x,this.y,this.radius,0,Math.PI*2);
        ctx.fillStyle=this.color; ctx.fill(); ctx.strokeStyle="#fff"; ctx.stroke();
    }
}

// ---------------------
// INIT GAME
// ---------------------
function initGame(){
    players.length=0;
    ball = new Ball(FIELD_W/2, FIELD_H/2);

    // Team joueur
    for(let i=0;i<5;i++) players.push(new Player(200,100+i*100,playerTeam.color));
    const player = new Player(50, FIELD_H/2, playerTeam.color, true);
    players.push(player); controlled=player;
    players.push(new Player(150,50,playerTeam.color));
    players.push(new Player(150,FIELD_H-50,playerTeam.color));
    players.push(new Player(200, FIELD_H/2, playerTeam.color));

    // Team adversaire
    for(let i=0;i<6;i++) players.push(new Player(FIELD_W-200,100+i*100,enemyTeam.color));
    players.push(new Player(FIELD_W-50, FIELD_H/2, enemyTeam.color));

    // Boutons
    document.getElementById('passBtn').addEventListener('click', doPass);
    document.getElementById('deepPassBtn').addEventListener('click', doDeepPass);
    document.getElementById('crossBtn').addEventListener('click', doCross);

    update();
}

// ---------------------
// BUTTONS
// ---------------------
function doPass(){ ball.vx=10; ball.vy=0; ball.lastTouch=controlled; }
function doDeepPass(){ ball.vx=15; ball.vy=0; ball.lastTouch=controlled; }
function doCross(){ ball.vx=8; ball.vy=-5; ball.lastTouch=controlled; }
function doLob(){ ball.vx=12; ball.vy=-12; ball.lastTouch=controlled; }

// ---------------------
// COLLISIONS
// ---------------------
function handleCollisions(){
    for(let p of players){
        const dx = ball.x - p.x; const dy = ball.y - p.y;
        const d = Math.hypot(dx,dy);
        if(d < ball.radius + p.radius){
            ball.x = p.x + (dx/d)*(ball.radius+p.radius+0.1);
            ball.y = p.y + (dy/d)*(ball.radius+p.radius+0.1);
            ball.vx = p.vx*1.2 + (dx/d)*2;
            ball.vy = p.vy*1.2 + (dy/d)*2;
            ball.lastTouch = p;
        }
    }
}

// ---------------------
// GOAL DETECTION
// ---------------------
function checkGoal(){
    const goalTop=FIELD_H/2-100, goalBottom=FIELD_H/2+100;
    if(ball.x<20 && ball.y>goalTop && ball.y<goalBottom){ scoreB++; resetAfterGoal('B'); }
    if(ball.x>FIELD_W-20 && ball.y>goalTop && ball.y<goalBottom){ scoreA++; resetAfterGoal('A'); }
}
function resetAfterGoal(team){
    ball.x=FIELD_W/2; ball.y=FIELD_H/2; ball.vx=0; ball.vy=0;
    showMsg(team==='A'?'But Équipe Joueur !':'But Équipe Adverse !');
}

// ---------------------
// MESSAGE
// ---------------------
const msgEl=document.createElement('div');
msgEl.style.position='absolute'; msgEl.style.top='10%'; msgEl.style.left='50%';
msgEl.style.transform='translateX(-50%)'; msgEl.style.background='rgba(0,0,0,0.6)';
msgEl.style.color='white'; msgEl.style.padding='6px 10px'; msgEl.style.borderRadius='8px';
msgEl.style.zIndex='100'; msgEl.style.display='none'; document.body.appendChild(msgEl);
let msgTO=null;
function showMsg(t,ms=1200){ if(msgTO) clearTimeout(msgTO); msgEl.textContent=t; msgEl.style.display='block';
msgTO=setTimeout(()=>{msgEl.style.display='none'; msgTO=null;},ms);}

// ---------------------
// MAIN LOOP
// ---------------------
function update(){
    if(!running) return;
    ctx.clearRect(0,0,W,H);

    // Player control
    controlled.vx=0; controlled.vy=0;
    if(keys['arrowup']) controlled.vy=-controlled.speed;
    if(keys['arrowdown']) controlled.vy=controlled.speed;
    if(keys['arrowleft']) controlled.vx=-controlled.speed;
    if(keys['arrowright']) controlled.vx=controlled.speed;

    // Special keys
    if(keys['a'] && keys['d']) doLob();
    else if(keys['a']) doPass();
    else if(keys['c']) doDeepPass();
    else if(keys['d']) doCross();

    // Update players
    for(let p of players){
        if(p.color===enemyTeam.color){
            const dx=ball.x-p.x; const dy=ball.y-p.y; const d=Math.hypot(dx,dy);
            if(d>1){ p.vx+=dx/d*1.5; p.vy+=dy/d*1.5; }
        }
        p.update();
    }

    ball.update();
    handleCollisions();
    checkGoal();

    ball.draw();
    for(let p of players) p.draw();

    document.getElementById('score').textContent = `${scoreA} - ${scoreB}`;
    gameSeconds+=1/60;
    document.getElementById('timer').textContent = formatTime(Math.floor(gameSeconds));

    requestAnimationFrame(update);
}

function formatTime(s){ const mm=String(Math.floor(s/60)).padStart(2,'0'); const ss=String(s%60).padStart(2,'0'); return `${mm}:${ss}`; }

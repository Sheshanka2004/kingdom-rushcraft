(() => {
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const W=960,H=540, tile=80, cols=12, rows=6;
const $=id=>document.getElementById(id);
const prices={cottage:100,mine:150,lumber:120,tower:180,wall:40,barracks:200};
const icons={cottage:"🏠",mine:"⛏️",lumber:"🪓",tower:"🏹",wall:"🧱",barracks:"⚔️"};
const labels={cottage:"Cottage",mine:"Gold mine",lumber:"Lumber mill",tower:"Archer tower",wall:"Wall",barracks:"Barracks"};
let state=load()||{gold:500,gems:25,wood:300,buildings:[{type:"cottage",x:5,y:2},{type:"mine",x:2,y:1},{type:"lumber",x:8,y:1},{type:"barracks",x:8,y:4}],archers:0,guards:0,level:1};
let mode="village",selected=null,toastTimer,quest=null,keys={},last=0,sound=true;
function save(){localStorage.setItem("kingdomRushcraftSave",JSON.stringify(state))}
function load(){try{return JSON.parse(localStorage.getItem("kingdomRushcraftSave"))}catch{return null}}
function sync(){ $("gold").textContent=state.gold;$("gems").textContent=state.gems;$("wood").textContent=state.wood;$("level").textContent="KINGDOM LV. "+state.level;$("archerCount").textContent="Trained: "+state.archers;$("guardCount").textContent="Trained: "+state.guards}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),1900)}
function drawVillage(){
 ctx.clearRect(0,0,W,H);
 let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#9fd3d2");sky.addColorStop(1,"#c9e0ad");ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // distant hills
 ctx.fillStyle="#80b99a";ctx.beginPath();ctx.moveTo(0,190);for(let x=0;x<=W;x+=80)ctx.quadraticCurveTo(x+40,100+Math.sin(x)*20,x+80,190);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 ctx.fillStyle="#a5c982";ctx.fillRect(0,180,W,360);
 // checker meadow and path
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){ctx.fillStyle=(x+y)%2?"#9ac477":"#a4cb80";ctx.fillRect(x*tile,y*tile+60,tile,tile);ctx.strokeStyle="#ffffff18";ctx.strokeRect(x*tile,y*tile+60,tile,tile)}
 ctx.fillStyle="#d7c391";ctx.beginPath();ctx.moveTo(0,395);ctx.bezierCurveTo(260,350,340,490,560,420);ctx.bezierCurveTo(700,370,800,460,960,400);ctx.lineTo(960,450);ctx.bezierCurveTo(780,510,680,420,560,470);ctx.bezierCurveTo(300,540,220,410,0,455);ctx.fill();
 // decorative trees
 for(let i=0;i<18;i++){let x=(i*137+45)%940,y=235+(i*83)%270;if(state.buildings.some(b=>Math.floor(x/tile)===b.x&&Math.floor((y-60)/tile)===b.y))continue;tree(x,y)}
 // crown hall
 drawBuilding({type:"cottage",x:5,y:4},true);
 state.buildings.forEach(b=>drawBuilding(b,false));
 // grid highlight
 if(selected){ctx.strokeStyle="#ffe28a";ctx.lineWidth=4;ctx.setLineDash([8,5]);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){if(!occupied(x,y)){ctx.strokeRect(x*tile+3,y*tile+63,tile-6,tile-6)}}ctx.setLineDash([])}
 ctx.fillStyle="#fff";ctx.font="bold 13px Oxanium";ctx.fillText("CROWN KEEP",425,512);
}
function tree(x,y){ctx.fillStyle="#795a3c";ctx.fillRect(x-5,y-22,10,26);ctx.fillStyle="#387d57";ctx.beginPath();ctx.arc(x,y-30,21,0,7);ctx.fill();ctx.fillStyle="#57976a";ctx.beginPath();ctx.arc(x-8,y-38,12,0,7);ctx.fill()}
function drawBuilding(b,main){
 const x=b.x*tile,y=b.y*tile+60;ctx.save();ctx.translate(x,y);
 ctx.fillStyle="#315b43";ctx.globalAlpha=.18;ctx.beginPath();ctx.ellipse(40,68,35,10,0,0,7);ctx.fill();ctx.globalAlpha=1;
 if(b.type==="wall"){ctx.fillStyle="#8b9691";ctx.fillRect(12,24,56,38);ctx.fillStyle="#c2cbc4";for(let k=0;k<3;k++)ctx.fillRect(16+k*18,17,12,13);ctx.fillStyle="#687c75";ctx.fillRect(18,44,48,5)}
 else if(b.type==="tower"){ctx.fillStyle="#8d6d4b";ctx.fillRect(18,26,44,42);ctx.fillStyle="#d7c49a";ctx.fillRect(12,17,56,14);ctx.fillStyle="#8c5639";ctx.beginPath();ctx.moveTo(9,19);ctx.lineTo(40,-7);ctx.lineTo(71,19);ctx.fill();ctx.fillStyle="#4d7358";ctx.fillRect(34,39,12,29);ctx.fillStyle="#f5df9c";ctx.fillRect(37,4,6,16)}
 else {ctx.fillStyle=b.type==="mine"?"#8a8c7d":b.type==="lumber"?"#9a744a":b.type==="barracks"?"#8c765b":"#e4d4a5";ctx.fillRect(12,28,56,40);ctx.fillStyle="#c7aa78";ctx.fillRect(8,22,64,10);ctx.fillStyle=b.type==="cottage"?"#a65e45":b.type==="mine"?"#656e78":b.type==="lumber"?"#4d795c":"#6d7186";ctx.beginPath();ctx.moveTo(5,24);ctx.lineTo(40,-9);ctx.lineTo(75,24);ctx.fill();ctx.fillStyle="#f0dfb2";ctx.fillRect(34,43,13,25);ctx.fillStyle="#8dc1c3";ctx.fillRect(18,38,11,11);ctx.fillRect(51,38,11,11)}
 if(main){ctx.fillStyle="#e9c65d";ctx.beginPath();ctx.moveTo(29,1);ctx.lineTo(34,-11);ctx.lineTo(40,-3);ctx.lineTo(46,-11);ctx.lineTo(51,1);ctx.fill()}
 else {ctx.fillStyle="#fff";ctx.font="20px sans-serif";ctx.textAlign="center";ctx.fillText(icons[b.type],40,16)}
 ctx.restore();
}
function occupied(x,y){return x===5&&y===4||state.buildings.some(b=>b.x===x&&b.y===y)}
canvas.addEventListener("click",e=>{const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*W/tile),y=Math.floor(((e.clientY-r.top)/r.height*H-60)/tile);if(mode!=="village"||!selected)return;if(x<0||x>=cols||y<0||y>=rows)return;if(occupied(x,y))return toast("That tile is occupied.");const cost=prices[selected];if(state.gold<cost)return toast("Not enough gold!");state.gold-=cost;state.buildings.push({type:selected,x,y});selected=null;document.querySelectorAll(".build-card").forEach(b=>b.classList.remove("selected"));$("selectionText").textContent="Structure placed!";sync();save();drawVillage();});
document.querySelectorAll(".build-card").forEach(b=>b.onclick=()=>{selected=b.dataset.building;document.querySelectorAll(".build-card").forEach(x=>x.classList.toggle("selected",x===b));$("selectionText").textContent=`${labels[selected]} selected · ${prices[selected]} gold`;toast("Tap an empty tile to place it.")});
$("cancelBuild").onclick=()=>{selected=null;document.querySelectorAll(".build-card").forEach(b=>b.classList.remove("selected"));$("selectionText").textContent="No structure selected";drawVillage()};
$("collectBtn").onclick=()=>{let mines=state.buildings.filter(b=>b.type==="mine").length,lumber=state.buildings.filter(b=>b.type==="lumber").length;let g=50+mines*35,w=20+lumber*25;state.gold+=g;state.wood+=w;sync();save();toast(`Collected ${g} gold and ${w} wood!`)};
$("trainArcher").onclick=()=>train("archers",80);$("trainGuard").onclick=()=>train("guards",100);
function train(type,cost){if(!state.buildings.some(b=>b.type==="barracks"))return toast("Build a barracks first.");if(state.gold<cost)return toast("Not enough gold.");state.gold-=cost;state[type]++;sync();save();toast("Your unit is ready!")}
document.querySelectorAll(".mode").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
function setMode(m){mode=m;document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("active",b.dataset.mode===m));$("buildPanel").classList.toggle("hidden",m!=="village");$("adventurePanel").classList.toggle("hidden",m!=="adventure");$("armyPanel").classList.toggle("hidden",m!=="army");$("villageHud").classList.toggle("hidden",m!=="village");$("adventureHud").classList.toggle("hidden",m!=="adventure");$("screenTitle").textContent=m==="village"?"Build your kingdom":m==="adventure"?"Explore the wildlands":"Prepare your army";$("screenSubtitle").textContent=m==="village"?"Grow your village, train your heroes and defend your Crown.":m==="adventure"?"Jump, fight monsters and bring treasure back home.":"Train your squad before the next quest.";if(m==="village"){quest=null;drawVillage()}else if(m==="adventure")drawAdventureIdle();else drawArmyBackdrop()}
function drawArmyBackdrop(){drawVillage();ctx.fillStyle="#183b39cc";ctx.fillRect(0,0,W,H);ctx.fillStyle="#fff";ctx.font="bold 27px Oxanium";ctx.textAlign="center";ctx.fillText("THE KINGDOM ARMY",480,245);ctx.font="16px sans-serif";ctx.fillText("Train your heroes below",480,278)}
function drawAdventureIdle(){drawAdventureScene();ctx.fillStyle="#183b39aa";ctx.fillRect(0,0,W,H);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 29px Oxanium";ctx.fillText("THE WILDLANDS",480,235);ctx.font="15px sans-serif";ctx.fillText("Press START ADVENTURE to begin your quest",480,270)}
function drawAdventureScene(){ctx.fillStyle="#8ec9d0";ctx.fillRect(0,0,W,H);ctx.fillStyle="#c9e7d1";ctx.beginPath();ctx.arc(790,90,42,0,7);ctx.fill();for(let i=0;i<9;i++){ctx.fillStyle=i%2?"#5f9d78":"#6dab83";ctx.beginPath();ctx.arc(i*130+40,280+(i%3)*20,90,Math.PI,0);ctx.fill()}ctx.fillStyle="#527d4f";ctx.fillRect(0,410,W,130);ctx.fillStyle="#7eaa5e";ctx.fillRect(0,410,W,15);for(let x=0;x<W;x+=80){ctx.fillStyle="#6a9654";ctx.fillRect(x,430,40,7)}}
function playerDraw(){const p=quest.player;ctx.fillStyle="#243d4c";ctx.fillRect(p.x+8,p.y+24,22,30);ctx.fillStyle="#e9bd83";ctx.fillRect(p.x+7,p.y+3,24,23);ctx.fillStyle="#c34f3e";ctx.fillRect(p.x+5,p.y-2,28,9);ctx.fillStyle="#fff";ctx.fillRect(p.x+22,p.y+10,4,4);ctx.fillStyle="#425d9c";ctx.fillRect(p.x+6,p.y+48,10,12);ctx.fillRect(p.x+22,p.y+48,10,12);if(p.attack>0){ctx.strokeStyle="#fff2a4";ctx.lineWidth=6;ctx.beginPath();ctx.arc(p.x+34,p.y+25,28,-.8,.8);ctx.stroke()}}
function drawMonster(m){ctx.fillStyle="#713f59";ctx.fillRect(m.x,m.y+13,33,33);ctx.fillStyle="#a75b6d";ctx.beginPath();ctx.arc(m.x+16,m.y+13,17,Math.PI,0);ctx.fill();ctx.fillStyle="#fff";ctx.fillRect(m.x+7,m.y+15,5,6);ctx.fillRect(m.x+21,m.y+15,5,6);ctx.fillStyle="#222";ctx.fillRect(m.x+9,m.y+17,3,3);ctx.fillRect(m.x+23,m.y+17,3,3);ctx.fillStyle="#e6b0a4";ctx.fillRect(m.x+10,m.y+34,14,4);ctx.fillStyle="#c84e5b";ctx.fillRect(m.x,m.y,33,5);ctx.fillStyle="#65c779";ctx.fillRect(m.x,m.y,33*m.hp/m.maxHp,5)}
function drawAdventure(){drawAdventureScene();if(!quest)return;ctx.save();ctx.translate(-quest.camera,0);ctx.fillStyle="#b48a52";for(let x=220;x<2500;x+=380){ctx.fillRect(x,370,90,40);ctx.fillStyle="#8c6a44";ctx.fillRect(x+15,345,60,25);ctx.fillStyle="#b48a52"}for(let x=550;x<2300;x+=620){ctx.fillStyle="#d7c08a";ctx.fillRect(x,355,110,55);ctx.fillStyle="#a96a45";ctx.beginPath();ctx.moveTo(x-10,355);ctx.lineTo(x+55,315);ctx.lineTo(x+120,355);ctx.fill()}quest.monsters.forEach(drawMonster);playerDraw();ctx.fillStyle="#fff";ctx.font="bold 14px Oxanium";ctx.fillText("⚑ CROWN GATE",2390,340);ctx.restore();ctx.fillStyle="#17333caa";ctx.fillRect(15,15,160,42);ctx.fillStyle="#fff";ctx.font="bold 12px Oxanium";ctx.fillText("❤️ "+quest.player.hp+"     ⭐ "+quest.score,28,41)}
function startQuest(){quest={player:{x:60,y:348,vx:0,vy:0,hp:5,ground:true,attack:0,face:1},monsters:[{x:430,y:365,hp:3,maxHp:3,alive:true},{x:780,y:365,hp:3,maxHp:3,alive:true},{x:1120,y:365,hp:4,maxHp:4,alive:true},{x:1510,y:365,hp:4,maxHp:4,alive:true},{x:1900,y:365,hp:5,maxHp:5,alive:true}],camera:0,score:0,won:false,over:false};$("gameOver").classList.add("hidden");$("questStatus").textContent="Defeat the monsters and reach the Crown Gate!";toast("Quest started! Watch out for monsters.");}
$("startQuest").onclick=startQuest;
function attack(){if(!quest||quest.over)return;let p=quest.player;p.attack=.22;let target=quest.monsters.find(m=>m.hp>0&&Math.abs((m.x+16)-(p.x+p.face*43))<62&&Math.abs(m.y-p.y)<70);if(target){target.hp--;if(target.hp<=0){quest.score+=100;state.gold+=30;sync();save();toast("+100 score · +30 gold")}}}
function update(dt){if(mode!=="adventure"||!quest||quest.over)return;let p=quest.player;const left=keys.ArrowLeft||keys.KeyA,right=keys.ArrowRight||keys.KeyD;p.vx=left?-220:right?220:0;if(p.vx)p.face=Math.sign(p.vx);if((keys.Space||keys.ArrowUp||keys.KeyW)&&p.ground){p.vy=-510;p.ground=false}p.x=Math.max(0,Math.min(2440,p.x+p.vx*dt));p.vy+=1150*dt;p.y+=p.vy*dt;if(p.y>=348){p.y=348;p.vy=0;p.ground=true}p.attack=Math.max(0,p.attack-dt);quest.monsters.forEach(m=>{if(m.hp<=0)return;if(Math.abs(m.x-p.x)<40){m.x+=Math.sign(m.x-p.x||1)*55*dt;if(Math.random()<dt*.55){p.hp--;if(p.hp<=0)finishQuest(false)}}});quest.camera=Math.max(0,Math.min(2440-W,p.x-300));if(p.x>2350&&quest.monsters.every(m=>m.hp<=0))finishQuest(true)}
function finishQuest(win){if(!quest||quest.over)return;quest.over=true;if(win){state.gold+=150;state.gems+=2;state.level++;sync();save();$("resultEmoji").textContent="🏆";$("resultTitle").textContent="Crown secured!";$("resultText").textContent="You cleared the wildlands and earned 150 gold + 2 gems."}else{$("resultEmoji").textContent="💫";$("resultTitle").textContent="Quest failed";$("resultText").textContent="Your hero was overwhelmed. Train your squad and try again."}$("resultButton").textContent="Continue";$("gameOver").classList.remove("hidden")}
$("resultButton").onclick=()=>{$("gameOver").classList.add("hidden");quest=null;drawAdventureIdle()};
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.code==="KeyJ")attack()});
window.addEventListener("keyup",e=>keys[e.code]=false);
document.querySelectorAll("[data-control]").forEach(b=>{const c=b.dataset.control,map={left:"ArrowLeft",right:"ArrowRight",jump:"Space"};b.addEventListener("pointerdown",e=>{e.preventDefault();if(c==="attack")attack();else keys[map[c]]=true});["pointerup","pointercancel","pointerleave"].forEach(ev=>b.addEventListener(ev,()=>{if(map[c])keys[map[c]]=false}))});
$("soundBtn").onclick=()=>{sound=!sound;$("soundBtn").textContent=sound?"🔊":"🔇";toast(sound?"Sound enabled":"Sound muted")};
$("resetGame").onclick=()=>{if(confirm("Reset all kingdom progress on this device?")){localStorage.removeItem("kingdomRushcraftSave");location.reload()}};
function loop(t){const dt=Math.min((t-last)/1000||0,.035);last=t;if(mode==="village")drawVillage();else if(mode==="adventure"){if(quest){update(dt);drawAdventure()}else drawAdventureIdle()}requestAnimationFrame(loop)}
sync();requestAnimationFrame(loop);
})();
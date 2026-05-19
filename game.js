const titleScreen = document.getElementById("titleScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

const startBtn = document.getElementById("startBtn");
const retryBtn = document.getElementById("retryBtn");
const backBtn = document.getElementById("backBtn");

const homeBtn = document.getElementById("homeBtn");
const shareBtn = document.getElementById("shareBtn");

const titleImage =
  document.getElementById("titleImage");

const timeText = document.getElementById("timeText");

const gameArea = document.getElementById("gameArea");

const dropLayer = document.getElementById("dropLayer");
const itemLayer = document.getElementById("itemLayer");
const pushLayer = document.getElementById("pushLayer");

const popupMenu = document.getElementById("popupMenu");

const resultChart = document.getElementById("resultChart");
const rankText = document.getElementById("rankText");
const rankComment = document.getElementById("rankComment");

const BPM = 120;
const beat = 60000 / BPM;

const bgm = new Audio("bgm.mp3");
bgm.volume = 0.40;
bgm.loop = false;

const seCup = new Audio("se_cup.mp3");
const seDish = new Audio("se_dish.mp3");
const seBucket = new Audio("se_bucket.mp3");
const seFloor = new Audio("se_floor.mp3");

const lanePositions = [
  {x:0.14,y:0.18},
  {x:0.32,y:0.23},
  {x:0.50,y:0.17},
  {x:0.68,y:0.22},
  {x:0.86,y:0.19}
];

const lanes = [];

let popupLane = null;
let timeLeft = 45;
let gameTimer;
let rainTimers = [];

let grooveScore = 0;
let ambienceScore = 0;
let wetScore = 0;
let floorHits = 0;

function initLanes(){

  lanes.length = 0;

  itemLayer.innerHTML = "";
  dropLayer.innerHTML = "";
  pushLayer.innerHTML = "";

  grooveScore = 0;
  ambienceScore = 0;
  wetScore = 0;
  floorHits = 0;

  lanePositions.forEach((pos,index)=>{

    const x = gameArea.clientWidth * pos.x;
    const leakY = gameArea.clientHeight * pos.y;
    const floorY = gameArea.clientHeight * 0.80;

    lanes.push({
      x,
      leakY,
      floorY,
      type:null,
      icon:null
    });

    const mark = document.createElement("div");

    mark.className = "pushMark";
    mark.innerHTML = "▼<br>PUT";

    mark.style.left = `${x}px`;
    mark.style.top = `${floorY - 40}px`;
    mark.style.animationDelay = `${index * 0.13}s`;

    pushLayer.appendChild(mark);

  });

}

function openPopup(index){

  popupLane = index;

  popupMenu.classList.remove("hidden");

  popupMenu.style.left = `${lanes[index].x}px`;
  popupMenu.style.top = `${lanes[index].floorY - 135}px`;

}

gameArea.addEventListener("click",(e)=>{

  const rect = gameArea.getBoundingClientRect();

  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  lanes.forEach((lane,index)=>{

    const dx = mx - lane.x;
    const dy = my - lane.floorY;

    const dist = Math.sqrt(dx*dx + dy*dy);

    if(dist < 70){
      openPopup(index);
    }

  });

});

document.querySelectorAll(".popupItem").forEach(btn=>{

  btn.addEventListener("click",(e)=>{

    e.stopPropagation();

    setItem(btn.dataset.type);

    popupMenu.classList.add("hidden");

  });

});

function setItem(type){

  const lane = lanes[popupLane];

  if(lane.icon){
    lane.icon.remove();
  }

  const icon = document.createElement("div");

  icon.className = "itemPlaced";

  if(type === "cup") icon.textContent = "🥛";
  if(type === "dish") icon.textContent = "🍽️";
  if(type === "bucket") icon.textContent = "🪣";

  icon.style.left = `${lane.x}px`;
  icon.style.top = `${lane.floorY}px`;

  itemLayer.appendChild(icon);

  lane.type = type;
  lane.icon = icon;

}

function playSE(type){

  let s;

  if(type === "cup"){
    s = seCup.cloneNode();
    s.volume = 0.84;
    grooveScore += 2;
  }

  if(type === "dish"){
    s = seDish.cloneNode();
    s.volume = 0.84;
    grooveScore += 2;
  }

  if(type === "bucket"){
    s = seBucket.cloneNode();
    s.volume = 1.0;
    grooveScore += 1;
    wetScore += 2;
  }

  if(type === "floor"){
    s = seFloor.cloneNode();
    s.volume = 0.56;
    wetScore += 2;
    floorHits++;
  }

  if(s){
    s.play();
  }

}

function createDrop(index){

  if(!resultScreen.classList.contains("hidden")){
    return;
  }

  const lane = lanes[index];

  if(!lane) return;

  const drop = document.createElement("div");

  drop.className = "drop";
  drop.textContent = "💧";

  dropLayer.appendChild(drop);

  const offset = (Math.random() * 10) - 5;

  let x = lane.x + offset;
  let y = lane.leakY;

  const speed = 2.4 + Math.random() * 1.2;

  function fall(){

    if(!resultScreen.classList.contains("hidden")){
      drop.remove();
      return;
    }

    y += speed;

    x += Math.sin(y * 0.02) * 0.08;

    drop.style.left = `${x}px`;
    drop.style.top = `${y}px`;

    if(y >= lane.floorY){

      if(lane.type){
        playSE(lane.type);
      }else{

        playSE("floor");

        const splash = document.createElement("div");

        splash.className = "splash";
        splash.textContent = "💦";

        splash.style.left = `${x}px`;
        splash.style.top = `${lane.floorY}px`;

        dropLayer.appendChild(splash);

        setTimeout(()=>{
          splash.remove();
        },400);

      }

      drop.remove();
      return;

    }

    requestAnimationFrame(fall);

  }

  fall();

}

function randomRain(){

  const lane = Math.floor(Math.random() * lanes.length);
  const jitter = Math.random() * 220;

  setTimeout(()=>{
    createDrop(lane);
  },jitter);

}

function startRainLoop(){

  rainTimers.forEach(id=>clearInterval(id));
  rainTimers = [];

  rainTimers.push(setInterval(()=>{

    if(Math.random() < 0.38){
      createDrop(0);
    }

    if(Math.random() < 0.32){
      createDrop(3);
    }

  },beat * 2));

  rainTimers.push(setInterval(()=>{

    if(Math.random() < 0.26){
      createDrop(2);
    }

  },beat * 4));

  rainTimers.push(setInterval(()=>{

    if(Math.random() < 0.20){
      randomRain();
    }

  },1800));

}

function scoreToValue(score){

  return Math.max(0.2, Math.min(1, score / 70));

}

function drawResultChart(groove, ambience, wet){

  const canvas = resultChart;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0,0,canvas.width,canvas.height);

  const cx = canvas.width / 2;
  const cy = 102;
  const r = 56;

  const labels = [
    {name:"グルーブ感", angle:-90, value:groove},
    {name:"余韻", angle:150, value:ambience},
    {name:"湿り気", angle:30, value:wet}
  ];

  function point(angleDeg, radius){
    const rad = angleDeg * Math.PI / 180;
    return {
      x: cx + Math.cos(rad) * radius,
      y: cy + Math.sin(rad) * radius
    };
  }

  ctx.lineWidth = 2;
  ctx.strokeStyle = "#7b6248";

  for(let level=1; level<=3; level++){

    const rr = r * level / 3;

    ctx.beginPath();

    labels.forEach((p,i)=>{

      const pt = point(p.angle, rr);

      if(i === 0){
        ctx.moveTo(pt.x,pt.y);
      }else{
        ctx.lineTo(pt.x,pt.y);
      }

    });

    ctx.closePath();
    ctx.stroke();

  }

  labels.forEach((p)=>{

    const pt = point(p.angle, r);

    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.lineTo(pt.x,pt.y);
    ctx.stroke();

  });

  ctx.fillStyle = "rgba(255,42,42,0.35)";
  ctx.strokeStyle = "#ff2a2a";
  ctx.lineWidth = 3;

  ctx.beginPath();

  labels.forEach((p,i)=>{

    const pt = point(p.angle, r * p.value);

    if(i === 0){
      ctx.moveTo(pt.x,pt.y);
    }else{
      ctx.lineTo(pt.x,pt.y);
    }

  });

  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#4b3828";
  ctx.font = "14px DotGothic16";
  ctx.textAlign = "center";

  labels.forEach((p)=>{

    const pt = point(p.angle, r + 28);

    ctx.fillText(p.name, pt.x, pt.y);

  });

}

function showResult(){

  bgm.pause();

  dropLayer.innerHTML = "";

  rainTimers.forEach(id=>clearInterval(id));
  rainTimers = [];

  const placedCount =
    lanes.filter(l=>l.type).length;

  ambienceScore =
    Math.max(0, 70 - placedCount * 10);

  if(floorHits > 2){
    wetScore += 8;
  }

  let title = "畳JAZZ";
  let comment =
    "雨音が、\nいつのまにかセッションになっていた。";

  if(wetScore >= 55){

    title = "湿気グルーヴ";
    comment =
      "床の湿り気まで、\n音楽になっていた。";

  }else if(ambienceScore >= 55){

    title = "深夜アンビエント";
    comment =
      "静かな夜に、\n雨音だけが響いていた。";

  }

  rankText.textContent = `「${title}」`;

  rankComment.innerHTML =
    comment.replace(/\n/g,"<br>");

  gameScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  drawResultChart(
    scoreToValue(grooveScore),
    scoreToValue(ambienceScore),
    scoreToValue(wetScore)
  );

}

function startGame(){

  titleScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  timeLeft = 45;
  timeText.textContent = `残り ${timeLeft}`;

  bgm.currentTime = 0;
  bgm.play();

  setTimeout(()=>{

    initLanes();
    startRainLoop();

  },100);

  gameTimer = setInterval(()=>{

    timeLeft--;

    timeText.textContent = `残り ${timeLeft}`;

    if(timeLeft <= 0){

      clearInterval(gameTimer);
      showResult();

    }

  },1000);

}

startBtn.addEventListener("click",startGame);

titleImage.addEventListener("click",startGame);

retryBtn.addEventListener("click",()=>{
  location.reload();
});

backBtn.addEventListener("click",()=>{
  location.reload();
});

homeBtn.addEventListener("click",()=>{
  location.href =
  "https://afoolhippo.github.io/home/?skipTitle=1";
});

shareBtn.addEventListener("click",()=>{

  const text =
`雨漏りの音を、
なんとなく整えました。☔🍶

無料ブラウザゲーム
「雨漏り酒盛り」

https://afoolhippo.github.io/game25/

#雨漏り酒盛り
#カバゲーセン`;

  const url =
  "https://twitter.com/intent/tweet?text=" +
  encodeURIComponent(text);

  window.open(url,"_blank");

});
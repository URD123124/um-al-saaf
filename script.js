const cards = [
  {
    id:"armi",
    name:"ارمي",
    art:"🔫",
    short:"ارمِ لاعباً ضمن مدى سلاحك.",
    full:"اختر لاعباً ضمن مدى سلاحك. إذا لم يدافع بكرت انحش، يخسر قلباً واحداً. الاستخدام الطبيعي: مرة واحدة في الدور.",
    suit:"♥",
    rank:"6",
    target:true
  },
  {
    id:"inhash",
    name:"انحش",
    art:"🛢️",
    short:"تفادى كرت ارمي.",
    full:"استخدم هذا الكرت عندما يتم استهدافك بكرت ارمي حتى تتفادى الرمية.",
    suit:"♣",
    rank:"9",
    target:false
  },
  {
    id:"na3nash",
    name:"نعنش",
    art:"🥤",
    short:"استرجع قلباً واحداً.",
    full:"استرجع قلباً واحداً من قلوبك، ولا يمكنك تجاوز الحد الأقصى لقلوبك. لا يستخدم عند بقاء لاعبين فقط.",
    suit:"♦",
    rank:"Q",
    target:false
  },
  {
    id:"threat",
    name:"تهديد",
    art:"🫳",
    short:"خذ كرتاً عشوائياً من جار.",
    full:"خذ كرتاً عشوائياً من اللاعب المباشر على يمينك أو يسارك.",
    suit:"♠",
    rank:"8",
    target:true
  },
  {
    id:"basta",
    name:"بسطة",
    art:"📦",
    short:"اسحب كرتين.",
    full:"اسحب كرتين من مجموعة السحب وأضفهما إلى يدك.",
    suit:"♥",
    rank:"A",
    target:false
  }
];

let myHealth = 4;
const maxHealth = 4;
let selectedCard = null;
let seconds = 90;

const hand = document.getElementById("hand");
const msg = document.getElementById("message");
const modal = document.getElementById("infoModal");
const modalContent = document.getElementById("modalContent");
const discardTop = document.getElementById("discardTop");

function renderHand(){
  hand.innerHTML = "";
  const n = cards.length;
  cards.forEach((card, i) => {
    const el = document.createElement("article");
    el.className = "game-card";
    el.dataset.id = card.id;

    const center = (n - 1) / 2;
    const delta = i - center;
    const angle = delta * 6;
    const x = delta * Math.min(86, 360 / Math.max(1, n - 1));
    const y = Math.abs(delta) * 5;
    const base = `translateX(calc(-50% + ${x}px)) translateY(${y}px) rotate(${angle}deg)`;
    el.dataset.base = base;
    el.style.transform = base;
    el.style.zIndex = String(20 + i);

    el.innerHTML = `
      <button class="help-btn" aria-label="شرح ${card.name}">?</button>
      <div class="card-name">${card.name}</div>
      <div class="card-art">${card.art}</div>
      <div class="card-desc">${card.short}</div>
      <div class="card-meta"><span>${card.suit}</span><span>${card.rank}</span></div>
    `;

    el.addEventListener("mouseenter", () => {
      el.style.transform = `${base} translateY(-24px) scale(1.08)`;
    });
    el.addEventListener("mouseleave", () => {
      if (selectedCard?.id !== card.id) el.style.transform = base;
    });

    el.addEventListener("click", (e) => {
      if (e.target.closest(".help-btn")) return;
      playOrSelect(card, el);
    });

    const help = el.querySelector(".help-btn");
    help.addEventListener("click", (e) => {
      e.stopPropagation();
      openInfo(card);
    });

    hand.appendChild(el);
  });
}

function openInfo(card){
  modalContent.innerHTML = `
    <div class="info-card">
      <h2>${card.name}</h2>
      <div class="info-art">${card.art}</div>
      <p>${card.full}</p>
      <div class="info-meta"><span>${card.suit}</span><span>${card.rank}</span></div>
    </div>
  `;
  modal.classList.remove("hidden");
}

function closeInfo(){ modal.classList.add("hidden"); }
document.getElementById("closeModal").addEventListener("click", closeInfo);
modal.addEventListener("click", e => { if(e.target === modal) closeInfo(); });

function clearTargets(){
  document.querySelectorAll(".player-card.targetable").forEach(x => x.classList.remove("targetable"));
}
function clearSelection(){
  selectedCard = null;
  clearTargets();
  document.querySelectorAll(".game-card.selected").forEach(x => {
    x.classList.remove("selected");
    x.style.transform = x.dataset.base;
  });
  msg.textContent = "اضغط على كرت لتستخدمه، أو على ? لقراءة الشرح";
}

function playOrSelect(card, el){
  if(card.id === "na3nash"){
    if(myHealth >= maxHealth){
      msg.textContent = "قلوبك كاملة، ما تقدر تستخدم نعنش الحين.";
      return;
    }
    myHealth++;
    updateMyHearts();
    animateDiscard(card);
    msg.textContent = "نعنش! +1 قلب";
    return;
  }

  if(card.id === "basta"){
    animateDiscard(card);
    msg.textContent = "بسطة: في النسخة الكاملة راح تسحب كرتين من الرزمة.";
    return;
  }

  if(card.target){
    clearSelection();
    selectedCard = card;
    el.classList.add("selected");
    el.style.transform = `${el.dataset.base} translateY(-28px) scale(1.1)`;
    document.querySelectorAll(".player-card").forEach(p => p.classList.add("targetable"));
    msg.textContent = `اختر لاعباً لاستخدام ${card.name} عليه`;
    return;
  }

  msg.textContent = `${card.name}: هذا الكرت يستخدم في حالة مناسبة أثناء اللعب.`;
}

document.querySelectorAll(".player-card").forEach(p => {
  p.addEventListener("click", () => {
    if(!selectedCard || !p.classList.contains("targetable")) return;
    const targetName = p.querySelector("strong").textContent;
    animateDiscard(selectedCard);
    msg.textContent = `${selectedCard.name} → ${targetName}`;
    clearSelection();
  });
});

function animateDiscard(card){
  discardTop.textContent = card.name;
}

function updateMyHearts(){
  document.getElementById("myHearts").textContent = "❤️".repeat(myHealth);
}

document.addEventListener("keydown", e => {
  if(e.key === "Escape"){
    if(!modal.classList.contains("hidden")) closeInfo();
    else clearSelection();
  }
});

document.getElementById("endTurn").addEventListener("click", () => {
  clearSelection();
  msg.textContent = "انتهى دورك — Prototype";
  seconds = 90;
});

setInterval(() => {
  seconds = Math.max(0, seconds - 1);
  const m = String(Math.floor(seconds/60)).padStart(2,"0");
  const s = String(seconds%60).padStart(2,"0");
  document.getElementById("timer").textContent = `${m}:${s}`;
}, 1000);

renderHand();
updateMyHearts();

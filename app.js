const pages={dashboard:"Bugünün Koçu",workout:"Antrenman",cardio:"Kardiyo",nutrition:"Beslenme",progress:"İlerlemem",coach:"Koç"};
const workouts=[
[{n:"01",name:"Reverse lunge",desc:"Kontrollü · her bacak",sets:"3 × 8 / bacak"},{n:"02",name:"Glute bridge",desc:"Kalça aktivasyonu",sets:"3 × 12"},{n:"03",name:"Calf raise",desc:"Yavaş ve kontrollü",sets:"3 × 15"},{n:"04",name:"Band lateral walk",desc:"Dizleri içeri düşürme",sets:"3 × 10 / taraf"},{n:"05",name:"Dead bug",desc:"Core kontrolü",sets:"3 × 8 / taraf"}],
[{n:"01",name:"Goblet squat",desc:"Dambıl · kontrollü tempo",sets:"3 × 10"},{n:"02",name:"Dambıl Romanian deadlift",desc:"Kalçadan menteşe",sets:"3 × 10"},{n:"03",name:"Şınav",desc:"Gerekirse yükseltilmiş",sets:"3 × 8–12"},{n:"04",name:"Tek kol dambıl row",desc:"Sırt · kontrollü",sets:"3 × 10 / taraf"},{n:"05",name:"Plank",desc:"Core · düzgün form",sets:"3 × 30–45 sn"}],
[{n:"01",name:"Dambıl squat",desc:"Kontrollü tekrar",sets:"3 × 10"},{n:"02",name:"Dambıl floor press",desc:"Göğüs · yerde",sets:"3 × 10"},{n:"03",name:"Band row",desc:"Kürek kemiklerini sık",sets:"3 × 12"},{n:"04",name:"Dambıl lateral raise",desc:"Hafif direnç",sets:"3 × 12"},{n:"05",name:"Bird dog",desc:"Denge + core",sets:"3 × 8 / taraf"}]
];
function showPage(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===id));document.getElementById("pageTitle").textContent=pages[id];if(id==="workout")renderWorkout(0);window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll(".nav").forEach(n=>n.onclick=()=>showPage(n.dataset.page));
function renderWorkout(day){const box=document.getElementById("exerciseList");box.innerHTML=workouts[day].map((x,i)=>`<div class="exercise"><span class="num">${x.n}</span><div class="info"><b>${x.name}</b><small>${x.desc}</small></div><span class="sets">${x.sets}</span><button class="done" onclick="this.classList.toggle('checked');this.textContent=this.classList.contains('checked')?'✓':'Tamam'">Tamam</button></div>`).join("")}
document.querySelectorAll(".day").forEach((b,i)=>b.onclick=()=>{document.querySelectorAll(".day").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderWorkout(i)});
let remaining=1200, timerId=null;
function drawTimer(){let m=String(Math.floor(remaining/60)).padStart(2,"0"),s=String(remaining%60).padStart(2,"0");document.getElementById("timer").textContent=`${m}:${s}`}
function toggleTimer(){if(timerId){clearInterval(timerId);timerId=null;event.target.textContent="Devam"}else{event.target.textContent="Durdur";timerId=setInterval(()=>{if(remaining<=0){clearInterval(timerId);timerId=null;return}remaining--;drawTimer()},1000)}}
let chatHistory=[];
async function getCoachReply(text){
  const mealCount=["breakfast","lunch","snack","dinner"].filter(k=>track.meals[k]).length;
  const context={age:19,heightCm:175,weightKg:89,weeklyWorkouts:3,equipment:["dumbbell","resistance band"],sleep:"05:00–15:00",mealCount,water:track.water,workoutDone:track.workout};
  try{
    const r = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, context, history: chatHistory.slice(-12) })
    });
    if(!r.ok) throw new Error("coach_unavailable");
    const data = await r.json();
    if(!data.reply) throw new Error("empty_reply");
    document.getElementById("aiStatus").textContent="AI KOÇ";
    return data.reply;
  }catch(e){}
  document.getElementById("aiStatus").textContent="DEMO KOÇ";
  const t=text.toLowerCase();
  if(t.includes("kardiyo")) return "Kardiyoyu bugün antrenmanın neresine koyacağını netleştirelim: evdeysen önce 5–8 dk ısın, ardından konuştuğumuz süreyi orta tempoda tamamla ve 3–5 dk soğuma yap. İstersen hedefini ve bugün ne kadar vaktin olduğunu yaz, sana seansı adım adım çıkarayım.";
  if(t.includes("dinlen")||t.includes("yorgun")) return "Toparlanmayı da koçluğun bir parçası sayıyorum. Yorgunluğun normal mi yoksa antrenmanı azaltmayı gerektirecek kadar mı olduğunu anlamak için bugün uykunu, enerjini ve kas ağrını yaz; ona göre seansı hafifletelim.";
  if(t.includes("cheat")||t.includes("kaçır")||t.includes("fazla yed")) return "Tek bir öğün yüzünden planı çöpe atmıyoruz. Ertesi gün aç kalmak veya ekstra kardiyo ile ceza vermek yok. Bana ne yediğini ve bugün kalan öğünlerini yaz; kalan günü birlikte dengeleyelim.";
  if(t.includes("bugün")||t.includes("antrenman")) return "Bugünü netleştirelim. Bana şu an enerjini 1–10 arası, bugün kaç dakikan olduğunu ve son antrenmanını ne zaman yaptığını yaz; buna göre bugünkü seansı seçelim.";
  return `Seni takip ediyorum kuzen. Şu an ${mealCount}/4 öğün ve ${track.water}/8 su kaydı var. Sorunu bana biraz daha detaylı anlat; cevabımı verdiğin bilgilere göre şekillendireyim.`;
}
async function sendMessage(){
  const input=document.getElementById("chatInput"),text=input.value.trim(); if(!text)return;
  addMsg(text,"user"); input.value=""; chatHistory.push({role:"user",content:text});
  const loading=addMsg("Koç düşünüyor…","bot");
  try{const reply=await getCoachReply(text);loading.textContent=reply;chatHistory.push({role:"assistant",content:reply});}
  catch(e){loading.textContent="Şu an bağlantıda sorun var. Tekrar dene.";}
}
function addMsg(text,type){let d=document.createElement("div");d.className="msg "+type;d.textContent=text;document.getElementById("messages").appendChild(d);d.scrollIntoView({behavior:"smooth"});return d}
function quick(t){document.getElementById("chatInput").value=t;sendMessage()}
renderWorkout(0);drawTimer();

const nutritionPlans={
A:{label:"PLAN A · EVDE KOLAY",m1:"3 yumurta + tam tahıllı ekmek + domates/salatalık + bir meyve",m2:"Tavuk veya hindi + bulgur/pirinç + büyük salata + yoğurt",m3:"Yoğurt/kefir + yulaf + muz veya mevsim meyvesi",m4:"Mercimek yemeği veya balık + sebze + patates/tam tahıllı ekmek"},
B:{label:"PLAN B · ANTRENMAN GÜNÜ",m1:"Yulaf + yoğurt/süt + muz + ceviz/badem; yanında 2 yumurta",m2:"Tavuk/hindi + pirinç veya bulgur + sebze + ayran",m3:"Muz + yoğurt/kefir veya tam tahıllı tost + ayran",m4:"Balık/tavuk + patates/bulgur + bol sebze + yoğurt"},
C:{label:"PLAN C · ALTERNATİF",m1:"Peynirli omlet + tam tahıllı ekmek + yeşillik + meyve",m2:"Kuru fasulye/nohut + bulgur + salata + yoğurt",m3:"Kefir + meyve + bir avuç kuruyemiş",m4:"Et/tavuk veya mercimek + sebze yemeği + pirinç/bulgur"}};
function renderNutrition(plan){let p=nutritionPlans[plan];document.getElementById("planLabel").textContent=p.label;["m1","m2","m3","m4"].forEach((k,i)=>document.getElementById("meal"+(i+1)).textContent=p[k])}
document.querySelectorAll(".mealplan").forEach(b=>b.onclick=()=>{document.querySelectorAll(".mealplan").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderNutrition(b.dataset.plan)});
renderNutrition("A");

function updateFoodStatus(){const boxes=[...document.querySelectorAll("[data-food]")];const done=boxes.filter(x=>x.checked).length;document.getElementById("foodStatus").textContent=`${done}/4 öğün işaretlendi`;localStorage.setItem("fitcoach_food",JSON.stringify(boxes.map(x=>x.checked)))}
document.querySelectorAll("[data-food]").forEach(x=>x.addEventListener("change",updateFoodStatus));
try{const saved=JSON.parse(localStorage.getItem("fitcoach_food")||"[]");document.querySelectorAll("[data-food]").forEach((x,i)=>x.checked=!!saved[i]);updateFoodStatus()}catch(e){}
function showBalance(){document.getElementById("balanceBox").classList.toggle("hidden")}

const trackKey="fitcoach_daily_v1";let track=JSON.parse(localStorage.getItem(trackKey)||'{"meals":{},"water":0,"workout":false}');
function saveTrack(){localStorage.setItem(trackKey,JSON.stringify(track));updateTrackUI()}
function updateTrackUI(){const keys=["breakfast","lunch","snack","dinner"],meals=keys.filter(k=>track.meals[k]).length;document.getElementById("mealProgress").textContent=`${meals} / 4 ÖĞÜN`;document.getElementById("waterCount").textContent=`${track.water} / 8`;document.getElementById("metricMeals").textContent=`${meals}/4`;document.getElementById("metricWater").textContent=`${track.water}/8`;document.querySelectorAll("[data-meal]").forEach(x=>x.checked=!!track.meals[x.dataset.meal]);document.querySelectorAll(".watercup").forEach((x,i)=>x.classList.toggle("filled",i<track.water))}
function buildWater(){const box=document.getElementById("waterCups");for(let i=0;i<8;i++){let b=document.createElement("button");b.className="watercup";b.onclick=()=>{track.water=i+1;saveTrack()};box.appendChild(b)}}
document.querySelectorAll("[data-meal]").forEach(x=>x.onchange=()=>{track.meals[x.dataset.meal]=x.checked;saveTrack()});
document.querySelectorAll("[data-cheat]").forEach(b=>b.onclick=()=>{document.getElementById("cheatResponse").textContent={none:"Harika. Planına normal şekilde devam et.",meal:"Sorun değil. Yarın öğün atlama veya ekstra ceza kardiyosu yapma. Normal plana dön, suyu gün içine yay ve planlı antrenmanını uygula.",more:"Bugünü telafi etmeye çalışma. Yarın normal öğün düzenine dön; protein ve sebze içeren dengeli seçimler yap, su iç ve planlı hareketini sürdür. Dengeyi birkaç güne yaymak daha sürdürülebilir."}[b.dataset.cheat]});
document.getElementById("dailyGreeting").textContent=(new Date().getHours()<12?"Günaydın":new Date().getHours()<18?"İyi günler":"İyi akşamlar")+" kuzen.";buildWater();updateTrackUI();

const foodInput=document.getElementById("foodPhoto"),foodPreview=document.getElementById("foodPreview"),analyzeFood=document.getElementById("analyzeFood"),foodAnalysis=document.getElementById("foodAnalysis");
let foodImageData=null;
foodInput?.addEventListener("change",()=>{const file=foodInput.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{foodImageData=reader.result;foodPreview.src=foodImageData;foodPreview.hidden=false;analyzeFood.disabled=false;foodAnalysis.textContent="Fotoğraf hazır. Analiz etmek için butona bas."};reader.readAsDataURL(file)});
analyzeFood?.addEventListener("click",async()=>{if(!foodImageData)return;analyzeFood.disabled=true;foodAnalysis.textContent="Koç fotoğrafı inceliyor…";try{const r=await fetch("/api/food-analysis",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({image:foodImageData})});if(!r.ok)throw new Error();const d=await r.json();foodAnalysis.textContent=d.reply||"Analiz alınamadı."}catch(e){foodAnalysis.textContent="Fotoğraf analizi için AI backend bağlantısı henüz kurulmamış. Backend aktif olduğunda yaklaşık porsiyon, kalori ve makro tahmini burada görünecek."}finally{analyzeFood.disabled=false}});

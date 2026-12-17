(function(){
"use strict";
const db=window.KOREAN_BOOK;
const $=id=>document.getElementById(id);
const key="nextstep-korean-tutor-history-v1";
let language="ne",tier=1,model=null,busy=false;
let history=[];
try{const h=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(h))history=h.filter(x=>x&&["student","teacher"].includes(x.role)&&typeof x.text==="string").slice(-32);}catch(_){}
const words=Object.entries(db.categories).flatMap(([cat,entries])=>entries.map(v=>{
 const [ko,en,ne,lv]=v.split("|");return {ko,en,ne,level:Number(lv),category:cat};
}));
function save(){try{localStorage.setItem(key,JSON.stringify(history.slice(-32)));}catch(_){}}
function add(role,text){
 const s=String(text).slice(0,4500);
 history.push({role,text:s});history=history.slice(-32);save();
 append(role,s);
}
function append(role,text){
 const article=document.createElement("article");article.className="tutor-bubble "+(role==="student"?"user":"tutor");
 const heading=document.createElement("small");
 heading.textContent=role==="student"?"YOU":"NEXTSTEP "+(model&&role==="teacher"?"ON-DEVICE AI":"GUIDED TUTOR");
 const body=document.createElement("div");body.textContent=text;
 article.append(heading,body);$("tutorMessages").append(article);$("tutorMessages").scrollTop=$("tutorMessages").scrollHeight;
}
function notice(txt){$("tutorStatus").textContent=txt;}
function mean(w){return language==="ne"?w.ne:w.en;}
function choose(arr,n,offset){
 const c=arr.slice();let x=(Date.now()+(offset||0))>>>0;
 for(let i=c.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[c[i],c[j]]=[c[j],c[i]];}
 return c.slice(0,n);
}
function explainGrammar(g){
 if(language==="ne")return "📝 Korean Grammar: "+g.form+"\nअर्थ/प्रयोग: "+g.ne+"\nउदाहरण: "+g.ko+"\nEnglish: "+g.translation+
 "\n\nअभ्यास: यही ढाँचामा आफ्नो एउटा वाक्य लेखेर हेर्नुहोस्।";
 return "📝 Korean Grammar: "+g.form+"\nHow to use: "+g.en+"\nExample: "+g.ko+"\nMeaning: "+g.translation+
 "\n\nPractice: Write your own original sentence using this pattern.";
}
function formatWords(arr){
 return arr.map((w,i)=>(i+1)+". "+w.ko+" — "+mean(w)+" ("+w.en+")").join("\n")+
 (language==="ne"?"\n\nअभ्यास: यी शब्दहरू प्रयोग गरेर एउटा Korean वाक्य बनाउनुहोस्।":"\n\nPractice: Make one Korean sentence using these words.");
}
function guided(input){
 const s=input.trim(),lower=s.toLowerCase(),hasKo=/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(s);
 const known=words.filter(w=>
   s.includes(w.ko)||(lower.length>=3&&(w.en.toLowerCase().includes(lower)||w.ne.includes(s))));
 const pickedGram=db.grammar.find(g=>s.includes(g.form)||s.includes(g.ko)||lower.includes(g.en.slice(0,14).toLowerCase()));
 if(pickedGram)return explainGrammar(pickedGram);
 if(known.length){
   const list=known.slice(0,6);
   return (language==="ne"?"📗 शब्दको अर्थ र उदाहरण:\n":"📗 Words and explanations:\n")+
     list.map(w=>w.ko+" — "+mean(w)+" / "+w.en+" ["+w.category+"]").join("\n")+
     (language==="ne"?"\n\nसुन्नका लागि Korean Book → Vocabulary मा 🔊 थिच्नुहोस्।":"\n\nTo hear pronunciation, open Korean Book → Vocabulary and tap 🔊.");
 }
 if(lower.includes("hangul")||lower.includes("한글")||lower.includes("alphabet")||lower.includes("अक्षर")){
   return language==="ne"?
   "🔤 Hangul (한글)\nव्यञ्जन उदाहरण: ㄱ (g/k), ㄴ (n), ㄷ (d/t), ㄹ (r/l), ㅁ (m)\nस्वर उदाहरण: ㅏ (a), ㅓ (eo), ㅗ (o), ㅜ (u), ㅡ (eu), ㅣ (i)\n\nएक अक्षरको ब्लक: ㄱ + ㅏ = 가, ㄴ + ㅏ = 나।\nपहिले स्वर र व्यञ्जन छुट्टाछुट्टै चिनेर syllables जोड्नुहोस्।":
   "🔤 Hangul\nConsonants: ㄱ (g/k), ㄴ (n), ㄷ (d/t), ㄹ (r/l), ㅁ (m)\nVowels: ㅏ (a), ㅓ (eo), ㅗ (o), ㅜ (u), ㅡ (eu), ㅣ (i)\n\nBuild a syllable: ㄱ + ㅏ = 가, ㄴ + ㅏ = 나.\nLearn sounds first, then practice syllable blocks.";
 }
 if(lower.includes("grammar")||lower.includes("문법")||lower.includes("व्याकरण")){
   const groups=db.grammar.filter(g=>g.level<=tier);
   return explainGrammar(choose(groups.length?groups:db.grammar,1,11)[0]);
 }
 if(lower.includes("word")||lower.includes("vocab")||lower.includes("शब्द")||lower.includes("단어")){
   const available=words.filter(w=>w.level<=tier);
   return (language==="ne"?"📘 आजका ५ शब्द:\n":"📘 Five Korean words:\n")+formatWords(choose(available.length>=5?available:words,5,13));
 }
 if(lower.includes("conversation")||lower.includes("speak")||lower.includes("बोल")||lower.includes("대화")||lower.includes("회화")){
   const dia=choose(db.dialogues.filter(d=>d.level<=Math.max(tier,2)),1,17)[0]||db.dialogues[0];
   return "🗣️ "+dia.title+"\n"+dia.lines.map((line,i)=>(i+1)+". "+line[0]+"\n   "+(language==="ne"?line[2]:line[1])).join("\n")+
   (language==="ne"?"\n\nअभ्यास: ठूलो स्वरमा दोहोर्याउनुहोस्।":"\n\nPractice: Repeat each line aloud.");
 }
 if(lower.includes("eps")||lower.includes("factory")||lower.includes("काम")||lower.includes("सुरक्षा")||lower.includes("취업")||lower.includes("공장")){
   const list=words.filter(w=>["Work & EPS","Health & Safety"].includes(w.category));
   return (language==="ne"?"👷 EPS-TOPIK अभ्यास:\n":"👷 EPS-TOPIK practice:\n")+formatWords(choose(list,5,19))+
    "\n\n시험 연습: "+(language==="ne"?"EPS Mock Exam मा 20 Listening + 20 Reading अभ्यास गर्न सकिन्छ।":"EPS mock offers 20 listening and 20 reading questions.");
 }
 if(lower.includes("topik")||lower.includes("시험")||lower.includes("exam")||lower.includes("परीक्षा")){
   return language==="ne"?
    "🎓 TOPIK तयारी\nTOPIK I: Level 1–2; 30 Listening + 40 Reading (100 min, PBT)।\nTOPIK II: Level 3–6; 50 Listening + 50 Reading + 4 Writing (180 min, PBT)।\n\nपहिले Vocabulary र Grammar पढ्नुहोस्, त्यसपछि Mock Exams मा आफ्ना उत्तर जाँच्नुहोस्। हाम्रो प्रश्नहरू अभ्यासका लागि मौलिक छन्, आधिकारिक होइनन्।":
    "🎓 TOPIK preparation\nTOPIK I: Levels 1–2; 30 listening + 40 reading (100 min, PBT).\nTOPIK II: Levels 3–6; 50 listening + 50 reading + 4 writing (180 min, PBT).\n\nStudy vocabulary and grammar, then open Mock Exams. Our practice questions are original, not official.";
 }
 if(lower.includes("correct")||lower.includes("check my")||lower.includes("mistake")||lower.includes("सुधार")){
   return language==="ne"?"मैले सामान्य नियम र पाठका उदाहरणहरू सिकाउन सक्छु तर यो offline guided mode ले स्वतन्त्र वाक्यको सही grammar grading गर्न सक्दैन। कृपया सम्बन्धित Grammar pattern छानेर उदाहरणसँग तुलना गर्नुहोस्।":
    "This guided offline mode can show textbook examples, but it cannot reliably correct arbitrary Korean writing. Compare your sentence with a relevant grammar lesson; on-device generative AI may help if supported.";
 }
 if(hasKo){
   return language==="ne"?
     "यो Korean अभिव्यक्ति स्थानीय 178-शब्दको सुरुवाती सूचीमा सिधै भेटिएन। यसको वास्तविक अर्थ अन्दाज गरेर गलत अनुवाद दिन्नँ। Korean Basic Dictionary मा खोज्नुहोस्: https://krdict.korean.go.kr/m/eng\n\nमलाई 'Grammar', 'Hangul' वा '5 words' सोध्न सक्नुहुन्छ।":
     "I couldn't match this Korean expression to the local starter lexicon. I won't invent its translation. Check https://krdict.korean.go.kr/m/eng or ask me for Hangul, grammar and vocabulary lessons.";
 }
 return language==="ne"?
  "म तपाईंलाई Korean पढाइमा सहयोग गर्न सक्छु। यी विषयमध्ये एउटा सोध्नुहोस्: Hangul, 5 Korean words, Grammar, Conversation, TOPIK, EPS-TOPIK।\n\nयो अहिले offline guided mode हो; कुनै पनि प्रश्नको स्वतन्त्र AI जवाफ दिन सक्ने model होइन।":
  "I can guide Korean study through Hangul, five words, grammar, conversation, TOPIK and EPS-TOPIK. This is offline guided mode, not unrestricted generative AI.";
}
async function aiAnswer(input){
 if(!model)return guided(input);
 try{
  const prompt="You are a careful Korean language tutor for a learner at level "+tier+". Respond in "+(language==="ne"?"Nepali":"English")+
   " with accurate Korean examples. If unsure, clearly say you do not know. Do not invent official TOPIK/EPS questions or exam results. Learner asks: "+input;
  const response=await model.prompt(prompt);
  const text=typeof response==="string"?response:String(response);
  return text.slice(0,4500)||guided(input);
 }catch(err){notice("On-device model unavailable: "+String(err.message||err).slice(0,110)+". Guided Tutor is active.");model=null;return guided(input);}
}
async function submit(s){
 const text=s.trim();if(!text||busy)return;
 busy=true;$("sendQuestion").disabled=true;add("student",text);$("tutorInput").value="";
 let answer;
 try{answer=await aiAnswer(text);}catch(_){answer=guided(text);}
 add("teacher",answer);busy=false;$("sendQuestion").disabled=false;$("tutorInput").focus();
}
async function enableAI(){
 const button=$("enableAI");
 if(model){notice("On-device generative AI is already enabled for this page.");return;}
 const LM=window.LanguageModel||(window.ai&&window.ai.languageModel);
 if(!LM||typeof LM.create!=="function"){
  notice("This browser has no supported on-device language model. Guided Tutor remains available with no API key.");return;
 }
 button.disabled=true;button.textContent="Checking model…";
 try{
  const status=typeof LM.availability==="function"?await LM.availability():null;
  if(status==="unavailable"||status==="no"){throw Error("The model is not available on this device.");}
  notice("Enabling local model. Browser may download model files and require storage or device compatibility.");
  model=await LM.create({initialPrompts:[{role:"system",content:
   "You teach Korean to Nepali/English speaking learners. Explain Korean accurately, give examples, and distinguish original study material from official TOPIK/EPS exams. Never claim you know a fact without support."}]});
  if(!model||typeof model.prompt!=="function")throw Error("Unsupported model interface.");
  notice("✨ On-device generative AI ready. Responses depend on the browser's local model; verify uncertain answers.");
  button.textContent="✨ On-device AI enabled";
 }catch(err){model=null;button.textContent="✨ Enable on-device AI";notice("On-device AI could not start: "+String(err.message||err).slice(0,140)+". Guided Tutor is still available.");}
 finally{button.disabled=false;}
}
$("tutorLang").addEventListener("change",e=>{language=e.target.value==="en"?"en":"ne";});
$("tutorLevel").addEventListener("change",e=>{tier=Number(e.target.value)||1;});
$("tutorForm").addEventListener("submit",e=>{e.preventDefault();submit($("tutorInput").value);});
document.querySelector(".tutor-suggestions").addEventListener("click",e=>{
 const b=e.target.closest("button[data-prompt]");if(b)submit(b.dataset.prompt);
});
$("enableAI").addEventListener("click",enableAI);
$("clearChat").addEventListener("click",()=>{
 if(!confirm("Delete only this browser's Korean tutor messages?"))return;
 history=[];save();$("tutorMessages").replaceChildren();
 append("teacher",language==="ne"?"नमस्ते! Korean पढाइ कहाँबाट सुरु गर्ने?":"Hello! Which Korean topic would you like to learn?");
});
history.forEach(x=>append(x.role,x.text));
if(!history.length)append("teacher","नमस्ते! 🇰🇷 Hangul, Korean Words, Grammar, Conversation, TOPIK वा EPS-TOPIK मध्ये के सिक्नुहुन्छ? / What would you like to study?");
notice("Offline Guided Tutor is ready. On-device generative AI can be enabled only if your browser supports a local LanguageModel.");
})();
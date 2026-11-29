(function () {
 "use strict";
 const DATA = window.KOREAN_BOOK;
 const KEY = "nextstep-korean-book-v1";
 const view = document.getElementById("view");
 const nav = document.getElementById("navigation");
 const language = document.getElementById("meaningLang");
 const words = Object.entries(DATA.categories).flatMap(function (entry) {
   return entry[1].map(function (line) {
     const p = line.split("|");
     return {ko:p[0],en:p[1],ne:p[2],level:Number(p[3]),category:entry[0]};
   });
 });
 const categories = Object.keys(DATA.categories);
 const tabs = new Set(["overview","hangul","vocab","grammar","dialogue","reading","listening","speaking","writing","dictionary","cards","topik","eps","mywords","progress","daily","notebook"]);
 function esc(value) { return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
   return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
 }); }
 function load() {
   try {
     const x = JSON.parse(localStorage.getItem(KEY) || "{}");
     return {learned:Array.isArray(x.learned)?x.learned.filter(v=>typeof v==="string"):[],
       quizzes:Array.isArray(x.quizzes)?x.quizzes.slice(-200):[],
       reading:Array.isArray(x.reading)?x.reading:[],
       writings:x.writings && typeof x.writings==="object" && !Array.isArray(x.writings)?x.writings:{},
       mywords:Array.isArray(x.mywords)?x.mywords.filter(validWord):[],
       lastTab:tabs.has(x.lastTab)?x.lastTab:"overview",
       bookmarks:Array.isArray(x.bookmarks)?x.bookmarks.filter(v=>typeof v==="string"&&v.length<=130):[],
       notes:x.notes&&typeof x.notes==="object"&&!Array.isArray(x.notes)?x.notes:{}};
   } catch (_) { return {learned:[],quizzes:[],reading:[],writings:{},mywords:[],lastTab:"overview",bookmarks:[],notes:{}}; }
 }
 function validWord(w) { return w && typeof w.ko==="string" && typeof w.en==="string" && typeof w.ne==="string" && w.ko.length<=80 && w.en.length<=180 && w.ne.length<=180; }
 let store = load();
 let meaningLang = localStorage.getItem("nextstep-korean-meaning") === "en" ? "en":"ne";
 language.value = meaningLang;
 const urlTab = new URLSearchParams(location.search).get("tab");
 const ui = {tab:tabs.has(urlTab)?urlTab:store.lastTab,category:"All",
   level:6,query:"",visible:40,lesson:0,reading:0,readingAnswer:{},revealMeaning:false,
   card:0,cardBack:false,quiz:null,quizFinished:false,speakMessage:"",
   writingLevel:1,showExample:false,notesChapter:"overview"};
 const allWords = () => words.concat(store.mywords.map(function(w){return {ko:w.ko,en:w.en,ne:w.ne,level:1,category:"My Words"};}));
 const meaning = w => w[meaningLang] || w.ne || w.en;
 const preferencesKey="nextstep-korean-reading-options-v1";
 let pref={textSize:"normal",romanization:false,showMeaning:true};
 try{const saved=JSON.parse(localStorage.getItem(preferencesKey)||"{}");if(["normal","large","extra"].includes(saved.textSize))pref.textSize=saved.textSize;pref.romanization=saved.romanization===true;pref.showMeaning=saved.showMeaning!==false;}catch(_){}
 function savePrefs(){try{localStorage.setItem(preferencesKey,JSON.stringify(pref));}catch(_){} applyPrefs();}
 function applyPrefs(){document.body.dataset.koreanTextSize=pref.textSize;document.body.dataset.koreanRomanization=String(pref.romanization);document.body.dataset.koreanMeaning=String(pref.showMeaning);const a=document.getElementById("koreanTextSize"),b=document.getElementById("koreanRomanization"),c=document.getElementById("koreanShowMeaning");if(a)a.value=pref.textSize;if(b)b.checked=pref.romanization;if(c)c.checked=pref.showMeaning;}
 // Educational romanization approximates spelling only; connected Korean speech can differ.
 function romanizeKorean(value){const L=["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"],V=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"],T=["","k","k","ks","n","nj","nh","t","l","lk","lm","lb","ls","lt","lp","lh","m","p","ps","t","t","ng","t","t","k","t","p","t"];return String(value).split("").map(ch=>{const n=ch.charCodeAt(0)-0xAC00;if(n<0||n>=11172)return ch;return L[Math.floor(n/588)]+V[Math.floor(n%588/28)]+T[n%28];}).join("");}
 function roman(w){return pref.romanization?"<small class='romanization' aria-label='Approximate Korean romanization'>"+esc(romanizeKorean(w))+" · अनुमानित उच्चारण</small>":"";}
 function bookmarkButton(kind,key){const id=kind+":"+key,marked=store.bookmarks.includes(id);return "<button class='btn secondary small' data-action='bookmark' data-text='"+esc(encodeURIComponent(id))+"' type='button' aria-pressed='"+String(marked)+"'>"+(marked?"★ 책갈피 · सुरक्षित":"☆ 책갈피 · बुकमार्क")+"</button>";}

 function save() { try{localStorage.setItem(KEY,JSON.stringify(store));return true;}catch(_){alert("Device storage is full or disabled. Export your words for a backup.");return false;} }
 function announce(msg) {const t=document.getElementById("toast");t.textContent=msg;t.hidden=false;setTimeout(()=>{t.hidden=true;},2300);}
 function today() {
   const parts = new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
   const d={};parts.forEach(p=>{d[p.type]=p.value;});return d.year+"-"+d.month+"-"+d.day;
 }
 function speak(text) {
   if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {announce("Korean text-to-speech is not supported on this device.");return;}
   try {
     speechSynthesis.cancel();
     const u = new SpeechSynthesisUtterance(text);
     u.lang="ko-KR";u.rate=.84;u.pitch=1;
     const voice = speechSynthesis.getVoices().find(v=>v.lang && v.lang.toLowerCase().startsWith("ko"));
     if(voice)u.voice=voice;
     speechSynthesis.speak(u);
   } catch (_) {announce("Korean voice could not start. Check device voice settings.");}
 }
 function sayButton(text,label) {return "<button class='btn secondary small' data-action='say' data-text='"+esc(encodeURIComponent(text))+"' type='button'>🔊 "+esc(label||"듣기 · सुन्नुहोस्")+"</button>";}
 function wordCards(data,opts) {
   const arr = (opts && opts.limit) ? data.slice(0,opts.limit) : data;
   if(!arr.length)return "<p class='notice'>मिल्ने शब्द भेटिएन। नयाँ शब्द थप्नुहोस् वा शब्दकोश हेर्नुहोस्।</p>";
   return "<div class='word-grid'>"+arr.map(function(w){
     const known=store.learned.includes(w.ko);
     return "<article class='word-card'><div class='row space'><span class='tag'>"+esc(w.category)+" · "+esc(w.level)+"</span>"+
       "<button class='btn soft small' data-action='learn' data-text='"+esc(encodeURIComponent(w.ko))+"' aria-label='Mark "+esc(w.ko)+" learned' type='button'>"+(known?"✓ 암기 · सिकियो":"+ 암기 · सिकियो")+"</button></div>"+
       "<div class='ko' lang='ko'>"+esc(w.ko)+"</div>"+roman(w.ko)+(pref.showMeaning?"<p class='meaning'>"+esc(meaning(w))+"</p>":"")+"<div class='actions'>"+sayButton(w.ko,"발음 · उच्चारण")+bookmarkButton("word",w.ko)+"</div></article>";
   }).join("")+"</div>";
 }
 function heading(name,lead) {return "<h2>"+esc(name)+"</h2><p class='section-lead'>"+esc(lead)+"</p>";}
 function overview() {
   const cards=[
     ["🔤 Hangul","19 consonants + 21 vowels; learn sounds and syllables.","hangul"],
     ["📘 Vocabulary",words.length+" original starter words across everyday and work topics.","vocab"],
     ["📝 Grammar",DATA.grammar.length+" patterns with real examples and Nepali/English explanations.","grammar"],
     ["🗣️ Conversation",DATA.dialogues.length+" realistic original conversation situations with spoken Korean.","dialogue"],
     ["📖 Reading",DATA.readings.length+" texts and comprehension checks from beginner to advanced.","reading"],
     ["🎧 Listening & Speaking","Repeat Korean speech and practice speaking when your browser supports it.","listening"],
     ["🎓 TOPIK Practice","Select Levels 1–6; new shuffled original vocabulary questions on each try.","topik"],
     ["👷 EPS-TOPIK Practice","Workplace and safety vocabulary drills. Not official test papers.","eps"],
     ["➕ My Words","Add and back up as many personal words as your device can store.","mywords"]
   ];
   return heading("Korean Study Roadmap · 한국어 공부","A practical starting library, expandable with more reviewed material. All study tabs are available free without an account.")+
   "<div class='notice'>Recommended sequence: Hangul → Vocabulary → Grammar → Conversations → Reading/Listening → TOPIK or EPS-TOPIK.</div>"+
   "<div class='grid'>"+cards.map(c=>"<article class='card course-card'><h3>"+esc(c[0])+"</h3><p>"+esc(c[1])+"</p><button class='btn' data-action='go' data-tab='"+c[2]+"' type='button'>Open chapter →</button></article>").join("")+"</div>";
 }
 function hangul() {
   function tiles(items) {return "<div class='glyph-grid'>"+items.map(g=>"<button class='glyph' type='button' data-action='say' data-text='"+esc(encodeURIComponent(g[0]))+"'><b lang='ko'>"+esc(g[0])+"</b><small>"+esc(g[1])+" · "+esc(g[2])+"</small></button>").join("")+"</div>";}
   return heading("Hangul · 한글","Tap each letter to hear it. Romanization is only an approximation; final consonants (받침) and connected speech have different pronunciation rules.")+
   "<h3>Basic and tense consonants (자음)</h3>"+tiles(DATA.hangul.consonants)+
   "<h3 style='margin-top:20px'>Vowels (모음)</h3>"+tiles(DATA.hangul.vowels)+
   "<div class='card tint' style='margin-top:20px'><h3>Combine syllables</h3><p class='ko' lang='ko'>가 · 나 · 다 · 라 · 마 · 바 · 사 · 아 · 자</p><p>Consonant + vowel = one Hangul syllable block. Example: ㄱ + ㅏ = 가. With a final consonant: ㄱ + ㅏ + ㄴ = 간.</p>"+
   sayButton("가 나 다 라 마 바 사 아 자","Hear syllables")+"</div>";
 }
 function vocab() {
   const list=allWords().filter(w=>(ui.category==="All"||w.category===ui.category)&&w.level<=ui.level);
   const selections=["All"].concat(categories).concat(["My Words"]);
   return heading("Vocabulary · 단어","Browse by topic and level. These are real starter entries, not a promise that every Korean word is already loaded.")+
   "<div class='filter'><label>Topic<select id='topicSelect'>"+selections.map(c=>"<option "+(ui.category===c?"selected":"")+" value='"+esc(c)+"'>"+esc(c)+"</option>").join("")+"</select></label>"+
   "<label>Max level<select id='tierSelect'>"+[1,2,3,4,5,6].map(n=>"<option "+(ui.level===n?"selected":"")+" value='"+n+"'>"+n+"</option>").join("")+"</select></label>"+
   "<label>Search<input id='wordSearch' type='search' value='"+esc(ui.query)+"' placeholder='한국어 / meaning'></label></div>"+
   "<p class='muted' id='wordCount'></p><div id='wordResults' class='search-results'></div>";
 }
 function fillWords() {
   const wrap=document.getElementById("wordResults");
   if(!wrap)return;
   const q=ui.query.toLocaleLowerCase();
   const selected=allWords().filter(w=>(ui.category==="All"||w.category===ui.category)&&w.level<=ui.level &&
     (!q||(w.ko+" "+w.en+" "+w.ne).toLocaleLowerCase().includes(q)));
   document.getElementById("wordCount").textContent="Showing "+Math.min(ui.visible,selected.length)+" of "+selected.length+" matching entries";
   wrap.innerHTML=wordCards(selected,{limit:ui.visible})+(selected.length>ui.visible?"<div class='actions'><button class='btn secondary' data-action='load-more' type='button'>Load next 40 words →</button></div>":"");
 }
 function grammar() {
   return heading("Grammar · 문법","Learn the meaning and formation of each pattern. TOPIK level tags are approximate study stages, not official exhaustive lists.")+
   "<div class='filter'><label>Up to level <select id='tierSelect'>"+[1,2,3,4,5,6].map(n=>"<option value='"+n+"' "+(ui.level===n?"selected":"")+">"+n+"</option>").join("")+"</select></label></div>"+
   "<div class='grid'>"+DATA.grammar.filter(g=>g.level<=ui.level).map(g=>
     "<article class='card'><span class='tag'>Study Level "+g.level+"</span><h3>"+esc(g.form)+"</h3><p>"+esc(g[meaningLang])+"</p>"+
     "<div class='ko' lang='ko'>"+esc(g.ko)+"</div><p class='muted'>"+esc(g.translation)+"</p>"+sayButton(g.ko,"Hear example")+"</article>"
   ).join("")+"</div>";
 }
 function conversations(listeningMode) {
   const d=DATA.dialogues[ui.lesson]||DATA.dialogues[0];
   return heading(listeningMode?"Listening · 듣기":"Conversations · 회화",
      listeningMode?"Listen before revealing the script. Speech uses your device Korean voice, not authentic TOPIK/EPS recording.":"Listen, repeat and compare Korean with Nepali or English.")+
   "<div class='filter'><label>Situation<select id='dialogueSelect'>"+DATA.dialogues.map((x,i)=>"<option value='"+i+"' "+(i===ui.lesson?"selected":"")+">"+esc(x.title)+"</option>").join("")+"</select></label></div>"+
   "<div class='card tint'><span class='tag'>Study Level "+d.level+"</span><h3>"+esc(d.title)+"</h3>"+
   "<div class='actions'>"+sayButton(d.lines.map(l=>l[0]).join(" "),"▶ Play entire dialogue")+
   (listeningMode?"<button class='btn secondary' type='button' data-action='toggle-meaning'>"+(ui.revealMeaning?"Hide transcript":"Show transcript & meaning")+"</button>":"")+"</div>"+
   (!listeningMode||ui.revealMeaning?d.lines.map(l=>
     "<div class='dialogue-line'><p class='ko' lang='ko'>"+esc(l[0])+"</p><p class='meaning'>"+esc(meaningLang==="ne"?l[2]:l[1])+"</p>"+sayButton(l[0],"Play line")+"</div>"
   ).join(""):"<p class='notice'>Play the dialogue, identify words you know, then reveal the transcript. Audio quality depends on the Korean voice installed on your device.</p>")+"</div>";
 }
 function reading() {
   const d=DATA.readings[ui.reading]||DATA.readings[0];
   const selected=ui.readingAnswer[ui.reading];
   return heading("Reading · 읽기","Read graded original passages and answer a question. These short exercises do not reproduce official test papers.")+
   "<div class='filter'><label>Passage<select id='readingSelect'>"+DATA.readings.map((r,i)=>"<option value='"+i+"' "+(i===ui.reading?"selected":"")+">Level "+r.level+" · "+esc(r.title)+"</option>").join("")+"</select></label></div>"+
   "<article class='card'><span class='tag'>Level "+d.level+"</span><h3>"+esc(d.title)+"</h3><p class='reading-text' lang='ko'>"+esc(d.ko)+"</p>"+
   "<div class='actions'>"+sayButton(d.ko,"Hear reading")+"<button type='button' class='btn secondary' data-action='toggle-meaning'>"+(ui.revealMeaning?"Hide translation":"Show translation")+"</button></div>"+
   (ui.revealMeaning?"<p class='notice'>"+esc(meaningLang==="ne"?d.ne:d.en)+"</p>":"")+
   "<h3 style='margin-top:17px' lang='ko'>"+esc(d.q)+"</h3>"+
   d.options.map((o,i)=>"<button class='quiz-option "+(selected!=null?(i===d.answer?"correct":i===selected?"wrong":""):"")+"' data-action='reading-answer' data-index='"+i+"' type='button' "+(selected!=null?"disabled":"")+">"+(i+1)+". "+esc(o)+"</button>").join("")+
   (selected!=null?"<p class='answer'>"+(selected===d.answer?"✓ Correct!":"Review this answer.")+" "+esc(d.options[d.answer])+"</p>":"")+"</article>";
 }
 function speaking() {
   const prompts=DATA.dialogues.flatMap(d=>d.lines.map(l=>l[0])).slice(0,18);
   return heading("Speaking · 말하기","Tap a phrase to hear it, then use your microphone to try speaking it. Speech recognition is browser-dependent and may be unavailable.")+
   "<div class='notice'>Speech recognition starts only after you press a microphone button and allow microphone access. Recognition text is not uploaded by this app, but the browser/speech provider may process audio according to its own terms.</div>"+
   "<div class='grid'>"+prompts.map((p,i)=>"<article class='card'><span class='tag'>Phrase "+(i+1)+"</span><p class='ko' lang='ko'>"+esc(p)+"</p><div class='actions'>"+
   sayButton(p,"Listen")+"<button class='btn' data-action='recognize' data-text='"+esc(encodeURIComponent(p))+"' type='button'>🎙️ Try speaking</button></div></article>").join("")+"</div>"+
   "<p id='speechResult' role='status' class='notice'>Your recognized Korean phrase appears here when supported.</p>";
 }
 function writing() {
   const prompt=DATA.writingPrompts.find(p=>p.level===ui.writingLevel)||DATA.writingPrompts[0];
   const text=store.writings[String(ui.writingLevel)]||"";
   return heading("Writing · 쓰기","Practice typing Korean. Your draft saves privately in this browser. This app does not automatically grade essays.")+
   "<div class='filter'><label>Level<select id='writingLevel'>"+[1,2,3,4,5,6].map(n=>"<option value='"+n+"' "+(n===ui.writingLevel?"selected":"")+">Level "+n+"</option>").join("")+"</select></label></div>"+
   "<article class='card'><p class='ko' lang='ko'>"+esc(prompt.ko)+"</p><p>"+esc(prompt[meaningLang])+"</p>"+
   "<div class='field'><label for='writingDraft'>Your Korean answer<textarea id='writingDraft' lang='ko' maxlength='5000' placeholder='한국어로 쓰세요'>"+esc(text)+"</textarea></label></div>"+
   "<div class='actions'><button class='btn' type='button' data-action='save-writing'>Save draft</button><button class='btn secondary' data-action='example-writing' type='button'>"+(ui.showExample?"Hide sample":"Show sample")+"</button></div>"+
   (ui.showExample?"<p class='notice'><strong>Example, not a model grade:</strong> "+esc(prompt.sample)+"</p>":"")+"</article>";
 }
 function dictionary() {
   return heading("Korean Dictionary · 사전","Search the local book and your own added words. For other Korean words, use the linked official Korean Basic Dictionary; no unsupported claim of universal offline coverage.")+
   "<div class='filter'><label for='dictSearch'>Korean or meaning<input type='search' id='dictSearch' value='"+esc(ui.query)+"' placeholder='사람 / student / काम'></label>"+
   "<a class='btn secondary' href='https://krdict.korean.go.kr/m/eng' rel='noopener noreferrer' target='_blank'>Official dictionary ↗</a></div>"+
   "<p id='dictCount' class='muted'></p><div id='dictResults' class='search-results'></div>";
 }
 function fillDictionary() {
   const wrap=document.getElementById("dictResults");if(!wrap)return;
   const q=ui.query.trim().toLocaleLowerCase();
   const selected=q?allWords().filter(w=>(w.ko+" "+w.en+" "+w.ne).toLocaleLowerCase().includes(q)):[];
   document.getElementById("dictCount").textContent= q ? selected.length+" matches in the local book" : "Enter a word to search.";
   wrap.innerHTML=q?wordCards(selected,{limit:ui.visible})+(selected.length>ui.visible?"<div class='actions'><button class='btn secondary' data-action='load-more' type='button'>Load next 40 matches →</button></div>":""):"<p class='notice'>Type any Korean word. If it is not in the starter collection, open the official dictionary or add it to My Words.</p>";
 }
 function cards() {
   const pool=allWords();if(!pool.length)return heading("Flashcards","No vocabulary available.");
   const w=pool[((ui.card%pool.length)+pool.length)%pool.length];
   return heading("Flashcards · 단어 카드","Tap the card to flip. Mark learned words and revisit the others at any time.")+
   "<p class='muted'>Card "+(ui.card%pool.length+1)+" of "+pool.length+" · Learned "+store.learned.length+"</p>"+
   "<button class='flashcard' type='button' data-action='flip' aria-label='Flip Korean vocabulary card'>"+
   (ui.cardBack?"<span class='meaning' style='font-size:24px'>"+esc(meaning(w))+"</span><span class='muted'>"+esc(w.en)+" · "+esc(w.category)+"</span>":
     "<span class='ko large' lang='ko'>"+esc(w.ko)+"</span><span class='muted'>Tap to show meaning</span>")+"</button>"+
   "<div class='actions'>"+sayButton(w.ko,"Pronounce")+
   "<button class='btn secondary' data-action='learn' data-text='"+esc(encodeURIComponent(w.ko))+"' type='button'>"+(store.learned.includes(w.ko)?"✓ Learned":"Mark learned")+"</button>"+
   "<button class='btn' data-action='next-card' type='button'>Next card →</button></div>";
 }
 function topik() {
   return heading("TOPIK I & II · 한국어능력시험","TOPIK I covers Levels 1–2; TOPIK II covers Levels 3–6. These are original vocabulary drills, NOT full-format official mock papers.")+
   "<div class='notice'>TOPIK I tests Listening and Reading. TOPIK II includes Listening, Reading and Writing. Use Writing tab for essay practice. These drills do not produce official TOPIK scores.</div>"+
   "<div class='grid'>"+[1,2,3,4,5,6].map(n=>"<article class='card "+(n<=2?"mint":"sky")+"'><span class='tag'>"+(n<=2?"TOPIK I":"TOPIK II")+"</span><h3>Level "+n+"</h3><p>10 original rotating vocabulary questions, with an optional synthesized listening question.</p>"+
   "<button class='btn' data-action='start-quiz' data-mode='topik' data-level='"+n+"' type='button'>Start Level "+n+" practice</button></article>").join("")+"</div>";
 }
 function eps() {
   return heading("EPS-TOPIK · 고용허가제 한국어능력시험","Practice Korean for workplace communication, tools, safety, signs and daily situations.")+
   "<div class='notice'>Official EPS-TOPIK evaluates Reading and Listening. This independent set focuses on original vocabulary drills. It is not the HRD Korea test or its official question bank.</div>"+
   "<div class='card mint'><h3>👷 Work & Safety · 10 questions</h3><p>Topics: factory, schedules, protective equipment, safety instructions and health.</p>"+
   "<div class='actions'><button class='btn' data-action='start-quiz' data-mode='eps' data-level='2' type='button'>Start EPS practice →</button>"+
   "<a class='btn secondary' href='https://epstopik.hrdkorea.or.kr/epstopik/home/main/mainPage.do?lang=en' rel='noopener noreferrer' target='_blank'>Official EPS website ↗</a></div></div>";
 }
 function shuffle(arr,rng) {const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor((rng?rng():Math.random())*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
 function dailyRng(value){let x=2166136261>>>0;for(const ch of String(value)){x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;}return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
 function startQuiz(mode,level) {
   const daily=mode==="daily",count=daily?20:10;
   const base=mode==="eps"?words.filter(w=>["Work & EPS","Health & Safety","Daily Verbs","Transport & Directions","Shopping & Money"].includes(w.category))
     :words.filter(w=>w.level<=level && (daily||level<3||w.level>=Math.max(2,level-2)));
   const rng=daily?dailyRng(today()+":korean:"+level):Math.random;
   const sample=base.length>=count?base:words.filter(w=>w.level<=level);
   const pick=shuffle(sample.length>=count?sample:words,rng).slice(0,count);
   const pool=allWords();
   const questions=pick.map(function(w,idx){
     const audio=idx%4===3,reverse=audio||idx%4!==2;
     const answer=reverse?w.ko:meaning(w);
     const other=shuffle(pool.filter(x=>x.ko!==w.ko && (reverse?x.ko!==answer:meaning(x)!==answer)),rng);
     const values=[answer];
     for(const x of other){const val=reverse?x.ko:meaning(x);if(!values.includes(val))values.push(val);if(values.length===4)break;}
     if(values.length<4)throw Error("Not enough distinct answer choices.");
     const choices=shuffle(values,rng);
     return {ko:w.ko,en:w.en,ne:w.ne,audio,reverse,choices,correct:choices.indexOf(answer),picked:null};
   });
   ui.quiz={mode,level,questions,current:0,score:0,startedAt:Date.now(),deadline:Date.now()+(daily?15:10)*60*1000};
   ui.quizFinished=false;render();
 }
 function daily(){
   const completed=store.quizzes.find(x=>x.mode==="daily"&&x.date===today()&&x.level===ui.level);
   return heading("오늘의 한국어 도전 · आजको Korean अभ्यास","हरेक दिन नयाँ क्रमका 20 वटा मौलिक प्रश्न। Korean मा प्रश्न, नेपालीमा अर्थ; आजको परिणाम यही browser मा सुरक्षित हुन्छ।")+
   "<article class='card mint'><span class='tag'>📆 "+esc(today())+" · Japan Time</span><h3>오늘의 문제 · 20문제</h3><p>10 शब्द/अर्थ मिलाउने, Korean उच्चारण सुन्ने र Korean विकल्प छान्ने अभ्यासको मिश्रण। स्तर अनुसार अध्ययन गर्न सकिन्छ। यो आधिकारिक प्रश्नपत्र होइन।</p>"+
   "<div class='filter'><label>학습 단계 · स्तर <select id='tierSelect'>"+[1,2,3,4,5,6].map(n=>"<option value='"+n+"' "+(ui.level===n?"selected":"")+">"+n+"급</option>").join("")+"</select></label></div>"+
   (completed?"<p class='answer'>✓ आज अभ्यास पूरा · "+completed.score+"/"+completed.total+" सही</p>":"")+
   "<button class='btn' type='button' data-action='start-quiz' data-mode='daily' data-level='"+ui.level+"'>도전 시작 · आजको अभ्यास सुरु →</button></article>";
 }
 function notebook(){
   const choices=[["overview","목차"],["hangul","한글"],["vocab","단어"],["grammar","문법"],["dialogue","회화"],["reading","읽기"],["listening","듣기"],["speaking","말하기"],["writing","쓰기"],["daily","오늘의 도전"],["topik","TOPIK"],["eps","EPS"]];
   const selected=store.notes[ui.notesChapter]||"";
   const bookmarks=store.bookmarks.map(id=>{
     const [kind,...parts]=id.split(":");const key=parts.join(":");
     if(kind==="word"){const w=allWords().find(w=>w.ko===key);return w?{kind,key,text:w.ko+" — "+meaning(w)}:null;}
     if(kind==="grammar"){const g=DATA.grammar.find(g=>g.form===key);return g?{kind,key,text:g.form+" — "+g[meaningLang]}:null;}
     return null;
   }).filter(Boolean);
   return heading("내 노트 · मेरो Korean नोटबुक","Japanese Complete Book जस्तै अध्यायअनुसार आफ्ना नोट र मनपर्ने Korean शब्द/व्याकरण सुरक्षित राख्न सकिन्छ।")+
   "<div class='grid'><section class='card tint'><h3>📒 장별 노트 · अध्याय नोट</h3>"+
   "<label for='notesChapter'>장 선택 · अध्याय</label><select id='notesChapter'>"+choices.map(([id,n])=>"<option value='"+id+"' "+(id===ui.notesChapter?"selected":"")+">"+n+"</option>").join("")+"</select>"+
   "<label for='chapterNote'>나의 메모 · मेरो नोट</label>"+
   "<textarea id='chapterNote' maxlength='10000' rows='8' placeholder='여기에 한국어 공부 내용을 쓰세요...'>"+esc(selected)+"</textarea>"+
   "<div class='actions'><button class='btn' type='button' data-action='save-note'>💾 노트 저장 · नोट सुरक्षित</button></div>"+
   "<p class='helper'>नोट यही उपकरणको browser मा मात्रै सुरक्षित हुन्छ।</p></section>"+
   "<section class='card'><h3>★ 책갈피 · बुकमार्क ("+bookmarks.length+")</h3>"+
   (bookmarks.length?bookmarks.map(x=>"<div class='bookmark-row'><span lang='ko'>"+esc(x.text)+"</span><button type='button' class='btn secondary small' data-action='bookmark' data-text='"+esc(encodeURIComponent(x.kind+":"+x.key))+"'>★ हटाउनुहोस्</button></div>").join(""):"<p class='notice'>अहिलेसम्म बुकमार्क छैन। 단어 वा 문법 मा ★ थिचेर थप्नुहोस्।</p>")+
   "</section></div>";
 }
 let timer=null;
 function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
 function tickTimer() {
   if(!ui.quiz||ui.quizFinished)return;
   const remaining=Math.max(0,Math.ceil((ui.quiz.deadline-Date.now())/1000));
   const element=document.getElementById("quizTime");
   if(element)element.textContent=Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0");
   if(remaining===0)finishQuiz();
 }
 function ensureTimer(){stopTimer();if(ui.quiz&&!ui.quizFinished){timer=setInterval(tickTimer,1000);tickTimer();}}
 function finishQuiz(){
   if(!ui.quiz||ui.quizFinished)return;
   stopTimer();ui.quizFinished=true;
   store.quizzes.push({date:today(),mode:ui.quiz.mode,level:ui.quiz.level,score:ui.quiz.score,total:ui.quiz.questions.length});
   store.quizzes=store.quizzes.slice(-200);save();render();
 }
 function quiz() {
   const q=ui.quiz;if(!q)return overview();
   if(ui.quizFinished)return heading("연습 결과 · अभ्यास नतिजा","स्वतन्त्र Korean अभ्यास; आधिकारिक TOPIK/EPS स्कोर होइन।")+
     "<div class='card mint'><p class='ko'>"+q.score+" / "+q.questions.length+"</p><p>Correct answers</p><p>Session: "+esc(q.mode.toUpperCase())+" · Level "+q.level+"</p>"+
     "<div class='actions'><button class='btn' data-action='start-quiz' data-mode='"+esc(q.mode)+"' data-level='"+q.level+"' type='button'>Practice again</button>"+
     "<button class='btn secondary' data-action='end-quiz' type='button'>Return to lessons</button></div></div>";
   const item=q.questions[q.current];
   const prompt=item.audio?"잘 듣고 들은 단어를 고르십시오.":item.reverse?"다음 뜻에 맞는 한국어를 고르십시오.":"다음 단어의 뜻을 고르십시오.";
   return heading((q.mode==="eps"?"EPS-TOPIK":q.mode==="daily"?"오늘의 도전":"TOPIK")+" · "+q.level+"급 연습","कोरियन प्रश्न, 4 विकल्प, समयसीमा र उत्तरपछि नेपाली अर्थ। अभ्यास प्रश्नहरू फेरबदल हुन्छन्।")+
   "<div class='row space'><strong>문제 "+(q.current+1)+" / "+q.questions.length+"</strong><strong>남은 시간 <span id='quizTime'>10:00</span></strong></div>"+
   "<div class='quiz-progress'><span style='width:"+Math.round(q.current/q.questions.length*100)+"%'></span></div>"+
   "<article class='card tint'><p lang='ko' class='exam-korean-question'>"+esc(prompt)+"</p>"+
   (item.reverse&&!item.audio?"<p class='notice'>"+(meaningLang==="ne"?"नेपाली अर्थ: ":"Meaning: ")+esc(meaning(item))+"</p>":"")+
   (!item.reverse&&!item.audio?"<p class='ko large' lang='ko'>"+esc(item.ko)+"</p>":"")+
   (item.audio?sayButton(item.ko,"▶ 한국어 듣기 · सुन्नुहोस्"):"")+
   item.choices.map((c,i)=>"<button class='quiz-option "+(item.picked!=null?(i===item.correct?"correct":i===item.picked?"wrong":""):"")+"' data-action='quiz-answer' data-index='"+i+"' "+(item.picked!=null?"disabled":"")+" type='button'>"+(i+1)+". "+esc(c)+"</button>").join("")+
   (item.picked!=null?"<div class='answer'>"+(item.picked===item.correct?"✓ 정답 · सही":"✗ 오답 · फेरि अध्ययन गर्नुहोस्")+
     " <strong lang='ko'>"+esc(item.ko)+"</strong> — "+esc(meaning(item))+"</div>"+
     "<div class='actions'><button class='btn' data-action='quiz-next' type='button'>"+(q.current===q.questions.length-1?"결과 보기 · नतिजा":"다음 문제 · अर्को प्रश्न →")+"</button></div>":"")+"</article>";
 }
 function mywords() {
   return heading("My Words · 나의 단어","Extend your personal book; storage is device/browser-limited. Export JSON to back up your additions. Imported records must contain ko, en and ne fields.")+
   "<div class='grid'><form id='addWordForm' class='card'><h3>Add a Korean word</h3>"+
   "<div class='field'><label for='newKo'>Korean<input id='newKo' name='ko' lang='ko' maxlength='80' required placeholder='예: 연습'></label></div>"+
   "<div class='field'><label for='newEn'>English meaning<input id='newEn' name='en' maxlength='180' required placeholder='practice'></label></div>"+
   "<div class='field'><label for='newNe'>नेपाली अर्थ<input id='newNe' name='ne' maxlength='180' required placeholder='अभ्यास'></label></div>"+
   "<button class='btn' type='submit'>+ Add to my book</button></form>"+
   "<div class='card sky'><h3>Personal backup / import</h3><p>"+store.mywords.length+" personal words stored on this device.</p>"+
   "<div class='actions'><button class='btn secondary' data-action='export' type='button'>Export JSON</button></div>"+
   "<div class='field'><label for='importJson'>Import a JSON file (1 MB max)<input id='importJson' accept='.json,application/json' type='file'></label></div>"+
   "<p class='helper'>Import merges by Korean word; invalid records are ignored. Browser storage can be cleared. This is not cloud sync.</p></div></div>"+
   "<h3 style='margin-top:22px'>Your vocabulary</h3>"+
   (store.mywords.length?"<div class='word-grid'>"+store.mywords.map((w,i)=>
     "<article class='word-card'><p class='ko' lang='ko'>"+esc(w.ko)+"</p><p>"+esc(meaning(w))+"</p><div class='actions'>"+
     sayButton(w.ko,"Listen")+"<button class='btn danger small' type='button' data-action='delete-word' data-index='"+i+"'>Delete</button></div></article>").join("")+"</div>":
     "<p class='notice'>No personal words yet. Add the first one above.</p>");
 }
 function progress() {
   const scores=store.quizzes;const avg=scores.length?Math.round(scores.reduce((n,q)=>n+q.score/q.total,0)/scores.length*100):0;
   const days=new Set(scores.map(q=>q.date));
   return heading("Study Progress · 학습 기록","Only actual completed practice sessions appear here; no example scores or fictional streaks.")+
   "<div class='grid'><article class='card tint'><h3>Vocabulary learned</h3><p class='ko'>"+store.learned.length+"</p></article>"+
   "<article class='card sky'><h3>Practice sessions</h3><p class='ko'>"+scores.length+"</p></article>"+
   "<article class='card mint'><h3>Average practice accuracy</h3><p class='ko'>"+avg+"%</p></article>"+
   "<article class='card yellow'><h3>Days with completed quizzes</h3><p class='ko'>"+days.size+"</p></article></div>"+
   "<h3 style='margin-top:25px'>Recent sessions</h3>"+
   (scores.length?"<div class='grid'>"+scores.slice(-10).reverse().map(q=>"<div class='card'><strong>"+esc(q.date)+" · "+esc(q.mode.toUpperCase())+" L"+q.level+"</strong><p>"+q.score+" / "+q.total+" correct</p></div>").join("")+"</div>":"<p class='notice'>No completed quizzes yet. Start a TOPIK or EPS practice to track progress.</p>")+
   "<div class='actions'><button class='btn danger' data-action='reset-data' type='button'>Delete this device's Korean study data</button></div>";
 }
 function render() {
   nav.querySelectorAll("button[data-tab]").forEach(b=>{b.setAttribute("aria-current",b.dataset.tab===ui.tab?"page":"false");});
   document.getElementById("metrics").innerHTML=[
     [String(words.length+store.mywords.length),"Vocabulary entries"],
     [String(DATA.grammar.length),"Grammar patterns"],
     [String(store.learned.length),"Words learned"],
     [String(store.quizzes.length),"Quizzes completed"]
   ].map(m=>"<div class='metric'><b>"+esc(m[0])+"</b><span>"+esc(m[1])+"</span></div>").join("");
   if(ui.quiz && !ui.quizFinished) {view.innerHTML=quiz();ensureTimer();return;}
   stopTimer();
   const sections={overview,hangul,vocab,grammar,dialogue:()=>conversations(false),reading,listening:()=>conversations(true),
     speaking,writing,dictionary,cards,topik,eps,mywords,progress,daily,notebook};
   view.innerHTML=(sections[ui.tab]||overview)();
   if(ui.tab==="vocab")fillWords();
   if(ui.tab==="dictionary")fillDictionary();
   language.value=meaningLang;applyPrefs();
 }
 function setTab(tab) {
   if(!tabs.has(tab))return;stopTimer();ui.quiz=null;ui.quizFinished=false;ui.tab=tab;ui.revealMeaning=false;ui.query="";ui.visible=40;
   store.lastTab=tab;save();history.replaceState(null,"",location.pathname+"?tab="+encodeURIComponent(tab));
   render();document.getElementById("content").scrollIntoView({block:"start",behavior:"auto"});
 }
 document.getElementById("koreanTextSize").addEventListener("change",e=>{pref.textSize=e.target.value;savePrefs();});
 document.getElementById("koreanRomanization").addEventListener("change",e=>{pref.romanization=e.target.checked;savePrefs();render();});
 document.getElementById("koreanShowMeaning").addEventListener("change",e=>{pref.showMeaning=e.target.checked;savePrefs();render();});
 applyPrefs();
 nav.addEventListener("click",event=>{const b=event.target.closest("button[data-tab]");if(b)setTab(b.dataset.tab);});
 language.addEventListener("change",()=>{meaningLang=language.value==="en"?"en":"ne";localStorage.setItem("nextstep-korean-meaning",meaningLang);render();});
 view.addEventListener("input",event=>{
   if(event.target.id==="wordSearch"||event.target.id==="dictSearch"){ui.query=event.target.value;event.target.id==="wordSearch"?fillWords():fillDictionary();}
 });
 view.addEventListener("change",async event=>{
   const x=event.target;
   if(x.id==="topicSelect"){ui.category=x.value;render();}
   if(x.id==="tierSelect"){ui.level=Number(x.value)||1;render();}
   if(x.id==="dialogueSelect"){ui.lesson=Number(x.value)||0;ui.revealMeaning=false;render();}
   if(x.id==="readingSelect"){ui.reading=Number(x.value)||0;ui.revealMeaning=false;render();}
   if(x.id==="writingLevel"){ui.writingLevel=Number(x.value)||1;ui.showExample=false;render();}
   if(x.id==="notesChapter"){ui.notesChapter=x.value;render();}
   if(x.id==="importJson"&&x.files&&x.files[0]){
     try{
       const file=x.files[0];if(file.size>1024*1024)throw Error("Maximum import size is 1 MB.");
       const input=JSON.parse(await file.text());
       if(!Array.isArray(input))throw Error("JSON must contain an array.");
       let added=0;const existing=new Set(allWords().map(w=>w.ko));
       for(const candidate of input){
         if(!validWord(candidate)||!candidate.ko.trim()||existing.has(candidate.ko.trim()))continue;
         store.mywords.push({ko:candidate.ko.trim(),en:candidate.en.trim(),ne:candidate.ne.trim()});
         existing.add(candidate.ko.trim());added++;
       }
       save();render();announce("Imported "+added+" new personal words.");
     }catch(e){announce("Import failed: "+e.message);}
   }
 });
 view.addEventListener("submit",event=>{
   if(event.target.id!=="addWordForm")return;event.preventDefault();
   const f=event.target;const ko=f.elements.ko.value.trim(),en=f.elements.en.value.trim(),ne=f.elements.ne.value.trim();
   if(!ko||!en||!ne){announce("Fill in all three fields.");return;}
   if(allWords().some(w=>w.ko===ko)){announce("This word already exists.");return;}
   store.mywords.push({ko,en,ne});save();render();announce("New word added!");
 });
 view.addEventListener("click",event=>{
   const b=event.target.closest("[data-action]");if(!b)return;
   const action=b.dataset.action,index=Number(b.dataset.index);
   if(action==="go"){setTab(b.dataset.tab);return;}
   if(action==="bookmark"){const id=decodeURIComponent(b.dataset.text),i=store.bookmarks.indexOf(id);if(i<0)store.bookmarks.push(id);else store.bookmarks.splice(i,1);save();render();return;}
   if(action==="save-note"){const x=document.getElementById("chapterNote");if(!x)return;store.notes[ui.notesChapter]=x.value.slice(0,10000);save();announce("नोट सुरक्षित भयो।");return;}
   if(action==="load-more"){ui.visible+=40;if(ui.tab==="dictionary")fillDictionary();else fillWords();return;}
   if(action==="say"){speak(decodeURIComponent(b.dataset.text));return;}
   if(action==="learn"){
     const ko=decodeURIComponent(b.dataset.text),n=store.learned.indexOf(ko);
     if(n>=0)store.learned.splice(n,1);else store.learned.push(ko);
     save();if(ui.tab==="dictionary")fillDictionary();else if(ui.tab==="vocab")fillWords();else render();return;
   }
   if(action==="toggle-meaning"){ui.revealMeaning=!ui.revealMeaning;render();return;}
   if(action==="reading-answer"){
     if(ui.readingAnswer[ui.reading]!=null)return;
     ui.readingAnswer[ui.reading]=index;
     if(index===DATA.readings[ui.reading].answer && !store.reading.includes(ui.reading)){store.reading.push(ui.reading);save();}
     render();return;
   }
   if(action==="flip"){ui.cardBack=!ui.cardBack;render();return;}
   if(action==="next-card"){ui.card=(ui.card+1)%Math.max(1,allWords().length);ui.cardBack=false;render();return;}
   if(action==="start-quiz"){startQuiz(b.dataset.mode,Number(b.dataset.level));return;}
   if(action==="quiz-answer"){
     if(!ui.quiz||ui.quizFinished)return;
     const item=ui.quiz.questions[ui.quiz.current];if(item.picked!=null)return;
     item.picked=index;if(index===item.correct)ui.quiz.score++;render();return;
   }
   if(action==="quiz-next"){
     if(!ui.quiz)return;
     if(ui.quiz.current===ui.quiz.questions.length-1)finishQuiz();
     else {ui.quiz.current++;render();}return;
   }
   if(action==="end-quiz"){ui.quiz=null;setTab(ui.tab);return;}
   if(action==="example-writing"){ui.showExample=!ui.showExample;render();return;}
   if(action==="save-writing"){
     const x=document.getElementById("writingDraft");
     store.writings[String(ui.writingLevel)]=x.value.slice(0,5000);save();announce("Writing draft saved on this device.");return;
   }
   if(action==="delete-word"){
     if(!store.mywords[index]||!confirm("Delete this personal Korean word?"))return;
     store.mywords.splice(index,1);save();render();return;
   }
   if(action==="export"){
     const blob=new Blob([JSON.stringify(store.mywords,null,2)],{type:"application/json"});
     const url=URL.createObjectURL(blob);const a=document.createElement("a");
     a.href=url;a.download="nextstep-korean-mywords.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
   }
   if(action==="reset-data"){
     if(!confirm("Delete ALL Korean study progress, writing drafts and personal words saved on this browser? JLPT data stays unchanged."))return;
     localStorage.removeItem(KEY);store=load();ui.quiz=null;render();announce("Korean browser data cleared.");return;
   }
   if(action==="recognize"){
     const target=decodeURIComponent(b.dataset.text);
     const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
     if(!SpeechRecognition){announce("Speech recognition is unavailable in this browser.");return;}
     const r=new SpeechRecognition();r.lang="ko-KR";r.interimResults=false;r.maxAlternatives=1;
     const label=document.getElementById("speechResult");
     r.onresult=e=>{const heard=e.results[0][0].transcript;label.textContent="You said: "+heard+" | Target: "+target+" (compare manually; speech recognition is not reliable grading).";};
     r.onerror=e=>{label.textContent="Speech recognition unavailable: "+e.error;};
     try{r.start();announce("Speak Korean after microphone permission.");}catch(_){announce("Microphone session could not start.");}return;
   }
 });
 window.addEventListener("popstate",()=>{const tab=new URLSearchParams(location.search).get("tab");if(tabs.has(tab))setTab(tab);});
 render();
})();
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
 const categories = Object.keys(DATA.categories).concat(["Extended Dictionary"]);
 const categoryNames={"Greetings & Courtesy":"인사 · अभिवादन","People & Family":"가족 · परिवार","Numbers & Time":"숫자/시간 · संख्या/समय","Food & Drinks":"음식 · खाना","Transport & Directions":"교통 · यातायात","Places & Home":"장소/집 · ठाउँ/घर","Daily Verbs":"동사 · क्रिया","Adjectives & Feelings":"형용사 · विशेषण","Shopping & Money":"쇼핑 · किनमेल","Work & EPS":"직장/EPS · काम","Health & Safety":"건강/안전 · सुरक्षा","Education & Language":"학교/언어 · शिक्षा","Technology & Communication":"기술/통신 · प्रविधि","Intermediate & Advanced":"중급/고급 · मध्यम/उच्च","My Words":"나의 단어 · मेरा शब्द","Extended Dictionary":"21,187-word library · मूल शब्दकोश","All":"전체 · सबै"};
 const labelCategory=name=>categoryNames[name]||name;
 const tabs = new Set(["overview","hangul","vocab","grammar","dialogue","reading","listening","speaking","writing","dictionary","cards","topik","eps","mywords","progress","daily","notebook","units"]);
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
       notes:x.notes&&typeof x.notes==="object"&&!Array.isArray(x.notes)?x.notes:{},
       unitsDone:Array.isArray(x.unitsDone)?x.unitsDone.filter(v=>Number.isInteger(v)&&v>=0&&v<15):[]};
   } catch (_) { return {learned:[],quizzes:[],reading:[],writings:{},mywords:[],lastTab:"overview",bookmarks:[],notes:{},unitsDone:[]}; }
 }
 function validWord(w) { return w && typeof w.ko==="string" && typeof w.en==="string" && typeof w.ne==="string" && w.ko.length<=80 && w.en.length<=180 && w.ne.length<=180; }
 let store = load();
 let meaningLang = "ne"; try { const saved=localStorage.getItem("nextstep-korean-meaning")||localStorage.getItem("nextstep-home-lang"); meaningLang=window.NextStepLanguages?.has(saved)?saved:"ne"; } catch(_) {}
 language.value = meaningLang;
 const urlTab = new URLSearchParams(location.search).get("tab");
 const ui = {tab:tabs.has(urlTab)?urlTab:store.lastTab,category:"All",
   level:6,query:"",visible:40,lesson:0,reading:0,readingAnswer:{},revealMeaning:false,
   card:0,cardBack:false,quiz:null,quizFinished:false,speakMessage:"",
   writingLevel:1,showExample:false,notesChapter:"overview",unit:0,unitPage:"vocab"};
 const allWords = () => words.concat(store.mywords.map(function(w){return {ko:w.ko,en:w.en,ne:w.ne,level:1,category:"My Words"};}));
 const meaning = w => w[meaningLang] || w.en || w.ne;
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
     const picture=window.NextStepKoreanPictures?.[w.ko];
     const illustration=picture?"<img class='korean-vocab-picture' loading='lazy' src='./illustrations/"+esc(picture.file)+".svg' alt='"+esc(picture.alt)+"'>":"";
     return "<article class='word-card'><div class='row space'><span class='tag'>"+esc(labelCategory(w.category))+" · "+esc(w.level)+"</span>"+
       "<button class='btn soft small' data-action='learn' data-text='"+esc(encodeURIComponent(w.ko))+"' aria-label='Mark "+esc(w.ko)+" learned' type='button'>"+(known?"✓ 암기 · सिकियो":"+ 암기 · सिकियो")+"</button></div>"+
       "<div class='korean-word-visual'>"+illustration+"<div class='ko' lang='ko'>"+esc(w.ko)+"</div></div>"+roman(w.ko)+(pref.showMeaning?"<p class='meaning'>"+esc(meaning(w))+"</p>":"")+"<div class='actions'>"+sayButton(w.ko,"발음 · उच्चारण")+bookmarkButton("word",w.ko)+"</div></article>";
   }).join("")+"</div>";
 }
 function heading(name,lead) {return "<h2>"+esc(name)+"</h2><p class='section-lead'>"+esc(lead)+"</p>";}
 function overview() {
   const cards=[
     ["🖼️ Picture Vocabulary",Object.keys(window.NextStepKoreanPictures||{}).length+" original illustrated entries. 200,000 verified Korean words are a future expansion goal; current entries are counted honestly.","vocab"],
     ["🔤 Hangul","19 consonants + 21 vowels; learn sounds and syllables.","hangul"],
     ["📘 Vocabulary",words.length+" sourced Korean headwords currently loaded · goal 200,000 (not yet reached).","vocab"],
     ["📝 Grammar",DATA.grammar.length+" patterns with real examples and Nepali/English explanations.","grammar"],
     ["🗣️ Conversation",DATA.dialogues.length+" realistic original conversation situations with spoken Korean.","dialogue"],
     ["📖 Reading",DATA.readings.length+" texts and comprehension checks from beginner to advanced.","reading"],
     ["🎧 Listening & Speaking","Repeat Korean speech and practice speaking when your browser supports it.","listening"],
     ["🎓 TOPIK Practice","Select Levels 1–6; new shuffled original vocabulary questions on each try.","topik"],
     ["👷 EPS-TOPIK Practice","Workplace and safety vocabulary drills. Not official test papers.","eps"],
     ["➕ My Words","Add and back up as many personal words as your device can store.","mywords"]
   ];
   return heading("한국어 완전 학습서 · Korean पढाइको किताब","अक्षर, शब्द, व्याकरण, संवाद, पढाइ, सुनाइ, लेखाइ र परीक्षाका अभ्यास एकै ठाउँमा।")+
   "<div class='notice'>पढ्ने क्रम: 한글 (अक्षर) → 단어 (शब्द) → 문법 (व्याकरण) → 회화 (संवाद) → 읽기/듣기 → 시험 (परीक्षा)।</div>"+   "<div class='textbook-feature'><strong>📚 한국어 교과서 · पाठ्यपुस्तक</strong><p>"+categories.length+" विषयगत पाठ, Korean शब्द, आवाज, व्याकरण र पाठसँग जोडिएका अभ्यास।</p><button class='btn' data-action='go' data-tab='units' type='button'>제1과 시작 · पहिलो पाठ पढ्नुहोस् →</button></div>"+
   "<div class='grid'>"+cards.map(c=>"<article class='card course-card'><h3>"+esc(c[0])+"</h3><p>"+esc(c[1])+"</p><button class='btn' data-action='go' data-tab='"+c[2]+"' type='button'>단원 열기 · अध्याय खोल्नुहोस् →</button></article>").join("")+"</div>";
 }

 const unitGrammarIndex={
   0:[0,8],1:[1,21],2:[7,12,16],3:[3],4:[4,19],5:[5],
   6:[6,9,10],7:[2,15],8:[3,13],9:[13,18],10:[14,23],11:[11,17,22],
   12:[6],13:[20,24,25],14:[20,24,25]
 };
 const unitDialogueIndexes={0:[0],3:[1],4:[2],8:[3],9:[4,5],11:[6]};
 const unitReadingIndexes={2:[0],8:[1],11:[2,4],9:[3],4:[5],13:[6,7],14:[6,7]};
 function units(){
   const chapter=categories[ui.unit]||categories[0],currentIndex=ui.unit;
   const unitWords=words.filter(w=>w.category===chapter);
   const relatedGrammar=(unitGrammarIndex[currentIndex]||[]).map(i=>DATA.grammar[i]).filter(Boolean);
   const relatedDialogs=(unitDialogueIndexes[currentIndex]||[]).map(i=>DATA.dialogues[i]).filter(Boolean);
   const relatedReadings=(unitReadingIndexes[currentIndex]||[]).map(i=>DATA.readings[i]).filter(Boolean);
   const section=(title,text)=>"<div class='unit-page-card'><h3>"+title+"</h3>"+text+"</div>";
   let pageContent="";
   if(ui.unitPage==="vocab"){
     pageContent=section("📘 단어 · शब्द "+unitWords.length+"개",
      "<p class='muted'>Korean शब्द थिचेर उच्चारण सुन्नुहोस्। अर्थ लुकाउने/देखाउने विकल्प माथि छ।</p>"+
      wordCards(unitWords));
   }else if(ui.unitPage==="grammar"){
     pageContent=section("📝 문법 · व्याकरण "+relatedGrammar.length+"개",
       relatedGrammar.length?relatedGrammar.map(g=>"<article class='unit-grammar'><h4 lang='ko'>"+esc(g.form)+"</h4>"+
         "<p>"+esc(g[meaningLang]||g.en)+"</p><p class='ko' lang='ko'>"+esc(g.ko)+"</p>"+roman(g.ko)+
         (pref.showMeaning?"<p>"+esc(meaningLang==="ne"?g.exampleNe:g.translation)+"</p>":"")+
         "<div class='actions'>"+sayButton(g.ko,"🔊 예문 듣기 · उदाहरण सुन्नुहोस्")+bookmarkButton("grammar",g.form)+"</div></article>").join(""):
         "<p class='notice'>यस अध्यायमा छुट्टै व्याकरण उदाहरण छैन। मुख्य 문법 अध्यायमा अन्य सबै नियम हेर्नुहोस्।</p>");
   }else if(ui.unitPage==="dialogue"){
     pageContent=section("🗣️ 회화 · संवाद "+relatedDialogs.length+"개",
       relatedDialogs.length?relatedDialogs.map(d=>"<article class='unit-grammar'><h4 lang='ko'>"+esc(d.titleKo||d.title)+"</h4>"+
         sayButton(d.lines.map(line=>line[0]).join(" "),"▶ 전체 대화 듣기 · पूरा संवाद सुन्नुहोस्")+
         d.lines.map(l=>"<p class='ko' lang='ko'>"+esc(l[0])+"</p>"+roman(l[0])+
           (pref.showMeaning?"<p>"+esc(meaningLang==="ne"?l[2]:l[1])+"</p>":"")).join("")+"</article>").join(""):
       "<p class='notice'>यस विषयको छुट्टै संवाद छैन। 회화 अध्यायमा सबै संवाद उपलब्ध छन्।</p>");
   }else if(ui.unitPage==="reading"){
     pageContent=section("📖 읽기 · पढाइ "+relatedReadings.length+"개",
       relatedReadings.length?relatedReadings.map(p=>"<article class='unit-grammar'><h4 lang='ko'>"+esc(p.titleKo||p.title)+"</h4>"+
       "<p class='reading-text' lang='ko'>"+esc(p.ko)+"</p>"+roman(p.ko)+
       "<div class='actions'>"+sayButton(p.ko,"▶ 읽기 듣기 · सुन्नुहोस्")+"</div>"+
       (pref.showMeaning?"<p>"+esc(meaningLang==="ne"?p.ne:p.en)+"</p>":"")+
       "<h4 lang='ko'>"+esc(p.q)+"</h4>"+p.options.map((o,i)=>"<p lang='ko' class='unit-option'>"+(i+1)+". "+esc(o)+"</p>").join("")+
       "<details><summary>정답 보기 · उत्तर हेर्नुहोस्</summary><p lang='ko'>"+esc(p.options[p.answer])+"</p></details></article>").join(""):
       "<p class='notice'>यस अध्यायसँग सम्बन्धित पढाइ छैन। 읽기 अध्यायमा अन्य Korean पाठहरू उपलब्ध छन्।</p>");
   }
   const menu=categories.map((name,i)=>"<button type='button' data-action='unit-open' data-unit='"+i+"' class='unit-chapter-link' aria-current='"+(i===currentIndex?"page":"false")+"'>"+
      "<span class='unit-chapter-number'>"+String(i+1).padStart(2,"0")+"</span><span>"+esc(labelCategory(name))+"</span>"+
      (store.unitsDone.includes(i)?"<span aria-label='Completed'>✓</span>":"")+"</button>").join("");
   return heading("📚 한국어 교과서 · Korean पाठ्यपुस्तक","प्रकाशित मौलिक सामग्रीबाट बनाइएका "+categories.length+" विषयगत अध्याय। प्रत्येक अध्यायमा शब्द, सम्बन्धित व्याकरण/संवाद/पढाइ र अभ्यास उपलब्ध छन्। सबै अध्यायमा हरेक प्रकारको सामग्री अझै छैन।")+
   "<div class='unit-layout'><aside class='unit-sidebar' aria-label='Korean book chapter list'><h3>목차 · अध्याय सूची</h3>"+menu+"</aside>"+
   "<div class='unit-content'><p class='unit-counter'>제"+(currentIndex+1)+"과 · Lesson "+(currentIndex+1)+" / "+categories.length+
   " "+(store.unitsDone.includes(currentIndex)?" · ✓ अभ्यास पूरा":"")+"</p>"+
   "<h2>"+esc(labelCategory(chapter))+"</h2>"+
   "<nav class='unit-page-nav' aria-label='Chapter pages'>"+
     [["vocab","📘 단어"],["grammar","📝 문법"],["dialogue","🗣️ 회화"],["reading","📖 읽기"]]
     .map(([id,label])=>"<button type='button' data-action='unit-page' data-page='"+id+"' aria-current='"+(ui.unitPage===id?"page":"false")+"'>"+label+"</button>").join("")+"</nav>"+
   pageContent+"<div class='actions unit-footer'>"+
     "<button type='button' class='btn secondary' data-action='unit-previous' "+(ui.unit===0?"disabled":"")+">← 이전 과 · अघिल्लो</button>"+
     "<button type='button' class='btn' data-action='start-quiz' data-mode='unit' data-level='"+Math.max(1,Math.min(6,Math.ceil((currentIndex+1)/3)))+"'>✏️ 연습 문제 · "+Math.min(10,unitWords.length)+" प्रश्न</button>"+
     "<button type='button' class='btn secondary' data-action='unit-next' "+(ui.unit===categories.length-1?"disabled":"")+">다음 과 · अर्को →</button>"+
     "</div></div></div>";
 }

 function hangul() {
   function tiles(items) {return "<div class='glyph-grid'>"+items.map(g=>"<button class='glyph' type='button' data-action='say' data-text='"+esc(encodeURIComponent(g[0]))+"'><b lang='ko'>"+esc(g[0])+"</b><small>"+esc(g[1])+" · "+esc(g[2])+"</small></button>").join("")+"</div>";}
   return heading("한글 · Korean अक्षर","अक्षर थिचेर Korean आवाज सुन्नुहोस्। रोमन उच्चारण अनुमानित हो; 받침 र जोडिएर बोल्दा फरक हुन सक्छ।")+
   "<h3>자음 · व्यञ्जनहरू</h3>"+tiles(DATA.hangul.consonants)+
   "<h3 style='margin-top:20px'>모음 · स्वरहरू</h3>"+tiles(DATA.hangul.vowels)+
   "<div class='card tint' style='margin-top:20px'><h3>글자 조합 · अक्षर जोड्ने</h3><p class='ko' lang='ko'>가 · 나 · 다 · 라 · 마 · 바 · 사 · 아 · 자</p><p>व्यञ्जन + स्वर = एक Hangul अक्षर: ㄱ + ㅏ = 가। अन्तिम व्यञ्जनसहित ㄱ + ㅏ + ㄴ = 간।</p>"+
   sayButton("가 나 다 라 마 바 사 아 자","음절 듣기 · अक्षर सुन्नुहोस्")+"</div>";
 }
 function vocab() {
   const list=allWords().filter(w=>(ui.category==="All"||w.category===ui.category)&&w.level<=ui.level);
   const selections=["All"].concat(categories).concat(["My Words"]);
   return heading("단어 · Korean शब्द","विषय र स्तरअनुसार Korean शब्द पढ्नुहोस्। यो सम्पूर्ण Korean शब्दकोश होइन।")+
   "<div class='filter'><label>주제 · विषय<select id='topicSelect'>"+selections.map(c=>"<option "+(ui.category===c?"selected":"")+" value='"+esc(c)+"'>"+esc(labelCategory(c))+"</option>").join("")+"</select></label>"+
   "<label>최대 단계 · अधिकतम स्तर<select id='tierSelect'>"+[1,2,3,4,5,6].map(n=>"<option "+(ui.level===n?"selected":"")+" value='"+n+"'>"+n+"</option>").join("")+"</select></label>"+
   "<label>검색 · खोज्नुहोस्<input id='wordSearch' type='search' value='"+esc(ui.query)+"' placeholder='한국어 / meaning'></label></div>"+
   "<p class='muted' id='wordCount'></p><div id='wordResults' class='search-results'></div>";
 }
 function fillWords() {
   const wrap=document.getElementById("wordResults");
   if(!wrap)return;
   const q=ui.query.toLocaleLowerCase();
   const selected=allWords().filter(w=>(ui.category==="All"||w.category===ui.category)&&w.level<=ui.level &&
     (!q||(w.ko+" "+w.en+" "+w.ne).toLocaleLowerCase().includes(q)));
   document.getElementById("wordCount").textContent="Showing "+Math.min(ui.visible,selected.length)+" of "+selected.length+" matching entries";
   wrap.innerHTML=wordCards(selected,{limit:ui.visible})+(selected.length>ui.visible?"<div class='actions'><button class='btn secondary' data-action='load-more' type='button'>다음 40단어 · थप 40 →</button></div>":"");
 }
 function grammar() {
   return heading("문법 · Korean व्याकरण","Korean वाक्य, नियम र नेपाली उदाहरणसहित व्याकरण सिक्नुहोस्। स्तर अनुमानित अध्ययन श्रेणी हो।")+
   "<div class='filter'><label>단계 · स्तर <select id='tierSelect'>"+[1,2,3,4,5,6].map(n=>"<option value='"+n+"' "+(ui.level===n?"selected":"")+">"+n+"</option>").join("")+"</select></label></div>"+
   "<div class='grid'>"+DATA.grammar.filter(g=>g.level<=ui.level).map(g=>
     "<article class='card'><span class='tag'>학습 단계 "+g.level+"</span><h3>"+esc(g.form)+"</h3><p>"+esc(g[meaningLang]||g.en)+"</p>"+
     "<div class='ko' lang='ko'>"+esc(g.ko)+"</div>"+roman(g.ko)+"<p class='muted'>"+esc(meaningLang==="ne"?(g.exampleNe||g.ne):g.translation)+"</p><div class='actions'>"+sayButton(g.ko,"예문 듣기 · उदाहरण सुन्नुहोस्")+bookmarkButton("grammar",g.form)+"</div></article>"
   ).join("")+"</div>";
 }
 function conversations(listeningMode) {
   const d=DATA.dialogues[ui.lesson]||DATA.dialogues[0];
   return heading(listeningMode?"듣기 · Korean सुनाइ":"회화 · Korean संवाद",
      listeningMode?"पहिले Korean आवाज सुन्नुहोस्, त्यसपछि लिपि देखाउनुहोस्। आवाज उपकरणले बोल्छ, आधिकारिक रेकर्डिङ होइन।":"Korean संवाद सुन्नुहोस्, दोहोर्याउनुहोस् र नेपाली अर्थ बुझ्नुहोस्।")+
   "<div class='filter'><label>상황 · परिस्थिति<select id='dialogueSelect'>"+DATA.dialogues.map((x,i)=>"<option value='"+i+"' "+(i===ui.lesson?"selected":"")+">"+esc(x.titleKo||x.title)+"</option>").join("")+"</select></label></div>"+
   "<div class='card tint'><span class='tag'>학습 단계 "+d.level+"</span><h3>"+esc(d.titleKo||d.title)+"</h3>"+
   "<div class='actions'>"+sayButton(d.lines.map(l=>l[0]).join(" "),"▶ 대화 듣기 · पूरा संवाद सुन्नुहोस्")+
   (listeningMode?"<button class='btn secondary' type='button' data-action='toggle-meaning'>"+(ui.revealMeaning?"대본 숨기기 · लिपि लुकाउनुहोस्":"대본/뜻 보기 · लिपि/अर्थ")+"</button>":"")+"</div>"+
   (!listeningMode||ui.revealMeaning?d.lines.map(l=>
     "<div class='dialogue-line'><p class='ko' lang='ko'>"+esc(l[0])+"</p><p class='meaning'>"+esc(meaningLang==="ne"?l[2]:l[1])+"</p>"+sayButton(l[0],"문장 듣기 · वाक्य सुन्नुहोस्")+"</div>"
   ).join(""):"<p class='notice'>Play the dialogue, identify words you know, then reveal the transcript. Audio quality depends on the Korean voice installed on your device.</p>")+"</div>";
 }
 function reading() {
   const d=DATA.readings[ui.reading]||DATA.readings[0];
   const selected=ui.readingAnswer[ui.reading];
   return heading("읽기 · Korean पढाइ","स्तरअनुसार मौलिक Korean अनुच्छेद पढ्नुहोस् र Korean प्रश्नको उत्तर दिनुहोस्। आधिकारिक प्रश्नपत्र होइन।")+
   "<div class='filter'><label>글 · अनुच्छेद<select id='readingSelect'>"+DATA.readings.map((r,i)=>"<option value='"+i+"' "+(i===ui.reading?"selected":"")+">Level "+r.level+" · "+esc(r.title)+"</option>").join("")+"</select></label></div>"+
   "<article class='card'><span class='tag'>Level "+d.level+"</span><h3>"+esc(d.title)+"</h3><p class='reading-text' lang='ko'>"+esc(d.ko)+"</p>"+
   "<div class='actions'>"+sayButton(d.ko,"본문 듣기 · पाठ सुन्नुहोस्")+"<button type='button' class='btn secondary' data-action='toggle-meaning'>"+(ui.revealMeaning?"뜻 숨기기 · अर्थ लुकाउनुहोस्":"뜻 보기 · अर्थ देखाउनुहोस्")+"</button></div>"+
   (ui.revealMeaning?"<p class='notice'>"+esc(meaningLang==="ne"?d.ne:d.en)+"</p>":"")+
   "<h3 style='margin-top:17px' lang='ko'>"+esc(d.q)+"</h3>"+
   d.options.map((o,i)=>"<button class='quiz-option "+(selected!=null?(i===d.answer?"correct":i===selected?"wrong":""):"")+"' data-action='reading-answer' data-index='"+i+"' type='button' "+(selected!=null?"disabled":"")+">"+(i+1)+". "+esc(o)+"</button>").join("")+
   (selected!=null?"<p class='answer'>"+(selected===d.answer?"✓ 정답 · सही!":"해설 확인 · उत्तर समीक्षा।")+" "+esc(d.options[d.answer])+"</p>":"")+"</article>";
 }
 function speaking() {
   const prompts=DATA.dialogues.flatMap(d=>d.lines.map(l=>l[0])).slice(0,18);
   return heading("말하기 · Korean बोलाइ","Korean वाक्य सुन्नुहोस् र माइकबाट बोल्ने अभ्यास गर्नुहोस्। सबै browser मा आवाज पहिचान चल्दैन।")+
   "<div class='notice'>माइक अनुमति दिएपछि मात्रै आवाज पहिचान सुरु हुन्छ। Browser ले आफ्नो सेवाअनुसार आवाज प्रशोधन गर्न सक्छ।</div>"+
   "<div class='grid'>"+prompts.map((p,i)=>"<article class='card'><span class='tag'>Phrase "+(i+1)+"</span><p class='ko' lang='ko'>"+esc(p)+"</p><div class='actions'>"+
   sayButton(p,"Listen")+"<button class='btn' data-action='recognize' data-text='"+esc(encodeURIComponent(p))+"' type='button'>🎙️ 따라 말하기 · बोलेर हेर्नुहोस्</button></div></article>").join("")+"</div>"+
   "<p id='speechResult' role='status' class='notice'>पहिचान गरिएको Korean वाक्य यहाँ देखिन्छ, उपकरणले समर्थन गरेमा।</p>";
 }
 function writing() {
   const prompt=DATA.writingPrompts.find(p=>p.level===ui.writingLevel)||DATA.writingPrompts[0];
   const text=store.writings[String(ui.writingLevel)]||"";
   return heading("쓰기 · Korean लेखाइ","Korean मा लेख्नुहोस्। ड्राफ्ट यस browser मा सुरक्षित हुन्छ; निबन्धको स्वचालित grading हुँदैन।")+
   "<div class='filter'><label>Level<select id='writingLevel'>"+[1,2,3,4,5,6].map(n=>"<option value='"+n+"' "+(n===ui.writingLevel?"selected":"")+">Level "+n+"</option>").join("")+"</select></label></div>"+
   "<article class='card'><p class='ko' lang='ko'>"+esc(prompt.ko)+"</p><p>"+esc(prompt[meaningLang]||prompt.en)+"</p>"+
   "<div class='field'><label for='writingDraft'>나의 한국어 답안 · मेरो Korean उत्तर<textarea id='writingDraft' lang='ko' maxlength='5000' placeholder='한국어로 쓰세요'>"+esc(text)+"</textarea></label></div>"+
   "<div class='actions'><button class='btn' type='button' data-action='save-writing'>글 저장 · लेखाइ सुरक्षित</button><button class='btn secondary' data-action='example-writing' type='button'>"+(ui.showExample?"예시 숨기기 · उदाहरण लुकाउनुहोस्":"예시 보기 · उदाहरण हेर्नुहोस्")+"</button></div>"+
   (ui.showExample?"<p class='notice'><strong>अभ्यास उदाहरण (अङ्क दिइएको होइन):</strong> "+esc(prompt.sample)+"</p>":"")+"</article>";
 }
 function dictionary() {
   return heading("한국어 사전 · Korean शब्दकोश","NEXTSTEP भित्रै Korean शब्द खोज्नुहोस्। स्थानीय 21,187 शब्दको संग्रह प्रयोग हुन्छ।")+
   "<div class='filter'><label for='dictSearch'>Korean or meaning<input type='search' id='dictSearch' value='"+esc(ui.query)+"' placeholder='사람 / student / काम'></label>"+
   "<a class='btn secondary' href='./lexicon/index.html'>📚 NEXTSTEP Vocabulary &amp; Sentences →</a></div>"+
   "<p id='dictCount' class='muted'></p><div id='dictResults' class='search-results'></div>";
 }
 function fillDictionary() {
   const wrap=document.getElementById("dictResults");if(!wrap)return;
   const q=ui.query.trim().toLocaleLowerCase();
   const selected=q?allWords().filter(w=>(w.ko+" "+w.en+" "+w.ne).toLocaleLowerCase().includes(q)):[];
   document.getElementById("dictCount").textContent= q ? selected.length+" matches in the local book" : "Enter a word to search.";
   wrap.innerHTML=q?wordCards(selected,{limit:ui.visible})+(selected.length>ui.visible?"<div class='actions'><button class='btn secondary' data-action='load-more' type='button'>다음 40개 · थप 40 →</button></div>":""):"<p class='notice'>Type any Korean word. The book loads 21,187 local dictionary words for in-app search; personal words can also be added.</p>";
 }
 function cards() {
   const pool=allWords();if(!pool.length)return heading("Flashcards","No vocabulary available.");
   const w=pool[((ui.card%pool.length)+pool.length)%pool.length];
   return heading("단어 카드 · Korean फ्ल्यासकार्ड","कार्ड थिचेर अर्थ हेर्नुहोस् र सिकेका शब्द चिन्ह लगाउनुहोस्।")+
   "<p class='muted'>Card "+(ui.card%pool.length+1)+" of "+pool.length+" · Learned "+store.learned.length+"</p>"+
   "<button class='flashcard' type='button' data-action='flip' aria-label='Flip Korean vocabulary card'>"+
   (ui.cardBack?"<span class='meaning' style='font-size:24px'>"+esc(meaning(w))+"</span><span class='muted'>"+esc(labelCategory(w.category))+"</span>":
     "<span class='ko large' lang='ko'>"+esc(w.ko)+"</span>"+roman(w.ko)+"<span class='muted'>뜻 보기 · अर्थ हेर्न थिच्नुहोस्</span>")+"</button>"+
   "<div class='actions'>"+sayButton(w.ko,"발음 · उच्चारण")+bookmarkButton("word",w.ko)+
   "<button class='btn secondary' data-action='learn' data-text='"+esc(encodeURIComponent(w.ko))+"' type='button'>"+(store.learned.includes(w.ko)?"✓ Learned":"Mark learned")+"</button>"+
   "<button class='btn' data-action='next-card' type='button'>다음 카드 · अर्को कार्ड →</button></div>";
 }
 function topik() {
   return heading("한국어능력시험 · TOPIK I/II","TOPIK I स्तर 1–2 र TOPIK II स्तर 3–6 का मौलिक Korean प्रश्नहरू। आधिकारिक प्रश्नपत्र होइन।")+
   "<div class='notice'>TOPIK I मा 듣기/읽기, TOPIK II मा 듣기/읽기/쓰기 हुन्छ। वास्तविक TOPIK स्कोर होइन।</div>"+
   "<p class='notice'><a href='./exam/index.html'>📖 한국어 모의시험 · 70/104 Korean प्रश्नको Mock Exam</a></p><div class='grid'>"+[1,2,3,4,5,6].map(n=>"<article class='card "+(n<=2?"mint":"sky")+"'><span class='tag'>"+(n<=2?"TOPIK I":"TOPIK II")+"</span><h3>Level "+n+"</h3><p>10 वटा Korean प्रश्न, उच्चारण र उत्तर व्याख्या।</p>"+
   "<button class='btn' data-action='start-quiz' data-mode='topik' data-level='"+n+"' type='button'>Start Level "+n+" practice</button></article>").join("")+"</div>";
 }
 function eps() {
   return heading("EPS-TOPIK · कामका लागि Korean परीक्षा","काम, उपकरण, सुरक्षा चिन्ह र दैनिक संवादमा Korean अभ्यास गर्नुहोस्।")+
   "<div class='notice'>EPS-TOPIK मा पढाइ र सुनाइ परीक्षण हुन्छ। यी मौलिक अभ्यास हुन्, HRD Korea का आधिकारिक प्रश्न होइनन्।</div>"+
   "<div class='card mint'><h3>👷 일과 안전 · काम र सुरक्षा · 10문제</h3><p>विषय: कारखाना, कामको समय, सुरक्षा उपकरण, निर्देशन र स्वास्थ्य।</p>"+
   "<div class='actions'><button class='btn' data-action='start-quiz' data-mode='eps' data-level='2' type='button'>EPS 연습 시작 · अभ्यास सुरु →</button>"+
   "<a class='btn secondary' href='https://epstopik.hrdkorea.or.kr/epstopik/home/main/mainPage.do?lang=en' rel='noopener noreferrer' target='_blank'>공식 EPS 사이트 · आधिकारिक साइट ↗</a></div></div>";
 }
 function shuffle(arr,rng) {const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor((rng?rng():Math.random())*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
 function dailyRng(value){let x=2166136261>>>0;for(const ch of String(value)){x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;}return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
 function startQuiz(mode,level) {
   const daily=mode==="daily",count=daily?20:10;
   const base=mode==="unit"?words.filter(w=>w.category===categories[ui.unit]):mode==="eps"?words.filter(w=>["Work & EPS","Health & Safety","Daily Verbs","Transport & Directions","Shopping & Money"].includes(w.category))
     :words.filter(w=>w.level<=level && (daily||level<3||w.level>=Math.max(2,level-2)));
   const rng=daily?dailyRng(today()+":korean:"+level):Math.random;
   const sample=mode==="unit"?words.filter(w=>w.category===categories[ui.unit]):base.length>=count?base:words.filter(w=>w.level<=level);
   const pick=shuffle(sample.length>=count?sample:words,rng).slice(0,count);
   const pool=allWords();
   const questions=pick.map(function(w,idx){
     const audio=idx%4===3,reverse=true; // Korean answer choices throughout; Nepali meaning is an optional study clue
     const answer=reverse?w.ko:meaning(w);
     const other=shuffle(pool.filter(x=>x.ko!==w.ko && (reverse?x.ko!==answer:meaning(x)!==answer)),rng);
     const values=[answer];
     for(const x of other){const val=reverse?x.ko:meaning(x);if(!values.includes(val))values.push(val);if(values.length===4)break;}
     if(values.length<4)throw Error("Not enough distinct answer choices.");
     const choices=shuffle(values,rng);
     return {ko:w.ko,en:w.en,ne:w.ne,audio,reverse,choices,correct:choices.indexOf(answer),picked:null};
   });
   ui.quiz={mode,level,unit:mode==="unit"?ui.unit:null,questions,current:0,score:0,startedAt:Date.now(),deadline:Date.now()+(daily?15:10)*60*1000};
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
     if(kind==="grammar"){const g=DATA.grammar.find(g=>g.form===key);return g?{kind,key,text:g.form+" — "+(g[meaningLang]||g.en)}:null;}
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
   store.quizzes=store.quizzes.slice(-200);
   if(ui.quiz.mode==="unit"&&Number.isInteger(ui.quiz.unit)&&!store.unitsDone.includes(ui.quiz.unit))store.unitsDone.push(ui.quiz.unit);
   save();render();
 }
 function quiz() {
   const q=ui.quiz;if(!q)return overview();
   if(ui.quizFinished)return heading("연습 결과 · अभ्यास नतिजा","स्वतन्त्र Korean अभ्यास; आधिकारिक TOPIK/EPS स्कोर होइन।")+
     "<div class='card mint'><p class='ko'>"+q.score+" / "+q.questions.length+"</p><p>정답 수 · सही उत्तर</p><p>Session: "+esc(q.mode.toUpperCase())+" · Level "+q.level+"</p>"+
     "<div class='actions'><button class='btn' data-action='start-quiz' data-mode='"+esc(q.mode)+"' data-level='"+q.level+"' type='button'>다시 연습 · फेरि अभ्यास</button>"+
     "<button class='btn secondary' data-action='end-quiz' type='button'>책으로 돌아가기 · पाठमा फर्किनुहोस्</button></div></div>"+
     "<section class='card textbook-review'><h3>정답 및 해설 · सबै प्रश्नको उत्तर र व्याख्या</h3>"+q.questions.map((a,i)=>
       "<details class='exam-review'><summary>문제 "+(i+1)+" · "+(a.picked===a.correct?"✓ 정답 · सही":"✗ 오답 · गलत")+"</summary>"+
       "<p class='ko' lang='ko'>"+esc(a.ko)+"</p><p><strong>तपाईंको उत्तर:</strong> "+esc(a.picked!=null?a.choices[a.picked]:"(उत्तर छैन)")+"</p>"+
       "<p><strong>정답 · सही:</strong> "+esc(a.choices[a.correct])+"</p><p><strong>뜻 · अर्थ:</strong> "+esc(meaning(a))+"</p>"+sayButton(a.ko,"발음 듣기 · सुन्नुहोस्")+"</details>"
     ).join("")+"</section>";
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
   return heading("나의 단어 · आफ्ना Korean शब्द","आफ्ना Korean शब्द थप्नुहोस्। JSON फाइलमा backup राख्न सकिन्छ। Korean, English र नेपाली अर्थ राख्नुहोस्।")+
   "<div class='grid'><form id='addWordForm' class='card'><h3>단어 추가 · Korean शब्द थप्नुहोस्</h3>"+
   "<div class='field'><label for='newKo'>Korean<input id='newKo' name='ko' lang='ko' maxlength='80' required placeholder='예: 연습'></label></div>"+
   "<div class='field'><label for='newEn'>English meaning<input id='newEn' name='en' maxlength='180' required placeholder='practice'></label></div>"+
   "<div class='field'><label for='newNe'>नेपाली अर्थ<input id='newNe' name='ne' maxlength='180' required placeholder='अभ्यास'></label></div>"+
   "<button class='btn' type='submit'>+ 내 책에 추가 · किताबमा थप्नुहोस्</button></form>"+
   "<div class='card sky'><h3>단어 백업 · आफ्ना शब्दको backup</h3><p>"+store.mywords.length+" personal words stored on this device.</p>"+
   "<div class='actions'><button class='btn secondary' data-action='export' type='button'>JSON 내보내기 · Backup निकाल्नुहोस्</button></div>"+
   "<div class='field'><label for='importJson'>Import a JSON file (1 MB max)<input id='importJson' accept='.json,application/json' type='file'></label></div>"+
   "<p class='helper'>Import merges by Korean word; invalid records are ignored. Browser storage can be cleared. This is not cloud sync.</p></div></div>"+
   "<h3 style='margin-top:22px'>나의 단어 · आफ्ना शब्द</h3>"+
   (store.mywords.length?"<div class='word-grid'>"+store.mywords.map((w,i)=>
     "<article class='word-card'><p class='ko' lang='ko'>"+esc(w.ko)+"</p><p>"+esc(meaning(w))+"</p><div class='actions'>"+
     sayButton(w.ko,"Listen")+"<button class='btn danger small' type='button' data-action='delete-word' data-index='"+i+"'>Delete</button></div></article>").join("")+"</div>":
     "<p class='notice'>अहिलेसम्म आफ्ना शब्द छैनन्। माथि नयाँ शब्द थप्नुहोस्।</p>");
 }
 function progress() {
   const scores=store.quizzes;const avg=scores.length?Math.round(scores.reduce((n,q)=>n+q.score/q.total,0)/scores.length*100):0;
   const days=new Set(scores.map(q=>q.date));
   return heading("학습 기록 · पढाइको प्रगति","वास्तविक पूरा भएका अभ्यास मात्रै देखिन्छन्। नक्कली स्कोर हुँदैन।")+
   "<div class='grid'><article class='card tint'><h3>암기한 단어 · सिकेका शब्द</h3><p class='ko'>"+store.learned.length+"</p></article>"+
   "<article class='card sky'><h3>연습 횟수 · अभ्यास संख्या</h3><p class='ko'>"+scores.length+"</p></article>"+
   "<article class='card mint'><h3>정답률 · सही उत्तर प्रतिशत</h3><p class='ko'>"+avg+"%</p></article>"+
   "<article class='card yellow'><h3>연습한 날 · अभ्यासका दिन</h3><p class='ko'>"+days.size+"</p></article></div>"+
   "<h3 style='margin-top:25px'>최근 연습 · हालका अभ्यास</h3>"+
   (scores.length?"<div class='grid'>"+scores.slice(-10).reverse().map(q=>"<div class='card'><strong>"+esc(q.date)+" · "+esc(q.mode.toUpperCase())+" L"+q.level+"</strong><p>"+q.score+" / "+q.total+" correct</p></div>").join("")+"</div>":"<p class='notice'>अहिलेसम्म अभ्यास पूरा छैन। TOPIK/EPS अभ्यास सुरु गर्नुहोस्।</p>")+
   "<div class='actions'><button class='btn danger' data-action='reset-data' type='button'>한국어 학습 기록 삭제 · Korean प्रगति मेट्नुहोस्</button></div>";
 }
 function render() {
   nav.querySelectorAll("button[data-tab]").forEach(b=>{b.setAttribute("aria-current",b.dataset.tab===ui.tab?"page":"false");});
   document.getElementById("metrics").innerHTML=[
     [String(words.length+store.mywords.length),"단어 · शब्द"],
     [String(DATA.grammar.length),"문법 · व्याकरण"],
     [String(store.learned.length),"암기 완료 · सिकेको"],
     [String(store.quizzes.length),"시험 완료 · पूरा अभ्यास"]
   ].map(m=>"<div class='metric'><b>"+esc(m[0])+"</b><span>"+esc(m[1])+"</span></div>").join("");
   const packStatus=document.getElementById("koreanWordBankStatus");
   if(packStatus)packStatus.textContent="📚 "+words.length.toLocaleString()+" Korean vocabulary entries loaded in NEXTSTEP · 21,187 locally hosted dictionary words · "+DATA.grammar.length+" original grammar patterns · "+Object.keys(window.NextStepKoreanPictures||{}).length+" illustrated words.";
   // The banner reports actually loaded entries. The licensed local corpus has 21,187 headwords.
   const wordCount=words.length;
   const bannerCount=document.getElementById("koreanBannerLoaded");
   const bannerProgress=document.getElementById("koreanBannerProgress");
   if(bannerCount)bannerCount.textContent=wordCount.toLocaleString();
   if(bannerProgress){
     bannerProgress.value=Math.min(21187,wordCount);
     bannerProgress.setAttribute("aria-label",wordCount.toLocaleString()+" currently loaded Korean entries; 21,187 licensed terms are hosted inside NEXTSTEP");
   }
   if(ui.quiz) {view.innerHTML=quiz();if(!ui.quizFinished)ensureTimer();else stopTimer();applyPrefs();return;}
   stopTimer();
   const sections={overview,units,hangul,vocab,grammar,dialogue:()=>conversations(false),reading,listening:()=>conversations(true),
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
 language.addEventListener("change",()=>{meaningLang=window.NextStepLanguages?.has(language.value)?language.value:"ne";try{localStorage.setItem("nextstep-korean-meaning",meaningLang);localStorage.setItem("nextstep-home-lang",meaningLang);}catch(_){}render();});
 view.addEventListener("input",event=>{
   if(event.target.id==="chapterNote"){store.notes[ui.notesChapter]=event.target.value.slice(0,10000);save();}
   if(event.target.id==="writingDraft"){store.writings[String(ui.writingLevel)]=event.target.value.slice(0,5000);save();}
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
   if(action==="unit-open"){ui.unit=Math.max(0,Math.min(categories.length-1,Number(b.dataset.unit)||0));ui.unitPage="vocab";setTab("units");return;}
   if(action==="unit-page"){if(["vocab","grammar","dialogue","reading"].includes(b.dataset.page)){ui.unitPage=b.dataset.page;render();}return;}
   if(action==="unit-next"){ui.unit=Math.min(categories.length-1,ui.unit+1);ui.unitPage="vocab";render();return;}
   if(action==="unit-previous"){ui.unit=Math.max(0,ui.unit-1);ui.unitPage="vocab";render();return;}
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
 window.addEventListener("nextstep-korean-wordpacks-ready",event=>{
   const seen=new Set(words.map(w=>w.ko));
   for(const row of event.detail.words||[]){
     if(seen.has(row.ko))continue;
     seen.add(row.ko);words.push(row);
   }
   if(["overview","vocab","dictionary","cards"].includes(ui.tab))render();
 });
 window.addEventListener("popstate",()=>{const tab=new URLSearchParams(location.search).get("tab");if(tabs.has(tab))setTab(tab);});
 render();
})();
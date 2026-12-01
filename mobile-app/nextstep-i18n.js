/* NextStep Study clean mobile pages: authored UI translations.
   All 165+ catalog choices remain selectable for dictionary/book meanings.
   An unsupported interface language explicitly falls back to English. */
(function(global){'use strict';
const languagePacks={
 ne:{
  tagline:'भाषा सिक्ने सजिलो ठाउँ',start:'पढ्न सुरु गर्नुहोस्',
  japaneseBook:'Japanese Book',japaneseDesc:'JLPT N5 देखि N1 सम्म',koreanBook:'Korean Book',
  koreanDesc:'한국어 · शब्द, व्याकरण र अभ्यास',open:'पुस्तक खोल्नुहोस्',
  levelsTitle:'Japanese · JLPT स्तर',home:'होम',books:'पुस्तकहरू',daily:'दैनिक',exam:'परीक्षा',profile:'प्रोफाइल',
  langTitle:'अध्ययन भाषा छान्नुहोस्',language:'भाषा',cancel:'रद्द गर्नुहोस्',save:'लागू गर्नुहोस्',
  chooseLevel:'JLPT स्तर छान्नुहोस्',chooseHint:'स्तर खोल्दा कान्जी, शब्दावली, व्याकरण, प्रश्नपत्र र Story मात्र देखिन्छ।',
  beginner:'सुरुवाती स्तर',basic:'प्रारम्भिक स्तर',intermediate:'मध्यम स्तर',upper:'उच्च मध्यम स्तर',advanced:'उच्च स्तर',fiveSubjects:'५ अध्ययन विषय',
  studySuffix:'को पढाइ',studyHint:'हरेक विषय एउटै ठाउँमा। दोहोरिएको मेनु छैन।',
  kanji:'कान्जी',vocab:'शब्दावली',grammar:'व्याकरण',papers:'प्रश्नपत्र',story:'Story',
  kanjiDesc:'सबै कान्जी, अर्थ, उच्चारण र संयुक्त शब्द',vocabDesc:'सबै शब्दहरू एउटै सूचीमा',
  grammarDesc:'सबै नियम, particle र उदाहरण',papersDesc:'अभ्यास पत्रहरू र Mock Exam',storyDesc:'पाठका जापानी कथाहरू र सुन्ने अभ्यास',
  examTitle:'JLPT प्रश्नपत्र',examChoose:'कुन स्तरको परीक्षा?',examHint:'तलबाट स्तर छान्नुहोस्। त्यस स्तरका अभ्यास प्रश्नपत्र खुल्छन्।',
  examDesc:'अभ्यास तथा नमुना परीक्षा',dictionary:'शब्दकोश',today:'आजको अभ्यास',change:'भाषा बदल्नुहोस्',
  back:'पछाडि',fallback:'यो भाषामा Home को अनुवाद अझ उपलब्ध छैन। Home अंग्रेजीमा देखिन्छ; तपाईंको छानिएको भाषा अर्थ र अनुवादका लागि सुरक्षित रहन्छ।'
 },
 en:{
  tagline:'Your place to learn languages',start:'Start learning',
  japaneseBook:'Japanese Book',japaneseDesc:'JLPT N5 to N1',koreanBook:'Korean Book',
  koreanDesc:'한국어 · words, grammar and practice',open:'Open book',
  levelsTitle:'Japanese · JLPT levels',home:'Home',books:'Books',daily:'Daily',exam:'Exam',profile:'Profile',
  langTitle:'Choose study language',language:'Language',cancel:'Cancel',save:'Apply',
  chooseLevel:'Choose a JLPT level',chooseHint:'Each level contains only Kanji, Vocabulary, Grammar, Exam Papers and Stories.',
  beginner:'Beginner',basic:'Elementary',intermediate:'Intermediate',upper:'Upper-intermediate',advanced:'Advanced',fiveSubjects:'5 study sections',
  studySuffix:'study',studyHint:'Find every subject in one place, without duplicate menus.',
  kanji:'Kanji',vocab:'Vocabulary',grammar:'Grammar',papers:'Exam Papers',story:'Stories',
  kanjiDesc:'All level kanji, readings, meanings and compounds',vocabDesc:'All vocabulary in one list',
  grammarDesc:'Rules, particles and examples',papersDesc:'Practice papers and mock exams',storyDesc:'Japanese reading stories and listening practice',
  examTitle:'JLPT Exam Papers',examChoose:'Choose your exam level',examHint:'Select a level to see its practice papers.',
  examDesc:'Practice and sample exams',dictionary:'Dictionary',today:'Today’s practice',change:'Change language',
  back:'Back',fallback:'Home is not yet translated into this language. The interface is shown in English; your selected language remains saved for meanings and translations where available.'
 },
 ja:{
  tagline:'語学学習をもっとシンプルに',start:'学習を始めましょう',
  japaneseBook:'日本語の本',japaneseDesc:'JLPT N5からN1まで',koreanBook:'韓国語の本',
  koreanDesc:'한국어 · 単語・文法・練習',open:'本を開く',
  levelsTitle:'日本語 · JLPTレベル',home:'ホーム',books:'本',daily:'毎日',exam:'試験',profile:'プロフィール',
  langTitle:'学習言語を選択',language:'言語',cancel:'キャンセル',save:'適用',
  chooseLevel:'JLPTレベルを選択',chooseHint:'各レベルは漢字・語彙・文法・模擬試験・ストーリーの5項目です。',
  beginner:'入門',basic:'初級',intermediate:'中級',upper:'中上級',advanced:'上級',fiveSubjects:'5つの学習項目',
  studySuffix:'の学習',studyHint:'学習内容は各項目にまとめています。重複メニューはありません。',
  kanji:'漢字',vocab:'語彙',grammar:'文法',papers:'模擬試験',story:'ストーリー',
  kanjiDesc:'漢字・読み方・意味・熟語',vocabDesc:'単語を1つの一覧で学習',
  grammarDesc:'文法・助詞・例文',papersDesc:'練習問題と模擬試験',storyDesc:'日本語の物語・リスニング',
  examTitle:'JLPT模擬試験',examChoose:'受験レベルを選択',examHint:'レベルを選ぶと練習問題が開きます。',
  examDesc:'練習問題とサンプル',dictionary:'辞書',today:'今日の学習',change:'言語を変更',
  back:'戻る',fallback:'この言語のホーム画面翻訳は未対応です。画面は英語で表示されますが、選択した言語は意味・翻訳用に保存されます。'
 },
 hi:{
  tagline:'भाषाएँ सीखने की आसान जगह',start:'पढ़ना शुरू करें',
  japaneseBook:'जापानी पुस्तक',japaneseDesc:'JLPT N5 से N1 तक',koreanBook:'कोरियाई पुस्तक',
  koreanDesc:'한국어 · शब्द, व्याकरण और अभ्यास',open:'पुस्तक खोलें',
  levelsTitle:'जापानी · JLPT स्तर',home:'होम',books:'पुस्तकें',daily:'दैनिक',exam:'परीक्षा',profile:'प्रोफ़ाइल',
  langTitle:'अध्ययन की भाषा चुनें',language:'भाषा',cancel:'रद्द करें',save:'लागू करें',
  chooseLevel:'JLPT स्तर चुनें',chooseHint:'हर स्तर में केवल कांजी, शब्दावली, व्याकरण, परीक्षा पत्र और कहानियाँ हैं।',
  beginner:'शुरुआती',basic:'प्रारंभिक',intermediate:'मध्यम',upper:'उच्च-मध्यम',advanced:'उन्नत',fiveSubjects:'5 अध्ययन विषय',
  studySuffix:'का अध्ययन',studyHint:'सभी विषय एक जगह हैं, कोई दोहराया मेनू नहीं।',
  kanji:'कांजी',vocab:'शब्दावली',grammar:'व्याकरण',papers:'परीक्षा पत्र',story:'कहानियाँ',
  kanjiDesc:'सभी कांजी, अर्थ, उच्चारण और संयुक्त शब्द',vocabDesc:'सभी शब्द एक सूची में',
  grammarDesc:'नियम, पार्टिकल और उदाहरण',papersDesc:'अभ्यास पत्र और मॉक परीक्षा',storyDesc:'जापानी कहानियाँ और सुनने का अभ्यास',
  examTitle:'JLPT परीक्षा पत्र',examChoose:'परीक्षा का स्तर चुनें',examHint:'अभ्यास प्रश्नपत्र खोलने के लिए स्तर चुनें।',
  examDesc:'अभ्यास और नमूना परीक्षा',dictionary:'शब्दकोश',today:'आज का अभ्यास',change:'भाषा बदलें',
  back:'वापस',fallback:'इस भाषा में होम का अनुवाद अभी उपलब्ध नहीं है। होम अंग्रेज़ी में दिखेगा; अर्थ और अनुवाद के लिए चुनी हुई भाषा सहेजी रहेगी।'
 },
 ko:{
  tagline:'쉽고 편리한 언어 학습',start:'학습 시작하기',
  japaneseBook:'일본어 교재',japaneseDesc:'JLPT N5부터 N1까지',koreanBook:'한국어 교재',
  koreanDesc:'한국어 · 어휘, 문법, 연습',open:'교재 열기',
  levelsTitle:'일본어 · JLPT 레벨',home:'홈',books:'교재',daily:'매일',exam:'시험',profile:'프로필',
  langTitle:'학습 언어 선택',language:'언어',cancel:'취소',save:'적용',
  chooseLevel:'JLPT 레벨 선택',chooseHint:'각 레벨에는 한자, 어휘, 문법, 모의시험, 이야기만 있습니다.',
  beginner:'입문',basic:'초급',intermediate:'중급',upper:'중상급',advanced:'고급',fiveSubjects:'학습 항목 5개',
  studySuffix:'학습',studyHint:'중복 메뉴 없이 모든 내용을 한곳에서 공부하세요.',
  kanji:'한자',vocab:'어휘',grammar:'문법',papers:'시험 문제',story:'이야기',
  kanjiDesc:'모든 한자, 읽기, 뜻, 숙어',vocabDesc:'어휘를 한 목록에서 학습',
  grammarDesc:'문법, 조사, 예문',papersDesc:'연습 문제와 모의시험',storyDesc:'일본어 이야기와 듣기 연습',
  examTitle:'JLPT 시험 문제',examChoose:'시험 레벨 선택',examHint:'레벨을 선택해 연습 문제를 확인하세요.',
  examDesc:'연습 및 모의시험',dictionary:'사전',today:'오늘의 학습',change:'언어 변경',
  back:'뒤로',fallback:'아직 이 언어로 번역되지 않았습니다. 화면은 영어로 표시되며 선택한 언어는 단어 뜻과 번역에 사용하도록 저장됩니다.'
 }
};
const supported=Object.freeze(Object.keys(languagePacks));
function getSaved(){
 try{const pref=JSON.parse(localStorage.getItem('nextstep-unified-prefs')||'{}');
  return localStorage.getItem('nextstep-home-lang')||pref.lang||'ne';
 }catch{return 'ne'}
}
function translateText(element,value){
 if(!element)return;
 const textNode=Array.from(element.childNodes).find(node=>node.nodeType===Node.TEXT_NODE);
 if(textNode)textNode.nodeValue=value+(element.querySelector('[data-icon]')?' ':'');
 else if(!element.children.length)element.textContent=value;
 else element.prepend(document.createTextNode(value+' '));
}
function setText(selector,value){
 document.querySelectorAll(selector).forEach(el=>translateText(el,value));
}
function apply(selected){
 selected=String(selected||getSaved());
 const fallback=!languagePacks[selected];
 const actual=fallback?'en':selected;
 const p=languagePacks[actual];
 document.documentElement.lang=actual;
 document.documentElement.dir='ltr';
 const selectors={
 tagline:'.ns-clear-header .ns-greeting',
 start:'#booksTitle',
 japaneseBook:'.ns-feature-jp strong',japaneseDesc:'.ns-feature-jp small',
 koreanBook:'.ns-feature-ko strong',koreanDesc:'.ns-feature-ko small',
 open:'.ns-feature-cta',levelsTitle:'.ns-side-library section h2',
 home:'.ns-bottom [data-link="home"] > span:last-child',
 books:'.ns-bottom [data-link="books"] > span:last-child',
 daily:'.ns-bottom [data-link="daily"] > span:last-child',
 exam:'.ns-bottom [data-link="exam"] > span:last-child',
 profile:'.ns-bottom [data-link="profile"] > span:last-child',
 langTitle:'#langTitle',language:'.ns-lang-dialog label[for="nsLanguageSelect"]',
 cancel:'#closeLanguage',save:'#saveLanguage',
 chooseLevel:'#chooseLevel',chooseHint:'.ns-level-only .ns-helper',
 studyHint:'.ns-five-subjects ~ .ns-helper',
 examTitle:'.ns-subtitle',
 examChoose:'#examHeading',examHint:'#examHeading + .ns-helper'
 };
 Object.entries(selectors).forEach(([key,selector])=>{
  if(key==='examTitle'&&!document.querySelector('#examHeading'))return;
  setText(selector,p[key]);
 });
 const levelLabels={N5:'beginner',N4:'basic',N3:'intermediate',N2:'upper',N1:'advanced'};
 Object.entries(levelLabels).forEach(([lv,key])=>{
  setText('[data-level-link="'+lv+'"] strong',p[key]);
  setText('[data-level-link="'+lv+'"] small',p.fiveSubjects);
 });
 const mainStudy=document.querySelector('#subjectsHeading');
 if(mainStudy){const tail=Array.from(mainStudy.childNodes).filter(n=>n.nodeType===Node.TEXT_NODE).at(-1);
  if(tail)tail.nodeValue=' '+p.studySuffix;
 }
 const studyHelp=document.querySelector('section:has(.ns-five-subjects) > .ns-helper');
 if(studyHelp)studyHelp.textContent=p.studyHint;
 const subjects={
  kanji:['kanji','kanjiDesc'],vocab:['vocab','vocabDesc'],grammar:['grammar','grammarDesc'],
  exam:['papers','papersDesc'],story:['story','storyDesc']
 };
 for(const [key,[title,desc]]of Object.entries(subjects)){
  setText('[data-subject="'+key+'"] strong',p[title]);
  setText('[data-subject="'+key+'"] small',p[desc]);
 }
 for(const level of ['N5','N4','N3','N2','N1']){
  setText('[data-exam-level="'+level+'"] strong',level+' '+p.papers);
  setText('[data-exam-level="'+level+'"] small',p.examDesc);
 }
 document.querySelectorAll('[data-link="dictionary"].ns-icon-button').forEach(el=>el.setAttribute('aria-label',p.dictionary));
 document.querySelectorAll('.ns-clear-header [data-link="daily"]').forEach(el=>el.setAttribute('aria-label',p.today));
 document.querySelectorAll('.ns-header [data-link="home"],.ns-header [data-link="books"]').forEach(el=>el.setAttribute('aria-label',p.back));
 const button=document.getElementById('openLanguage');
 if(button)button.setAttribute('aria-label',p.change+': '+selected);
 const code=document.getElementById('nsCurrentLocale');
 if(code)code.textContent=selected.split('-')[0].toUpperCase();
 const status=document.getElementById('nsLanguageStatus');
 if(status){
  status.textContent=fallback?p.fallback:'';
  status.hidden=!fallback;
 }
 return {selected,actual,fallback};
}
global.NextStepHomeI18n=Object.freeze({apply,getSaved,supported});
})(window);
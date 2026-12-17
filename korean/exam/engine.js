/* Original test-item generator for NextStep Korean. Not official TOPIK/EPS-TOPIK content.
 * Formats reflect PBT structure, but the limited self-authored bank is not a validated examination.
 * More reviewed words/passages can be added without restricting session count.
 */
(function (root) {
  "use strict";
  const DB=root.KOREAN_BOOK;
  if (!DB) throw Error("Korean Book data is unavailable.");
  const FORMATS=Object.freeze({
    "TOPIK-I":{label:"TOPIK I PBT-style",sections:{listening:30,reading:40,writing:0},minutes:100,levels:[1,2]},
    "TOPIK-II":{label:"TOPIK II PBT-style",sections:{listening:50,reading:50,writing:4},minutes:180,levels:[3,4,5,6]},
    "EPS":{label:"EPS-TOPIK style",sections:{listening:20,reading:20,writing:0},minutes:50,levels:[1,2]}
  });
  const makeRng=seed=>{
    let x=(Number(seed)>>>0)||0x7feb352d;
    return function(){x+=0x6d2b79f5;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  };
  const shuffle=(input,rng)=>{
    const a=input.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
  };
  function words(){
    const curated=Object.entries(DB.categories).flatMap(([category,rows])=>rows.map(row=>{
      const [ko,en,ne,rawLevel]=row.split("|");
      return {ko,en,ne,level:Number(rawLevel),category};
    }));
    // Optional sourced expansions are only visible after validated packs load.
    const extra=Array.isArray(root.NextStepKoreanExtraWords)?root.NextStepKoreanExtraWords:[];
    return curated.concat(extra);
  }
  function freshOptions(correct,others,rng) {
    const choices=[correct];
    for(const value of shuffle(others,rng)){
      if(typeof value!=="string"||!value.trim()||choices.includes(value))continue;
      choices.push(value);if(choices.length===4)break;
    }
    if(choices.length!==4)throw Error("Not enough different answer choices.");
    const options=shuffle(choices,rng);
    return {options,correctIndex:options.indexOf(correct)};
  }
  // Question directions and answer choices use Korean as the test language.
  // In meaning questions, Nepali is the default explanatory language; English is opt-in.
  function makeWordQuestion(w,mode,section,all,rng,idx,lang) {
    const audio=section==="listening",koreanChoices=true; // Korean test answer choices throughout
    const answer=koreanChoices?w.ko:w[lang];
    const choices=all.filter(x=>x.ko!==w.ko&&(koreanChoices?x.ko!==answer:x[lang]!==answer))
      .map(x=>koreanChoices?x.ko:x[lang]);
    const opt=freshOptions(answer,choices,rng);
    const text=audio?"들은 한국어 단어와 같은 것을 고르십시오.":
      koreanChoices?"다음 뜻에 맞는 한국어 단어를 고르십시오.":
      "다음 한국어 단어의 뜻을 고르십시오.";
    return {id:mode+"-"+section+"-W-"+w.ko,section,kind:"word",text,
      korean:w.ko,translation:w[lang]||w.en,hint:koreanChoices&&!audio?(w[lang]||w.en):null,
      choiceLanguage:koreanChoices?"ko":lang,audio:audio?w.ko:null,
      hiddenKorean:audio,picture:!audio&&root.NextStepKoreanPictures?.[w.ko]?root.NextStepKoreanPictures[w.ko]:null,options:opt.options,correctIndex:opt.correctIndex,
      explanationNe:"정답: "+w.ko+" — "+(w.ne||w.en),explanationEn:"Correct: "+w.ko+" — "+w.en,
      explanation:"정답: "+w.ko+" — "+(w.ne||w.en),source:"Original NextStep vocabulary"};
  }
  function makeDialogueQuestion(d,mode,section,all,rng,index,lang){
    const line=d.lines[index%d.lines.length];
    const answer=line[0];
    const other=all.flatMap(x=>x.lines.map(v=>v[0])).filter(x=>x!==answer);
    const opt=freshOptions(answer,other,rng);
    return {id:mode+"-"+section+"-D-"+index+"-"+d.title,section,kind:"dialogue",
      text:"들은 문장과 같은 것을 고르십시오.",korean:line[0],
      translation:lang==="ne"?line[2]:line[1],choiceLanguage:"ko",
      audio:line[0],hiddenKorean:true,hint:null,options:opt.options,correctIndex:opt.correctIndex,
      explanationNe:line[0]+" — "+line[2],explanationEn:line[0]+" — "+line[1],
      explanation:line[0]+" — "+line[2],source:"Original NextStep conversation"};
  }
  function makeReadingQuestion(p,mode,idx,rng,lang){
    const answer=p.options[p.answer];
    const opt=freshOptions(answer,p.options.filter(x=>x!==answer),rng);
    return {id:mode+"-reading-R-"+idx,section:"reading",kind:"passage",text:p.q,
      korean:p.ko,translation:lang==="ne"?p.ne:p.en,hint:null,choiceLanguage:"ko",
      audio:null,hiddenKorean:false,options:opt.options,correctIndex:opt.correctIndex,
      explanationNe:p.ko+" | "+p.ne,explanationEn:p.ko+" | "+p.en,
      explanation:p.ko+" | "+p.ne,source:"Original NextStep reading"};
  }
  function makeGrammarQuestion(g,mode,idx,all,rng,lang){
    const other=all.filter(x=>x!==g&&x.form!==g.form).map(x=>x.form);
    const opt=freshOptions(g.form,other,rng);
    return {id:mode+"-reading-G-"+idx,section:"reading",kind:"grammar",
      text:"다음 문장에 사용된 문법 표현을 고르십시오.",korean:g.ko,
      translation:lang==="ne"?g.ne:g.en,hint:null,choiceLanguage:"ko",
      audio:null,hiddenKorean:false,options:opt.options,correctIndex:opt.correctIndex,
      explanationNe:g.form+": "+g.ne,explanationEn:g.form+": "+g.en,
      explanation:g.form+": "+g.ne,source:"Original NextStep grammar"};
  }
  function build(mode,seed,level,language){
    if(!FORMATS[mode])throw Error("Unsupported Korean exam type.");
    const cfg=FORMATS[mode];
    const lang=language==="en"?"en":"ne";
    const tier=Number.isInteger(Number(level))?Math.max(1,Math.min(6,Number(level))):(mode==="TOPIK-II"?4:2);
    const rng=makeRng(seed);
    const lexicon=words();
    const suitable=lexicon.filter(w=>mode!=="EPS"?(mode==="TOPIK-I"?(w.level>=1&&w.level<=2):w.level>=2):(
       ["Work & EPS","Health & Safety","Transport & Directions","Shopping & Money","Daily Verbs","Greetings & Courtesy"].includes(w.category)));
    // Advanced book has fewer level-3+ headwords than a real official exam. Use a mixed-level
    // authored pool rather than silently duplicate answers or pretend item difficulty is validated.
    const pool=suitable.length>=cfg.sections.listening+cfg.sections.reading? suitable:lexicon;
    const wordPick=shuffle(pool,rng);
    let used=new Set(),cursor=0;
    function nextWord(){
      for(let i=0;i<wordPick.length;i++){
        const w=wordPick[(cursor++)%wordPick.length];
        if(!used.has(w.ko)){used.add(w.ko);return w;}
      }
      throw Error("Not enough unique Korean vocabulary for this format.");
    }
    const listening=[],reading=[],writing=[];
    const dialoguePool=shuffle(DB.dialogues.filter(d=>mode==="EPS"?d.title.toLowerCase().includes("work"):true),rng);
    const dialogueAll=DB.dialogues;
    // Use one original dialogue item for every available dialogue, then unique vocabulary listening tasks.
    const dialogCount=Math.min(listening.length+dialoguePool.length,cfg.sections.listening,dialoguePool.length);
    for(let i=0;i<dialogCount;i++){
      listening.push(makeDialogueQuestion(dialoguePool[i],mode,"listening",dialogueAll,rng,i,lang));
    }
    while(listening.length<cfg.sections.listening){
      listening.push(makeWordQuestion(nextWord(),mode,"listening",pool,rng,listening.length,lang));
    }
    const passages=shuffle(DB.readings.filter(p=>mode==="TOPIK-I"||mode==="EPS"?p.level<=2:p.level>=2),rng);
    for(let i=0;i<Math.min(passages.length,cfg.sections.reading);i++)
      reading.push(makeReadingQuestion(passages[i],mode,i,rng,lang));
    const grammars=shuffle(DB.grammar.filter(g=>mode==="TOPIK-I"||mode==="EPS"?g.level<=2:g.level>=2),rng);
    for(let i=0;i<Math.min(grammars.length,mode==="EPS"?7:16,cfg.sections.reading-reading.length);i++){
      reading.push(makeGrammarQuestion(grammars[i],mode,i,DB.grammar,rng,lang));
    }
    // Include a few original picture-identification items, like visual practice,
    // but keep the official TOPIK/EPS past papers separate and unchanged.
    const picturePool=shuffle(pool.filter(w=>root.NextStepKoreanPictures?.[w.ko]&&!used.has(w.ko)),rng);
    for(const w of picturePool.slice(0,Math.min(4,cfg.sections.reading-reading.length))){
      used.add(w.ko);
      reading.push(makeWordQuestion(w,mode,"reading",pool,rng,reading.length,lang));
    }
    while(reading.length<cfg.sections.reading){
      reading.push(makeWordQuestion(nextWord(),mode,"reading",pool,rng,reading.length,lang));
    }
    if(cfg.sections.writing){
      const prompts=shuffle(DB.writingPrompts.filter(x=>x.level>=2),rng).slice(0,4);
      for(let i=0;i<prompts.length;i++)
        writing.push({id:mode+"-writing-"+(i+1),section:"writing",kind:"writing",
          text:prompts[i].ko,translation:lang==="ne"?prompts[i].ne:prompts[i].en,
          sample:prompts[i].sample,level:prompts[i].level});
    }
    const questions=listening.concat(reading,writing);
    if(new Set(questions.map(q=>q.id)).size!==questions.length)throw Error("Duplicate question identities.");
    return {mode,level:tier,seed,lang,minutes:cfg.minutes,sections:{...cfg.sections},questions,
      disclaimer:"Independent practice based on original items; not official papers, recordings, scoring or calibrated difficulty."};
  }
  function mark(exam,answers) {
    const q=exam.questions.filter(x=>x.kind!=="writing");
    const correct=q.filter(x=>Number.isInteger(answers[x.id])&&answers[x.id]===x.correctIndex).length;
    const answered=q.filter(x=>Number.isInteger(answers[x.id])).length;
    const written=exam.questions.filter(x=>x.kind==="writing"&&typeof answers[x.id]==="string"&&answers[x.id].trim()).length;
    return {correct,answered,total:q.length,accuracy:q.length?Math.round(correct/q.length*100):0,
      written,writingTotal:exam.sections.writing,writingGraded:false};
  }
  root.NextStepKoreanExam={FORMATS,build,mark,words};
})(window);
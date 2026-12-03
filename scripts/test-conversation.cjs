#!/usr/bin/env node
"use strict";
// Smoke + runtime regression for the original, in-app Japanese/Korean conversation coach.
// Uses a minimal DOM in Node. Never calls an external translator or microphone service.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(process.argv[2]||".");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const html=read("conversation/index.html"),data=read("conversation/scenarios.js"),app=read("conversation/app.js"),css=read("conversation/style.css");
assert(html.includes('viewport-fit=cover')&&css.includes("@media(max-width:590px)"),"Conversation phone layout missing");
for(const id of ["studyLanguage","studyLevel","meaningLanguage","scenarioGrid","chatMessages","messageForm","replyInput","micButton","autoSpeak","feedback","completion","useSample","sampleVoice","translateSample"]){
 assert(html.includes('id="'+id+'"'),"Missing functional conversation control "+id);
}
for(const src of ["./scenarios.js","./app.js","./style.css"])assert(html.includes(src),"Missing bundled speaking asset "+src);
for(const name of ["ja","ko"])assert(html.includes('value="'+name+'"'),"Missing Japanese or Korean selector "+name);
new vm.Script(data,{filename:"conversation/scenarios.js"});
new vm.Script(app,{filename:"conversation/app.js"});
assert(html.includes('data-chatmode="device"')&&html.includes('id="enableDeviceAI"'),"Device AI should be opt-in");
assert(app.includes("LanguageModel")&&app.includes("local rule-based conversation prompts"),"Device AI requires offline fallback");
const w={};
vm.runInNewContext(data,{window:w},{timeout:3000});
const items=w.NextStepConversationData.scenarios;
assert.equal(items.length,31,"Expected 31 diverse real-world situations");
const ids=new Set(),total={ja:0,ko:0};
for(const s of items){
 assert(/^[a-z-]{3,32}$/.test(s.id)&&!ids.has(s.id),"Repeated or invalid scenario "+s.id);
 ids.add(s.id);
 assert(s.en&&s.ne&&s.icon&&["Daily life","Study and work","Community"].includes(s.category));
 for(const lang of ["ja","ko"]){
  assert.equal(s[lang].length,4,s.id+" must have four unique roleplay turns");
  for(const [prompt,example] of s[lang]){
   assert(prompt&&example&&prompt!==example,"Empty / duplicated prompt in "+s.id);
   assert((lang==="ja"?/[\u3040-\u30ff\u3400-\u9fff]/u:/[\uac00-\ud7a3]/u).test(prompt),"Non-native partner prompt in "+s.id);
   assert((lang==="ja"?/[\u3040-\u30ff\u3400-\u9fff]/u:/[\uac00-\ud7a3]/u).test(example),"Non-native learner example in "+s.id);
  }
  total[lang]+=s[lang].length;
 }
}
assert.deepEqual(total,{ja:124,ko:124});
assert(ids.has("restaurant")&&ids.has("hotel")&&ids.has("hospital")&&ids.has("work")&&ids.has("interview")&&ids.has("emergency"));
const linkPages=["korean/index.html","mobile-app/learn.html","N1/index.html","N2/master.html","N3/master.html","N4/master.html","N5/master.html"];
for(const file of linkPages)assert(read(file).includes("conversation/index.html?lang="+(file.startsWith("korean")?"ko":"ja")),"Speaking button missing in "+file);
function element(){
 return {children:[],dataset:{},style:{},value:"",textContent:"",hidden:false,checked:false,disabled:false,open:true,scrollTop:0,scrollHeight:120,
 options:[{value:"ne"},{value:"en"}],classList:{toggle(){}},
 addEventListener(name,listener){this.listeners??={};this.listeners[name]=listener},
 append(...parts){this.children.push(...parts)},appendChild(child){this.children.push(child)},
 replaceChildren(...parts){this.children=[...parts]},setAttribute(k,v){this[k]=v},
 scrollIntoView(){},focus(){}
 };
}
const nodes=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],element()]));
const categories=["all","Daily life","Study and work","Community"].map(x=>Object.assign(element(),{dataset:{category:x}}));
const modes=["guided","free"].map(x=>Object.assign(element(),{dataset:{chatmode:x}}));
const document={
 getElementById:id=>nodes.get(id)||null,
 createDocumentFragment:element,createElement:element,
 querySelectorAll:selector=>selector==="[data-category]"?categories:selector==="[data-chatmode]"?modes:[]
};
const saved=new Map(),localStorage={getItem:key=>saved.get(key)||null,setItem:(key,val)=>saved.set(key,String(val))};
vm.runInNewContext(app,{
 window:w,document,localStorage,
 location:{pathname:"/nextstep-study/conversation/index.html",search:"?lang=ja"},
 history:{replaceState(){}},
 URLSearchParams,Date,Intl,console
},{timeout:5000});
const input=nodes.get("replyInput"),form=nodes.get("messageForm");
function submit(text){input.value=text;form.listeners.submit({preventDefault(){}})}
for(const [lang,scenes] of [["ja",items[0].ja],["ko",items[0].ko]]){
 if(lang==="ko")nodes.get("studyLanguage").listeners.change({target:{value:"ko"}});
 for(const [,sample] of scenes)submit(sample);
 assert.equal(nodes.get("completion").hidden,false,lang+" conversation should finish after four replies");
 assert.equal(nodes.get("stepProgress").value,4,lang+" completion progress broken");
 const progress=JSON.parse(saved.get("nextstep-conversation-progress-v1")||"{}");
 assert.equal(progress[lang+"/restaurant"].count,1,lang+" completed scene must persist");
}
modes[1].listeners.click();
submit("감사합니다.");
assert(nodes.get("chatMessages").children.length>=3,"Freestyle chatbot must respond to typed Korean");
nodes.get("micButton").listeners.click();
assert(/type|keyboard|microphone/i.test(nodes.get("micStatus").textContent),"Speech recognition fallback must not crash in unsupported browsers");
console.log("PASS bilingual speaking studio: 31 original scenarios, 124 turns each, N1–N5 and Korean Book links, native-script replies, guided completion, saved progress, freestyle fallback, responsive UI.");

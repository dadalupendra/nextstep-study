/* Shared language choices for NEXTSTEP Study. Availability of a language in this
 * picker does not mean every study page already has a complete translation. */
(function(global){'use strict';
const codes=["ja","ne","en","hi","bn","zh-CN","zh-TW","ko","fr","es","de","ar","th","vi","id","pt","ru","it","tr","uk","pl","nl","sv","fi","da","no","el","he","fa","ur","ta","te","mr","gu","pa","ms","sw","fil","my","km","lo","af","sq","am","hy","az","eu","be","bs","bg","ca","hr","cs","et","gl","ka","ht","hu","is","ig","ga","jv","kk","ku","ky","lv","lt","mk","mn","ps","ro","sr","sk","sl","so","su","tg","uz","cy","zu","yo","xh","si","or","as","tk","fy","lb","mt","ny","st","sd","yi","ceb","eo","bo","br","co","cv","dv","dz","ee","ff","fj","fo","gd","gn","ha","haw","ia","ie","iu","kl","kn","ks","kw","la","lg","ln","lu","mg","mi","ml","na","nd","nn","oc","om","os","qu","rm","rn","rw","sa","se","sg","sm","sn","ss","ti","tl","tn","to","ts","tt","tw","ty","ug","ve","vo","wa","wo","ak","an","ay","ba","bi","bm","ch","cr","kv","ng","nr","nv","pi"];
const common={ja:'日本語 — Japanese',ne:'नेपाली — Nepali',en:'English',hi:'हिन्दी — Hindi',
 bn:'বাংলা — Bengali',ko:'한국어 — Korean','zh-CN':'简体中文 — Chinese (Simplified)',
 'zh-TW':'繁體中文 — Chinese (Traditional)',ar:'العربية — Arabic',fr:'Français — French',
 es:'Español — Spanish',pt:'Português — Portuguese',de:'Deutsch — German',
 ru:'Русский — Russian',ur:'اردو — Urdu',ta:'தமிழ் — Tamil',te:'తెలుగు — Telugu'};
const supportedUI=new Set(['ja','ne','en','hi']);
// These four languages have authored homepage interface strings; other choices
// remain selectable for translation where a page explicitly offers it.
function label(code){
 if(common[code])return common[code];
 try{
  const english=new Intl.DisplayNames(['en'],{type:'language'}).of(code) || code;
  let nativeName=code;
  try{
   nativeName=new Intl.DisplayNames([code],{type:'language'}).of(code) || code;
  }catch{
   nativeName=new Intl.DisplayNames([code.split('-')[0]],{type:'language'}).of(code.split('-')[0]) || code;
  }
  if(nativeName!==code && nativeName.toLocaleLowerCase()!==english.toLocaleLowerCase())
   return nativeName+' — '+english;
  return english!==code?english+' ('+code+')':code;
 }catch{return code}
}
function fill(select){
 if(!select)return 0;
 const chosen=select.value;
 const existing=new Set(Array.from(select.options,option=>option.value));
 for(const code of codes){
  if(existing.has(code))continue;
  const option=document.createElement('option');
  option.value=code;option.textContent=label(code);select.append(option);
  existing.add(code);
 }
 if(chosen&&codes.includes(chosen))select.value=chosen;
 return select.options.length;
}
function has(code){return codes.includes(code)}
function ui(code){return supportedUI.has(code)?code:'en'}
global.NextStepLanguages=Object.freeze({codes:Object.freeze(codes),fill,has,ui,label});
})(window);

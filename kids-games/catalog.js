/* Original NextStep Kids game catalog.
 * All 60 games have 5 real rounds, with 20+ interactive mechanics.
 * Inspired by age/subject browsing, not copied third-party games or artwork.
 */
(function(global){'use strict';
const RAW=[
"orchard-add|Apple Orchard Addition|Math|4|6|arith|add|🍎|meadow",
"beach-add|Seashell Addition|Math|5|7|arith|add|🐚|ocean",
"dragon-sub|Dinosaur Subtraction|Math|5|8|arith|sub|🦕|desert",
"mountain-sub|Mountain Minus Adventure|Math|7|10|arith|sub|⛰️|mountain",
"times-jungle|Jungle Multiplication|Math|7|10|arith|mul|🐒|jungle",
"space-times|Space Times Tables|Math|8|12|arith|mul|🚀|space",
"picnic-division|Picnic Division|Math|8|11|arith|div|🧺|meadow",
"robot-division|Robot Division Quest|Math|9|12|arith|div|🤖|space",
"count-apples|Count the Apples|Math|4|6|count|apple|🍏|meadow",
"count-stars|Count the Stars|Math|4|6|count|star|⭐|space",
"dino-compare|Dino Greater or Less|Math|6|8|compare|number|🦖|desert",
"even-odd|Even & Odd River|Math|6|9|parity|number|🐸|ocean",
"train-sequence|Number Train Patterns|Math|5|8|sequence|number|🚂|meadow",
"place-castle|Place Value Castle|Math|7|10|place|digits|🏰|mountain",
"rounding-skate|Skateboard Rounding|Math|8|11|round|ten|🛹|city",
"rounding-rocket|Rocket Rounding to 100|Math|9|12|round|hundred|🚀|space",
"pizza-fractions|Pizza Fractions|Math|7|10|fraction|easy|🍕|city",
"pancake-fractions|Pancake Fraction Challenge|Math|9|12|fraction|hard|🥞|meadow",
"clock-hour|Tell Time: Clock Tower|Math|6|8|clock|hour|🕰️|city",
"clock-half|Time at the Train Station|Math|7|10|clock|half|🚉|city",
"coordinate-treasure|Treasure Grid Coordinates|Math|8|12|grid|treasure|🗺️|ocean",
"shop-money|Shopkeeper Money Math|Math|7|10|money|total|🛍️|city",
"shape-safari|Safari Shape Hunt|Math|4|7|shape|shapes|🔺|jungle",
"pattern-lab|Color Pattern Puzzles|Math|5|8|pattern|colors|🎨|space",
"memory-abc|ABC Memory Pairs|English|4|7|memory|letters|🧠|meadow",
"memory-animals|Animals Memory Match|English|4|7|memory|animals|🐯|jungle",
"alphabet-missing|Alphabet Train|English|4|7|letters|alphabet|🔤|city",
"first-sounds|First Letter Sounds|English|4|7|phonics|first|🐝|meadow",
"last-sounds|Ending Sounds Farm|English|5|8|phonics|last|🐄|meadow",
"rhyme-time|Rhyming Word Hop|English|6|9|rhyme|rhyme|🐇|jungle",
"vowel-garden|Missing Vowel Garden|English|6|9|vowel|vowels|🌼|meadow",
"opposite-day|Opposite Words Match|English|6|9|vocab|opposite|↔️|city",
"same-meaning|Synonym Star Finder|English|8|12|vocab|synonym|✨|space",
"animal-words|Animal Picture Words|English|4|7|picture|animals|🦁|jungle",
"food-words|Food Picture Words|English|4|7|picture|food|🍓|meadow",
"spelling-fruit|Fruit Word Builder|English|5|8|wordbuild|fruit|🍌|meadow",
"spelling-animal|Animal Spelling Challenge|English|7|10|wordbuild|animal|🐼|jungle",
"sentence-train|Build a Simple Sentence|English|7|10|sentence|simple|🚂|city",
"sentence-story|Story Sentence Builder|English|9|12|sentence|advanced|📖|mountain",
"punctuation-quest|Punctuation Treasure|English|7|10|punctuation|punctuation|❓|ocean",
"grammar-heroes|Noun, Verb or Adjective?|English|8|12|pos|grammar|🦸|city",
"context-clues|Meaning from Context|English|9|12|context|clues|🔍|mountain",
"home-row-typing|Typing Tree Adventure|English|7|12|typing|short|⌨️|jungle",
"sentence-typing|Typing Speed Studio|English|9|12|typing|sentence|⚡|space",
"robot-coding|Robot Code Path|Technology|5|8|code|easy|🤖|space",
"coding-river|Cross the Coding River|Technology|7|10|code|river|🛶|ocean",
"coding-jungle|Jungle Robot Maze|Technology|8|12|code|maze|🐒|jungle",
"coding-city|City Delivery Algorithm|Technology|9|12|code|city|🏙️|city",
"computer-parts|Computer Parts Explorer|Technology|7|11|tech|parts|💻|city",
"safe-internet|Internet Safety Hero|Technology|7|12|safety|online|🛡️|space",
"logic-switches|Logic Color Switches|Technology|6|10|pattern|tech|💡|space",
"keyboard-trail|Keyboard Quest|Technology|7|12|typing|keyboard|⌨️|city",
"nepali-letters|नेपाली अक्षर चिनौँ|Languages|4|7|language|ne-letter|🇳🇵|mountain",
"nepali-words|नेपाली शब्द खेल|Languages|5|9|language|ne-words|🏠|mountain",
"japanese-numbers|Japanese Number Garden|Languages|6|10|language|ja-number|🇯🇵|meadow",
"japanese-greetings|Japanese Greetings|Languages|7|12|language|ja-greet|🌸|city",
"korean-numbers|Korean Number Quest|Languages|6|10|language|ko-number|🇰🇷|space",
"korean-greetings|Korean Greetings|Languages|7|12|language|ko-greet|💬|city",
"world-flags|Flags of the World|Languages|7|12|flag|flags|🌍|ocean",
"asian-capitals|Asian Capital Explorer|Languages|9|12|capital|capitals|🗼|mountain"
];
const GAMES=RAW.map((line,index)=>{const [id,title,subject,ageMin,ageMax,type,variant,icon,theme]=line.split('|');return Object.freeze({id,title,subject,ageMin:+ageMin,ageMax:+ageMax,type,variant,icon,theme,number:index+1})});
const DATA={
 animals:[["🐼","PANDA"],["🦁","LION"],["🐯","TIGER"],["🐸","FROG"],["🐻","BEAR"],["🦊","FOX"],["🐘","ELEPHANT"],["🐰","RABBIT"],["🐶","DOG"],["🐱","CAT"]],
 food:[["🍎","APPLE"],["🍌","BANANA"],["🍉","WATERMELON"],["🍇","GRAPES"],["🍍","PINEAPPLE"],["🥭","MANGO"],["🥕","CARROT"],["🍓","STRAWBERRY"],["🍒","CHERRY"],["🍋","LEMON"]],
 rhyme:[["cat","hat","sun","dog","pen"],["ball","tall","book","cake","run"],["tree","bee","fish","car","moon"],["light","night","milk","nose","sun"],["cake","lake","rain","boat","cow"],["play","day","cat","rock","fish"],["red","bed","star","dog","tree"],["rain","train","hat","bus","moon"]],
 opposite:[["hot","cold"],["big","small"],["happy","sad"],["up","down"],["fast","slow"],["day","night"],["open","closed"],["full","empty"],["clean","dirty"]],
 synonym:[["happy","joyful"],["fast","quick"],["small","tiny"],["big","large"],["smart","clever"],["begin","start"],["quiet","silent"],["angry","mad"],["simple","easy"]],
 context:[["The cave was gloomy, so we turned on a flashlight.","gloomy","dark"],["He was exhausted after running for an hour.","exhausted","very tired"],["The kitten was timid and hid behind the chair.","timid","shy"],["The giant tower was enormous.","enormous","very large"],["She whispered so nobody else could hear.","whispered","spoke quietly"],["The scientist observed the ants carefully.","observed","watched"],["The water was scarce during the drought.","scarce","hard to find"]],
 sentencesSimple:["I like red apples","The cat is sleeping","We go to school","Birds fly in the sky","She reads a book","The sun is warm","My dog likes food"],
 sentencesAdvanced:["The children played happily in the park","Yesterday we visited the science museum","Our teacher explained the new lesson clearly","I always wash my hands before eating","The little rabbit jumped over the fence","They carefully planted flowers in the garden"],
 punctuation:[["What is your name","?"],["The sky is blue","."],["Wow, that was amazing","!"],["Where do you live","?"],["I love to read books","."],["Look out","!"],["Can you help me","?"],["We play football on Sunday","."]],
 pos:[["jump","Verb"],["banana","Noun"],["beautiful","Adjective"],["run","Verb"],["book","Noun"],["happy","Adjective"],["sing","Verb"],["mountain","Noun"]],
 tech:[["Keyboard","Type letters and numbers"],["Mouse","Point and click"],["Monitor","Show pictures and text"],["Speaker","Play sound"],["Microphone","Record voice"],["Printer","Print a paper copy"],["Webcam","Capture video"],["CPU","Run computer instructions"]],
 safety:[["A stranger asks for your password. What do you do?","Keep it private and tell a trusted adult"],["A link says you won a free phone. What is safest?","Ask a trusted adult before opening"],["Someone online is being mean. What should you do?","Stop replying and tell a trusted adult"],["You need to make a strong password. Choose:","A long, unique secret phrase"],["A website asks for your home address. What should you do?","Ask a parent or trusted adult first"],["Someone shares a photo without permission. What is best?","Ask permission before sharing"],["A game asks you to pay. What do you do?","Check with a trusted adult"],["A pop-up says your device is broken. What do you do?","Do not click; tell a trusted adult"]],
 neLetter:[["क","ka"],["ख","kha"],["ग","ga"],["घ","gha"],["च","cha"],["ज","ja"],["ट","ṭa"],["त","ta"],["प","pa"],["म","ma"]],
 neWords:[["घर","house"],["पानी","water"],["किताब","book"],["आमा","mother"],["बाबा","father"],["विद्यालय","school"],["फूल","flower"],["सूर्य","sun"],["माछा","fish"],["नमस्ते","hello"]],
 jaNumber:[["一","one"],["二","two"],["三","three"],["四","four"],["五","five"],["六","six"],["七","seven"],["八","eight"],["九","nine"],["十","ten"]],
 jaGreet:[["こんにちは","hello"],["おはよう","good morning"],["ありがとう","thank you"],["こんばんは","good evening"],["さようなら","goodbye"],["すみません","excuse me"],["おやすみ","good night"],["はい","yes"]],
 koNumber:[["하나","one"],["둘","two"],["셋","three"],["넷","four"],["다섯","five"],["여섯","six"],["일곱","seven"],["여덟","eight"],["아홉","nine"],["열","ten"]],
 koGreet:[["안녕하세요","hello"],["감사합니다","thank you"],["안녕히 가세요","goodbye"],["좋은 아침이에요","good morning"],["죄송합니다","sorry"],["네","yes"],["아니요","no"],["잘 자요","good night"]],
 flags:[["🇳🇵","Nepal"],["🇯🇵","Japan"],["🇰🇷","South Korea"],["🇮🇳","India"],["🇨🇳","China"],["🇬🇧","United Kingdom"],["🇺🇸","United States"],["🇨🇦","Canada"],["🇦🇺","Australia"]],
 capitals:[["Nepal","Kathmandu"],["Japan","Tokyo"],["South Korea","Seoul"],["India","New Delhi"],["China","Beijing"],["Thailand","Bangkok"],["France","Paris"],["United Kingdom","London"],["Australia","Canberra"]]
};
function seeded(game,round){let h=2166136261;for(const c of game.id+':'+round)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h+=0x6d2b79f5;let v=h;v=Math.imul(v^(v>>>15),v|1);v^=v+Math.imul(v^(v>>>7),v|61);return((v^(v>>>14))>>>0)/4294967296}}
function choice(game,round,prompt,answer,options,visual,explain=''){const rand=seeded(game,round),a=String(answer);const pool=[a,...options.map(String).filter(x=>x!==a)];const unique=[...new Set(pool)];if(unique.length<2)throw Error('Insufficient unique options '+game.id);for(let i=unique.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[unique[j],unique[i]]=[unique[i],unique[j]]}return {mode:'choice',prompt,answer:a,choices:unique.slice(0,Math.max(2,Math.min(4,unique.length))).includes(a)?unique.slice(0,Math.max(2,Math.min(4,unique.length))):[a,...unique.filter(x=>x!==a).slice(0,3)],visual:visual||null,explain}}
function nums(game,round,answer){const x=Number(answer),s=[x-2,x-1,x+1,x+2,x+3,x+5,x-3,x+10].filter(v=>v>=0&&v!==x);return choice(game,round,'',x,[...new Set(s)].slice(0,3))}
function numChoices(game,round,prompt,result,visual,explain){const x=Number(result),other=[x+1,x+2,x+3,x-1,x-2,x+5,x+10,x-3].filter(v=>v>=0&&v!==x);return choice(game,round,prompt,x,other.slice(0,3),visual,explain)}
function item(arr,round){return arr[round%arr.length]}
function makeQuestion(game,round=0){
 if(!game||!GAMES.some(g=>g.id===game.id))throw Error('Unknown original game');
 if(!Number.isInteger(round)||round<0)throw Error('Invalid round');
 const r=seeded(game,round),between=(lo,hi)=>lo+Math.floor(r()*(hi-lo+1));
 const variant=game.variant;
 switch(game.type){
 case 'arith':{
  const hard=game.ageMin>=8,limit=game.ageMin<=5?8:hard?45:20;
  let a=between(2,limit),b=between(1,limit);
  if(variant==='sub'&&a<b)[a,b]=[b,a];
  if(variant==='mul'){a=between(2,hard?12:8);b=between(2,hard?10:6)}
  if(variant==='div'){b=between(2,hard?9:6);const quotient=between(2,hard?12:7);a=b*quotient}
  const answer=variant==='add'?a+b:variant==='sub'?a-b:variant==='mul'?a*b:a/b;
  const op={add:'+',sub:'−',mul:'×',div:'÷'}[variant];
  return numChoices(game,round,'Solve the math challenge: '+a+' '+op+' '+b+' = ?',answer,{type:'math',a,b,op},'Check the '+op+' operation carefully.');
 }
 case 'count':{
  const n=between(2,game.ageMin<5?7:12),symbol=variant==='apple'?'🍎':'⭐';
  return numChoices(game,round,'Count the '+(variant==='apple'?'apples':'stars')+'.',n,{type:'count',symbol,count:n},'Count each picture only once.');
 }
 case 'compare':{
  const a=between(5,30),b=round%5===0?a:between(4,30);
  return choice(game,round,'Which symbol makes this true?',a>b?'>':a<b?'<':'=', ['>','<','='],{type:'compare',a,b},'Compare the two numbers.');
 }
 case 'parity':{
  const n=between(2,40);return choice(game,round,'Is '+n+' an even or odd number?',n%2===0?'Even':'Odd',['Even','Odd'],{type:'math',a:n},'Even numbers can be divided by 2 without a remainder.');
 }
 case 'sequence':{
  const step=between(1,4),start=between(1,15);
  const series=[start,start+step,start+step*2,start+step*3];
  return numChoices(game,round,'What number comes next?',start+step*4,{type:'series',series},'Add '+step+' each time.');
 }
 case 'place':{
  const hundreds=between(1,9),tens=between(1,9),ones=between(1,9),n=hundreds*100+tens*10+ones;
  const position=round%3,answer=[hundreds,tens,ones][position],name=['hundreds','tens','ones'][position];
  return choice(game,round,'In '+n+', which digit is in the '+name+' place?',String(answer),[String(hundreds),String(tens),String(ones),'0','9','4'],{type:'math',a:n},'Read the digits from left to right: hundreds, tens, ones.');
 }
 case 'round':{
  const base=variant==='hundred'?100:10,n=between(variant==='hundred'?120:14,variant==='hundred'?950:98),answer=Math.round(n/base)*base;
  return choice(game,round,'Round '+n+' to the nearest '+base+'.',String(answer),[String(answer-base),String(answer+base),String(answer+2*base),String(Math.max(0,answer-2*base))],{type:'math',a:n},'Check the digit just to the right of the place you are rounding.');
 }
 case 'fraction':{
  const denom=variant==='easy'?between(2,5):between(4,8),filled=between(1,denom-1),answer=filled+'/'+denom;
  const opts=[(filled+1)+'/'+denom,Math.max(0,filled-1)+'/'+denom,filled+'/'+(denom+1),(denom-filled)+'/'+denom];
  return choice(game,round,'What fraction of the pieces is colored?',answer,opts,{type:'fraction',denom,filled},'Colored pieces ÷ total equal pieces.');
 }
 case 'clock':{
  const hour=between(1,12),minute=variant==='half'?(round%2?30:0):0;
  const time=(h,m)=>h+':'+(m===0?'00':'30'),a=time(hour,minute);
  return choice(game,round,'What time does the clock show?',a,[time(hour%12+1,minute),time(hour,minute===0?30:0),time(hour===1?12:hour-1,minute),time(hour%12+2,minute)],{type:'clock',hour,minute},'The short hand shows hours and the long hand shows minutes.');
 }
 case 'grid':{
  const x=between(1,4),y=between(1,4);
  return {mode:'grid',prompt:'Find the treasure at coordinate ('+x+', '+y+'). Tap the correct square.',answer:x+','+y,visual:{type:'grid',x,y},explain:'First move right to x='+x+', then up to y='+y+'.'};
 }
 case 'money':{
  const cost=between(3,20),qty=between(2,4),amount=cost*qty;
  return numChoices(game,round,qty+' toys cost रु '+cost+' each. How much in total?',amount,{type:'money',cost,qty},'Multiply price by quantity.');
 }
 case 'shape':{
  const shapes=[['Triangle','▲'],['Circle','●'],['Square','■'],['Diamond','◆'],['Star','★'],['Heart','♥'],['Rectangle','▰'],['Hexagon','⬢']];
  const selected=item(shapes,round);
  return choice(game,round,'Tap the '+selected[0]+'.',selected[1],shapes.filter(x=>x!==selected).map(x=>x[1]),{type:'shape'},selected[0]+' is the correct shape.');
 }
 case 'pattern':{
  const symbols=variant==='tech'?['🟣','🟢','🟠']:['🍒','🌼','🍀'];
  const a=symbols[round%symbols.length],b=symbols[(round+1)%symbols.length],third=round%2;
  const series=third?[a,b,b,a,b,b]:[a,b,a,b,a,b],next=third?a:a;
  return choice(game,round,'What comes next in the pattern?',next,[...symbols,'⭐','🔷'],{type:'pattern',series},'Find the repeating group.');
 }
 case 'memory':{
  const entries=variant==='letters'?['A','B','C','D','E','F','G','H','J','K'].map(x=>[x,x.toLowerCase()]):DATA.animals.map(x=>[x[0],x[1]]);
  const a=[item(entries,round),item(entries,round+3),item(entries,round+6)];
  const pairs=a.map((x,i)=>({id:String(i),a:x[0],b:x[1]}));
  return {mode:'memory',prompt:'Turn over two cards to match all 3 pairs.',pairs,visual:{type:'memory'},explain:'Remember which picture or letter matches its partner.'};
 }
 case 'letters':{
  const n=between(1,22),answer=String.fromCharCode(65+n+1);
  return choice(game,round,'Which letter finishes the alphabet train?',answer,[String.fromCharCode(65+n),String.fromCharCode(65+n+2),String.fromCharCode(65+n+3),String.fromCharCode(65+n-1)],{type:'series',series:[String.fromCharCode(65+n-1),String.fromCharCode(65+n),'?']},'Letters follow A, B, C… in alphabetical order.');
 }
 case 'phonics':{
  const list=[['🐱','CAT'],['🐶','DOG'],['🐟','FISH'],['🦁','LION'],['🍎','APPLE'],['☀️','SUN'],['🚌','BUS'],['🥛','MILK'],['🌙','MOON'],['🐼','PANDA']];
  const [icon,word]=item(list,round);
  const answer=variant==='last'?word.slice(-1):word[0];
  return choice(game,round,variant==='last'?'What is the last letter in '+word+'?':'What is the first letter in '+word+'?',answer,['A','B','C','D','F','G','L','M','P','S','T','Y'].filter(x=>x!==answer),{type:'emoji',icon},'Sound it out: '+word+'.');
 }
 case 'rhyme':{
  const [word,correct,...wrong]=item(DATA.rhyme,round);
  return choice(game,round,'Which word rhymes with '+word.toUpperCase()+'?',correct,[...wrong,word],{type:'emoji',icon:'🎵'},'Rhyming words sound alike at the end.');
 }
 case 'vowel':{
  const list=['APPLE','BREAD','GREEN','SNAKE','FISH','SCHOOL','FLOWER','TRAIN'];
  const word=item(list,round),pos=[...word].findIndex(x=>'AEIOU'.includes(x)),answer=word[pos],masked=word.slice(0,pos)+'_'+word.slice(pos+1);
  return choice(game,round,'Choose the missing vowel: '+masked,answer,['A','E','I','O','U'],{type:'emoji',icon:'🔤'},'Say the word aloud: '+word+'.');
 }
 case 'vocab':{
  const rows=DATA[variant],pair=item(rows,round),pool=rows.map(x=>x[1]);
  return choice(game,round,(variant==='opposite'?'Find the opposite of ':'Find a synonym for ')+pair[0].toUpperCase()+'.',pair[1],pool,{type:'emoji',icon:'📚'},variant==='opposite'?'Opposites have different meanings.':'Synonyms have similar meanings.');
 }
 case 'picture':{
  const rows=DATA[variant],pair=item(rows,round);
  return choice(game,round,'Which English word names this picture?',pair[1],rows.map(x=>x[1]),{type:'emoji',icon:pair[0]},'The picture shows '+pair[1].toLowerCase()+'.');
 }
 case 'wordbuild':{
  const list=variant==='fruit'?DATA.food:DATA.animals, pair=item(list,round);
  const word=pair[1],tokens=word.split('').map((text,i)=>({id:i,text}));
  for(let i=tokens.length-1;i>0;i--){const j=between(0,i);[tokens[i],tokens[j]]=[tokens[j],tokens[i]]}
  return {mode:'assemble',prompt:'Tap letters in order to spell the picture.',answer:word,tokens,visual:{type:'emoji',icon:pair[0]},explain:'The word is '+word+'.'};
 }
 case 'sentence':{
  const arr=variant==='advanced'?DATA.sentencesAdvanced:DATA.sentencesSimple;
  const text=item(arr,round),tokens=text.split(' ').map((part,id)=>({id,text:part}));
  for(let i=tokens.length-1;i>0;i--){const j=between(0,i);[tokens[i],tokens[j]]=[tokens[j],tokens[i]]}
  return {mode:'assemble',prompt:'Tap the words to build a correct sentence.',answer:text,tokens,visual:{type:'emoji',icon:'📖'},explain:'Read: '+text+'.'};
 }
 case 'punctuation':{
  const pair=item(DATA.punctuation,round);
  return choice(game,round,'Choose the punctuation to complete: '+pair[0]+'___',pair[1],['.','?','!',','],{type:'emoji',icon:'✏️'},'Questions often end with ?, statements with ., and exclamations with !.');
 }
 case 'pos':{
  const pair=item(DATA.pos,round);
  return choice(game,round,'Is '+pair[0].toUpperCase()+' a noun, verb, or adjective?',pair[1],['Noun','Verb','Adjective'],{type:'emoji',icon:'📗'},'Noun = thing, Verb = action, Adjective = describing word.');
 }
 case 'context':{
  const pair=item(DATA.context,round),opts=DATA.context.map(x=>x[2]);
  return choice(game,round,'In this sentence, what does '+pair[1].toUpperCase()+' mean?\n'+pair[0],pair[2],opts,{type:'emoji',icon:'🔎'},'Use the whole sentence to infer the meaning.');
 }
 case 'typing':{
  const samples=variant==='short'?['CAT','DOG','TREE','BOOK','FISH','PLAY']:variant==='keyboard'?['asdf','jkl;','qwerty','12345','hello','coding']:['I love learning','Typing makes me fast','The sun shines today','I can build games','Practice every day','We can learn coding'];
  const answer=item(samples,round);
  return {mode:'input',prompt:'Type the text exactly as shown.',answer,visual:{type:'type',text:answer},explain:'Check each letter and space.'};
 }
 case 'code':{
  const layouts=[
   {goal:[2,2],walls:[]},
   {goal:[3,3],walls:[[1,0],[1,1]]},
   {goal:[3,3],walls:[[0,1],[1,1]]},
   {goal:[3,3],walls:[[2,0],[2,1],[2,2]]},
   {goal:[2,3],walls:[[1,1],[0,2]]}
  ];
  const base=item(layouts,round+['easy','river','maze','city'].indexOf(variant));
  return {mode:'code',prompt:'Program the robot from 🟦 START to ⭐ GOAL. Avoid blocked cells. Tap arrows, then RUN.',visual:{type:'code',size:4,start:[0,0],goal:base.goal,walls:base.walls},explain:'Plan a route and test your arrow commands. You can clear and try again.'};
 }
 case 'tech':{
  const [term,description]=item(DATA.tech,round);
  return choice(game,round,'What is a '+term+' used for?',description,DATA.tech.map(x=>x[1]),{type:'emoji',icon:'💻'},term+': '+description+'.');
 }
 case 'safety':{
  const pair=item(DATA.safety,round),wrong=['Share your password publicly','Click any unknown link','Send private details to strangers','Ignore trusted adults','Install unknown apps without asking','Share photos without permission'];
  return choice(game,round,pair[0],pair[1],wrong,{type:'emoji',icon:'🛡️'},'When unsure online, ask a trusted adult.');
 }
 case 'language':{
  const key={'ne-letter':'neLetter','ne-words':'neWords','ja-number':'jaNumber','ja-greet':'jaGreet','ko-number':'koNumber','ko-greet':'koGreet'}[variant];
  const rows=DATA[key],pair=item(rows,round),language=variant.startsWith('ne')?'ne':variant.startsWith('ja')?'ja':'ko';
  return choice(game,round,'What does this mean?',pair[1],rows.map(x=>x[1]),{type:'language',text:pair[0],lang:language},pair[0]+' = '+pair[1]+'.');
 }
 case 'flag':{
  const pair=item(DATA.flags,round);
  return choice(game,round,'Which country does this flag belong to?',pair[1],DATA.flags.map(x=>x[1]),{type:'emoji',icon:pair[0]},pair[1]+' is the answer.');
 }
 case 'capital':{
  const pair=item(DATA.capitals,round);
  return choice(game,round,'What is the capital city of '+pair[0]+'?',pair[1],DATA.capitals.map(x=>x[1]),{type:'emoji',icon:'🌏'},pair[0]+' — '+pair[1]+'.');
 }
 default: throw Error('No working game mechanic '+game.type);
 }
}
const API=Object.freeze({games:Object.freeze(GAMES),makeQuestion,subjects:['Math','English','Technology','Languages'],rounds:5});
global.NextStepKidsGameData=API;
})(window);

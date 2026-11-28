/* NextStep Study original Japanese listening practice player.
 * Uses owner-supplied same-origin recordings if present, otherwise
 * speaker-separated Japanese device TTS. Never claims official JLPT audio. */
(function(global){'use strict';
 let activeAudio=null,serial=0;
 function segments(passage){
  const raw=String(passage||'').replace(/^\s*【[^】]+】\s*/u,'').trim(),out=[];
  for(const item of raw.split(/\r?\n/)){
   const line=item.trim(),m=line.match(/^(女|男|女性|男性|ナレーター)[：:]\s*(.*)$/u);
   if(m){if(m[2].trim())out.push({speaker:/^(女|女性)$/.test(m[1])?'female':m[1]==='ナレーター'?'narrator':'male',text:m[2].trim()});}
   else if(line)out.push({speaker:'narrator',text:line});
  }
  return out;
 }
 function stop(){
  serial++;
  if(activeAudio){try{activeAudio.pause();activeAudio.currentTime=0}catch{}activeAudio=null;}
  if(global.speechSynthesis)try{global.speechSynthesis.cancel()}catch{}
 }
 function recording(q){
  if(!q?.audioUrl||typeof location==='undefined')return null;
  try{const u=new URL(q.audioUrl,location.href);return u.origin===location.origin&&/\.(mp3|m4a|wav|ogg)$/i.test(u.pathname)?u.href:null}catch{return null}
 }
 function japaneseVoices(){try{return global.speechSynthesis.getVoices().filter(v=>/^ja([_-]|$)/i.test(v.lang||''))}catch{return []}}
 function pick(v,role){const pattern=role==='male'?/otoya|daichi|ichiro|takumi|男性|男/i:/kyoko|nanami|haruka|sayaka|女性|女/i;return v.find(x=>pattern.test(x.name||''))||v[role==='male'&&v.length>1?1:0]||null}
 function play(question,{rate=0.96,questionNumber=null,onStatus}={}){
  stop();const epoch=serial,report=m=>{if(epoch===serial&&typeof onStatus==='function')onStatus(m)};
  const q=typeof question==='string'?{passage:question}:question||{},audioUrl=recording(q);
  if(audioUrl&&typeof global.Audio==='function'){
   activeAudio=new global.Audio(audioUrl);
   activeAudio.onended=()=>{activeAudio=null;report('Finished')};
   activeAudio.onerror=()=>report('Original recording unavailable');
   report('Playing original study recording (not official JLPT audio)');
   activeAudio.play().catch(()=>report('Playback blocked; tap play again'));return true;
  }
  if(typeof global.SpeechSynthesisUtterance!=='function'||!global.speechSynthesis){report('No Japanese speech player on this device');return false}
  const turns=segments(q.passage);if(!turns.length){report('No audio or script available for this question');return false}
  const voices=japaneseVoices(),female=pick(voices,'female'),male=pick(voices,'male');
  const queue=[];
  if(Number.isInteger(questionNumber)&&questionNumber>0)queue.push({speaker:'narrator',text:'問題'+questionNumber+'。音声を聞いてください。'});
  queue.push(...turns);
  if(q.question&&!['即時応答','発話表現'].includes(q.subtype))queue.push({speaker:'narrator',text:String(q.question)});
  report(voices.length?'Japanese device voice · Not recorded JLPT audio':'Using system Japanese TTS; install a Japanese voice for clearer sound');
  // Queue immediately inside the user's click so Safari/iOS recognizes playback.
  queue.forEach((item,i)=>{
   const u=new global.SpeechSynthesisUtterance(item.text);
   u.lang='ja-JP';u.rate=Math.max(0.72,Math.min(1.1,Number(rate)||0.96));
   u.pitch=item.speaker==='male'?0.94:item.speaker==='female'?1.07:1;
   const voice=item.speaker==='male'?male:female;if(voice)u.voice=voice;
   if(i===queue.length-1)u.onend=()=>report('Finished · Press Play to repeat');
   u.onerror=()=>report('Voice failed. Check Japanese voice settings.');
   global.speechSynthesis.speak(u);
  });
  return true;
 }
 global.NextStepListeningAudio={play,stop,segments,hasRecording:q=>Boolean(recording(q))};
})(window);

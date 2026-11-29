/* Daily challenge startup fallback: never leave a blank language box and
   an endless Loading message if a script is blocked on a slow mobile network. */
(function(){
 'use strict';
 const select=document.getElementById('lang'),status=document.getElementById('status');
 if(select&&!select.options.length){
  [['ne','नेपाली'],['en','English'],['ja','日本語'],['hi','हिन्दी'],['ko','한국어']].forEach(([code,label])=>{
   const option=new Option(label,code);select.append(option);
  });
  select.value='ne';
 }
 let finished=false,watchdog=null;
 const control=document.createElement('button');
 control.type='button';control.className='action indigo';
 control.textContent='↻ Reload Daily Challenge';
 control.addEventListener('click',()=>location.reload());
 function recovery(message){
  if(!status||finished||!document.getElementById('ready')?.hidden)return;
  status.hidden=false;
  status.className='placeholder';
  status.textContent=message;
  if(!control.isConnected)status.append(control);
 }
 const api={
  done(){finished=true;clearTimeout(watchdog);},
  failed(message){clearTimeout(watchdog);recovery('⚠ Daily Challenge could not start: '+String(message||'Unknown error'));}
 };
 window.NextStepDailyBoot=api;
 watchdog=setTimeout(()=>recovery('⌛ Loading is slower than expected on this connection. You can reload the Daily Challenge; your progress will be kept.'),13000);
 window.addEventListener('error',event=>{
  const name=event.filename||event.target?.src||'';
  if((/\/daily\/|shared-languages|book-meanings/.test(name))&&!finished)
   api.failed('A required study script failed to load. Check your network and reload.');
 });
})();

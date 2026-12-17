/* Existing profile page: opt-in Firebase Identity Platform TOTP enrollment.
 * User secrets never enter URLs, app logs, analytics, or browser storage.
 */
(async()=>{'use strict';
const area=document.getElementById('mfaSetup'),auth=window.NextStepAuth;
if(!area||!auth?.configured())return;
let user;try{user=await auth.waitForUser()}catch{return}
if(!user)return;
area.hidden=false;
const heading=document.createElement('h2');heading.textContent='🔐 Authenticator app (TOTP)';
const note=document.createElement('p');note.textContent='For owner/staff access, MFA is required. Firebase Identity Platform TOTP must first be enabled by the owner. Use a recently signed-in verified account.';
const state=document.createElement('p');state.setAttribute('role','status');state.textContent='Your secret is only shown during enrollment. Never share it.';
const start=document.createElement('button');start.type='button';start.textContent='Set up authenticator';
area.append(heading,note,start,state);
start.onclick=async()=>{
 start.disabled=true;
 try{
  const enrollment=await auth.beginTotpEnrollment();
  const slot=document.createElement('div');
  const secret=document.createElement('code');secret.textContent=enrollment.secretKey;
  const hint=document.createElement('p');hint.textContent='Enter this secret manually in your authenticator app, then enter its 6-digit code below. Do not photograph or share this secret.';
  const code=document.createElement('input');code.type='text';code.inputMode='numeric';code.autocomplete='one-time-code';code.maxLength=6;code.pattern='[0-9]{6}';code.setAttribute('aria-label','Authenticator code');
  const confirm=document.createElement('button');confirm.type='button';confirm.textContent='Confirm MFA setup';
  slot.append(hint,secret,document.createElement('p'),code,confirm);
  start.after(slot);state.textContent='Verify the one-time code to finish enrollment.';
  confirm.onclick=async()=>{
   if(!/^[0-9]{6}$/.test(code.value)){state.textContent='Enter exactly 6 digits.';return}
   confirm.disabled=true;
   try{
    await enrollment.confirm(code.value);
    slot.remove();start.remove();
    state.textContent='MFA enrolled. Sign out and sign back in with the authenticator code before using privileged controls.';
   }catch(e){state.textContent='MFA enrollment not confirmed: '+e.message;confirm.disabled=false;}
  };
 }catch(e){state.textContent='MFA unavailable: '+e.message;start.disabled=false;}
};
})();

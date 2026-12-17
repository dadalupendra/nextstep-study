(async function(){'use strict';
const $=id=>document.getElementById(id),auth=window.NextStepAuth,status=$('status');
const date=x=>{try{return x?.toDate?.().toLocaleString()||'Unknown'}catch{return 'Unknown'}};
let knownUserIds=null;
function showProfiles(profiles){
 const ids=new Set(profiles.map(x=>x.id));
 const newlyRegistered=knownUserIds?[...ids].filter(id=>!knownUserIds.has(id)).length:0;
 knownUserIds=ids;
 $('users').replaceChildren();
 profiles.sort((a,b)=>(b.lastActiveAt?.seconds||0)-(a.lastActiveAt?.seconds||0));
 for(const person of profiles){
  const tr=document.createElement('tr');
  for(const value of [person.displayName||person.id,person.email||'—',person.provider||'—',date(person.createdAt),date(person.lastSignInAt),date(person.lastActiveAt)]){
   const td=document.createElement('td');td.textContent=String(value);tr.append(td)
  }
  $('users').append(tr);
 }
 // The UI lists only profiles that Firestore permits the signed-in admin to read.
 const chooser=$('delegate-user');
 if(chooser){
  const previous=chooser.value;
  chooser.replaceChildren();
  const blank=document.createElement('option');blank.value='';blank.textContent='Choose a registered account';chooser.append(blank);
  for(const person of profiles){
   if(!person.id)continue;
   const option=document.createElement('option');
   option.value=person.id;
   option.textContent=(person.displayName||person.email||'Registered user')+' · '+person.id;
   chooser.append(option);
  }
  if([...chooser.options].some(x=>x.value===previous))chooser.value=previous;
 }
 $('count').textContent=profiles.length+' signed-in profiles in Firebase';
 status.textContent='Authorized account directory · '+(newlyRegistered?newlyRegistered+' new registration(s) since last update.':'Live account list up to date.');
 $('directory').hidden=false;
 if(newlyRegistered&&'Notification'in window&&Notification.permission==='granted'){
  try{new Notification('NextStep Study: new registration',{body:newlyRegistered+' new signed-in account(s) registered.'})}catch{}
 }
}
async function reload(){
 try{const profiles=await auth.listProfiles();showProfiles(profiles)}
 catch(e){$('directory').hidden=true;status.textContent='Access denied or setup incomplete: '+e.message}
}
$('refresh').onclick=reload;
if(!auth?.configured()){status.textContent='Not connected. Configure Firebase, publish Firestore rules and grant admin role before this page can list users.';return}
await reload();
if(auth.watchProfiles){auth.watchProfiles(showProfiles,error=>{
 status.textContent='Live updates unavailable: '+error.message+'. Manual refresh is still possible.'
}).catch(error=>{status.textContent='Live update setup failed: '+error.message})}
// Owner role must be bootstrapped by the trusted Firebase Console, never self-created.
const ownerPanel=$('owner-controls'),delegates=$('admin-roles'),delegateStatus=$('delegate-status');
let assigned=[];
async function showAdmins(){
 if(!auth.listAdmins)return;
 try{
  assigned=await auth.listAdmins();
  ownerPanel.hidden=false;delegates.replaceChildren();
  assigned.sort((a,b)=>String(a.role).localeCompare(String(b.role)));
  for(const admin of assigned){
   const tr=document.createElement('tr');
   const values=[admin.id||'Unknown',admin.role||'Unknown',admin.enabled?'Active':'Disabled'];
   for(const value of values){const td=document.createElement('td');td.textContent=String(value);tr.append(td)}
   const tools=document.createElement('td');
   if(admin.role==='owner'){tools.textContent='Protected owner';}
   else{
    const control=document.createElement('button');control.type='button';
    control.textContent=admin.enabled?'Revoke':'Restore';
    control.addEventListener('click',async()=>{
     const next=!admin.enabled;
     if(!window.confirm((next?'Restore':'Revoke')+' access for this Firebase user?'))return;
     control.disabled=true;
     try{
      await auth.setDelegate(admin.id,admin.role,next);
      delegateStatus.textContent='Access '+(next?'restored':'revoked')+'.';
      await showAdmins();
     }catch(e){delegateStatus.textContent='Could not change access: '+e.message;control.disabled=false;}
    });
    tools.append(control);
   }
   tr.append(tools);delegates.append(tr);
  }
 }catch(e){
  ownerPanel.hidden=true;
  // Delegated viewers may see the account directory but cannot manage staff.
 }
}
$('grant-delegate').addEventListener('click',async()=>{
 const uid=$('delegate-user').value,role=$('delegate-role').value,button=$('grant-delegate');
 if(!uid){delegateStatus.textContent='Choose a registered account first.';return}
 const current=assigned.find(x=>x.id===uid);
 if(current?.role==='owner'){delegateStatus.textContent='The protected owner role cannot be changed here.';return}
 if(!window.confirm('Grant '+role+' role to this account?'))return;
 button.disabled=true;
 try{
  await auth.setDelegate(uid,role,true);
  delegateStatus.textContent='Delegated role saved by Firebase security rules.';
  await showAdmins();
 }catch(e){delegateStatus.textContent='Unable to grant access: '+e.message}
 finally{button.disabled=false}
});
await showAdmins();
$('notify').onclick=async()=>{
 if(!('Notification'in window)){status.textContent='This browser does not support notifications.';return}
 try{const permission=await Notification.requestPermission();status.textContent=permission==='granted'
  ?'Browser alerts enabled while this dashboard is open. Background delivery is not configured.'
  :'Notifications not enabled. Live list can still update.'}
 catch(e){status.textContent='Unable to enable notifications: '+e.message}
};
})();
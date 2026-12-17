/* Optional Owner Controls for the EXISTING administrator page.
 * No authorization here: every privileged action is checked again by Firebase Functions.
 * Never show a pretend success when the backend is unconfigured or unavailable.
 */
(async()=>{'use strict';
const auth=window.NextStepAuth,el=id=>document.getElementById(id),area=el('ownerControls');
if(!area||!auth?.configured())return;
const text=(tag,value)=>{const n=document.createElement(tag);n.textContent=String(value??'');return n};
const button=(name,fn)=>{const b=text('button',name);b.type='button';b.addEventListener('click',async()=>{b.disabled=true;try{await fn()}catch(e){status.textContent='Action failed: '+(e.message||e)}finally{b.disabled=false}});return b};
const field=(label,value='',kind='input')=>{const l=text('label',label+' '),f=document.createElement(kind);if(kind==='input')f.type='text';f.value=value;l.append(f);return {l,f}};
const panel=document.createElement('section');panel.className='card';const status=text('p','Loading protected owner controls…');status.setAttribute('role','status');
area.append(panel,status);area.hidden=false;
try{
 const sdk=await auth.sdk(),user=await auth.waitForUser();
 if(!user){status.textContent='Sign in first.';return;}
 const lib=await import('https://www.gstatic.com/firebasejs/12.6.0/firebase-functions.js');
 const functions=lib.getFunctions(sdk.app.getApp(),'asia-northeast1');
 const call=async(name,data={})=>(await lib.httpsCallable(functions,name)(data)).data;
 const overview=await call('adminOverview');
 const role=overview.role;
 panel.append(text('h2','🛡️ Protected controls — '+role.toUpperCase()));
 if(overview.staffMfaRequired&&!overview.mfaSatisfied){
   panel.append(text('p','A verified, fresh MFA sign-in is mandatory for privileged account actions. Enable Identity Platform MFA and sign in again. This panel does not bypass MFA.'));
 }
 panel.append(text('p','Server permissions are enforced by Firebase Functions. The existing learner data and URLs are not changed.'));
 let users=[],next=null;
 const userPanel=document.createElement('div'),contentPanel=document.createElement('div'),settingsPanel=document.createElement('div'),auditPanel=document.createElement('div');
 if(['owner','admin'].includes(role)){
  userPanel.append(text('h3','Registered accounts'));
  const list=document.createElement('div');list.className='scroll';userPanel.append(list);
  const show=()=>{
   list.replaceChildren();
   const table=document.createElement('table'),thead=document.createElement('thead'),h=document.createElement('tr');
   ['UID / email','Role','State','Manage'].forEach(x=>h.append(text('th',x)));thead.append(h);table.append(thead);
   const body=document.createElement('tbody');
   for(const u of users){
    const tr=document.createElement('tr');
    const id=text('td',u.uid+'\n'+u.email),r=text('td',u.role),state=text('td',(u.disabled?'Suspended':'Active')+(u.verified?' · verified':' · unverified')),ops=document.createElement('td');
    ops.append(button(u.disabled?'Reactivate':'Suspend',async()=>{
      if(!confirm('Change account status for '+u.uid+'?'))return;
      await call('adminManageUser',{uid:u.uid,action:u.disabled?'reactivate':'suspend'});
      status.textContent='Server confirmed account status update.';users=[];next=null;await loadUsers();
    }));
    if(role==='owner'){
      const sel=document.createElement('select');
      for(const val of ['user','moderator','admin']){const op=document.createElement('option');op.value=val;op.textContent=val;sel.append(op);}
      sel.value=u.role==='owner'?'user':u.role;sel.setAttribute('aria-label','Role for '+u.uid);
      if(u.role==='owner')sel.disabled=true;
      ops.append(sel,button('Set role',async()=>{if(!confirm('Set role of '+u.uid+' to '+sel.value+'?'))return;
        await call('adminSetRole',{uid:u.uid,role:sel.value});status.textContent='Server confirmed role change.';users=[];next=null;await loadUsers();}));
      ops.append(button('Reset MFA',async()=>{if(!confirm('Remove enrolled MFA factors from '+u.uid+'?'))return;
        await call('adminManageUser',{uid:u.uid,action:'resetMfa'});status.textContent='MFA reset confirmed by server.';}));
      ops.append(button('Delete',async()=>{const response=prompt('Type DELETE '+u.uid+' to confirm irreversible account removal.');
        if(response!=='DELETE '+u.uid)return;
        await call('adminManageUser',{uid:u.uid,action:'delete'});status.textContent='Account removal confirmed by server.';users=[];next=null;await loadUsers();}));
    }
    tr.append(id,r,state,ops);body.append(tr);
   }
   table.append(body);list.append(table);
  };
  async function loadUsers(){
   const page=await call('adminListUsers',{pageToken:next||''});
   users.push(...page.users);next=page.nextPageToken;show();
   more.hidden=!next;
  }
  const more=button('Load next 40 users',loadUsers);userPanel.append(more);
  userPanel.append(button('Export displayed user metadata (JSON)',async()=>{
    if(role!=='owner')throw Error('Owner-only export');
    const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),users},null,2)],{type:'application/json'});
    const link=document.createElement('a'),url=URL.createObjectURL(blob);
    try{link.href=url;link.download='nextstep-users-visible-'+new Date().toISOString().slice(0,10)+'.json';link.click();}
    finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}
    status.textContent='Downloaded displayed user metadata only. Keep this file private; this is not a full database backup.';
  }));
  panel.append(userPanel);
  try{await loadUsers()}catch(e){status.textContent='User management locked: '+e.message;}
 }
 contentPanel.append(text('h3','Managed announcements'));
 const slug=field('Content ID (lowercase slug)'),title=field('Title'),body=field('Message body','','textarea');
 const published=document.createElement('input');published.type='checkbox';
 const pubLabel=text('label','Published ');pubLabel.append(published);
 contentPanel.append(slug.l,title.l,body.l,pubLabel);
 contentPanel.append(button('Save content',async()=>{
   await call('adminManageContent',{operation:'save',id:slug.f.value,title:title.f.value,body:body.f.value,published:published.checked});
   status.textContent='Content saved by server. Public UI integration is separate.';
 }));
 contentPanel.append(button('Delete content',async()=>{
   if(!confirm('Delete content '+slug.f.value+'?'))return;
   await call('adminManageContent',{operation:'delete',id:slug.f.value});status.textContent='Content deleted by server.';
 }));
 const contentList=text('div','');contentPanel.append(contentList,button('View recent content',async()=>{
   const result=await call('adminListContent');contentList.replaceChildren();
   for(const item of result.items)contentList.append(text('p',item.id+' · '+item.title+' · '+(item.published?'Published':'Draft')));
 }));
 panel.append(contentPanel);
 if(role==='owner'){
  settingsPanel.append(text('h3','App settings (server-side stored flags)'));
  const maintenance=document.createElement('input');maintenance.type='checkbox';maintenance.checked=!!overview.settings?.maintenanceMode;
  const mLabel=text('label','Maintenance mode (saved flag only) ');mLabel.append(maintenance);
  const message=field('Maintenance notice',overview.settings?.message||'');
  settingsPanel.append(mLabel,message.l);
  const flags={};
  for(const name of ['study','exams','daily']){
   const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=overview.settings?.features?.[name]!==false;flags[name]=checkbox;
   const l=text('label','Enable '+name+' (saved flag) ');l.append(checkbox);settingsPanel.append(l);
  }
  settingsPanel.append(button('Save settings',async()=>{
   const features=Object.fromEntries(Object.entries(flags).map(([key,input])=>[key,input.checked]));
   await call('adminSaveSettings',{maintenanceMode:maintenance.checked,message:message.f.value,features});
   status.textContent='Settings saved. Enforcement on static study pages is not yet installed.';
  }));
  panel.append(settingsPanel);
  auditPanel.append(text('h3','Audit events'));
  auditPanel.append(button('Load latest 50 audit entries',async()=>{
   const logs=await call('adminAuditLog');
   const out=document.createElement('div');out.className='scroll';auditPanel.querySelector('div')?.remove();
   for(const x of logs.events){out.append(text('p',[x.createdAt,x.actorUid,x.action,x.targetUid,x.state].filter(Boolean).join(' · ')));}
   auditPanel.append(out);
  }));
  panel.append(auditPanel);
 }
 status.textContent='Connected to protected backend as '+role+'.';
}catch(e){
 area.hidden=false;panel.replaceChildren(text('h2','🔒 Owner controls not activated'));
 status.textContent='Permission denied or backend not deployed: '+(e.message||e)+'. The legacy read-only directory remains separate.';
}
})();

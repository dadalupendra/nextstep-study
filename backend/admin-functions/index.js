/* NextStep privileged Firebase API. Never bundle this into GitHub Pages or native apps.
 * Deploy only AFTER a real owner is provisioned, MFA is enrolled, and rules are tested.
 */
'use strict';
const admin=require('firebase-admin');
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {setGlobalOptions}=require('firebase-functions/v2');
admin.initializeApp();
setGlobalOptions({region:'asia-northeast1',maxInstances:3,memory:'256MiB'});
const db=admin.firestore(),auth=admin.auth(),ts=admin.firestore.FieldValue.serverTimestamp;
const ROLES=['owner','admin','moderator','user'];
const bad=(message='Invalid request')=>{throw new HttpsError('invalid-argument',message)};
const str=(x,max=150)=>typeof x==='string'&&x.trim().length>0&&x.trim().length<=max?x.trim():bad();
const uid=x=>/^[A-Za-z0-9_-]{1,128}$/.test(str(x,128))?x:bad('Invalid user identifier');
const requireBoolean=x=>typeof x==='boolean'?x:bad('Expected boolean');
const info=(x)=>({uid:x.uid,email:x.email||'',displayName:x.displayName||'',disabled:!!x.disabled,
  verified:!!x.emailVerified,createdAt:x.metadata.creationTime||null,lastSignInAt:x.metadata.lastSignInTime||null});
const roleOf=async(userId)=>{
 const doc=await db.doc('staff_roles/'+userId).get();
 const v=doc.data();
 return doc.exists&&v?.enabled===true&&ROLES.includes(v.role)?v.role:'user';
};
async function gate(req,roles,{sensitive=true,requireMfa=true}={}){
 if(!req.auth?.uid)throw new HttpsError('unauthenticated','Sign in required.');
 const caller=await auth.getUser(req.auth.uid);
 if(caller.disabled)throw new HttpsError('permission-denied','Account disabled.');
 const validSince=Date.parse(caller.tokensValidAfterTime||'')/1000;
 if(Number.isFinite(validSince)&&Number(req.auth.token.auth_time)<validSince)
   throw new HttpsError('unauthenticated','Please sign in again.');
 if(!req.auth.token.email_verified)throw new HttpsError('permission-denied','Verify your email first.');
 const role=await roleOf(req.auth.uid);
 if(!roles.includes(role))throw new HttpsError('permission-denied','Insufficient permission.');
 if(requireMfa&&['owner','admin'].includes(role)&&!req.auth.token.firebase?.sign_in_second_factor)
   throw new HttpsError('permission-denied','An MFA-verified sign-in is required for staff.');
 if(sensitive&&Date.now()/1000-Number(req.auth.token.auth_time||0)>600)
   throw new HttpsError('failed-precondition','Reauthenticate within the last 10 minutes.');
 return {id:req.auth.uid,role};
}
async function limit(actor,action,max=18){
 const ref=db.doc('admin_rate_limits/'+actor.id+'_'+action),now=Date.now();
 await db.runTransaction(async tx=>{
  const s=await tx.get(ref),p=s.data()||{};
  const windowStart=Number(p.windowStart)||0,n=now-windowStart<60000?Number(p.count)||0:0;
  if(n>=max)throw new HttpsError('resource-exhausted','Too many requests. Try again later.');
  tx.set(ref,{windowStart:n?windowStart:now,count:n+1,updatedAt:ts()});
 });
}
async function audited(actor,action,target,run){
 const ref=db.collection('admin_audit').doc();
 // Write the intent FIRST. If audit storage fails, do not perform the action.
 await ref.create({actorUid:actor.id,actorRole:actor.role,action,targetUid:String(target||''),
   state:'started',createdAt:ts()});
 try{
  const result=await run();
  await ref.update({state:'completed',finishedAt:ts()});
  return result;
 }catch(err){
  await ref.update({state:'failed',errorCode:String(err?.code||'internal').slice(0,60),finishedAt:ts()}).catch(()=>{});
  throw err;
 }
}
async function targetNotOwner(targetId,actor){
 if(targetId===actor.id)throw new HttpsError('failed-precondition','Cannot modify your own staff account.');
 let targetRole=await roleOf(targetId);
 // Older Firebase administrators may exist only in the legacy allowlist.
 // Never let a newer non-owner staff account suspend a legacy administrator.
 if(targetRole==='user'){
  const legacy=await db.doc('admins/'+targetId).get();
  if(legacy.exists&&legacy.data()?.enabled===true)targetRole='admin';
 }
 if(targetRole==='owner')throw new HttpsError('permission-denied','Owner accounts cannot be changed through this endpoint.');
 if(actor.role!=='owner'&&targetRole!=='user')
   throw new HttpsError('permission-denied','Only owner can manage staff accounts.');
 return targetRole;
}
const callable=fn=>onCall({timeoutSeconds:25,maxInstances:3},fn);

exports.adminOverview=callable(async req=>{
 const actor=await gate(req,['owner','admin','moderator'],{sensitive:false,requireMfa:false});
 await limit(actor,'overview',25);
 const s=await db.doc('app_settings/public').get();
 return {role:actor.role,staffMfaRequired:['owner','admin'].includes(actor.role),
   mfaSatisfied:!!req.auth.token.firebase?.sign_in_second_factor,
   settings:s.exists?s.data():{maintenanceMode:false,features:{}}};
});

exports.adminListUsers=callable(async req=>{
 const actor=await gate(req,['owner','admin'],{sensitive:false});
 await limit(actor,'list',12);
 const pageToken=typeof req.data?.pageToken==='string'&&req.data.pageToken.length<512?req.data.pageToken:undefined;
 const data=await auth.listUsers(40,pageToken);
 const users=await Promise.all(data.users.map(async user=>({...info(user),role:await roleOf(user.uid)})));
 return {users,nextPageToken:data.pageToken||null};
});

exports.adminManageUser=callable(async req=>{
 const actor=await gate(req,['owner','admin']);
 await limit(actor,'manage',8);
 const target=uid(req.data?.uid),action=str(req.data?.action,20);
 if(!['suspend','reactivate','delete','resetMfa'].includes(action))bad('Unknown action');
 await targetNotOwner(target,actor);
 if(['delete','resetMfa'].includes(action)&&actor.role!=='owner')
   throw new HttpsError('permission-denied','Owner-only operation.');
 return audited(actor,action,target,async()=>{
  if(action==='delete'){
   await auth.deleteUser(target);
   await db.doc('profiles/'+target).delete();
   await db.doc('staff_roles/'+target).delete();
   await db.doc('admins/'+target).delete();
  }else if(action==='resetMfa'){
   await auth.updateUser(target,{multiFactor:{enrolledFactors:[]}});
   await auth.revokeRefreshTokens(target);
  }else{
   await auth.updateUser(target,{disabled:action==='suspend'});
   if(action==='suspend')await auth.revokeRefreshTokens(target);
  }
  return {ok:true,uid:target,action};
 });
});

exports.adminSetRole=callable(async req=>{
 const actor=await gate(req,['owner']);
 await limit(actor,'role',8);
 const target=uid(req.data?.uid),role=str(req.data?.role,20);
 if(!['admin','moderator','user'].includes(role))bad('An owner must be provisioned manually.');
 await targetNotOwner(target,actor);
 return audited(actor,'setRole',target,async()=>{
  await auth.getUser(target);
  const batch=db.batch(),ref=db.doc('staff_roles/'+target),legacy=db.doc('admins/'+target);
  if(role==='user'){batch.delete(ref);batch.delete(legacy);}
  else{
   batch.set(ref,{role,enabled:true,updatedAt:ts(),updatedBy:actor.id},{merge:true});
   if(role==='admin')batch.set(legacy,{enabled:true},{merge:true});
   else batch.delete(legacy);
  }
  await batch.commit();
  await auth.revokeRefreshTokens(target);
  return {ok:true,uid:target,role};
 });
});

exports.adminSaveSettings=callable(async req=>{
 const actor=await gate(req,['owner']);
 await limit(actor,'settings',8);
 const data=req.data||{},maintenanceMode=requireBoolean(data.maintenanceMode);
 const message=typeof data.message==='string'?data.message.trim():'';
 if(message.length>250)bad('Message is too long');
 const allowed=['study','exams','daily'];
 const features=data.features||{};
 if(!features||typeof features!=='object'||Array.isArray(features)
    ||Object.keys(features).some(x=>!allowed.includes(x)||typeof features[x]!=='boolean'))
   bad('Invalid feature flags');
 return audited(actor,'saveSettings','public',async()=>{
  await db.doc('app_settings/public').set({maintenanceMode,message,features,updatedAt:ts(),updatedBy:actor.id});
  // Settings are persisted only. Public HTML needs separate client integration to display them.
  return {ok:true};
 });
});

exports.adminManageContent=callable(async req=>{
 const actor=await gate(req,['owner','admin','moderator']);
 await limit(actor,'content',12);
 const id=str(req.data?.id,60);
 if(!/^[a-z0-9][a-z0-9-]{1,59}$/.test(id))bad('Use a lowercase content slug.');
 const operation=str(req.data?.operation,12),ref=db.doc('managed_content/'+id);
 if(!['save','delete'].includes(operation))bad('Invalid operation');
 if(operation==='delete'&&actor.role==='moderator')
   throw new HttpsError('permission-denied','Moderators cannot permanently delete content.');
 return audited(actor,'content_'+operation,id,async()=>{
  if(operation==='delete')await ref.delete();
  else{
   const title=str(req.data?.title,120),body=str(req.data?.body,4000),published=requireBoolean(req.data?.published);
   await ref.set({title,body,published,updatedAt:ts(),updatedBy:actor.id},{merge:true});
  }
  return {ok:true,id};
 });
});

exports.adminListContent=callable(async req=>{
 const actor=await gate(req,['owner','admin','moderator'],{sensitive:false});
 await limit(actor,'contentRead',20);
 const rows=await db.collection('managed_content').orderBy('updatedAt','desc').limit(40).get();
 return {items:rows.docs.map(d=>({id:d.id,title:d.data().title,body:d.data().body,published:!!d.data().published}))};
});

exports.adminAuditLog=callable(async req=>{
 const actor=await gate(req,['owner']);
 await limit(actor,'audit',12);
 const docs=await db.collection('admin_audit').orderBy('createdAt','desc').limit(50).get();
 return {events:docs.docs.map(d=>({id:d.id,...d.data(),createdAt:d.data().createdAt?.toDate?.().toISOString()||null,
  finishedAt:d.data().finishedAt?.toDate?.().toISOString()||null}))};
});

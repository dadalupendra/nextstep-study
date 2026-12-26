/* NextStep Study PWA: cache only pages/assets a reader actually opens.
 * Avoid precaching several-megabyte book files. */
const VERSION='nextstep-shell-v93-repair-20261226';
const ROOT=new URL('./',self.registration.scope);
const SHELL=[ROOT.href,new URL('index.html',ROOT).href,new URL('manifest.webmanifest',ROOT).href,new URL('mobile-app/home.html',ROOT).href,new URL('mobile-app/books.html',ROOT).href,new URL('mobile-app/level.html',ROOT).href,new URL('mobile-app/exams.html',ROOT).href,new URL('exams/index.html',ROOT).href,new URL('exams/fulltest-ui.js?v=20261202-unified-back-v1',ROOT).href,new URL('exams/clean-exams.css?v=20261201-v1',ROOT).href,new URL('exams/clean-exams.js?v=20261201-v1',ROOT).href,new URL('mobile-app/clean-five-reader.css?v=20261202-grammar-clean-v2',ROOT).href,new URL('mobile-app/data/book-2kanji-compounds.json',ROOT).href,new URL('mobile-app/book-word-bank.js?v=20261202-grammar-clean-v1',ROOT).href,new URL('mobile-app/clean-five-reader.js?v=20261202-furigana-ruby-v1',ROOT).href,new URL('mobile-app/nextstep-ui.css?v=20261202-realbooks-pcfix-v2',ROOT).href,new URL('mobile-app/desktop-home.css?v=20261202-desktop1',ROOT).href,new URL('mobile-app/nextstep-i18n.js?v=20261202-lang1',ROOT).href,new URL('mobile-app/nextstep-ui.js?v=20261202-realbooks-pcfix-v2',ROOT).href,new URL('nextstep-design.css?v=20261130-language-compact-v1',ROOT).href,new URL('nextstep-home-refresh.css?v=20261130-responsive-v15',ROOT).href,new URL('language-options.js?v=20261130-166',ROOT).href,new URL('images/korean-study-banner.svg',ROOT).href,new URL('updates/index.html',ROOT).href,new URL('updates/updates.js',ROOT).href,new URL('updates/updates.css',ROOT).href,new URL('updates.json',ROOT).href,new URL('nextstep-notebook.css?v=20261129-r2',ROOT).href,new URL('nextstep-navigation.js?v=20261202-furigana-global-v1',ROOT).href,new URL('dictionary/index.html',ROOT).href,new URL('dictionary/dictionary.css?v=20261129-v6',ROOT).href,new URL('dictionary/dictionary.js?v=20261129-v7',ROOT).href,new URL('dictionary/general-search.js?v=20261129-v1',ROOT).href,new URL('dictionary/recognizer.worker.js?v=20261129-v4',ROOT).href,new URL('icons/icon.svg',ROOT).href,new URL('daily/index.html',ROOT).href,new URL('daily/boot.js?v=1',ROOT).href,new URL('daily/style.css?v=5',ROOT).href,new URL('daily/clean-study.css?v=20261202-clean2',ROOT).href,new URL('daily/library.css?v=20261202-book1',ROOT).href,new URL('daily/library.js?v=20261202-book1',ROOT).href,new URL('daily/data.js?v=5',ROOT).href,new URL('daily/app.js?v=20261202-clean2',ROOT).href,new URL('daily/compounds.js?v=4',ROOT).href,new URL('daily/offline-ai.js?v=1',ROOT).href,new URL('onboarding/index.html',ROOT).href,new URL('onboarding/style.css?v=1',ROOT).href,new URL('onboarding/app.js?v=1',ROOT).href,new URL('kanji-3d/index.html',ROOT).href,new URL('kanji-3d/style.css?v=1',ROOT).href,new URL('kanji-3d/app.js?v=1',ROOT).href,new URL('exam-plus/index.html',ROOT).href,new URL('exam-plus/style.css?v=1',ROOT).href,new URL('exam-plus/app.js?v=3',ROOT).href,new URL('exams/listening-audio.js?v=20261129-b1',ROOT).href,new URL('exams/worksheet.js?v=20261130-v1',ROOT).href,new URL('exams/worksheet-ui.css?v=20261130-v1',ROOT).href,new URL('exams/post-jlpt.js?v=20261129-v1',ROOT).href,new URL('exam-plus/reference.js?v=1',ROOT).href,new URL('korean/index.html',ROOT).href,new URL('korean/style.css?v=3',ROOT).href,new URL('korean/book-polish.css?v=20261130-book-v4',ROOT).href,new URL('korean/data.js?v=3',ROOT).href,new URL('korean/picture-map.js?v=1',ROOT).href,new URL('korean/word-pack-loader.js?v=2',ROOT).href,new URL('korean/word-packs/index.json',ROOT).href,new URL('korean/illustrations/water.svg',ROOT).href,new URL('korean/illustrations/milk.svg',ROOT).href,new URL('korean/illustrations/coffee.svg',ROOT).href,new URL('korean/illustrations/book.svg',ROOT).href,new URL('korean/illustrations/school.svg',ROOT).href,new URL('korean/illustrations/bus.svg',ROOT).href,new URL('korean/illustrations/house.svg',ROOT).href,new URL('korean/illustrations/hospital.svg',ROOT).href,new URL('korean/illustrations/phone.svg',ROOT).href,new URL('korean/illustrations/bread.svg',ROOT).href,new URL('korean/illustrations/helmet.svg',ROOT).href,new URL('korean/illustrations/gloves.svg',ROOT).href,new URL('korean/illustrations/money.svg',ROOT).href,new URL('korean/illustrations/restaurant.svg',ROOT).href,new URL('korean/illustrations/ticket.svg',ROOT).href,new URL('korean/app.js?v=7',ROOT).href,new URL('korean/multilingual.js?v=1',ROOT).href,new URL('korean/practice-1000/index.html',ROOT).href,new URL('korean/practice-1000/practice.css?v=2',ROOT).href,new URL('korean/practice-1000/practice.js?v=3',ROOT).href,new URL('korean/official-exams/index.html',ROOT).href,new URL('korean/exam/index.html',ROOT).href,new URL('korean/exam/style.css?v=4',ROOT).href,new URL('korean/exam/engine.js?v=3',ROOT).href,new URL('korean/exam/app.js?v=4',ROOT).href,new URL('korean/tutor/index.html',ROOT).href,new URL('korean/tutor/style.css?v=2',ROOT).href,new URL('korean/tutor/app.js?v=2',ROOT).href];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  // Essential startup page must exist; optional offline assets must not block updates.
  await cache.addAll([ROOT.href,new URL('index.html',ROOT).href]);
  await Promise.allSettled(SHELL.filter(url=>url!==ROOT.href&&url!==new URL('index.html',ROOT).href)
   .map(async url=>{
    const response=await fetch(url,{cache:'reload'});
    if(response.ok&&response.type!=='opaque')await cache.put(url,response.clone());
   }));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nextstep-shell-')&&k!==VERSION&&k!=='nextstep-shell-v5'&&k!=='nextstep-daily-offline-v1').map(k=>caches.delete(k)))),self.clients.claim()]));});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 // Only cache files within the installation scope.
 const isStudyData=req.url.startsWith('https://cdn.jsdelivr.net/gh/evanclan/OpenJLPT@main/data/json/vocab/')||req.url.startsWith('https://cdn.jsdelivr.net/gh/evanclan/OpenJLPT@main/data/json/grammar/');
 if(!req.url.startsWith(ROOT.href)&&!isStudyData)return;
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  try{const fresh=await fetch(req);if(fresh.ok&&fresh.type!=='opaque'&&!req.headers.has('range'))cache.put(req,fresh.clone()).catch(()=>{});return fresh;}
  catch(err){const saved=await cache.match(req,{ignoreSearch:false})||await caches.match(req,{ignoreSearch:false});if(saved)return saved;if(req.mode==='navigate'){
   // Never show the homepage disguised as a missing lesson, exam or Korean book.
   const requested=new URL(req.url);
   if(requested.pathname===ROOT.pathname||requested.pathname===new URL('index.html',ROOT).pathname){
    const home=await cache.match(ROOT.href);if(home)return home;
   }
  }
  throw err;}
 })());
});

/* Opt-in daily challenge notification: open the intended JLPT level.
 * This handles a click on an already displayed notification; it does not
 * schedule background delivery or subscribe users to a push service. */
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const candidate=event.notification.data&&event.notification.data.url;
  let target;
  try{
   target=new URL(candidate||ROOT.href,ROOT);
   if(target.origin!==ROOT.origin||!target.href.startsWith(ROOT.href))target=new URL('index.html',ROOT);
  }catch(e){target=new URL('index.html',ROOT);}
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of windows){
   try{
    if(new URL(client.url).origin===ROOT.origin){
     await client.navigate(target.href);
     if(typeof client.focus==='function')await client.focus();
     return;
    }
   }catch(e){}
  }
  if(self.clients.openWindow)await self.clients.openWindow(target.href);
 })());
});

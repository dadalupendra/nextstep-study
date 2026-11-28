/* Third-party optional handwriting engine, loaded only when user requests it.
 * hanzi_lookup (gugray) LGPL-3.0, source https://github.com/gugray/hanzi_lookup
 * Binary stroke templates derived from Make Me a Hanzi, Arphic Public License.
 * Handwriting recognition is approximate and not a complete Japanese-only kanji set.
 *
 * External CDN code remains a production risk. This dependency uses a pinned commit,
 * but integrity, redistribution and real-device compatibility still need auditing.
 */
'use strict';
const BASE='https://cdn.jsdelivr.net/gh/gugray/hanzi_lookup@01f90c3ab99a8fadf0696c28e5eb097223c500db/web_demo/';
let engine=null,loading=null;
async function init(){
 if(engine)return true;
 if(loading)return loading;
 loading=(async()=>{
  try{
   importScripts(BASE+'hanzi_lookup.js');
   if(typeof self.wasm_bindgen!=='function')throw Error('WASM loader not found.');
   await self.wasm_bindgen(BASE+'hanzi_lookup_bg.wasm');
   engine=self.wasm_bindgen;
   self.postMessage({type:'ready'});return true;
  }catch(e){loading=null;self.postMessage({type:'error',message:'Remote recognition model unavailable'});return false}
 })();
 return loading;
}
self.addEventListener('message',async event=>{
 const input=event.data;
 if(!input||typeof input!=='object')return;
 if(input.type==='init'){await init();return}
 if(input.type!=='lookup')return;
 if(!(await init()))return;
 const strokes=input.strokes;
 if(!Array.isArray(strokes)||!strokes.length||strokes.length>80||
  strokes.some(st=>!Array.isArray(st)||st.length<2||st.length>400||
    st.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||v<0||v>255)))){
  self.postMessage({type:'error',message:'Invalid or excessive drawn strokes'});return;
 }
 try{
  const result=JSON.parse(engine.lookup(strokes,Math.min(60,Math.max(1,Number(input.limit)||20))));
  self.postMessage({type:'matches',matches:Array.isArray(result)?result:[]});
 }catch(e){self.postMessage({type:'error',message:'Unable to recognize this drawing.'})}
});

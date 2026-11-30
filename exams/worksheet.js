/* JLPT-inspired printable worksheet for original NextStep practice content.
   No questions, keys, paper IDs, audio or histories are replaced. */
(()=>{'use strict';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groups=[['vocab','文字・語彙'],['grammar','文法'],['reading','読解'],['listening','聴解']];
const kind=q=>q.type==='文法'?'grammar':q.type==='読解'?'reading':q.type==='聴解'?'listening':'vocab';
const instr={
 vocab:'つぎの ことばの よみかたや いみを かんがえて、1・2・3・4から いちばん いい ものを ひとつ えらんで ください。',
 grammar:'つぎの ぶんの（　）には なにを いれますか。1・2・3・4から いちばん いい ものを ひとつ えらんで ください。',
 reading:'つぎの ぶんしょうを よんで、しつもんに こたえて ください。1・2・3・4から いちばん いい ものを ひとつ えらんで ください。',
 listening:'音声は元のオンライン練習画面で再生してください。印刷された紙だけでは聴解問題を受験できません。'
};
const styles=`@page{size:A4;margin:16mm 15mm}*{box-sizing:border-box}body{margin:0;background:#e6e8ee;color:#111;font-family:"Noto Sans JP","Yu Gothic",sans-serif;font-size:14px;line-height:1.85}.tools{max-width:210mm;margin:18px auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 4px}.tools button,.tools a{background:#1546c8;border:0;color:#fff;border-radius:7px;padding:9px 16px;min-height:44px;cursor:pointer;text-decoration:none;font:600 14px sans-serif}.tools label{font:600 13px sans-serif}.tools input{height:40px;padding:7px;border:1px solid #999;border-radius:4px;max-width:190px}.sheet{background:#fff;width:min(210mm,100%);margin:0 auto 24px;min-height:297mm;padding:17mm 17mm 22mm;box-shadow:0 6px 30px #0002}.brandline{font-size:12px;border-bottom:2px solid #111;padding:0 0 8px;display:flex;justify-content:space-between;gap:15px}.heading{text-align:center;margin:18px auto}.heading h1{font-size:24px;letter-spacing:.02em;line-height:1.4;margin:0 0 4px}.heading p{font-size:12px;margin:3px 0}.candidate{display:grid;grid-template-columns:1fr 1fr;gap:15px;margin:16px 0 20px}.candidate>div{border:1px solid #333;min-height:46px;padding:7px 10px;font-size:12px}.candidate b{font-size:13px}.entry{font-family:monospace;font-size:14px;letter-spacing:.07em}.disclaimer{border:1px solid #444;padding:8px 11px;font-size:11px;line-height:1.6}.section{break-before:page}.section:first-of-type{break-before:auto}.section h2{font-size:21px;border-bottom:2px solid #111;margin:28px 0 6px;padding-bottom:5px}.instructions{font-size:13px;padding:11px 14px;border:1px solid #777;margin:12px 0 25px}.subtype{font-size:14px;font-weight:750;background:#efefef;padding:5px 12px;margin:20px 0 8px;break-after:avoid}.question{break-inside:avoid;page-break-inside:avoid;margin:20px 0 30px;padding-bottom:18px;border-bottom:1px dotted #bbb}.question h3{margin:0 0 8px;font-size:14px}.prompt{white-space:pre-wrap;font-size:16px;line-height:2.05;margin:5px 0 18px;overflow-wrap:anywhere}.answers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 18px}.answers>div{font-size:15px;overflow-wrap:anywhere}.answers .num{display:inline-block;font-family:monospace;border:1px solid #333;min-width:36px;text-align:center;line-height:1.45;margin-right:7px}.answer-blank{font-size:12px;margin-top:12px;letter-spacing:.07em}.sheet-footer{font-size:11px;border-top:1px solid #555;margin-top:25px;padding-top:7px}.listening-note{font-size:12px;border:1px solid #999;padding:8px;margin:10px 0}.response{break-before:page}.response h2{border-bottom:2px solid #111}.response-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.response-grid span{border-bottom:1px solid #666;font-size:12px;padding:5px}.hidden-print{color:#333}@media(max-width:700px){.sheet{padding:18px 14px;min-height:auto}.candidate{grid-template-columns:1fr}.answers{grid-template-columns:1fr}.response-grid{grid-template-columns:repeat(3,1fr)}}@media print{body{background:#fff;font-size:13px}.tools{display:none!important}.sheet{width:auto;margin:0;min-height:0;padding:0;box-shadow:none}.question{break-inside:avoid}.section{break-before:page}.response{break-before:page}a{color:inherit}}`;
function build(data){
 if(!data||!Array.isArray(data.questions)||data.questions.length!==100)throw Error('This original paper has not loaded all 100 questions.');
 const {level,paper,questions}=data;
 const content=groups.map(([group,title],idx)=>{
  const chosen=questions.map((q,i)=>({q,i})).filter(({q})=>kind(q)===group);
  if(!chosen.length)return'';
  let previous='';
  const body=chosen.map(({q,i})=>{
   const label=String(q.subtype||q.type||title).trim();
   let subheading='';
   if(label!==previous){previous=label;subheading='<div class="subtype">問題形式：'+escape(label)+'</div>';}
   const question=String(q.prompt||'').replace(/^【(文法|漢字|読解|語彙|聴解)】/,'');
   const options=(Array.isArray(q.options)?q.options:[]).slice(0,4).map((o,j)=>'<div><span class="num">[ '+(j+1)+' ]</span>'+escape(o)+'</div>').join('');
   return subheading+'<article class="question"><h3>問 '+(i+1)+' <small>（'+escape(title)+'）</small></h3><div class="prompt">'+escape(question)+'</div><div class="answers">'+options+'</div><div class="answer-blank">こたえ： [ &nbsp;&nbsp; ]</div></article>';
  }).join('');
  return '<section class="section"><h2>'+String(idx+1)+'. '+escape(title)+'</h2><p class="instructions">'+escape(instr[group])+'</p>'+ (group==='listening'?'<p class="listening-note">※ Listening requires the audio controls in the original online paper; this printout is only a companion worksheet.</p>':'')+body+'</section>';
 }).join('');
 const responses='<section class="response"><h2>解答用紙 · Answer Sheet</h2><p>1・2・3・4から ひとつ えらんで ください。</p><div class="response-grid">'+questions.map((q,i)=>'<span>問 '+(i+1)+'　[　]</span>').join('')+'</div></section>';
 const html='<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NEXTSTEP · JLPT '+escape(level)+' Paper '+String(paper).padStart(2,'0')+' · Printable Worksheet</title><style>'+styles+'</style></head><body><div class="tools"><button id="printbtn" type="button">🖨 Print / Save PDF</button><label>名前 <input id="name" maxlength="80" placeholder="Candidate name"></label><label>受験番号 <input id="number" maxlength="24" placeholder="Exam number"></label><button id="fillbtn" type="button">Apply fields</button><span class="hidden-print">Unofficial study worksheet · Existing paper content</span></div><main class="sheet"><div class="brandline"><strong>NEXTSTEP STUDY</strong><span>自主学習用・非公式練習問題</span></div><div class="heading"><h1>日本語能力試験　'+escape(level)+'</h1><p>文字・語彙・文法・読解・聴解</p><p>Practice Paper '+String(paper).padStart(2,'0')+' · 100 Questions</p></div><div class="candidate"><div><b>名前</b>　<span id="fieldname" class="entry">________________________</span></div><div><b>受験番号</b>　<span id="fieldnumber" class="entry">________________</span></div></div><p class="disclaimer">NEXTSTEP Study independent JLPT-style practice — NOT an official JLPT exam paper. Numbering and question types reflect the existing study bank; they may differ from the official JLPT test blueprint. No questions were substituted or invented for this print view.</p>'+content+responses+'<footer class="sheet-footer">NEXTSTEP Study · Independent learner material · JLPT names and formats belong to their respective owners.</footer></main><script>document.getElementById("printbtn").onclick=()=>window.print();document.getElementById("fillbtn").onclick=()=>{document.getElementById("fieldname").textContent=document.getElementById("name").value||"________________________";document.getElementById("fieldnumber").textContent=document.getElementById("number").value||"________________";};<\/script></body></html>';
 return html;
}
function open(){
 const data=window.NextStepExamStudio?.getWorksheetData?.();
 if(!data){alert('Please open Paper 01–20 in Exam Studio first.');return;}
 const popup=window.open('','_blank');
 if(!popup){alert('Allow pop-ups to open the printable worksheet.');return;}
 try{const html=build(data);popup.document.open();popup.document.write(html);popup.document.close();popup.focus();}
 catch(err){popup.close();alert(String(err.message||err));}
}
document.getElementById('studio-worksheet')?.addEventListener('click',open);
})();
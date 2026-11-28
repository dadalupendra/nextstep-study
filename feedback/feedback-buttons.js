/* Legacy floating Feedback and Facebook dock retired from study UI.
 * Keep the Feedback Center and administrative records unchanged.
 * Old cached pages may still load this module; remove any previously appended dock.
 */
(()=>{'use strict';
function cleanup(){document.getElementById('ns-feedback-dock')?.remove();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cleanup,{once:true});
else cleanup();
})();

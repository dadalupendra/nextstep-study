/* Retired oversized reminder feature. Safe inert compatibility file for old cached HTML.
 * JLPT Daily Challenge cards, paper IDs and study progress remain unchanged. */
(()=>{'use strict';
 const hide=()=>document.querySelectorAll('#daily-reminder-root,.ns-reminder-panel,#ns-feedback-dock').forEach(el=>el.remove());
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hide,{once:true});
 else hide();
})();

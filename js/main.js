document.addEventListener('DOMContentLoaded',()=>{
 const progress=document.getElementById('readingProgress');
 const updateProgress=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?(scrollY/max)*100:0)+'%'};
 addEventListener('scroll',updateProgress,{passive:true});updateProgress();
 const menu=document.getElementById('mobileNav');document.getElementById('menuToggle')?.addEventListener('click',()=>menu.classList.toggle('active'));
 menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu.classList.remove('active')));
 const finalEnvelope=document.getElementById('finalEnvelope');
 finalEnvelope?.addEventListener('click',()=>{if(finalEnvelope.disabled)return;finalEnvelope.classList.toggle('open');document.getElementById('finalLetter').classList.toggle('hidden')});
 const letters=[...document.querySelectorAll('.cipher-letter')],slots=[...document.querySelectorAll('.cipher-slot')];
 let placed=['','','',''];
 function resetCipher(){placed=['','','',''];slots.forEach(x=>{x.textContent='';x.classList.remove('filled')});letters.forEach(x=>{x.classList.remove('used');x.dataset.used='false'});document.getElementById('cipherSuccess').hidden=true;document.getElementById('cipherHint').dataset.i18n='cipher_reset';document.getElementById('cipherHint').textContent=translations[document.documentElement.lang==='ar'?'ar':'en'].cipher_reset}
 function complete(){if(placed.join('')==='بحبك'){document.getElementById('cipherSuccess').hidden=false;document.getElementById('cipherHint').dataset.i18n='cipher_done';document.getElementById('cipherHint').textContent=translations[document.documentElement.lang==='ar'?'ar':'en'].cipher_done;finalEnvelope.disabled=false;finalEnvelope.classList.remove('locked');finalEnvelope.querySelector('.envelope-label').textContent=translations[document.documentElement.lang==='ar'?'ar':'en'].open_letter;}else if(placed.every(Boolean)){resetCipher()}}
 function place(letter,slotIndex=null){if(letter.dataset.used==='true')return;let index=slotIndex===null?placed.findIndex(x=>!x):slotIndex;if(index<0||placed[index])return;placed[index]=letter.dataset.char;slots[index].textContent=letter.dataset.char;slots[index].classList.add('filled');letter.dataset.used='true';letter.classList.add('used');complete()}
 letters.forEach(letter=>{letter.dataset.used='false';letter.setAttribute('draggable','true');letter.addEventListener('click',()=>place(letter));letter.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',letter.dataset.id)});});
 slots.forEach((slot,index)=>{slot.addEventListener('dragover',e=>e.preventDefault());slot.addEventListener('drop',e=>{e.preventDefault();const letter=letters.find(x=>x.dataset.id===e.dataTransfer.getData('text/plain'));if(letter)place(letter,index)})});
});

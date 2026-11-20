'use strict';
(() => {
  const selector='#pokemonImage,#flashcardFrontImage,#flashcardBackImage';
  function change(img,scale,x=.5,y=.5){img.dataset.learnScale=Math.max(1,Math.min(4,scale));img.style.transformOrigin=`${x*100}% ${y*100}%`;img.style.transform=`scale(${img.dataset.learnScale})`;}
  document.addEventListener('wheel',e=>{const img=e.target.closest?.(selector);if(!img)return;e.preventDefault();const rect=img.getBoundingClientRect();change(img,(Number(img.dataset.learnScale)||1)*Math.exp(-Math.max(-150,Math.min(150,e.deltaY))*.003),(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);},{passive:false});
  document.addEventListener('dblclick',e=>{const img=e.target.closest?.(selector);if(img)change(img,1);});
  document.addEventListener('load',e=>{if(e.target.matches?.(selector)){e.target.dataset.learnScale=1;e.target.style.removeProperty('transform');e.target.style.removeProperty('transform-origin');e.target.title='Hover and scroll to zoom. Double-click to reset.';}},true);
})();

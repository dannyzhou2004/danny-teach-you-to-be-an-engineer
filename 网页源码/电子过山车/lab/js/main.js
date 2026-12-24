/* 切换视图；嵌在游戏模电里时，和外面的 3D 页面互相通知 */
{
const views=[...document.querySelectorAll('section[data-view]')];
const links=[...document.querySelectorAll('#nav a')];
/* 页面标识：#ch5 或 #ch2--a2m（视图 + 视图内某张图的 id） */
const EMB=window.parent!==window, COASTER=I18N.link('../index.html');
/* 实验室视图 -> 过山车章节（用于"去 3D 看器件内部"） */
const TO3D={lab:4,ch1:1,ch2:6,ch3:7,ch4:8,ch5:9,ch6:10,ch7:11,ch8:13,ch9:14,ch10:15};
if(EMB){document.body.classList.add('emb')}else{document.getElementById('merged').hidden=false}
function sync3D(h){const xl=document.getElementById('xlink'),ch=TO3D[h]||1;
  if(EMB){xl.textContent=$t('去 3D 看器件内部 →');xl.href='#';xl.onclick=e=>{e.preventDefault();parent.postMessage({type:'coaster-go',ch},'*')}}
  else{xl.textContent=$t('想看器件和电路内部怎么动 → 《游戏模电》（3D 一步步讲）');xl.href=COASTER+'#ch'+ch;document.getElementById('mlink').href=COASTER+'#lab-'+h}
  if(EMB)parent.postMessage({type:'lab-view',view:h},'*')}
function show(){
  const raw=location.hash.slice(1).split('--');let h=raw[0];if(!views.some(v=>v.dataset.view===h))h='lab';
  views.forEach(v=>v.hidden=v.dataset.view!==h);
  links.forEach(a=>a.getAttribute('href')==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const cur=links.find(a=>a.getAttribute('href')==='#'+h);if(cur)cur.scrollIntoView({block:'nearest',inline:'nearest'});
  App.activate(h);sync3D(h);
  if(raw[1]){const t=document.getElementById(raw[1]);if(t)setTimeout(()=>t.scrollIntoView({block:'start'}),60)}
}
addEventListener('hashchange',()=>{show();if(!location.hash.includes('--'))scrollTo(0,0)});show();
}

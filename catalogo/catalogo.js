'use strict';
(() => {
  const search=document.getElementById('search'), category=document.getElementById('category'), status=document.getElementById('status'), grid=document.getElementById('resources');
  let items=[];
  const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const node=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e;};
  const valid=r=>r&&typeof r.name==='string'&&typeof r.category==='string'&&typeof r.path==='string'&&/^(img\/ccsm\/|ia\/aurora\/|ia\/claudIA\/|ia\/marIAc\/|js\/|soporte\/|utilidades\/|style\.css$)/.test(r.path)&&!r.path.includes('..')&&!/[\\?#%:]/.test(r.path)&&['image','js','css'].includes(r.kind)&&/\.(png|gif|jpg|jpeg|svg|js|css)$/i.test(r.path);
  const url=r=>new URL('../'+r.path.split('/').map(encodeURIComponent).join('/'),document.baseURI).href;
  const format=bytes=>Number.isFinite(bytes)?(bytes>=1000000?(bytes/1000000).toFixed(2)+' MB':(bytes/1000).toFixed(1)+' KB'):'';
  async function copy(value){try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(value);status.textContent='Copiado al portapapeles.';}catch{status.textContent='No se pudo copiar automáticamente. Selecciona el texto de la URL en el cuadro.';window.prompt('Copia el recurso:',value);}}
  function card(r){const el=node('article',undefined,'resource'), preview=node('div',undefined,'preview'+(/blanc[oa]/i.test(r.name)?' dark':'')); const href=url(r);
    if(r.kind==='image'){const img=node('img');img.src=href;img.alt=r.name;img.loading='lazy';preview.append(img);}else preview.append(node('span',r.kind.toUpperCase()));
    el.append(preview,node('p',r.category+(r.version?' · v'+r.version:'')+' · '+format(r.bytes),'meta'),node('h3',r.name),node('p',r.path,'path'));
    const actions=node('div',undefined,'actions'), open=node('a','Abrir');open.href=href;open.target='_blank';open.rel='noopener noreferrer';actions.append(open);
    const copyUrl=node('button','Copiar URL');copyUrl.type='button';copyUrl.addEventListener('click',()=>copy(href));actions.append(copyUrl);
    const copyHtml=node('button','Copiar HTML');copyHtml.type='button';copyHtml.addEventListener('click',()=>{const snippet=document.createElement(r.kind==='image'?'img':r.kind==='css'?'link':'script');if(r.kind==='image'){snippet.src=href;snippet.alt=r.name;}else if(r.kind==='css'){snippet.rel='stylesheet';snippet.href=href;}else{snippet.src=href;if(!/aurora-(head|web)\.js$/.test(r.path))snippet.defer=true;}copy(snippet.outerHTML);});actions.append(copyHtml);el.append(actions);return el;
  }
  function render(){const q=normalize(search.value.trim()), selected=items.filter(r=>(!category.value||r.category===category.value)&&normalize(r.name+' '+r.category+' '+r.path).includes(q));grid.replaceChildren(...selected.map(card));status.textContent=selected.length+' de '+items.length+' recursos';}
  search.addEventListener('input',render);category.addEventListener('change',render);
  fetch('./manifest.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(data=>{if(data.schemaVersion!==1||!Array.isArray(data.resources))throw Error('Formato');items=data.resources.filter(valid);for(const name of [...new Set(items.map(r=>r.category))].sort()){const option=node('option',name);option.value=name;category.append(option);}render();}).catch(()=>{status.textContent='No se pudo cargar el catálogo. Consulta el manifiesto JSON o vuelve a intentar.';});
})();

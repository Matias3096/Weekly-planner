/* ==================================================  UTILS  ==================================================*/
const dateUtils = {
  addDays(d,n){const r=new Date(d);r.setDate(r.getDate()+n);return r},
  startOfWeek(d){const dd=new Date(d);const day=dd.getDay();const diff=dd.getDate()-day+(day===0?-6:1);const res=new Date(dd.setDate(diff));res.setHours(0,0,0,0);return res},
  format(d){return d.toLocaleDateString('es-AR')}
};

/* ==================================================  CONFIG  ==================================================*/
const CONFIG = {
  START:new Date(2025,10,18), END:new Date(2026,1,6),
  PHASE1_END:new Date(2025,11,10).getTime(), PHASE2_END:new Date(2026,0,15).getTime()
};

/* ==================================================  STORAGE  ==================================================*/
const storage = {
  key:'agenda-estudio-done', noteKey:'agenda-estudio-notes', checkKey:'agenda-estudio-check', extraKey:'agenda-estudio-extra',
  get(){try{return JSON.parse(localStorage.getItem(this.key)||'{}')}catch{return {}}},
  set(id,val){const data=this.get();if(val)data[id]=Date.now();else delete data[id];localStorage.setItem(this.key,JSON.stringify(data))},
  getNote(dateStr){const data=JSON.parse(localStorage.getItem(this.noteKey)||'{}');return data[dateStr]||{materia:'',unidad:'',horas:''}},
  setNote(dateStr,materia,unidad,horas){const data=JSON.parse(localStorage.getItem(this.noteKey)||'{}');data[dateStr]={materia,unidad,horas};localStorage.setItem(this.noteKey,JSON.stringify(data))},
  getCheck(dateStr){return JSON.parse(localStorage.getItem(this.checkKey)||'{}')[dateStr]||false},
  setCheck(dateStr,val){const data=JSON.parse(localStorage.getItem(this.checkKey)||'{}');if(val)data[dateStr]=true;else delete data[dateStr];localStorage.setItem(this.checkKey,JSON.stringify(data))},
  getExtra(dateStr){return JSON.parse(localStorage.getItem(this.extraKey)||'{}')[dateStr]||[]},
  pushExtra(dateStr,task){const data=JSON.parse(localStorage.getItem(this.extraKey)||'{}');if(!data[dateStr])data[dateStr]=[];task.id=Date.now();data[dateStr].push(task);localStorage.setItem(this.extraKey,JSON.stringify(data))},
  toggleExtraDone(dateStr,id){const data=JSON.parse(localStorage.getItem(this.extraKey)||'{}');const t=(data[dateStr]||[]).find(x=>x.id===id);if(t)t.done=!t.done;localStorage.setItem(this.extraKey,JSON.stringify(data))}
};

/* ==================================================  PLANNER  ==================================================*/
const planner = {
  tasksFor(date){
    const dow=date.getDay(), t=date.getTime(), tasks=[];
    if(t<CONFIG.PHASE1_END){
      if([1,3,5].includes(dow))tasks.push({tag:'Diseño', title:'Lectura / repaso apuntes', dur:'1h'});
      if([2,4,6,1].includes(dow))tasks.push({tag:'Física', title:'Repaso base + ejercicios', dur:'1h'});
    }else if(t<CONFIG.PHASE2_END){
      if([1,3,5].includes(dow))tasks.push({tag:'Diseño', title:'Teoría + ejercicios', dur:'1.5h'});
      if([2,4,6,1].includes(dow))tasks.push({tag:'Física', title:'Ejercicios + teoría', dur:'1.5h'});
      if(dow===6)tasks.push({tag:'Simulacro', title:'Simulacro corto', dur:'1h'});
    }else{
      if([1,2,3,4,5].includes(dow))tasks.push({tag:'Física', title:'Simulacro / problemas clave', dur:'2h'});
      if([2,4,6].includes(dow))tasks.push({tag:'Diseño', title:'Diagramas + teoría', dur:'1.5h'});
      if(dow===5)tasks.push({tag:'Simulacro', title:'Repaso general', dur:'1h'});
    }
    if(date.toDateString()===CONFIG.END.toDateString())tasks.push({tag:'Examen', title:'Día de examen — ¡Éxitos!', dur:''});
    return tasks;
  }
};

/* ==================================================  RENDER  ==================================================*/
function buildWeek(weekStart){
  const board=document.createElement('div'); board.className='board';
  const done=storage.get();

  for(let i=0;i<7;i++){
    const dayDate=dateUtils.addDays(weekStart,i), day=document.createElement('article'); day.className='day';

    const header=document.createElement('h3');
    header.innerHTML=`<span class="date">${dateUtils.format(dayDate)}</span><span class="meta">(${['Dom','Lun','Mar','Mie','Jue','Vie','Sab'][dayDate.getDay()]})</span>`;
    day.appendChild(header);

    const tasks=planner.tasksFor(dayDate);
    if(!tasks.length){
      const none=document.createElement('div'); none.className='meta'; none.textContent='Sin tareas sugeridas'; day.appendChild(none);
    }else{
      tasks.forEach((t,idx)=>{
        const id=`${dayDate.toISOString().slice(0,10)}-${idx}`;
        const div=document.createElement('div'); div.className='task'; if(done[id])div.classList.add('done');
        div.innerHTML=`<input type="checkbox" ${done[id]?'checked':''} data-id="${id}"><div class="chip" style="background:${t.tag==='Diseño'?'var(--accent)':t.tag==='Física'?'var(--ok)':'var(--danger)'}">${t.tag}</div><div style="min-width:0"><div class="title">${t.title}</div><small>${t.dur?`Duración: ${t.dur}`:''}</small></div>`;
        day.appendChild(div);
      });
    }

    // ----- Mi registro -----
    const dateStr=dateUtils.format(dayDate);
    const note=storage.getNote(dateStr), checked=storage.getCheck(dateStr);
    const noteDiv=document.createElement('div'); noteDiv.className='day-note'+(checked?' done':'');
    noteDiv.innerHTML=`<div class="day-note-header"><input type="checkbox" class="note-check" ${checked?'checked':''}><div class="note-label">Mi registro:</div></div><input type="text" placeholder="Materia" class="note-materia" value="${note.materia}"><input type="text" placeholder="Unidad / Tema" class="note-unidad unidad" value="${note.unidad}"><input type="number" step="0.5" min="0" placeholder="Horas" class="note-horas" value="${note.horas}">`;
    day.appendChild(noteDiv);
    ['input','change'].forEach(evt=>{noteDiv.addEventListener(evt,e=>{if(e.target.classList.contains('note-check'))return; const m=noteDiv.querySelector('.note-materia').value.trim(),u=noteDiv.querySelector('.note-unidad').value.trim(),h=noteDiv.querySelector('.note-horas').value.trim(); storage.setNote(dateStr,m,u,h);})});
    noteDiv.querySelector('.note-check').addEventListener('change',e=>{storage.setCheck(dateStr,e.target.checked); noteDiv.classList.toggle('done',e.target.checked);});

    // ----- tareas extras -----
    const extras=storage.getExtra(dateStr);
    const extraWrap=document.createElement('div');
    extras.forEach(t=>{
      const row=document.createElement('div'); row.className='task'+(t.done?' done':'');
      row.innerHTML=`<input type="checkbox" ${t.done?'checked':''} data-extra="${t.id}"><div class="chip" style="background:${t.color}">${t.tag}</div><div style="min-width:0"><div class="title">${t.title}</div></div>`;
      extraWrap.appendChild(row);
    });
    day.appendChild(extraWrap);

    // ----- botón "+" con modal -----
    const addBtn=document.createElement('button'); addBtn.className='add-task-btn'; addBtn.textContent='+ Agregar tarea'; day.appendChild(addBtn);
    const modal=document.createElement('div'); modal.className='add-task-modal hidden'; modal.innerHTML=`<input type="text" id="extraMateria" placeholder="Materia"><input type="text" id="extraDesc" placeholder="Descripción"><input type="number" id="extraHoras" placeholder="Horas" step="0.5" min="0"><div class="color-picker"><button class="color-btn" style="background:var(--accent)" data-color="var(--accent)" data-tag="Diseño" title="Diseño"></button><button class="color-btn" style="background:var(--ok)" data-color="var(--ok)" data-tag="Física" title="Física"></button><button class="color-btn" style="background:var(--danger)" data-color="var(--danger)" data-tag="Simulacro" title="Simulacro"></button></div><div style="display:flex;gap:6px"><button class="primary" id="saveExtra">Guardar</button><button id="cancelExtra">Cancelar</button></div>`;
    const overlay=document.createElement('div'); overlay.className='modal-overlay hidden'; document.body.appendChild(overlay); document.body.appendChild(modal);
    let selectedColor='var(--accent)', selectedTag='Diseño';
    modal.querySelectorAll('.color-btn').forEach(btn=>{btn.addEventListener('click',()=>{selectedColor=btn.dataset.color; selectedTag=btn.dataset.tag; modal.querySelectorAll('.color-btn').forEach(b=>b.style.outline=''); btn.style.outline='2px solid #fff';});});
    addBtn.onclick=()=>{modal.classList.remove('hidden'); overlay.classList.remove('hidden'); modal.querySelector('#extraMateria').focus();};
    const closeModal=()=>{modal.classList.add('hidden'); overlay.classList.add('hidden'); modal.querySelectorAll('input').forEach(i=>i.value=''); modal.querySelectorAll('.color-btn').forEach(b=>b.style.outline=''); selectedColor='var(--accent)'; selectedTag='Diseño';};
    modal.querySelector('#cancelExtra').onclick=closeModal; overlay.onclick=closeModal;
    modal.querySelector('#saveExtra').onclick=()=>{const materia=modal.querySelector('#extraMateria').value.trim(), desc=modal.querySelector('#extraDesc').value.trim(), horas=modal.querySelector('#extraHoras').value.trim(); if(!materia){alert('Escribí una materia'); return;} const titulo=`${materia}${desc ? ' – ' + desc : ''}${horas ? ' (' + horas + 'h)' : ''}`; storage.pushExtra(dateStr, { title: titulo, done: false, color: selectedColor, tag: selectedTag }); closeModal(); render(currentWeek);};
    day.addEventListener('change', e => { if (e.target.dataset.extra) { storage.toggleExtraDone(dateStr, Number(e.target.dataset.extra)); render(currentWeek); } });

    board.appendChild(day);
  }
  board.addEventListener('change', e => { if (e.target.dataset.id) { const id = e.target.dataset.id; storage.set(id, e.target.checked); render(currentWeek); } });
  return board;
}

/* ==================================================  NAVEGACIÓN  ==================================================*/
const weeks=[]; (function generateWeeks(){ let s=dateUtils.startOfWeek(CONFIG.START); while(s.getTime()<=CONFIG.END.getTime()){ weeks.push(new Date(s)); s=dateUtils.addDays(s,7); } const sel=document.getElementById('weekJump'); weeks.forEach((w,i)=>{ const opt=document.createElement('option'); opt.value=i; opt.textContent=`Semana ${i+1} — ${dateUtils.format(w)} → ${dateUtils.format(dateUtils.addDays(w,6))}`; sel.appendChild(opt); }); })();
let currentWeek=0; function render(i){ currentWeek=Math.max(0,Math.min(i,weeks.length-1)); document.getElementById('weekJump').value=currentWeek; const wrap=document.getElementById('boardWrap'); wrap.innerHTML=''; wrap.appendChild(buildWeek(weeks[currentWeek])); }
document.getElementById('prevWeek').onclick=()=>render(currentWeek-1); document.getElementById('nextWeek').onclick=()=>render(currentWeek+1); document.getElementById('weekJump').onchange=e=>render(+e.target.value); document.getElementById('printBtn').onclick=()=>window.print();
render(0);
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const allQuestions = window.QUESTIONS || [];
  const allBanks = window.BANKS || [];
  const categories = ['TWK','TIU','TKP'];
  let session = null, current = 0, timerId = null, toastId = null, startAt = 0;

  const setupScreen=$('setup-screen'), quizScreen=$('quiz-screen'), resultScreen=$('result-screen');
  const modeInputs=[...document.querySelectorAll('input[name="mode"]')];
  const categoryInputs=[...document.querySelectorAll('input[name="category"]')];
  const candidateCounts=[10,20,30,40,50,60,80,100];

  function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function currentMode(){return document.querySelector('input[name="mode"]:checked')?.value || 'random';}
  function selectedCategories(){return categoryInputs.filter(x=>x.checked).map(x=>x.value);}
  function getPoolForBank(value){
    if(value.startsWith('all:')) return allQuestions.filter(q=>q.category===value.slice(4));
    return allQuestions.filter(q=>q.bank===value);
  }
  function countChoices(available, includeFull=false){
    const values=candidateCounts.filter(n=>n<=available);
    if(available>0 && !values.includes(available) && available<110) values.push(available);
    if(includeFull && available>=110) values.push(110);
    return [...new Set(values)].sort((a,b)=>a-b);
  }
  function updateCountSelect(select,poolSize,selectedValue,fullMode=false){
    let choices=countChoices(poolSize,fullMode);
    select.innerHTML=choices.map(n=>`<option value="${n}">${n===110?'110 soal · komposisi SKD 2026':`${n} soal`}</option>`).join('');
    if(choices.includes(Number(selectedValue)))select.value=String(selectedValue);
    else select.value=String(choices.includes(20)?20:(choices.at(-1)||0));
    select.disabled=!choices.length;
  }
  function updateBankInfo(){
    const select=$('bank-select');
    const value=select.value;
    const pool=getPoolForBank(value);
    const isAll=value.startsWith('all:');
    const cat=isAll?value.slice(4):allBanks.find(b=>b.id===value)?.category;
    const meta=isAll ? {
      TWK:{name:'Bank lengkap TWK',description:'Semua soal TWK mencakup nasionalisme, integritas, bela negara, konsensus kebangsaan, dan Bahasa Indonesia.'},
      TIU:{name:'Bank lengkap TIU',description:'Semua soal TIU mencakup verbal, numerik, serta figural dan matriks, termasuk 10 diagram SVG orisinal.'},
      TKP:{name:'Bank lengkap TKP',description:'Semua soal TKP mencakup enam aspek karakteristik pribadi sesuai kisi-kisi 2026.'}
    }[cat] : allBanks.find(b=>b.id===value);
    $('bank-description').textContent=`${meta?.description||''} ${pool.length} soal tersedia.`;
    updateCountSelect($('bank-count'),pool.length,$('bank-count').value,false);
  }
  function refreshSetup(){
    const mode=currentMode();
    $('mode-random-card').classList.toggle('selected',mode==='random');
    $('mode-bank-card').classList.toggle('selected',mode==='bank');
    $('random-options').hidden=mode!=='random';
    $('bank-options').hidden=mode!=='bank';
    $('duration-wrap').hidden=!$('timer-enabled').checked;
    if(mode==='random'){
      const cats=selectedCategories();
      const pool=allQuestions.filter(q=>cats.includes(q.category));
      const allowFull=cats.length===3;
      updateCountSelect($('random-count'),pool.length,$('random-count').value,allowFull);
      const fullOpt=$('random-count').querySelector('option[value="110"]');
      if(fullOpt)fullOpt.title='Komposisi resmi 2026: TWK 30, TIU 35, TKP 45; 100 menit';
    }else updateBankInfo();
    const full=mode==='random' && $('random-count').value==='110';
    $('duration').value=full?'100':($('duration').value==='100'?'30':$('duration').value);
    $('duration').disabled=full;
  }
  function buildBankSelect(){
    const select=$('bank-select');
    const merged=categories.map(cat=>({id:`all:${cat}`,category:cat,name:`${cat} · semua materi`,description:'Seluruh bank soal kategori '+cat}));
    select.innerHTML='<optgroup label="Bank lengkap per kategori">'+merged.map(b=>`<option value="${b.id}">${b.name} (${allQuestions.filter(q=>q.category===b.category).length})</option>`).join('')+'</optgroup>'+categories.map(cat=>`<optgroup label="Bank tematik ${cat}">${allBanks.filter(b=>b.category===cat).map(b=>`<option value="${b.id}">${b.name} (${allQuestions.filter(q=>q.bank===b.id).length})</option>`).join('')}</optgroup>`).join('');
    updateBankInfo();
  }
  function showToast(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>t.classList.remove('show'),2300);}
  function setScreen(screen){setupScreen.hidden=screen!=='setup';quizScreen.hidden=screen!=='quiz';resultScreen.hidden=screen!=='result';window.scrollTo({top:0,behavior:'smooth'});}
  function createFullMock(){
    const caps={TWK:30,TIU:35,TKP:45};
    return shuffle(categories.flatMap(cat=>shuffle(allQuestions.filter(q=>q.category===cat)).slice(0,caps[cat])));
  }
  function startSession(){
    const mode=currentMode();let chosen=[];let label='';let isOfficialFormat=false;
    if(mode==='random'){
      const cats=selectedCategories();
      if(!cats.length){$('setup-error').textContent='Pilih setidaknya satu kategori terlebih dahulu.';$('setup-error').hidden=false;return;}
      const n=Number($('random-count').value);
      if(n===110){if(cats.length!==3){$('setup-error').textContent='Simulasi komposisi 110 soal memerlukan TWK, TIU, dan TKP.';$('setup-error').hidden=false;return;}chosen=createFullMock();isOfficialFormat=true;label='Simulasi penuh · pola SKD 2026';}
      else {const pool=allQuestions.filter(q=>cats.includes(q.category));if(n>pool.length){$('setup-error').textContent='Jumlah soal melebihi bank yang tersedia. Kurangi jumlah atau pilih kategori lain.';$('setup-error').hidden=false;return;}chosen=shuffle(pool).slice(0,n);label=`Acak tiap sesi · ${cats.join(' + ')}`;}
    }else{
      const bankId=$('bank-select').value;const pool=getPoolForBank(bankId);const n=Number($('bank-count').value);
      if(!n||n>pool.length){$('setup-error').textContent='Pilih jumlah soal yang tersedia di bank ini.';$('setup-error').hidden=false;return;}
      chosen=shuffle(pool).slice(0,n);const bank=bankId.startsWith('all:')?`Bank lengkap ${bankId.slice(4)}`:allBanks.find(b=>b.id===bankId)?.name||'Bank pilihan';label=`Bank pilihan · ${bank}`;
    }
    if(chosen.length!==Number($('random-count').value) && isOfficialFormat){/* full mock's count is fixed at 110 */}
    if($('timer-enabled').checked && !isOfficialFormat){
      const minutes=Number($('duration').value);
      if(!Number.isFinite(minutes)||minutes<5||minutes>120){$('setup-error').textContent='Masukkan durasi antara 5 dan 120 menit.';$('setup-error').hidden=false;return;}
    }
    $('setup-error').hidden=true;
    session={questions:chosen,answers:Array(chosen.length).fill(null),flags:Array(chosen.length).fill(false),label,isOfficialFormat,started:Date.now(),score:0,max:chosen.length*5};
    current=0;startAt=Date.now();
    $('session-label').textContent=label;
    if($('timer-enabled').checked){const mins=isOfficialFormat?100:Number($('duration').value);session.seconds=mins*60;startTimer();}else{session.seconds=null;clearInterval(timerId);$('timer-display').textContent='';}
    setScreen('quiz');renderQuestion();
  }
  function startTimer(){clearInterval(timerId);updateTimer();timerId=setInterval(()=>{if(!session||session.seconds===null)return;session.seconds--;updateTimer();if(session.seconds<=0){clearInterval(timerId);finishSession(true);}},1000);}
  function updateTimer(){if(!session||session.seconds===null)return;const m=Math.floor(session.seconds/60),s=session.seconds%60;$('timer-display').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;$('timer-display').classList.toggle('urgent',session.seconds<=300);}
  function updateProgress(){
    const answered=session.answers.filter(x=>x!==null).length;
    $('answered-count').textContent=`${answered}/${session.questions.length} dijawab`;
    $('remaining-note').textContent=answered===session.questions.length?'Semua soal sudah dijawab.':`${session.questions.length-answered} soal belum dijawab.`;
    const pct=(answered/session.questions.length)*100;
    $('progress-fill').style.width=`${pct}%`;
    const bar=document.querySelector('.progress-line');bar.setAttribute('aria-valuenow',String(Math.round(pct)));bar.setAttribute('aria-valuetext',`${answered} dari ${session.questions.length} soal dijawab`);
    $('question-nav').innerHTML=session.questions.map((_,i)=>`<button class="nav-number ${i===current?'current':''} ${session.answers[i]!==null?'answered':''} ${session.flags[i]?'flagged':''}" aria-label="Soal ${i+1}${session.answers[i]!==null?', sudah dijawab':''}${session.flags[i]?', ditandai':''}" aria-current="${i===current?'step':'false'}" data-index="${i}">${i+1}</button>`).join('');
    $('question-nav').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{current=Number(b.dataset.index);renderQuestion();}));
  }
  function renderQuestion(){
    if(!session)return;const q=session.questions[current];
    $('question-category').textContent=q.category;$('question-category').className=`pill ${q.category.toLowerCase()}`;
    $('question-topic').textContent=q.topic;
    $('question-number').textContent=String(current+1).padStart(2,'0');$('question-text').textContent=q.text;
    const figure=$('question-figure');
    figure.hidden=!q.image;
    figure.innerHTML=q.image?`<img src="${escapeHTML(q.image)}" alt="${escapeHTML(q.imageAlt||'Ilustrasi soal')}" loading="eager">` : ''; 
    $('flag-btn').setAttribute('aria-pressed',String(session.flags[current]));$('flag-btn').textContent=session.flags[current]?'★ Ditandai':'☆ Tandai';
    $('answer-options').innerHTML=q.options.map((o,i)=>`<button class="answer-option ${session.answers[current]===i?'selected':''}" role="radio" aria-checked="${session.answers[current]===i}" data-index="${i}"><span class="answer-letter">${String.fromCharCode(65+i)}</span><span>${escapeHTML(o.text)}</span></button>`).join('');
    $('answer-options').querySelectorAll('.answer-option').forEach(b=>b.addEventListener('click',()=>{session.answers[current]=Number(b.dataset.index);renderQuestion();}));
    $('prev-btn').disabled=current===0;$('prev-btn').style.opacity=current===0?'.48':'1';
    $('next-btn').textContent=current===session.questions.length-1?'Ke hasil akhir →':'Berikutnya →';
    updateProgress();
  }
  function scoreFor(q,answer){if(answer===null)return 0;if(q.category==='TKP')return q.options[answer].score;return answer===q.answer?5:0;}
  function finishSession(timeout=false){
    if(!session)return;
    const unanswered=session.answers.filter(a=>a===null).length;
    if(!timeout&&unanswered&&!window.confirm(`Masih ada ${unanswered} soal yang belum dijawab. Tetap akhiri dan lihat hasil?`))return;
    clearInterval(timerId);session.elapsed=Math.max(0,Math.floor((Date.now()-session.started)/1000));
    session.score=session.questions.reduce((sum,q,i)=>sum+scoreFor(q,session.answers[i]),0);
    session.max=session.questions.length*5;
    session.timeout=timeout;
    renderResults();setScreen('result');
  }
  function renderResults(){
    const s=session, answered=s.answers.filter(x=>x!==null).length;
    $('result-title').textContent=s.timeout?'Waktu latihan selesai':'Hasil latihanmu';
    $('result-subtitle').textContent=`${s.label} · ${s.questions.length} soal · ${formatDuration(s.elapsed)}`;
    $('score-number').textContent=String(s.score);$('score-total').textContent=`/ ${s.max} poin`;$('score-percent').textContent=`${s.max?Math.round(s.score/s.max*100):0}% dari poin maksimal sesi`;
    $('stat-answered').textContent=answered;$('stat-unanswered').textContent=s.questions.length-answered;$('stat-flagged').textContent=s.flags.filter(Boolean).length;
    $('category-breakdown').innerHTML=categories.filter(cat=>s.questions.some(q=>q.category===cat)).map(cat=>{const entries=s.questions.map((q,i)=>({q,i})).filter(x=>x.q.category===cat);const score=entries.reduce((sum,x)=>sum+scoreFor(x.q,s.answers[x.i]),0);const max=entries.length*5;return `<article class="breakdown-card"><span class="pill ${cat.toLowerCase()}">${cat}</span><strong>${score} / ${max} poin</strong><span>${entries.length} soal · ${Math.round(score/max*100)}% poin sesi</span><div class="breakdown-bar"><i style="width:${Math.round(score/max*100)}%"></i></div></article>`;}).join('');
    $('review-filter').value='all';renderReview();
  }
  function formatDuration(seconds){const m=Math.floor(seconds/60),s=seconds%60;return `${m} menit ${String(s).padStart(2,'0')} detik`;}
  function renderReview(){
    if(!session)return;const filter=$('review-filter').value;
    const entries=session.questions.map((q,i)=>({q,i,ans:session.answers[i],score:scoreFor(q,session.answers[i])})).filter(x=>filter==='all'||(filter==='incorrect'&&x.score<5)||(filter==='flagged'&&session.flags[x.i]));
    $('empty-review').hidden=entries.length>0;
    $('review-list').innerHTML=entries.map(({q,i,ans,score})=>{
      const best=q.category==='TKP'?Math.max(...q.options.map(o=>o.score)):5;
      const bestIndex=q.category==='TKP'?q.options.findIndex(o=>o.score===best):q.answer;
      const fullCredit=score===5;
      const badge=q.category==='TKP'?(ans===null?'Belum dijawab':`Skor ${score}/5`):(ans===null?'Belum dijawab':(ans===q.answer?'Tepat':'Belum tepat'));
      const answers=q.options.map((o,j)=>{const correct=j===bestIndex;const chosen=j===ans;const states=[correct?'is-correct':'',chosen?'is-selected':''].filter(Boolean).join(' ');const result=q.category==='TKP'?` · skor ${o.score}/5`:'';return `<div class="review-answer ${states}"><b>${String.fromCharCode(65+j)}.</b> ${escapeHTML(o.text)}${result}${correct?' · '+(q.category==='TKP'?'respons terbaik':'kunci'):''}${chosen?' · pilihanmu':''}</div>`;}).join('');
      const scoreInfo=q.category==='TKP'&&ans!==null?` Pilihanmu bernilai ${score}/5; nilai tertinggi opsi ini ${best}/5.`:'';
      return `<article class="review-card ${fullCredit?'correct':'incorrect'}"><div class="review-card-head"><span class="review-badge">${badge}</span><span class="pill ${q.category.toLowerCase()}">${q.category}</span><span class="topic-label">${escapeHTML(q.topic)}${session.flags[i]?' · ditandai':''}</span><span class="review-index">Soal ${i+1}</span></div><p class="review-question">${escapeHTML(q.text)}</p>${q.image?`<figure class="review-figure"><img src="${escapeHTML(q.image)}" alt="${escapeHTML(q.imageAlt||'Ilustrasi soal')}" loading="lazy"></figure>`:''}<div class="review-answers">${answers}</div><p class="explanation"><strong>Pembahasan.</strong> ${escapeHTML(q.explanation)}${escapeHTML(scoreInfo)}</p></article>`;
    }).join('');
  }
  function returnToSetup(){clearInterval(timerId);session=null;setScreen('setup');refreshSetup();}

  modeInputs.forEach(el=>el.addEventListener('change',refreshSetup));
  categoryInputs.forEach(el=>el.addEventListener('change',refreshSetup));
  $('random-count').addEventListener('change',refreshSetup);
  $('bank-select').addEventListener('change',updateBankInfo);
  $('timer-enabled').addEventListener('change',refreshSetup);
  $('start-btn').addEventListener('click',startSession);
  $('quit-btn').addEventListener('click',()=>{if(window.confirm('Keluar dari sesi ini? Jawaban yang belum diselesaikan tidak disimpan.'))returnToSetup();});
  $('prev-btn').addEventListener('click',()=>{if(current>0){current--;renderQuestion();}});
  $('next-btn').addEventListener('click',()=>{if(current<session.questions.length-1){current++;renderQuestion();}else finishSession();});
  $('flag-btn').addEventListener('click',()=>{session.flags[current]=!session.flags[current];renderQuestion();});
  $('finish-btn').addEventListener('click',()=>finishSession());
  $('review-filter').addEventListener('change',renderReview);
  $('back-home-btn').addEventListener('click',returnToSetup);
  $('retry-btn').addEventListener('click',returnToSetup);
  buildBankSelect();refreshSetup();
})();

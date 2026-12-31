(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const root=document.documentElement, panel=$('a11y-panel'), toggle=$('a11y-toggle');
  if(!panel||!toggle)return;
  const labels={
    ko:{title:'접근성 설정',close:'닫기',skip:'본문 바로 가기',size:'글자 크기',smaller:'글자 크기 줄이기',normal:'기본 글자 크기',larger:'글자 크기 늘리기',contrast:'고대비 모드',read:'본문 음성 읽기',play:'읽기',pause:'일시정지',resume:'계속 읽기',stop:'정지',reset:'기본 설정으로 복원',reading:'읽는 중',paused:'일시정지됨',finished:'읽기 완료',stopped:'읽기 중지',unavailable:'이 브라우저에서는 음성 읽기를 사용할 수 없습니다.',notReady:'본문을 불러온 후 다시 시도해 주세요.',error:'음성을 재생하지 못했습니다. 기기의 음성 설정을 확인해 주세요.'},
    en:{title:'Accessibility settings',close:'Close',skip:'Skip to main content',size:'Text size',smaller:'Decrease text size',normal:'Default text size',larger:'Increase text size',contrast:'High contrast',read:'Read main content aloud',play:'Read',pause:'Pause',resume:'Resume',stop:'Stop',reset:'Restore defaults',reading:'Reading',paused:'Paused',finished:'Reading complete',stopped:'Reading stopped',unavailable:'Read aloud is unavailable in this browser.',notReady:'Please try again after the content loads.',error:'Could not play speech. Check your device’s speech settings.'},
    ja:{title:'アクセシビリティ設定',close:'閉じる',skip:'本文へ移動',size:'文字サイズ',smaller:'文字を小さくする',normal:'標準の文字サイズ',larger:'文字を大きくする',contrast:'ハイコントラスト',read:'本文の読み上げ',play:'読み上げ',pause:'一時停止',resume:'再開',stop:'停止',reset:'初期設定に戻す',reading:'読み上げ中',paused:'一時停止中',finished:'読み上げ完了',stopped:'読み上げを停止しました',unavailable:'このブラウザーでは読み上げを利用できません。',notReady:'本文の読み込み後にもう一度お試しください。',error:'音声を再生できませんでした。端末の音声設定を確認してください。'},
    'zh-CN':{title:'无障碍设置',close:'关闭',skip:'跳转至正文',size:'文字大小',smaller:'缩小文字',normal:'默认文字大小',larger:'放大文字',contrast:'高对比度模式',read:'朗读正文',play:'朗读',pause:'暂停',resume:'继续朗读',stop:'停止',reset:'恢复默认设置',reading:'正在朗读',paused:'已暂停',finished:'朗读完成',stopped:'朗读已停止',unavailable:'此浏览器不支持朗读功能。',notReady:'请在正文加载完成后重试。',error:'无法播放语音，请检查设备的语音设置。'}
  };
  const voiceLocales={ko:'ko-KR',en:'en-US',ja:'ja-JP','zh-CN':'zh-CN'};
  const sizes=[100,125,150,175,200],storageKey='coevo-accessibility-v1';
  const speech=window.speechSynthesis;
  const canSpeak=!!speech&&typeof window.SpeechSynthesisUtterance==='function';
  let scale=100,contrast=false,statusKey='',state='idle',speechGeneration=0;
  let pieces=[],offset=0,activeUtterance=null;
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
    if(saved&&sizes.includes(saved.scale))scale=saved.scale;
    if(saved&&typeof saved.contrast==='boolean')contrast=saved.contrast;
  }catch(e){}
  const language=()=>Object.hasOwn(labels,root.lang)?root.lang:'en';
  const t=()=>labels[language()];
  function paint(){
    if(scale===100)delete root.dataset.a11ySize;else root.dataset.a11ySize=String(scale);
    if(contrast)root.dataset.a11yContrast='true';else delete root.dataset.a11yContrast;
    $('a11y-size-value').textContent=scale+'%';
    $('a11y-smaller').disabled=scale===sizes[0];
    $('a11y-larger').disabled=scale===sizes[sizes.length-1];
    $('a11y-contrast').setAttribute('aria-pressed',String(contrast));
  }
  function save(){
    try{if(scale===100&&!contrast)localStorage.removeItem(storageKey);else localStorage.setItem(storageKey,JSON.stringify({scale,contrast}));}catch(e){}
  }
  function setScale(value){scale=value;paint();save()}
  function status(key){statusKey=key;$('a11y-speech-status').textContent=key?t()[key]:''}
  function playbackUI(){
    $('a11y-play').disabled=!canSpeak||state!=='idle';
    $('a11y-pause').disabled=!canSpeak||state==='idle';
    $('a11y-stop').disabled=!canSpeak||state==='idle';
    $('a11y-pause').textContent=state==='paused'?t().resume:t().pause;
  }
  function localize(){
    const strings=t();
    document.querySelectorAll('[data-a11y-text]').forEach(el=>el.textContent=strings[el.dataset.a11yText]);
    document.querySelectorAll('[data-a11y-label]').forEach(el=>el.setAttribute('aria-label',strings[el.dataset.a11yLabel]));
    status(!canSpeak?'unavailable':statusKey);playbackUI();
  }
  function stopSpeech(message=''){
    speechGeneration++;state='idle';pieces=[];offset=0;activeUtterance=null;
    if(canSpeak)try{speech.cancel()}catch(e){}
    status(message);playbackUI();
  }
  function collectContent(){
    const article=$('document-content');
    if(article&&article.getAttribute('aria-busy')==='true')return [];
    const roots=article?[article]:Array.from(document.querySelector('main').children).filter(el=>!el.matches('header,footer,.contact,.support,.topic-tags'));
    const selector='h1,h2,h3,h4,h5,h6,p,li,th,td,.status';
    const paragraphs=[];
    for(const container of roots){
      const nodes=container.matches(selector)?[container]:Array.from(container.querySelectorAll(selector));
      for(const el of nodes){
        if(el.parentElement.closest(selector)&&container.contains(el.parentElement.closest(selector)))continue;
        if(el.closest('[hidden],[aria-hidden=true]'))continue;
        const clone=el.cloneNode(true);
        clone.querySelectorAll('[aria-hidden=true],button,script,style').forEach(x=>x.remove());
        clone.querySelectorAll('br').forEach(x=>x.replaceWith(' '));
        const text=clone.textContent.replace(/\s+/g,' ').trim();
        if(text)paragraphs.push(text);
      }
    }
    // Keep utterances short enough for browser voice engines and preserve Unicode.
    const chunks=[];
    for(const paragraph of paragraphs){
      const words=Array.from(paragraph);
      let start=0;
      while(start<words.length){
        let end=Math.min(start+220,words.length);
        if(end<words.length){
          for(let n=end;n>start+110;n--)if(/[。！？.!?；;，,\s]/u.test(words[n-1])){end=n;break}
        }
        const part=words.slice(start,end).join('').trim();
        if(part)chunks.push(part);
        start=end;
      }
    }
    return chunks;
  }
  function speakNext(generation,lang){
    if(generation!==speechGeneration||state==='idle')return;
    if(offset>=pieces.length){state='idle';activeUtterance=null;status('finished');playbackUI();return}
    try{
      const utterance=new SpeechSynthesisUtterance(pieces[offset++]);
      utterance.lang=lang;
      const available=speech.getVoices(),base=lang.split('-')[0];
      const matching=available.filter(v=>v.lang.toLowerCase().split('-')[0]===base);
      const exact=matching.filter(v=>v.lang.toLowerCase()===lang.toLowerCase());
      const voice=exact.find(v=>v.localService)||matching.find(v=>v.localService)||exact[0]||matching[0];
      if(voice)utterance.voice=voice;
      activeUtterance=utterance;
      utterance.onend=()=>{if(generation===speechGeneration){activeUtterance=null;if(state==='reading')speakNext(generation,lang)}};
      utterance.onerror=()=>{if(generation===speechGeneration)stopSpeech('error')};
      speech.speak(utterance);
    }catch(e){if(generation===speechGeneration)stopSpeech('error')}
  }
  function startSpeech(){
    if(!canSpeak)return;
    stopSpeech();
    pieces=collectContent();
    if(!pieces.length){status('notReady');return}
    offset=0;state='reading';status('reading');playbackUI();
    speakNext(speechGeneration,voiceLocales[language()]);
  }
  function pauseResume(){
    if(!canSpeak||state==='idle')return;
    try{
      if(state==='paused'){
        state='reading';speech.resume();status('reading');
        if(!activeUtterance)speakNext(speechGeneration,voiceLocales[language()]);
      }else{state='paused';speech.pause();status('paused')}
      playbackUI();
    }catch(e){stopSpeech('error')}
  }
  $('a11y-smaller').addEventListener('click',()=>setScale(sizes[Math.max(0,sizes.indexOf(scale)-1)]));
  $('a11y-normal').addEventListener('click',()=>setScale(100));
  $('a11y-larger').addEventListener('click',()=>setScale(sizes[Math.min(sizes.length-1,sizes.indexOf(scale)+1)]));
  $('a11y-contrast').addEventListener('click',()=>{contrast=!contrast;paint();save()});
  $('a11y-play').addEventListener('click',startSpeech);
  $('a11y-pause').addEventListener('click',pauseResume);
  $('a11y-stop').addEventListener('click',()=>stopSpeech('stopped'));
  $('a11y-reset').addEventListener('click',()=>{scale=100;contrast=false;paint();save();stopSpeech()});

  function openPanel(){
    if(panel.open)return;
    if(typeof panel.showModal!=='function')return; // Native modal ensures keyboard focus isolation.
    panel.showModal();toggle.setAttribute('aria-expanded','true');$('a11y-close').focus();
  }
  function closePanel(){
    if(panel.open)panel.close();
  }
  toggle.addEventListener('click',openPanel);
  $('a11y-close').addEventListener('click',closePanel);
  panel.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');stopSpeech();toggle.focus()});
  // Escape invokes native dialog cancellation and restores focus through the close event.
  document.addEventListener('coevo:language',()=>{stopSpeech();localize()});
  window.addEventListener('pagehide',()=>stopSpeech());
  paint();localize();
})();

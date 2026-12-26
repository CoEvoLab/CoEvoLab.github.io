(() => {
  'use strict';
  const id='G-J9PRGSRE1M', key='coevo-analytics-consent';
  const supports=new Set(['README.md','RESEARCH.md','PRINCIPLES.md','ROADMAP.md','LICENSE.md']);
  const labels={
    ko:{settings:'분석 설정',before:'방문 통계 분석에 ',after:'를 사용합니다. 동의 여부는 언제든 변경할 수 있습니다.',yes:'동의',no:'거부'},
    en:{settings:'Analytics settings',before:'We use ',after:' for visitor statistics. You can change your consent at any time.',yes:'Accept',no:'Decline'}
  };
  const settings=document.getElementById('analytics-settings');
  if(!settings)return;
  let choice=null, active=false;
  try{choice=localStorage.getItem(key)}catch(e){}
  if(choice!=='granted'&&choice!=='denied')choice=null;
  // Basic consent mode: do not request Google scripts or send data before explicit consent.
  window['ga-disable-'+id]=true;
  const panel=document.createElement('aside');
  panel.className='analytics-consent';
  panel.setAttribute('aria-labelledby','analytics-consent-text');
  panel.hidden=choice!==null;
  const notice=document.createElement('p');notice.id='analytics-consent-text';
  const before=document.createTextNode(''),after=document.createTextNode('');
  const privacy=document.createElement('a');privacy.textContent='Google Analytics';
  notice.append(before,privacy,after);
  const actions=document.createElement('div');actions.className='analytics-consent-actions';
  const accept=document.createElement('button'),decline=document.createElement('button');
  accept.type=decline.type='button';actions.append(accept,decline);
  panel.append(notice,actions);document.body.append(panel);
  settings.setAttribute('aria-controls','analytics-consent-text');
  function localize(){
    const lang=document.documentElement.lang==='ko'?'ko':'en', t=labels[lang];
    settings.textContent=t.settings;before.textContent=t.before;after.textContent=t.after;
    privacy.href='https://policies.google.com/technologies/partner-sites?hl='+lang;
    accept.textContent=t.yes;decline.textContent=t.no;
  }
  function safeLocation(){
    const src=new URL(location.href),u=new URL(src.pathname,src.origin);
    const doc=src.searchParams.get('doc');
    if(src.pathname.endsWith('/document.html')&&supports.has(doc))u.searchParams.set('doc',doc);
    u.searchParams.set('lang',document.documentElement.lang==='ko'?'ko':'en');return u.href;
  }
  function safeReferrer(){
    try{const r=new URL(document.referrer);return r.origin===location.origin?r.origin+r.pathname:r.origin+'/'}catch(e){return ''}
  }
  function context(){
    const lang=document.documentElement.lang==='ko'?'ko':'en',src=new URL(location.href),doc=src.searchParams.get('doc');
    return {content_language:lang,document_name:src.pathname.endsWith('/document.html')?(supports.has(doc)?doc:'README.md'):'none'};
  }
  function start(){
    if(active)return;
    active=true;window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safeLocation(),page_referrer:safeReferrer(),cookie_domain:location.hostname, ...context()});
    const tag=document.createElement('script');tag.async=true;
    tag.src='https://www.googletagmanager.com/gtag/js?id='+id;tag.id='coevo-ga-tag';
    document.head.append(tag);
  }
  function removeCookies(){
    const names=document.cookie.split(';').map(c=>c.trim().split('=')[0]).filter(n=>n==='_ga'||n==='_ga_'+id.slice(2));
    for(const n of names){document.cookie=n+'=; Max-Age=0; Path=/';document.cookie=n+'=; Max-Age=0; Path=/; Domain='+location.hostname;}
  }
  function save(value){
    choice=value;try{localStorage.setItem(key,value)}catch(e){}
    panel.hidden=true;settings.setAttribute('aria-expanded','false');
    if(value==='granted')start();
    else if(active){
      // Stop this tag immediately, clear its first-party cookies, and reload without the Google script.
      window['ga-disable-'+id]=true;active=false;
      removeCookies();location.reload();
    }else removeCookies();
  }
  function event(name){if(active&&choice==='granted')window.gtag('event',name,{...context(),page_location:safeLocation()})}
  accept.addEventListener('click',()=>save('granted'));
  decline.addEventListener('click',()=>save('denied'));
  settings.addEventListener('click',()=>{panel.hidden=!panel.hidden;settings.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)accept.focus()});
  document.addEventListener('coevo:language',()=>{localize();event('language_change')});
  document.addEventListener('click',e=>{if(e.target.closest('[data-contact]'))event('contact_click');else if(e.target.closest('.support a'))event('support_click')},true);
  localize();settings.setAttribute('aria-expanded',String(!panel.hidden));
  if(choice==='granted')start();
})();

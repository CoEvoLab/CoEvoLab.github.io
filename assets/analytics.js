(() => {
  'use strict';
  const id='G-J9PRGSRE1M', key='coevo-analytics-consent-v2', legacyKey='coevo-analytics-consent';
  const supports=new Set(['README.md','RESEARCH.md','PRINCIPLES.md','ROADMAP.md','LICENSE.md']);
  const labels={
    ko:{settings:'분석 설정',before:'방문 통계 분석에 ',after:'를 사용합니다. 쿠키를 거부해도 쿠키 없는 제한적 측정 데이터는 전송됩니다. 쿠키 설정은 언제든 변경할 수 있습니다.',yes:'쿠키 허용',no:'쿠키 거부'},
    ja:{settings:'アクセス解析の設定',before:'訪問統計の分析に',after:'を使用します。Cookieを拒否しても、Cookieを使わない限定的な計測データが送信されます。Cookieの設定はいつでも変更できます。',yes:'Cookieを許可',no:'Cookieを拒否'},
    'zh-CN':{settings:'分析设置',before:'我们使用',after:'进行访问统计分析。即使拒绝Cookie，仍会发送有限的无Cookie测量数据。您可以随时更改Cookie设置。',yes:'允许Cookie',no:'拒绝Cookie'},
    en:{settings:'Analytics settings',before:'We use ',after:' for visitor statistics. Limited cookieless measurement data is sent even if you decline cookies. You can change your cookie settings at any time.',yes:'Allow cookies',no:'Decline cookies'}
  };
  const settings=document.getElementById('analytics-settings');
  if(!settings)return;
  let choice=null, active=false, legacyOptOut=false;
  try{
    choice=localStorage.getItem(key);
    if(choice!=='granted'&&choice!=='denied'){
      const old=localStorage.getItem(legacyKey);
      if(old==='granted')choice='granted';
      else if(old==='denied')legacyOptOut=true;
    }
  }catch(e){}
  if(choice!=='granted'&&choice!=='denied')choice=null;
  // Preserve the previous full opt-out until the visitor chooses under the updated notice.
  window['ga-disable-'+id]=legacyOptOut;
  const panel=document.createElement('aside');
  panel.className='analytics-consent';
  panel.id='analytics-consent-panel';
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
  settings.setAttribute('aria-controls','analytics-consent-panel');
  function localize(){
    const lang=['ko','ja','zh-CN'].includes(document.documentElement.lang)?document.documentElement.lang:'en', t=labels[lang];
    settings.textContent=t.settings;before.textContent=t.before;after.textContent=t.after;
    privacy.href='https://policies.google.com/technologies/partner-sites?hl='+lang;
    accept.textContent=t.yes;decline.textContent=t.no;
  }
  function safeLocation(){
    const src=new URL(location.href),u=new URL(src.pathname,src.origin);
    const doc=src.searchParams.get('doc');
    if(src.pathname.endsWith('/document.html')&&supports.has(doc))u.searchParams.set('doc',doc);
    u.searchParams.set('lang',['ko','ja','zh-CN'].includes(document.documentElement.lang)?document.documentElement.lang:'en');return u.href;
  }
  function safeReferrer(){
    try{const r=new URL(document.referrer);return r.origin===location.origin?r.origin+r.pathname:r.origin+'/'}catch(e){return ''}
  }
  function context(){
    const lang=['ko','ja','zh-CN'].includes(document.documentElement.lang)?document.documentElement.lang:'en',src=new URL(location.href),doc=src.searchParams.get('doc');
    return {content_language:lang,document_name:src.pathname.endsWith('/document.html')?(supports.has(doc)?doc:'README.md'):'none'};
  }
  function start(){
    if(active)return;
    active=true;window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    if(choice==='granted')window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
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
    legacyOptOut=false;
    if(!active){if(value==='denied')removeCookies();start();}
    else{
      // Advanced mode: deny analytics storage, not cookieless measurement.
      window.gtag('consent','update',{analytics_storage:value,ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      if(value==='denied')removeCookies();
    }
  }
  function event(name){if(active&&!legacyOptOut)window.gtag('event',name,{...context(),page_location:safeLocation()})}
  accept.addEventListener('click',()=>save('granted'));
  decline.addEventListener('click',()=>save('denied'));
  settings.addEventListener('click',()=>{panel.hidden=!panel.hidden;settings.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)accept.focus()});
  document.addEventListener('coevo:language',()=>{localize();event('language_change')});
  document.addEventListener('click',e=>{if(e.target.closest('[data-contact]'))event('contact_click');else if(e.target.closest('.support a'))event('support_click')},true);
  localize();settings.setAttribute('aria-expanded',String(!panel.hidden));
  if(choice!=='granted')removeCookies();
  if(!legacyOptOut)start();
})();

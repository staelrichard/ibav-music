(()=>{
const config={apiKey:"AIzaSyCVHAYR4D0aGgTtMdC5ZexDZmviA6tcV3I",authDomain:"ibav-music.firebaseapp.com",projectId:"ibav-music",storageBucket:"ibav-music.firebasestorage.app",messagingSenderId:"536782989797",appId:"1:536782989797:web:c8bed6184a0d6ca704e70c"}, vapid='BGOjfMQve-7C-YFlbuwUluGkGM39xPpyqrG3KCOmILP2g9YCLnVH9gwW5t0l8bdhCdvOajvsm6ZT4ylvcCuvFwU';
let busy=false;
async function call(action,payload,session){const {apiMusic}=await import('./api.js?v=3.0.0');return apiMusic(IBAV_HOMOLOG_URL,action,{...payload,token:session});}
async function device(){
 const [{initializeApp,getApps},{getMessaging,getToken,isSupported}]=await Promise.all([import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging.js')]);
 if(!await isSupported())throw Error('Firebase não compatível com este navegador.');
 const reg=await navigator.serviceWorker.register('./service-worker.js');await reg.update();
 const ready=await navigator.serviceWorker.ready;if(ready.scope!==new URL('./',location.href).href)throw Error('Escopo de notificações incorreto.');
 const m=getMessaging(getApps().find(a=>a.name==='ibav-music-push')||initializeApp(config,'ibav-music-push'));
 const t=await getToken(m,{vapidKey:vapid,serviceWorkerRegistration:ready});if(!t)throw Error('Não foi possível registrar o dispositivo.');return t;
}
window.ibavPushConfig=function(){
 const panel=document.getElementById('ibavNPanel');const old=document.getElementById('ibavPushBox');if(old){old.remove();return;}
 const box=document.createElement('div');box.id='ibavPushBox';box.style.cssText='padding:12px;border:1px solid #69518e;border-radius:10px;background:#242039';
 const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='Ative as notificações neste dispositivo. No iPhone, abra pelo ícone instalado na tela inicial.';
 const btn=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=async()=>{if(busy)return;busy=true;b.disabled=true;try{await fn();}catch(e){msg.textContent=e.message||'Falha na operação.';}finally{busy=false;b.disabled=false;}};return b;};
 const enable=btn('Ativar notificações',async()=>{
  const session=ibavToken;if(!session)throw Error('Entre novamente.');
  if(!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window))throw Error('Abra em navegador compatível ou pelo ícone instalado no iPhone.');
  if(await Notification.requestPermission()!=='granted')throw Error('Permissão não concedida. Confira as configurações do dispositivo.');
  msg.textContent='Registrando dispositivo…';const t=await device();if(session!==ibavToken)throw Error('Sessão alterada.');
  let listener,timer;const proof=new Promise(resolve=>{listener=e=>{if(e.data?.type==='IBAV_PUSH_PROOF'&&typeof e.data.proof==='string')resolve(e.data.proof);};navigator.serviceWorker.addEventListener('message',listener);timer=setTimeout(()=>resolve(null),90000);});
  try{msg.textContent='Confirmando automaticamente. Mantenha esta página aberta.';await call('push.begin',{deviceToken:t},session);const code=await proof;if(!code)throw Error('Confirmação não recebida. Atualize a página e tente novamente após um minuto.');if(session!==ibavToken)throw Error('Sessão alterada.');await call('push.confirm',{deviceToken:t,proof:code},session);msg.textContent='Notificações ativadas neste dispositivo.';}finally{clearTimeout(timer);navigator.serviceWorker.removeEventListener('message',listener);}
 });
 const status=btn('Verificar ativação',async()=>{const s=ibavToken;if(!s||!('Notification'in window)||Notification.permission!=='granted')throw Error('Notificações ainda não autorizadas.');const t=await device();if(s!==ibavToken)throw Error('Sessão alterada.');const r=await call('push.status',{deviceToken:t},s);msg.textContent=r.active?'Notificações ativadas neste dispositivo.':'Dispositivo ainda não vinculado.';});
 const disable=btn('Desativar neste dispositivo',async()=>{const s=ibavToken;if(!s||!('Notification'in window)||Notification.permission!=='granted')throw Error('Não foi possível identificar o dispositivo.');if(!confirm('Desativar notificações somente neste dispositivo?'))return;const t=await device();if(s!==ibavToken)throw Error('Sessão alterada.');await call('push.disable',{deviceToken:t},s);msg.textContent='Notificações desativadas neste dispositivo.';});
 box.append(enable,disable,msg); if(ibavPerfil==='ADMINISTRADOR'){const test=btn('Enviar teste para mim',async()=>{await ibavSLChamar('testarNotificacaoIBAV');msg.textContent='Notificação de teste criada.';});box.append(test);} panel.insertBefore(box,panel.children[2]||null); if('Notification'in window && Notification.permission==='granted' && !busy)status.click();
};})();
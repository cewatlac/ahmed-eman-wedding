'use strict';
const CONFIG = Object.freeze({
  venue: '', // ضع اسم القاعة هنا عند معرفته
  mapUrl: 'https://maps.app.goo.gl/angNN8jJLXBxbTu49?g_st=iw',
  date: '2026-04-01T19:00:00+02:00', // 7 مساءً بتوقيت القاهرة
  eventDurationHours: 5, // مدة افتراضية للتقويم فقط
  publicUrl: '' // رابط الموقع المنشور (اختياري)
});
const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = [...document.querySelectorAll('.scene')];
const chapterLinks = [...document.querySelectorAll('.chapters a')];
const start = new Date(CONFIG.date), end = new Date(+start + CONFIG.eventDurationHours * 3600000);
const eventTitle = 'حفل زفاف أحمد وإيمان';
$('venue-name').textContent = CONFIG.venue || 'مكان حفل الزفاف';
$('map').href = CONFIG.mapUrl;
const audio = $('ambience');
audio.volume = 0.65; // Quiet master; iOS may use the device volume.
let audioRequested = false;
function syncSound(){ const on = !audio.paused && !audio.ended; $('sound-toggle').setAttribute('aria-pressed',String(on)); $('sound-label').textContent = on ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'; }
let toastTimer;
function toast(message){ const el=$('toast'); clearTimeout(toastTimer); el.textContent=message; el.hidden=false; toastTimer=setTimeout(()=>el.hidden=true,3500); }
async function setSound(on, quiet=false){ audioRequested=on; if(!on){audio.pause();syncSound();return;} try{await audio.play();if(!audioRequested)audio.pause();}catch(e){if(audioRequested&&!quiet)toast('تعذر تشغيل الموسيقى. يمكنك المحاولة مرة أخرى.');} syncSound(); }
audio.addEventListener('play',syncSound);audio.addEventListener('pause',syncSound);$('sound-toggle').addEventListener('click',()=>setSound(audio.paused));
// The cover is a native modal. On direct links to a scene, it is skipped.
const intro=$('intro');let opening=false;
function particles(){if(reduce.matches)return; const holder=$('petals');holder.replaceChildren();for(let i=0;i<(innerWidth<600?14:24);i++){const el=document.createElement('i');el.className='petal';el.style.left=`${Math.random()*100}%`;el.style.setProperty('--size',`${7+Math.random()*10}px`);el.style.setProperty('--delay',`${Math.random()*1.2}s`);el.style.setProperty('--duration',`${3.8+Math.random()*3}s`);el.style.setProperty('--drift',`${(Math.random()-.5)*180}px`);el.addEventListener('animationend',()=>el.remove(),{once:true});holder.append(el);}setTimeout(()=>holder.replaceChildren(),9000);}
function showIntro(){if(!intro.showModal)return;opening=false;intro.classList.remove('opening');$('open').disabled=false;$('open-silent').disabled=false;document.body.classList.add('locked');intro.showModal();}
function openInvite(withSound){if(opening||!intro.open)return;opening=true;$('open').disabled=true;$('open-silent').disabled=true;if(withSound)setSound(true);else setSound(false);intro.classList.add('opening');setTimeout(()=>{if(intro.open)intro.close();},reduce.matches?0:1850);}
$('open').addEventListener('click',()=>openInvite(true));$('open-silent').addEventListener('click',()=>openInvite(false));intro.addEventListener('cancel',e=>{e.preventDefault();openInvite(false);});intro.addEventListener('close',()=>{document.body.classList.remove('locked');scenes[0].classList.add('active');$('hero-title').focus({preventScroll:true});particles();updateScene();});
// Progressive enhancement: only hide scene content when the animation controller is running.
document.documentElement.classList.add('js');
let raf=0;
function updateScene(){raf=0;let current=scenes[0],distance=Infinity;const h=innerHeight;for(const s of scenes){const r=s.getBoundingClientRect();if(r.bottom>h*.16 && r.top<h*.76 && (!intro.open || s!==scenes[0]))s.classList.add('active');const d=Math.abs((r.top+r.bottom)/2-h/2);if(d<distance){current=s;distance=d;}}chapterLinks.forEach(a=>{if(a.hash==='#'+current.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});document.querySelector('.topbar').classList.toggle('light',!current.classList.contains('dark'));}
function scheduleScene(){if(!raf)raf=requestAnimationFrame(updateScene);}
window.addEventListener('scroll',scheduleScene,{passive:true});window.addEventListener('resize',scheduleScene);window.addEventListener('pageshow',scheduleScene);
if(!location.hash || location.hash==='#welcome'){if('scrollRestoration' in history)history.scrollRestoration='manual';window.scrollTo({top:0,behavior:'instant'});showIntro();}else updateScene();
$('replay').addEventListener('click',e=>{e.preventDefault();if(intro.open)return;setSound(false);scenes.forEach(s=>s.classList.remove('active'));try{history.replaceState(null,'',location.href.split('#')[0]);}catch(_){};window.scrollTo({top:0,behavior:'instant'});showIntro();});
updateScene();
// Countdown: fixed instant, independent of visitor timezone.
const cairoDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit'
});
let timer;
function tick() {
  const remaining = Math.ceil((+start - Date.now()) / 1000);
  if (remaining <= 0) {
    const eventToday = cairoDay.format(new Date()) === cairoDay.format(start);
    $('countdown').hidden = true;
    $('countdown-done').hidden = false;
    $('count-title').textContent = eventToday ? 'يوم فرحتنا' : 'تاريخ فرحتنا';
    $('countdown-done').textContent = eventToday ? 'اليوم يوم فرحتنا 🤍' : 'جمعنا الحب في هذا اليوم 🤍';
    clearInterval(timer);
    return;
  }
  const values = {
    days: Math.floor(remaining / 86400),
    hours: Math.floor(remaining / 3600) % 24,
    minutes: Math.floor(remaining / 60) % 60,
    seconds: remaining % 60
  };
  Object.entries(values).forEach(([id, value]) => {
    const text = String(value);
    if ($(id).textContent !== text) $(id).textContent = text;
  });
}
timer = setInterval(tick, 1000);
tick();
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
const compact=d=>d.toISOString().replace(/[-:]|\.\d{3}/g,'');
const gcal=new URL('https://calendar.google.com/calendar/render');Object.entries({action:'TEMPLATE',text:eventTitle,dates:`${compact(start)}/${compact(end)}`,ctz:'Africa/Cairo',location:CONFIG.venue||CONFIG.mapUrl,details:`اللوكيشن: ${CONFIG.mapUrl}`}).forEach(([k,v])=>gcal.searchParams.set(k,v));$('calendar').href=gcal.href;
function escIcs(s){return String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
$('ics').addEventListener('click',()=>{const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ahmed Eman//Wedding Invitation//AR','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:ahmed-eman-20260401T170000Z@wedding.invitation',`DTSTAMP:${compact(new Date())}`,`DTSTART:${compact(start)}`,`DTEND:${compact(end)}`,`SUMMARY:${escIcs(eventTitle)}`,`LOCATION:${escIcs(CONFIG.venue||CONFIG.mapUrl)}`,`DESCRIPTION:${escIcs('اللوكيشن: '+CONFIG.mapUrl)}`,'END:VEVENT','END:VCALENDAR',''].join('\r\n');const url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Ahmed-Eman-Wedding.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);});
function shareUrl(){if(CONFIG.publicUrl)return CONFIG.publicUrl;if(location.protocol==='https:'||location.protocol==='http:'){const u=new URL(location.href);if(!['localhost','127.0.0.1','[::1]'].includes(u.hostname)){u.hash='';return u.href;}}return '';}
const message='بكل الحب ندعوكم لحضور حفل زفاف أحمد وإيمان 🤍\nالأربعاء 1 أبريل 2026، الساعة 7 مساءً بتوقيت القاهرة.';
function shareText(){return `${message}\n${shareUrl()||'اللوكيشن: '+CONFIG.mapUrl}`;}
$('whatsapp').addEventListener('click',()=>window.open('https://wa.me/?text='+encodeURIComponent(shareText()),'_blank','noopener,noreferrer'));
$('share').addEventListener('click',async()=>{const url=shareUrl();const text=shareText();if(navigator.share){try{await navigator.share({title:eventTitle,text:message,...(url?{url}:{text})});return;}catch(e){if(e.name==='AbortError')return;}}try{await navigator.clipboard.writeText(url||text);toast(url?'تم نسخ رابط الدعوة':'تم نسخ تفاصيل الدعوة واللوكيشن');}catch(e){window.prompt('انسخ الدعوة من هنا',url||text);}});

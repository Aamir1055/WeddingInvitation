// Confirmed details supplied by the family.
const wedding = { groom: 'Samarth', bride: 'Apurva', date: '2027-02-10T08:30:00+05:30', endDate: '2027-02-10T23:00:00+05:30', timeZone: 'Asia/Kolkata', venue: 'Korakendra Ground No. 2', address: 'Borivali (West), Mumbai - 400092' };
const $ = id => document.getElementById(id);
document.querySelectorAll('[data-groom]').forEach(el => el.textContent = wedding.groom);
document.querySelectorAll('[data-bride]').forEach(el => el.textContent = wedding.bride);
document.title = `${wedding.groom} & ${wedding.bride} · Wedding Invitation`;
const date = new Date(wedding.date);
const fmt = options => new Intl.DateTimeFormat('en-GB', { timeZone: wedding.timeZone, ...options }).format(date);
$('weekday').textContent = fmt({ weekday: 'long' }).toUpperCase();
$('day').textContent = fmt({ day: 'numeric' });
$('month').textContent = fmt({ month: 'long', year: 'numeric' }).toUpperCase();
const time = fmt({ hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
const endTime = new Intl.DateTimeFormat('en-GB', { timeZone: wedding.timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(wedding.endDate)).toUpperCase();
$('time').textContent = `${time} onwards`;
const video = $('opening'); let opened = false, openingTimer, videoFailed = false;
function showNames() { $('couple').classList.add('visible'); $('couple').setAttribute('aria-hidden', 'false'); $('scroll').hidden = false; }
function useOpeningFallback() {
  videoFailed = true;
  clearTimeout(openingTimer);
  video.classList.remove('has-frame');
  video.pause();
  if (opened) showNames();
}
// Keep the floral background visible until playback has actually advanced.
video.addEventListener('timeupdate', () => {
  if (!videoFailed && video.currentTime > 0) video.classList.add('has-frame');
});
$('open').addEventListener('click', () => {
  if (opened) return; opened = true;
  $('open').classList.add('opened'); $('open').disabled = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || videoFailed || video.error) { useOpeningFallback(); return; }
  // Start the escape timer before play(): its promise can remain pending.
  openingTimer = setTimeout(() => {
    if (video.currentTime === 0 || video.readyState < 2) useOpeningFallback();
    else showNames();
  }, 6000);
  video.muted = true;
  try {
    const playback = video.play();
    if (playback) playback.catch(useOpeningFallback);
  } catch { useOpeningFallback(); }
});
video.addEventListener('ended', () => { clearTimeout(openingTimer); showNames(); });
video.addEventListener('error', useOpeningFallback);
if (video.error) useOpeningFallback();
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
function tick() { let remaining = Math.max(0, date.getTime() - Date.now()); const values = [Math.floor(remaining / 86400000), Math.floor(remaining / 3600000) % 24, Math.floor(remaining / 60000) % 60, Math.floor(remaining / 1000) % 60]; ['days','hours','minutes','seconds'].forEach((id,i) => $(id).textContent = String(values[i]).padStart(2,'0')); if (!remaining) $('countdown-caption').textContent = 'The celebration has begun'; }
tick(); setInterval(tick, 1000);
const canvas = $('scratch-canvas'), ctx = canvas.getContext('2d'); let scratching = false, revealed = false, lastPoint;
function paintScratch() { if (revealed) return; const box = canvas.getBoundingClientRect(), ratio = devicePixelRatio || 1; canvas.width = Math.round(box.width * ratio); canvas.height = Math.round(box.height * ratio); ctx.setTransform(ratio,0,0,ratio,0,0); ctx.globalCompositeOperation = 'source-over'; const gradient = ctx.createLinearGradient(0,0,box.width,box.height); gradient.addColorStop(0,'#c5cca8');gradient.addColorStop(.5,'#e4e6cd');gradient.addColorStop(1,'#a3b08c');ctx.fillStyle=gradient;ctx.fillRect(0,0,box.width,box.height);ctx.strokeStyle='#6b7d5560';ctx.strokeRect(10,10,box.width-20,box.height-20); }
function revealDate() { if(revealed) return; revealed=true; $('scratch').classList.add('revealed'); $('reveal-date').disabled=true; $('status').textContent=`Save the date: ${fmt({day:'numeric',month:'long',year:'numeric'})}`;setTimeout(()=>$('status').textContent='',3500); }
function scratch(e) { const box=canvas.getBoundingClientRect(), point={x:e.clientX-box.left,y:e.clientY-box.top};ctx.globalCompositeOperation='destination-out';ctx.lineWidth=48;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(lastPoint?.x??point.x,lastPoint?.y??point.y);ctx.lineTo(point.x,point.y);ctx.stroke();lastPoint=point; }
canvas.addEventListener('pointerdown',e=>{scratching=true;lastPoint=null;canvas.setPointerCapture(e.pointerId);scratch(e);$('reveal-date').style.opacity='0';});
canvas.addEventListener('pointermove',e=>{if(scratching)scratch(e);});
canvas.addEventListener('pointerup',()=>{scratching=false;lastPoint=null;const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0,total=0;for(let i=3;i<pixels.length;i+=64){total++;if(pixels[i]<128)clear++;}if(clear/total>.3)revealDate();});
canvas.addEventListener('pointercancel',()=>{scratching=false;lastPoint=null;});
$('reveal-date').addEventListener('click',revealDate);
canvas.addEventListener('click',e=>{if(e.detail===1 && !revealed && lastPoint===null) revealDate();});
new ResizeObserver(paintScratch).observe($('scratch'));
$('calendar').addEventListener('click',()=>{const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z/,'Z');const escape=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');const text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding Invitation//EN','BEGIN:VEVENT',`UID:${stamp(date)}-wedding@invitation.local`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${stamp(date)}`,`DTEND:${stamp(new Date(wedding.endDate))}`,`SUMMARY:${escape(wedding.groom+' & '+wedding.bride+' Wedding')}`,`LOCATION:${escape(wedding.venue+', '+wedding.address)}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');const url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Samarth-and-Apurva-Wedding.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
// Background song (assets/music.mp3), looped. Browsers only allow sound after the guest's first tap, so it starts then.
const song = new Audio(new URL('assets/music.mp3?v=1', document.currentScript?.src || location.href).href); song.loop = true; song.preload = 'auto'; song.volume = 0.7;
let playing = false;
function setMusicUI(on){ playing=on; const b=$('music'); b.setAttribute('aria-pressed',String(on)); b.setAttribute('aria-label',on?'Pause background music':'Play background music'); b.title=on?'Pause background music':'Play background music'; }
async function startSong(){ try{ await song.play(); setMusicUI(true); }catch{ setMusicUI(false); } }
$('music').addEventListener('click',()=>{ removeAuto(); if(playing){ song.pause(); setMusicUI(false); } else startSong(); });
function autoStartMusic(e){ if(e && e.target && e.target.closest && e.target.closest('#music')) return; removeAuto(); if(!playing) startSong(); }
function removeAuto(){ ['pointerdown','keydown','touchstart'].forEach(t=>document.removeEventListener(t,autoStartMusic,true)); }
['pointerdown','keydown','touchstart'].forEach(t=>document.addEventListener(t,autoStartMusic,true));
startSong();

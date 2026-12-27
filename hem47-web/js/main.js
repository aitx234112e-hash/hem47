{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const f=(p,a,b)=>Array.from({length:b-a+1},(_,i)=>'img/'+p+String(a+i).padStart(2,'0')+'.png');
/* run cb(true/false) as el enters/leaves the screen, so offscreen sprites stop swapping frames */
const onScreen=(el,cb)=>new IntersectionObserver(e=>cb(e[e.length-1].isIntersecting),{rootMargin:'80px'}).observe(el);
const idle=cb=>(window.requestIdleCallback?requestIdleCallback(cb,{timeout:2500}):setTimeout(cb,600));
const preload=list=>idle(()=>list.forEach(src=>{new Image().src=src}));
/* toast: one shared status message */
const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');document.body.appendChild(toast);let toastT;
const say=m=>{toast.textContent=m;toast.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('on'),2600)};

/* ===== CÔNG TẮC ĐĂNG KÝ =====
   Để trống: trang ở trạng thái "Sắp mở đăng ký" (không tuyển người).
   Chỉ điền SAU KHI hồ sơ đạo đức được chấp thuận: đường dẫn https:// tới trang đăng ký chính thức
   (kèm khảo sát trước game, cùng tên miền với game; không dùng Gmail hay Google Form).
   Khi điền, mọi phần tử có data-reg-open trong index.html đổi sang chữ "đang mở", và phần tử có data-reg-link
   thành nút dẫn tới trang đăng ký. Nhớ cập nhật thêm dòng "Tổng thời gian" trong tờ thông báo theo số đo thí điểm. */
const REG_URL='';
if(/^https:\/\//.test(REG_URL)){
 document.querySelectorAll('[data-reg-open]').forEach(el=>{el.textContent=el.dataset.regOpen});
 document.querySelectorAll('[data-reg-link]').forEach(el=>{
  let a=el;
  if(el.tagName!=='A'){a=document.createElement('a');a.className=el.className;a.textContent=el.textContent;el.replaceWith(a)}
  a.classList.remove('is-soon');a.removeAttribute('aria-disabled');a.href=REG_URL});
}

/* hero: parallax layers moved with transform; walk frames preloaded and stepped by distance */
const scene=document.getElementById('scene'),walker=scene.querySelector('.walker');
const layers=[...scene.querySelectorAll('.layer')].map(el=>({el,s:+el.dataset.s,w:+el.dataset.w,tile:1}));
let k=1;
/* neighbours standing along the walkway, riding the mid layer (x in art pixels within its 640 tile) */
const NPC=[[78,f('char_tam_fan_',1,4)],[244,f('char_mai_camera_',1,4)],[332,f('char_nam_idle_',1,2)],[452,f('char_tuan_misc_talk_',1,2)],[588,f('char_xanh_phone_',1,2)]];
NPC.forEach(([,fr])=>fr.forEach(src=>{new Image().src=src}));
const mid=layers[2];let npcs=[];
const fit=()=>{k=scene.clientHeight/180;scene.style.setProperty('--k',k);
 for(const L of layers){L.tile=L.w*k;L.el.style.width=(Math.ceil(scene.clientWidth/L.tile)+1)*L.tile+'px'}
 const copies=Math.ceil(scene.clientWidth/mid.tile)+1;
 if(npcs.length!==copies*NPC.length){mid.el.replaceChildren();npcs=[];
  for(let c=0;c<copies;c++)for(const [ax,fr] of NPC){const img=new Image();img.className='npc';img.alt='';img.src=fr[0];mid.el.appendChild(img);npcs.push({img,ax,fr,c})}}
 for(const n of npcs)n.img.style.left=(n.c*mid.w+n.ax)*k+'px'};
const ro=new ResizeObserver(fit);ro.observe(scene);fit();
const frames=(reduce?['img/char_player_f_idle_01.png']:f('char_player_f_walk_',1,8)).map((src,i)=>{
 const im=new Image();im.src=src;im.alt='';im.className='me';im.style.visibility=i?'hidden':'visible';walker.appendChild(im);return im});
const dpr=devicePixelRatio||1,snap=v=>Math.round(v*dpr)/dpr;
let x=0,last=0,cur=0,vis=true,nAcc=0,nI=0;
const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting;last=0});io.observe(scene);
const tick=t=>{
 if(vis){const dt=last?Math.min(40,t-last):0;last=t;x+=dt*0.028*k;
  for(const L of layers)L.el.style.transform=`translate3d(${-snap((x*L.s)%L.tile)}px,0,0)`;
  const n=Math.floor(x*0.55/k/1.7)%8;
  if(n!==cur){frames[cur].style.visibility='hidden';frames[n].style.visibility='visible';cur=n}
  life(dt,t);
  nAcc+=dt;if(nAcc>380){nAcc=0;nI++;for(const o of npcs)o.img.src=o.fr[nI%o.fr.length]}}
 requestAnimationFrame(tick)};
if(!reduce)requestAnimationFrame(tick);

/* ending: sunset layers share the hero's scaled, snapped parallax movement */
const endScene=document.querySelector('.end-scene');
const endLayers=[...endScene.querySelectorAll('.layer')].map(el=>({el,s:+el.dataset.s,w:+el.dataset.w,tile:1}));
let endK=1,endX=0,endLast=0,endVisible=false;
const fitEnd=()=>{endK=endScene.clientHeight/180;
 for(const L of endLayers){L.tile=L.w*endK;L.el.style.width=(Math.ceil(endScene.clientWidth/L.tile)+1)*L.tile+'px'}};
const endResize=new ResizeObserver(fitEnd);endResize.observe(endScene);fitEnd();
const endObserver=new IntersectionObserver(entries=>{endVisible=entries[0].isIntersecting;endLast=0});
endObserver.observe(endScene);
const tickEnd=t=>{if(endVisible){const dt=endLast?Math.min(40,t-endLast):0;endLast=t;endX+=dt*0.028*endK;
 for(const L of endLayers)L.el.style.transform=`translate3d(${-snap((endX*L.s)%L.tile)}px,0,0)`}
 requestAnimationFrame(tickEnd)};
if(!reduce)requestAnimationFrame(tickEnd);

/* alley life ---------------------------------------------------------- */
/* the cat walks behind the player, stepping with the same distance */
const catEl=document.getElementById('cat'),catFr=f('char_cat_calico_walk_',1,4).map((src,i)=>{const im=new Image();im.src=src;im.alt='';im.style.visibility=i?'hidden':'visible';catEl.insertBefore(im,catEl.firstChild);return im});
const tim=catEl.querySelector('.tim');let catCur=0,timAcc=0;
function life(dt,t){
 const c=Math.floor(x*0.55/k/2.2)%4;
 if(c!==catCur){catFr[catCur].style.visibility='hidden';catFr[c].style.visibility='visible';catCur=c}
 timAcc+=dt;if(timAcc>9000){timAcc=0;tim.classList.remove('on');void tim.offsetWidth;tim.classList.add('on')}
}

/* the alley's own sound, nothing made up: a soft street hush, looped (audio/hem-nen.mp3: only the street noise between the vendors' calls),
   and now and then one everyday sound from a group below, never the same file twice running.
   To add sounds: put audio/<group>-1.mp3, <group>-2.mp3 ... in audio/ and add the group here
   (n = how many files; a group with one file never plays twice in a row;
     often = how often next to the others, vol = loudness, pan = how far left/right it may sit) */
const SOUNDS={
 rao: {n:7,often:3,vol:.8,pan:.7},   /* vendors calling: bánh mì, hột vịt lộn, ve chai, mài dao kéo... */
 xe:  {n:1,often:.6,vol:.6,pan:.8}    /* a motorbike ticking over nearby */
};
const sfx=(()=>{let ctx=null,master=null,on=false;
 const BED=.8,GROUPS=Object.keys(SOUNDS);
 let bed=null,timer=null,lastGroup='',lastFile={};
 const cache={};
 const decode=a=>new Promise((ok,no)=>ctx.decodeAudioData(a,ok,no));
 const get=name=>cache[name]||(cache[name]=fetch('audio/'+name+'.mp3').then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()}).then(decode)
   .catch(e=>{delete cache[name];throw e}));
 /* mp3 adds a little silence at both ends: loop only the part with sound in it */
 const edges=b=>{const d=b.getChannelData(0),q=.0005;let a=0,z=d.length-1;while(a<z&&Math.abs(d[a])<q)a++;while(z>a&&Math.abs(d[z])<q)z--;return[a/b.sampleRate,(z+1)/b.sampleRate]};
 const startBed=b=>{if(bed)return;const[a,z]=edges(b),s=ctx.createBufferSource(),g=ctx.createGain();
  s.buffer=b;s.loop=true;s.loopStart=a;s.loopEnd=z;g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(BED,ctx.currentTime+1.5);
  s.connect(g).connect(master);s.start(ctx.currentTime,a+Math.random()*(z-a));bed=s};
 const play=(b,vol,pan)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=vol*(.75+Math.random()*.35);
  let out=g;if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=(Math.random()*2-1)*pan;g.connect(p);out=p}
  s.connect(g);out.connect(master);s.start(ctx.currentTime+.05)};
 const pick=()=>{const gs=GROUPS.filter(g=>g!==lastGroup||SOUNDS[g].n>1);
  let r=Math.random()*gs.reduce((t,g)=>t+(SOUNDS[g].often||1),0),g=gs[0];for(g of gs)if((r-=SOUNDS[g].often||1)<0)break;const o=SOUNDS[g];
  let i;do i=1+Math.floor(Math.random()*o.n);while(o.n>1&&i===lastFile[g]);lastGroup=g;lastFile[g]=i;return[g+'-'+i,o]};
 const next=first=>{clearTimeout(timer);timer=setTimeout(()=>{if(!on)return;const[name,o]=pick();
   get(name).then(b=>{if(on)play(b,o.vol,o.pan)},()=>{}).then(()=>next())},(first?2500:7000)+Math.random()*(first?2500:8000))};
 return{
  start(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;
    /* a gentle limiter so a loud sound over the street never clips */
    const lim=ctx.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.25;
    master.connect(lim).connect(ctx.destination)}
   ctx.resume();on=true;
   get('hem-nen').then(b=>{if(on)startBed(b)},()=>{});next(true);
   master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(.9,ctx.currentTime+.6)},
  stop(){on=false;clearTimeout(timer);if(ctx){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+.3);setTimeout(()=>{if(!on)ctx.suspend()},350)}}}})();
const snd=document.getElementById('snd'),sndLb=snd.querySelector('.lb');
snd.addEventListener('click',()=>{const on=snd.getAttribute('aria-pressed')!=='true';snd.setAttribute('aria-pressed',on);sndLb.textContent=on?'Tắt tiếng hẻm':'Bật tiếng hẻm';on?sfx.start():sfx.stop()});
if(reduce){catFr[0].style.visibility='visible'}


/* the street: one house per neighbour; bubble lines are sample dialogue */
const P=[
 ['player','Bạn','Nhân vật chính','pink_plain','paving_01','Đi rồi chắc nhớ hẻm lắm...','Sắp rời Hẻm 47, kéo theo chiếc vali hồng và cả đống lời tạm biệt chưa kịp nói.',['face_buon_01','face_buon_01','face_buon_01','photo_stand_02','face_vui_01','face_vui_01','face_vui_02','face_vui_02','photo_wave_02','photo_wave_03','photo_wave_02','photo_wave_03'].map(x=>`img/char_player_f_${x}.png`)],
 ['mai','Chị Mai','Nhiếp ảnh gia','turquoise_moss','paving_02','Đứng yên, chị chụp một tấm!','Chị Mai luôn sẵn sàng lưu lại những khoảnh khắc đáng nhớ của xóm.',f('char_mai_idle_',1,4)],
 ['nam','Bà Năm','Người hàng xóm thân tình','cream_peeling','paving_01','Ăn chén chè đi con, bà mời.','Bà Năm chào đón mọi người bằng sự quan tâm và chén chè ấm tình.',f('char_nam_idle_',1,2)],
 ['tam','Bác Tám','Người kể chuyện','blue_peeling','paving_02','Hồi đó, cái hẻm này...','Bác Tám nhớ nhiều chuyện cũ và luôn có chuyện để kể về con hẻm.',f('char_tam_fan_',1,4)],
 ['tuan','Tuấn','Hàng xóm nhiệt tình','grey_moss','paving_01','Cần gì cứ gọi Tuấn!','Tuấn sẵn lòng giúp đỡ những người hàng xóm quanh mình.',f('char_tuan_misc_talk_',1,2)],
 ['xanh','Anh áo xanh','Người tìm nhà số 47','turquoise_peeling','paving_02','Cho hỏi... nhà số 47?','Anh áo xanh đang tìm nhà số 47 và có vẻ còn nhiều điều muốn hỏi.',f('char_xanh_idle_',1,2)]
];
const assetUrl=path=>new URL(path,document.baseURI).href;
document.getElementById('street').innerHTML=P.map(([id,name,role,wall,floor,line,detail,fr])=>`<article class="house-card" id="h-${id}">
 <div class="house" style="background-image:url(img/env_wall_${wall}_18x18.png);--floor:url(${assetUrl('img/env_ground_'+floor+'_18x18.png')})">
  <div class="bubble">${line}</div><img alt="${name}, nhân vật chibi" src="${fr[0]}"><span class="name">${name}</span>
 </div>
 <p class="character-role">${role}</p>
 <button class="house-toggle" type="button" aria-expanded="false" aria-controls="story-${id}">Xem câu chuyện</button>
 <p class="character-detail" id="story-${id}" hidden>${detail}</p>
</article>`).join('');
const st=P.map(c=>({img:document.querySelector('#h-'+c[0]+' img'),fr:c[7],i:0}));
preload(st.flatMap(s=>s.fr));
const place=()=>{for(const s of st){const h=s.img.clientHeight||145;s.img.style.left=`calc(50% - ${h*9.5/29}px)`}};
place();addEventListener('resize',place);
let streetVis=false;onScreen(document.getElementById('street'),v=>{streetVis=v});
if(!reduce)setInterval(()=>{if(!streetVis)return;for(const s of st){s.i=(s.i+1)%s.fr.length;s.img.src=s.fr[s.i]}},380);
document.querySelectorAll('.house-card').forEach(card=>{const button=card.querySelector('.house-toggle');
 const toggle=()=>{const detail=document.getElementById(button.getAttribute('aria-controls')),expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));button.textContent=expanded?'Xem câu chuyện':'Thu gọn';detail.hidden=expanded};
 button.addEventListener('click',toggle);card.querySelector('.house').addEventListener('click',()=>button.click())
});

/* the little walker under the big line */
{
 const runner=document.querySelector('.shout .runner'),im=document.getElementById('runner'),road=runner.parentElement;
 const walk=f('char_player_f_walk_',1,8),wave=['img/char_player_f_photo_wave_02.png','img/char_player_f_photo_wave_03.png'];
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let roadVis=false,wake=null;
 onScreen(road,v=>{roadVis=v;if(v&&wake){wake();wake=null}});
 const visible=()=>roadVis?Promise.resolve():new Promise(r=>{wake=r});
 preload(wave);
 /* transform-only movement: runs on the compositor, no layout per frame */
 const move=async(from,to,duration)=>{
  let frame=0;im.src=walk[frame];
  const timer=setInterval(()=>{frame=(frame+1)%walk.length;im.src=walk[frame]},110);
  const animation=runner.animate([{transform:`translate3d(${from}px,0,0)`},{transform:`translate3d(${to}px,0,0)`}],{duration,easing:'linear',fill:'forwards'});
  try{await animation.finished}finally{clearInterval(timer)}
  runner.style.transform=`translate3d(${to}px,0,0)`;animation.cancel();im.src=walk[0]
 };
 const greet=async()=>{
  for(let i=0;i<6;i++){im.src=wave[i%wave.length];await wait(240)}
  im.src=walk[0]
 };
 const loop=async()=>{
  while(true){
   await visible();
   const W=road.clientWidth,mid=W/2-40,duration=Math.max(1800,(W/2+40)*1000/180);
   await move(-90,mid,duration);
   await greet();
   await move(mid,W+90,duration);
   runner.style.transform='translate3d(-90px,0,0)'
  }
 };
 if(reduce){runner.style.left='calc(50% - 40px)';runner.style.transform='none';im.src=wave[0]}
 else void loop()
}

/* flyer: Bác Tám fans himself beside it (registration is closed until the ethics approval; no email sign-up) */
{const w=document.getElementById('waver');let j=0,wVis=false;onScreen(w,v=>{wVis=v});
 if(!reduce)setInterval(()=>{if(!wVis)return;j=(j+1)%4;w.src=`img/char_tam_misc_fanwave_0${1+j}.png`},260)}

/* contact ticker: one unit, repeated twice for a seamless loop */
const mail='hem47game@gmail.com',faces=['char_mai_idle_01','char_tam_fan_01','char_nam_idle_01','char_tuan_misc_talk_01','char_xanh_idle_01','char_player_f_idle_01'];
const unit=faces.map((c,i)=>(i%2?`<a class="mail" href="mailto:${mail}">${mail}</a>`:`<span class="t">Hẻm 47 »</span>`)+`<img src="img/${c}.png" alt="">`).join('');
document.getElementById('track').innerHTML=`<div class="unit">${unit}</div><div class="unit" aria-hidden="true">${unit.replaceAll('<a ','<a tabindex="-1" ')}</div>`;

/* cast row on the game card */
document.getElementById('cast').innerHTML=['char_player_f_face_vui_01','char_mai_idle_01','char_nam_idle_01','char_tam_fan_01','char_tuan_misc_talk_01','char_xanh_idle_01'].map(c=>`<img src="img/${c}.png" alt="">`).join('');

/* credits: one name plate per member; clicking a plate opens that member's resident card (#resident). Edit the team here only.
   Roles and tags come from the task assignments in Ke-hoach-thuc-hien-NCKH (tabs Hướng dẫn and Kế hoạch), worded for a CV, four tags each
   (two rows of two on the card), and kept spoiler-free (no detail that gives away the research topic).
   links.portfolio / links.cv: full https:// URLs; an empty one shows a greyed "sắp có" button instead.
   TODO(nhóm): line (câu tự giới thiệu), fav (món đồ yêu thích trong hẻm) and photo
   (chân dung pixel, ví dụ 'img/crew/quyen.png') are placeholders until each member sends theirs. Empty tags/fav/photo are hidden. */
const TEAM=[
 {name:'Ho Ngoc Xuan Quyen',mono:'XQ',tint:'#d9a3a0',role:'Nhóm trưởng · Nghiên cứu',tags:['Quản lý dự án','Phương pháp & thống kê','Bảng hỏi & khảo sát','Biên tập kịch bản'],line:'Chào hàng xóm! Ghé nhà mình chơi một lát nha.',fav:'',links:{portfolio:'',cv:''}},
 {name:'Tran Xuan Ai',mono:'XA',tint:'#8fc4bd',role:'Nghiên cứu · Art & Web',tags:['Tổng quan tài liệu','Dịch thang đo','Pixel art & asset','Landing page'],line:'Ủa ghé chơi hả? Vô đây ngồi uống ly trà đá đã.',fav:'',links:{portfolio:'',cv:''}},
 {name:'Duong Dao Minh Duc',mono:'MĐ',tint:'#e3cfa5',role:'Máy chủ và dữ liệu',tags:['Máy chủ & API','Trang khảo sát','Quản lý dữ liệu','Lưu trữ & bảo mật'],line:'Nhà mình nhỏ thôi mà lúc nào cũng mở cửa nha.',fav:'',links:{portfolio:'',cv:''}},
 {name:'Bui Huu Duc Huy',mono:'ĐH',tint:'#8fa6c7',role:'Lập trình game',tags:['Unity & C#','Gameplay & hệ thống thoại','Đồ họa & âm thanh','Bản dựng Web'],line:'Đi ngang thì gõ cửa nha, mình ở nhà suốt.',fav:'',links:{portfolio:'',cv:''}},
 // supervisor: details from the faculty profile; the plate outside keeps the short form
 {name:'Nguyễn Quang Phúc',title:'NCS. ThS.',plate:'M.A. Nguyen Quang Phuc',mentor:true,mono:'QP',tint:'#b3aea8',
  role:'Giảng viên hướng dẫn',tags:[],
  facts:[['Chức vụ','Giảng viên Bộ môn Hệ thống thông tin quản lý'],['Học vị','NCS. Thạc sĩ (Khoa học máy tính)']],
  research:['Khai phá dữ liệu, phân tích mạng xã hội, phân tích dữ liệu kinh doanh hỗ trợ ra quyết định.',
   'Phát triển hệ thống kinh doanh thương mại điện tử, hệ thống đa nền tảng (desktop, website, mobile).',
   'Trí tuệ nhân tạo, thị giác máy tính, dữ liệu lớn.'],
  line:'',fav:'',links:{email:'phucnq@uel.edu.vn'}},
];
const fullName=m=>(m.title?m.title+' ':'')+m.name;
const crew=document.getElementById('crew');
crew.innerHTML=TEAM.map((m,i)=>`<button class="plate" type="button" data-i="${i}" aria-haspopup="dialog">${m.plate||fullName(m)}</button>`).join('');
{
 const dlg=document.getElementById('resident'),$=id=>document.getElementById(id);
 const lineEl=$('resident-line'),stamp=$('resident-stamp');
 let cur=0,typer=0,lastPlate=null;
 const finishLine=()=>{clearInterval(typer);typer=0;lineEl.textContent=TEAM[cur].line};
 const show=i=>{
  cur=(i+TEAM.length)%TEAM.length;const m=TEAM[cur];
  dlg.classList.toggle('is-mentor',!!m.mentor);
$('resident-name').textContent=fullName(m);$('resident-role').textContent=m.role;
  $('resident-photo').style.setProperty('--tint',m.tint);
  $('resident-photo').innerHTML=m.photo?`<img class="px" src="${m.photo}" alt="Chân dung ${m.name}">`:`<span class="res-mono" aria-hidden="true">${m.mono}</span>`;
  $('resident-tags').innerHTML=m.tags.map(t=>`<li>${t}</li>`).join('');$('resident-tags').hidden=!m.tags.length;
  // optional detail rows (Chức vụ, Học vị…) and a numbered research list, used on the supervisor's card
  $('resident-facts').innerHTML=(m.facts||[]).map(([k,v])=>`<div><dt class="res-label">${k}</dt><dd>${v}</dd></div>`).join('');$('resident-facts').hidden=!(m.facts||[]).length;
  $('resident-research').innerHTML=m.research?`<p class="res-label">Hướng nghiên cứu</p><ol>${m.research.map(r=>`<li>${r}</li>`).join('')}</ol>`:'';$('resident-research').hidden=!m.research;
  $('resident-fav').textContent=m.fav?'Món đồ yêu thích trong hẻm: '+m.fav:'';$('resident-fav').hidden=!m.fav;
  $('resident-say-name').textContent=m.name.split(' ').slice(-2).join(' ');
  // link buttons under the portrait, one per key in m.links: portfolio/CV open in a new tab, email opens
  // the mail app; a key that is still empty shows a greyed "sắp có" button
  const LINK={portfolio:['Xem ','Portfolio'],cv:['Xem ','CV'],email:['Gửi ','email']};
  const linkHtml=([k,url])=>{const t=`<span class="res-xem">${LINK[k][0]}</span>${LINK[k][1]}`;
   if(!url)return `<span class="res-link res-${k} is-soon" aria-disabled="true">${t}<small>sắp có</small></span>`;
   return k==='email'?`<a class="res-link res-${k}" href="mailto:${url}">${t}<span class="sr-only"> cho ${m.name} (${url})</span></a>`
    :`<a class="res-link res-${k}" href="${url}" target="_blank" rel="noopener noreferrer">${t}<span class="sr-only"> của ${m.name} (mở tab mới)</span></a>`};
  const links=Object.entries(m.links||{});
  $('resident-side-links').innerHTML=links.map(linkHtml).join('');$('resident-side-links').hidden=!links.length;
  $('resident-say').hidden=!m.line;$('resident-line-sr').textContent=m.line;$('resident-count').textContent=`${cur+1} / ${TEAM.length}`;
  // the greeting types itself out like an in-game dialogue box (instantly with reduced motion)
  clearInterval(typer);lineEl.textContent='';
  if(reduce)lineEl.textContent=m.line;
  else{let n=0;typer=setInterval(()=>{lineEl.textContent=m.line.slice(0,++n);if(n>=m.line.length){clearInterval(typer);typer=0}},32)}
  // the stamp thumps down again on every card
  stamp.classList.remove('thump');void stamp.offsetWidth;stamp.classList.add('thump');
 };
 crew.addEventListener('click',e=>{const h=e.target.closest('.plate');if(!h)return;lastPlate=h;show(+h.dataset.i);dlg.showModal()});
 $('resident-prev').addEventListener('click',()=>show(cur-1));
 $('resident-next').addEventListener('click',()=>show(cur+1));
 $('resident-close').addEventListener('click',()=>dlg.close());
 $('resident-say').addEventListener('click',finishLine);
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
 dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1)}else if(e.key==='ArrowRight'){e.preventDefault();show(cur+1)}});
 dlg.addEventListener('close',()=>{finishLine();if(lastPlate){lastPlate.focus();lastPlate=null}});
}

const revealTargets=document.querySelectorAll('.band .tag,.topic,.dlg,.feat,.card2,.team,.house-card,.wallx,.shout .row,.end .box');
if(!reduce&&'IntersectionObserver'in window){
 document.documentElement.classList.add('reveal-ready');
 const revealObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){
  entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)
 }},{threshold:.08,rootMargin:'0px 0px -24px 0px'});
 revealTargets.forEach(target=>{target.dataset.reveal='';revealObserver.observe(target)})
}
// Bối cảnh: the alley cat strolls along the top of the alley wall, now and then stops to sit or curl up for a nap,
// and leaves dusty paw prints on the ledge that fade the further behind they fall. Once a lap it may stop at a pot,
// eye it, nudge it until it wobbles off the ledge and smashes at the foot of the wall, then watch and walk on.
// Runs only while the wall is on screen; every pot is back in place when the cat starts a new lap.
const bcRoad=document.querySelector('.bc-road');
if(bcRoad){
 const NS='http://www.w3.org/2000/svg';
 // sheet rows: sit (look, blink, tail flick, yawn), walk, lie (awake, asleep, breathing), paw swipe
 const POSE={sit:{row:0,frames:[0,0,1,0,2,0,0,3],step:.45,dx:2},walk:{row:1,frames:[0,1,2,3],step:.16,dx:0},lie:{row:2,frames:[0,1,2,1,2,1,2,1],step:.7,dx:0},paw:{row:3,frames:[0,1,2,1],step:.2,dx:0}};
 const SPEED=13,PRINT_GAP=5,FADE=90,rnd=(a,b)=>a+Math.random()*(b-a);
 const cats=[...bcRoad.querySelectorAll('svg.bc-wind')].map(svg=>{
  const path=svg.querySelector('.bc-path'),cat=svg.querySelector('.bc-cat'),sprite=cat.querySelector('svg'),prints=svg.querySelector('.bc-prints');
  const pots=[...svg.querySelectorAll('.bc-pot')].map(g=>({g,sp:g.querySelector('svg'),x:+g.dataset.x,kind:+g.dataset.kind}));
  return {svg,path,cat,sprite,prints,pots,sitDx:+(cat.dataset.sitdx??2),ledge:+svg.dataset.ledge,ground:+svg.dataset.ground,len:path.getTotalLength(),W:svg.viewBox.baseVal.width};
 });
 const setPose=(c,pose,t)=>{const P=POSE[pose],f=P.frames[Math.floor(t/P.step)%P.frames.length];c.sprite.setAttribute('viewBox',`${f*20} ${P.row*18} 20 18`);c.sprite.setAttribute('x',-10+(pose==='sit'?c.sitDx:P.dx))};
 const place=(c,d)=>{const p=c.path.getPointAtLength(Math.max(0,Math.min(c.len,d)));c.cat.setAttribute('transform',`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);return p};
 const potAt=(p,x,y,a)=>p.g.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)})`);
 const reset=c=>{c.d=0;c.t=0;c.plan=[];c.next=PRINT_GAP;c.foot=0;c.prints.replaceChildren();c.walkFor=rnd(3,7);
  c.pots.forEach(p=>{p.state='idle';p.t=0;p.y=0;p.v=0;p.a=0;p.dx=0;p.sp.setAttribute('viewBox',`${p.kind*14} 0 14 14`);potAt(p,p.x,c.ledge,0)});
  const fragile=c.pots.filter(p=>p.kind!==3&&p.x>c.W*.15&&p.x<c.W*.85);
  c.target=Math.random()<.85&&fragile.length?fragile[Math.floor(Math.random()*fragile.length)]:null};
 // pot physics: wobble on the spot, then tip off the ledge, fall with gravity and land as shards
 const stepPots=(c,dt)=>c.pots.forEach(p=>{
  if(p.state==='wobble'){p.t+=dt;p.a=Math.sin(p.t*26)*(4+p.t*14);if(p.t>.8){p.state='fall';p.v=0}potAt(p,p.x,c.ledge,p.a)}
  else if(p.state==='fall'){p.v+=170*dt;p.y+=p.v*dt;p.dx+=10*dt;p.a+=280*dt;
   if(c.ledge+p.y>=c.ground){p.state='broken';p.sp.setAttribute('viewBox','56 0 14 14');potAt(p,p.x+p.dx,c.ground,0)}else potAt(p,p.x+p.dx,c.ledge+p.y,p.a)}
 });
 cats.forEach(reset);
 // a pause is a short script of poses: sit and look around, or sit, curl up, then sit again
 const pausePlan=()=>Math.random()<.55?[['sit',rnd(2.2,3.8)]]:[['sit',.7],['lie',rnd(3,5)],['sit',.6]];
 const stepCat=(c,dt)=>{
  c.t+=dt;
  if(c.plan.length){
   const cur=c.plan[0];if(!cur.on){cur.on=1;cur[2]&&cur[2]()}cur[1]-=dt;setPose(c,cur[0],c.t);
   if(cur[1]<=0){c.plan.shift();c.t=0;if(!c.plan.length)c.walkFor=rnd(5,10)}
  }else{
   c.d+=SPEED*dt;c.walkFor-=dt;setPose(c,'walk',c.t);
   const p=place(c,c.d);
   // paw prints: small two-pixel pads on the ledge's top face, alternating near and far foot
   while(c.d>=c.next){
    const q=c.path.getPointAtLength(Math.min(c.len,c.next-2)),r=document.createElementNS(NS,'rect');
    c.foot^=1;r.setAttribute('x',(q.x-1).toFixed(1));r.setAttribute('y',(q.y-2+(c.foot?0:1)).toFixed(1));
    r.setAttribute('width',2);r.setAttribute('height',1);r.dataset.d=c.next;c.prints.append(r);c.next+=PRINT_GAP;
   }
   if(c.target&&c.target.state==='idle'&&p.x>=c.target.x-12){const pot=c.target;c.target=null;c.t=0;
    c.plan=[['sit',rnd(.8,1.3)],['paw',.8,()=>{pot.state='wobble';pot.t=0}],['sit',rnd(1.6,2.4)]];c.walkFor=rnd(5,9)}
   const visibleX=p.x>12&&p.x<c.W-24;
   if(!c.plan.length&&c.walkFor<=0&&visibleX){c.plan=pausePlan();c.t=0}
   if(c.d>=c.len){reset(c)}
  }
  place(c,c.d);stepPots(c,dt);
  for(const r of [...c.prints.children]){const o=1-(c.d-r.dataset.d)/FADE;if(o<=0)r.remove();else r.setAttribute('opacity',(o*.45).toFixed(2))}
 };
 if(reduce){cats.forEach(c=>{c.d=c.len*.45;place(c,c.d);setPose(c,'sit',0)})}
 else{
  let raf=0,last=0;
  const tick=now=>{const dt=Math.min(.1,(now-(last||now))/1000);last=now;cats.forEach(c=>{if(c.svg.getBoundingClientRect().width)stepCat(c,dt)});raf=requestAnimationFrame(tick)};
  onScreen(bcRoad,v=>{if(v&&!raf){last=0;raf=requestAnimationFrame(tick)}else if(!v&&raf){cancelAnimationFrame(raf);raf=0}});
 }
}

/* scroll lock: whenever any <dialog> on the page opens, the page behind stops scrolling (see html.modal-open in
   style.css). The scrollbar's width is measured before it hides so the page can be padded and not shift. */
{
 const root=document.documentElement,dialogs=[...document.querySelectorAll('dialog')];
 const sync=()=>{const open=dialogs.some(d=>d.open);
  if(open&&!root.classList.contains('modal-open')){root.style.setProperty('--sbw',(innerWidth-root.clientWidth)+'px');root.classList.add('modal-open')}
  else if(!open&&root.classList.contains('modal-open')){root.classList.remove('modal-open');root.style.removeProperty('--sbw')}};
 const watch=new MutationObserver(sync);
 dialogs.forEach(d=>watch.observe(d,{attributes:true,attributeFilter:['open']}));
}
}

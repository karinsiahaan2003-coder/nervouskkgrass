
// Ensure the loading overlay is attached to the document root so
// `position: fixed` is always relative to the viewport and won't
// be affected by transforms on `body`.
(function normalizeLoaderPlacement(){
  try{
    const loader = document.getElementById('loader');
    if(loader && loader.parentElement !== document.documentElement){
      // Move loader to <html> to avoid transformed ancestors altering fixed positioning
      document.documentElement.appendChild(loader);
    }
  }catch(e){/* ignore */}
})();

window.addEventListener('load', ()=>{
 document.body.classList.add('loaded');
 const loader=document.getElementById('loader');
 if(loader) setTimeout(()=>loader.remove(),2000);
});

// page transitions and SPA-like navigation
const contentContainer=document.querySelector('.wrap');
const fadeAudio=async (targetVolume,duration=320)=>{
  if(!music) return;
  const start=music.volume;
  const diff=targetVolume-start;
  if(duration<=0||Math.abs(diff)<0.01){
    music.volume=targetVolume;
    return;
  }
  const startTime=performance.now();
  return new Promise((resolve)=>{
    const step=(time)=>{
      const elapsed=time-startTime;
      const progress=Math.min(1,elapsed/duration);
      music.volume=Math.min(1,Math.max(0,start+diff*progress));
      if(progress<1){
        requestAnimationFrame(step);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(step);
  });
};

const loadPageText=async(href)=>{
  try{
    const response=await fetch(href,{cache:'no-store'});
    if(!response.ok) throw new Error('Fetch failed');
    return await response.text();
  }catch{
    return new Promise((resolve,reject)=>{
      const xhr=new XMLHttpRequest();
      xhr.open('GET',href,true);
      xhr.responseType='text';
      xhr.onload=()=>{
        if(xhr.status===200||xhr.status===0) resolve(xhr.responseText);
        else reject(new Error('XHR failed'));
      };
      xhr.onerror=()=>reject(new Error('XHR error'));
      xhr.send();
    });
  }
};

const navigatePage=async (href)=>{
  try{
    const originalVolume=window.music ? window.music.volume : 0.6;
    if(window.music && !window.music.paused){
      const fadeOutTarget=Math.max(0.14, Math.min(0.22, originalVolume * 0.24));
      const fadeOutPromise=fadeAudio(fadeOutTarget, 260);
      const htmlPromise=loadPageText(href);
      await fadeOutPromise;
      const html=await htmlPromise;
      const parser=new DOMParser();
      const doc=parser.parseFromString(html,'text/html');
      const newWrap=doc.querySelector('.wrap');
      const newTitle=doc.querySelector('title')?.textContent || document.title;
      if(!newWrap || !contentContainer){
        window.location=href;
        return;
      }
      document.body.classList.add('slide-out');
      contentContainer.innerHTML=newWrap.innerHTML;
      document.title=newTitle;
      history.pushState({href},newTitle,href);
      document.body.classList.remove('slide-out');
      initPageUI();
      await fadeAudio(originalVolume, 320);
    } else {
      const html=await loadPageText(href);
      const parser=new DOMParser();
      const doc=parser.parseFromString(html,'text/html');
      const newWrap=doc.querySelector('.wrap');
      const newTitle=doc.querySelector('title')?.textContent || document.title;
      if(!newWrap || !contentContainer){
        window.location=href;
        return;
      }
      document.body.classList.add('slide-out');
      contentContainer.innerHTML=newWrap.innerHTML;
      document.title=newTitle;
      history.pushState({href},newTitle,href);
      document.body.classList.remove('slide-out');
      initPageUI();
    }
  }catch{
    window.location=href;
  }
};

const getPageBodyClass=(href)=>{
  const url=new URL(href, window.location.origin);
  const pageName=url.pathname.split('/').pop()||'index.html';
  return {
    'portfolio.html':'portfolio-page',
    'commissions.html':'commissions-page',
    'queue.html':'queue-page',
    'contact.html':'contact-page',
    'index.html':'home-page'
  }[pageName]||'';
};

const applyPageBodyClass=(href)=>{
  document.body.classList.remove('portfolio-page','commissions-page','queue-page','contact-page','home-page');
  const pageClass=getPageBodyClass(href);
  if(pageClass) document.body.classList.add(pageClass);
};

const setActivePageLink=(href)=>{
  const url=new URL(href, window.location.origin);
  const pageName=url.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('a.page-link').forEach(link=>{
    const linkUrl=new URL(link.href, window.location.origin);
    const linkPage=linkUrl.pathname.split('/').pop()||'index.html';
    const isCurrent=linkPage===pageName;
    link.classList.toggle('current', isCurrent);
    if(isCurrent){
      link.setAttribute('aria-current','page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
};

const handleCommissionSubmit=(e)=>{
  e.preventDefault();
  const commissionForm=document.getElementById('commissionForm');
  if(!commissionForm) return;
  const formData=new FormData(commissionForm);
  const name=formData.get('Name')||'';
  const email=formData.get('Email')||'';
  const type=formData.get('Commission Type')||'';
  const description=formData.get('Description')||'';
  const references=formData.get('References')||'';
  const subject=encodeURIComponent(`Commission request from ${name || 'someone'}`);
  const body=encodeURIComponent([
    `Name: ${name}`,
    `Email: ${email}`,
    `Commission Type: ${type}`,
    `Description:`,
    `${description}`,
    `References: ${references}`
  ].join('\n'));
  const mailtoUrl = `mailto:siahaankarin2003@gmail.com?subject=${subject}&body=${body}`;
  window.location.href = mailtoUrl;
  window.location.assign(mailtoUrl);
};

const initCommissionForm=()=>{
  const commissionForm=document.getElementById('commissionForm');
  if(commissionForm){
    commissionForm.removeEventListener('submit', handleCommissionSubmit);
    commissionForm.addEventListener('submit', handleCommissionSubmit);
  }
};

const initSlidingStrip=()=>{
  const pageGif=document.querySelector('.page-gif');
  if(!pageGif || pageGif.querySelector('.sliding-strip')) return;
  const images=[
    'sliding%20images/slide_1.jpg',
    'sliding%20images/slide_2.jpg',
    'sliding%20images/slide_3.gif',
    'sliding%20images/slide_4.gif',
    'sliding%20images/slide_5.jpg',
    'sliding%20images/slide_6.gif',
    'sliding%20images/slide_7.gif',
    'sliding%20images/slide_8.gif',
    'sliding%20images/slide_9.gif'
  ];
  const strip=document.createElement('div');
  strip.className='sliding-strip';
  const track=document.createElement('div');
  track.className='sliding-track';
  const sequence=[...images, ...images, ...images, ...images];
  sequence.forEach((src,index)=>{
    const img=document.createElement('img');
    img.src=src;
    img.alt=`sliding image ${index % images.length + 1}`;
    track.appendChild(img);
  });
  strip.appendChild(track);
  pageGif.appendChild(strip);
};

const initPageUI=()=>{
  applyPageBodyClass(window.location.href);
  setActivePageLink(window.location.href);
  const toggle=document.querySelector('.menu-toggle');
  const nav=document.querySelector('nav');
  if(toggle && nav){
    toggle.onclick=()=>nav.classList.toggle('open');
  }
  document.querySelectorAll('a.page-link').forEach(link=>{
    link.onclick=(e)=>{
      if(e.button!==0 || e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
      e.preventDefault();
      // Mark that this navigation was initiated by our SPA handler so
      // the newly-loaded document can treat it as an in-app hop.
      try{
        sessionStorage.setItem('__spaNav','1');
        sessionStorage.setItem('__meatCount', String(window.__meatCount || 0));
      }catch(e){}
      navigatePage(link.href);
      if(nav) nav.classList.remove('open');
    };
  });
  initCommissionForm();
  initSlidingStrip();
};

const initMeatMiniGame=()=>{
  const getRandomX=()=>{
    const maxX = Math.max(8, window.innerWidth - 96);
    return Math.floor(8 + Math.random() * (maxX - 8));
  };
  const createFloatingText=(text,x,y)=>{
    const floating=document.createElement('div');
    floating.className='meat-hit-text';
    floating.textContent=text;
    floating.style.left=`${x}px`;
    floating.style.top=`${y}px`;
    document.body.appendChild(floating);
    floating.addEventListener('animationend',()=>floating.remove());
  };

  const getHeartBurstCoords=()=>{
    const mascot = document.querySelector('.cougar-mascot');
    if(!mascot) return {x: window.innerWidth * 0.5, y: 48};
    const rect = mascot.getBoundingClientRect();
    const headCenterX = rect.left + rect.width * 0.52;
    const headCenterY = rect.top + rect.height * 0.15;
    const offsetX = (Math.random() - 0.5) * Math.min(36, rect.width * 0.22);
    const offsetY = Math.random() * Math.min(18, rect.height * 0.1);
    return {
      x: Math.round(headCenterX + offsetX),
      y: Math.round(headCenterY + offsetY)
    };
  };

  // Persist meat count on the window object so it survives SPA-like navigation
  // but resets when the page is fully reloaded.
  let meatCount = typeof window.__meatCount === 'number' ? window.__meatCount : 0;
  window.__meatCount = meatCount;
  let spawnTimer=null;
  let auraTimer=null;
  let auraInterval=null;
  let auraActive=false;
  let firstSpawn=true;

  const clearAuraTimers=()=>{
    if(auraTimer){ clearTimeout(auraTimer); auraTimer=null; }
    if(auraInterval){ clearInterval(auraInterval); auraInterval=null; }
  };

  const stopHeartAura=()=>{
    if(!auraActive) return;
    auraActive=false;
    clearAuraTimers();
    document.querySelectorAll('.cougar-heart-aura').forEach(heart=>{
      heart.classList.add('is-fading');
    });
  };

  const emitAuraHeart=()=>{
    const mascot=document.querySelector('.cougar-mascot');
    if(!mascot || !auraActive) return;
    const rect=mascot.getBoundingClientRect();
    const x=rect.left + rect.width * 0.54 + (Math.random() - 0.5) * rect.width * 0.28;
    const y=rect.top + rect.height * 0.2 + (Math.random() - 0.5) * rect.height * 0.16;
    const heart=document.createElement('img');
    heart.src='images/heart.png';
    heart.className='cougar-heart-aura';
    const size=14 + Math.round(Math.random()*18);
    heart.style.width=`${size}px`;
    heart.style.left=`${x}px`;
    heart.style.top=`${y}px`;
    heart.style.setProperty('--aura-dx', `${(Math.random() - 0.5) * 78}px`);
    heart.style.setProperty('--aura-dy', `${-42 - Math.random()*48}px`);
    heart.style.setProperty('--aura-rot', `${(Math.random() - 0.5) * 20}deg`);
    document.body.appendChild(heart);
    heart.addEventListener('animationend',()=>heart.remove());
  };

  const startHeartAura=()=>{
    if(auraActive){
      if(auraTimer) clearTimeout(auraTimer);
      auraTimer=setTimeout(stopHeartAura, 10000);
      return;
    }
    auraActive=true;
    clearAuraTimers();
    emitAuraHeart();
    emitAuraHeart();
    auraInterval=setInterval(()=>emitAuraHeart(), 240);
    auraTimer=setTimeout(stopHeartAura, 10000);
  };

  const emitHeartBurst=(x,y, count=3)=>{
    for(let i=0;i<count;i++){
      const heart=document.createElement('img');
      heart.src='images/heart.png';
      heart.className='meat-heart-burst';
      const offsetX = Math.round((Math.random() - 0.5) * 40);
      const offsetY = Math.round((Math.random() - 1) * 20) - 20;
      heart.style.left = `${x + offsetX}px`;
      heart.style.top = `${y + offsetY}px`;
      heart.style.setProperty('--heart-rot', `${Math.round((Math.random() - 0.5) * 30)}deg`);
      if(i===0){
        heart.style.width='42px';
        heart.style.setProperty('--heart-scale', '1.1');
      } else {
        heart.style.width='18px';
        heart.style.setProperty('--heart-scale', '0.7');
      }
      document.body.appendChild(heart);
      heart.addEventListener('animationend',()=>heart.remove());
    }
  };

  const emitMeatParticles=(x,y, count=16)=>{
    for(let i=0;i<count;i++){
      const particle=document.createElement('div');
      particle.className='meat-particle';
      const size = 6 + Math.round(Math.random()*8);
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left=`${x - size/2}px`;
      particle.style.top=`${y - size/2}px`;
      const angle=Math.random()*Math.PI*2;
      const distance=32 + Math.random()*28;
      const dx=Math.cos(angle)*distance + 'px';
      const dy=Math.sin(angle)*distance - (10 + Math.random()*16) + 'px';
      particle.style.setProperty('--dx', dx);
      particle.style.setProperty('--dy', dy);
      const particleColors = ['#c83a3c', '#bb4a4c', '#f6e7e3', '#e3a9a8', '#d1665a'];
      particle.style.background = particleColors[Math.floor(Math.random() * particleColors.length)];
      particle.style.borderRadius = `${Math.random() > 0.5 ? 50 : 15}%`;
      particle.style.boxShadow = `0 0 ${4 + Math.round(Math.random()*5)}px rgba(168, 77, 38, ${0.25 + Math.random()*0.25})`;
      document.body.appendChild(particle);
      particle.addEventListener('animationend',()=>particle.remove());
    }
  };

  const popSound = document.createElement('audio');
  popSound.preload = 'auto';
  popSound.src = 'pop.mp3';
  popSound.volume = 0.48;
  popSound.muted = false;
  popSound.setAttribute('aria-hidden', 'true');
  popSound.addEventListener('error', (event)=>{
    console.warn('Pop sound failed to load', event, popSound.src);
  });
  document.body.appendChild(popSound);

  const playPopSound = () => {
    if (!popSound) return;
    try {
      popSound.currentTime = 0;
      popSound.play().catch((err)=>{
        console.warn('Pop sound play failed', err);
      });
    } catch (err) {
      console.warn('Pop sound play exception', err);
    }
  };

  const getVisibleMeatCount=()=>document.querySelectorAll('img.falling-meat').length;

  const spawnMeat=()=>{
    const meat=document.createElement('img');
    meat.src='images/meat.png';
    meat.className='falling-meat';
    const x=getRandomX();
    const duration=4 + Math.random()*2.2;
    const driftSteps=[-18, 14, -10, 8, 0].map(offset=>offset + Math.round((Math.random()-0.5)*12));
    const initialRotation = Math.floor(-90 + Math.random()*180);
    meat.style.left=`${x}px`;
    meat.style.animationDuration=`${duration}s`;
    meat.style.setProperty('--drop-distance', `${window.innerHeight + 120}px`);
    meat.style.setProperty('--initial-rot', `${initialRotation}deg`);
    meat.style.setProperty('--drift1', `${driftSteps[0]}px`);
    meat.style.setProperty('--drift2', `${driftSteps[1]}px`);
    meat.style.setProperty('--drift3', `${driftSteps[2]}px`);
    meat.style.setProperty('--drift4', `${driftSteps[3]}px`);
    meat.style.setProperty('--drift5', `${driftSteps[4]}px`);

    const destroyMeat=()=>{
      if(meat.parentElement) meat.remove();
    };
    let isPopped=false;
    const popMeat=()=>{
      if(isPopped) return;
      isPopped = true;
      meat.style.pointerEvents = 'none';
      const clone=document.createElement('img');
      clone.src = meat.src;
      clone.className = 'meat-pop-clone';
      clone.style.left = meat.style.left;
      clone.style.top = meat.getBoundingClientRect().top + 'px';
      const startRotation = Math.floor(-45 + Math.random()*90);
      const rotationOffset = Math.floor(20 + Math.random()*40);
      clone.style.setProperty('--pop-rotation-start', `${startRotation}deg`);
      clone.style.setProperty('--pop-rotation-offset', `${rotationOffset}deg`);
      document.body.appendChild(clone);
      meat.style.opacity = '0';
      meat.style.display = 'none';
      destroyMeat();
      clone.addEventListener('animationend',()=>clone.remove());
      setTimeout(()=>{
        destroyMeat();
      }, 820);
    };

    meat.addEventListener('click',(event)=>{
      event.stopPropagation();
      meatCount += 1;
      window.__meatCount = meatCount;
      try{ sessionStorage.setItem('__meatCount', String(meatCount)); }catch(e){}
      const heartCoords = getHeartBurstCoords();
      emitHeartBurst(heartCoords.x, heartCoords.y);
      emitMeatParticles(event.clientX, event.clientY, 10);
      createFloatingText(`${meatCount} meat`, event.clientX, event.clientY - 24);
      playPopSound();
      if(window.__debugCougar?.startPawing) window.__debugCougar.startPawing();
      startHeartAura();
      popMeat();
    });

    meat.addEventListener('animationend',(event)=>{
      if(event.animationName === 'meatDrop' && !isPopped){
        destroyMeat();
      }
    });
    document.body.appendChild(meat);
  };

  const scheduleMeat=()=>{
    if(spawnTimer) clearTimeout(spawnTimer);
    // First meat at 5s; subsequent meat between ~5s and ~20s
    // Skew randomness so shorter delays are rarer (bias toward longer waits)
    const nextDelay = firstSpawn ? 5000 : (5000 + (1 - Math.pow(Math.random(), 2)) * 15000);
    firstSpawn = false;
    spawnTimer=setTimeout(()=>{
      if(getVisibleMeatCount() < 5){
        spawnMeat();
      }
      scheduleMeat();
    }, nextDelay);
  };

  scheduleMeat();
};

window.addEventListener('popstate',(e)=>{
  if(e.state && e.state.href){
    navigatePage(e.state.href);
  }
});

// Restore or clear `meatCount` depending on whether this load was a user reload
// or an in-app navigation. We use the Navigation Timing API where available and
// a small `__spaNav` session flag set when our code initiates navigation.
(function handleMeatCountPersistence(){
  const isReload = (()=>{
    try{
      const navEntries = performance.getEntriesByType ? performance.getEntriesByType('navigation') : null;
      if(navEntries && navEntries.length) return navEntries[0].type === 'reload';
      if(performance.navigation) return performance.navigation.type === 1; // TYPE_RELOAD
    }catch(e){}
    return false;
  })();

  if(isReload){
    // User explicitly reloaded — clear stored meat count so it resets.
    sessionStorage.removeItem('__meatCount');
    window.__meatCount = 0;
  } else if(sessionStorage.getItem('__spaNav') || sessionStorage.getItem('__meatCount')){
    // Either we flagged an in-app navigation, or a previous SPA navigation saved the count.
    const stored = parseInt(sessionStorage.getItem('__meatCount') || '0', 10) || 0;
    window.__meatCount = stored;
    // Clear the SPA navigation intent flag now that we've handled it.
    sessionStorage.removeItem('__spaNav');
  }

  initPageUI();
  initMeatMiniGame();
})();

// mobile menu
const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('nav');
if(toggle && nav){
 toggle.onclick=()=>nav.classList.toggle('open');
}

// tiger button
const tiger=document.querySelector('.tiger-btn');
if(tiger){
 tiger.onclick=()=>window.location='index.html';
}

// cursor sparkles
let lastSparkleTime=0;
document.addEventListener('mousemove',e=>{
 const now=performance.now();
 if(now-lastSparkleTime<130 || Math.random()>0.35) return;
 lastSparkleTime=now;
 const s=document.createElement('div');
 s.className='cursor-star';
 s.textContent='✨';
 s.style.left=e.clientX+'px';
 s.style.top=e.clientY+'px';
 document.documentElement.appendChild(s);
 setTimeout(()=>s.remove(),800);
});

// floating hearts
for(let i=0;i<12;i++){
 const h=document.createElement('div');
 h.className='heart';
 h.innerHTML='💖';
 h.style.left=Math.random()*100+'vw';
 h.style.animationDelay=(Math.random()*8)+'s';
 h.style.fontSize=(18+Math.random()*20)+'px';
 document.body.appendChild(h);
}

// sparkles
const sparkleEls=[];
for(let i=0;i<28;i++){
 const s=document.createElement('div');
 s.className='sparkle';
 const left=Math.random()*100;
 const top=Math.random()*100;
 s.style.left=left+'vw';
 s.style.top=top+'vh';
 s.style.setProperty('--drift', `${(Math.random()*120 - 60)}px`);
 s.style.animationDuration=`${8 + Math.random()*6}s`;
 s.style.animationDelay=`${Math.random()*-10}s`;
 s.dataset.baseLeft=String(left);
 s.dataset.baseTop=String(top);
 sparkleEls.push(s);
 document.body.appendChild(s);
}

const updateSparkles=()=>{
  const scrollY=window.scrollY || window.pageYOffset;
  const scrollX=window.scrollX || window.pageXOffset;
  sparkleEls.forEach((s,index)=>{
    const baseLeft=parseFloat(s.dataset.baseLeft || '0');
    const baseTop=parseFloat(s.dataset.baseTop || '0');
    const drift=(index % 2 === 0 ? 1 : -1) * 0.18;
    s.style.left=`${baseLeft + scrollX * 0.0025 + drift}vw`;
    s.style.top=`${baseTop + scrollY * 0.025}vh`;
  });
};

window.addEventListener('scroll', updateSparkles, {passive:true});
window.addEventListener('resize', updateSparkles);
updateSparkles();

// cougar mascot
function createCougarMascot(){
  if(document.getElementById('cougarMascot')) return;

  let shadow=document.createElement('div');
  shadow.className='cougar-shadow';
  shadow.style.width='72px';
  document.body.appendChild(shadow);
  const mascot=document.createElement('div');
  mascot.id='cougarMascot';
  mascot.className='cougar-mascot';
  mascot.setAttribute('aria-label','Cougar mascot');
  mascot.tabIndex=0;
  document.body.appendChild(mascot);

  let state='idle';
  let facingRight=false;
  let currentX=20;
  let targetX=20;
  let stateTimer=null;
  let walkRaf=0;
  let animationRaf=0;
  let walkStartTime=0;
  let walkDuration=0;
  let walkStartX=0;
  let oneShotAction=null;
  let resumeAfterOneShot='idle';
  let isTurning=false;
  let currentAnimation=null;
  let currentFrame=1;

  const frameWidth=768;
  const frameHeight=768;
  const frameCols=5;
  const spriteCache={};

  const animations={
    idle:{sheet:'sprite_sheet/cougar_idle.png', sheetRight:'sprite_sheet/cougar_idle_rotate.png', frames:8, frameDuration:200, loop:true},
    walking:{sheet:'sprite_sheet/cougar_walk.png', sheetRight:'sprite_sheet/cougar_walk_rotate.png', frames:8, frameDuration:150, loop:true},
    turning:{sheet:'sprite_sheet/cougar_turn.png', sheetRight:'sprite_sheet/cougar_turn_rotate.png', frames:8, frameDuration:100, loop:false},
    yawning:{sheet:'sprite_sheet/cougar_yawn.png', sheetRight:'sprite_sheet/cougar_yawn_rotate.png', frames:9, frameDuration:150, loop:false},
    pawing:{sheet:'sprite_sheet/cougar_paw.png', sheetRight:'sprite_sheet/cougar_paw_rotate.png', frames:8, sequence:[1,2,3,4,5,6,7,8], frameDuration:150, loop:false}
  };

  const getAnimation=(name)=>animations[name] || animations.idle;
  const getFrameSequence=(name)=>{
    const anim=getAnimation(name);
    return anim.sequence || Array.from({length:anim.frames},(_,i)=>i+1);
  };
  const getSpriteSheet=(name)=>{
    const anim=getAnimation(name);
    return facingRight ? anim.sheetRight : anim.sheet;
  };

  let footstepsUnlocked = false;
  let footstepsEnabled = false;
  const setWalkingMode = (isWalking) => {
    if (isWalking) {
      mascot.classList.add('walking');
      return;
    }

    mascot.classList.remove('walking');
  };

  const updateFootstepsPlayback = () => {
    setWalkingMode(state === 'walking');
  };

  const setFootstepsEnabled = (enabled) => {
    footstepsEnabled = enabled;
    window.__footstepsEnabled = footstepsEnabled;
    updateFootstepsPlayback();
  };
  window.__setFootstepsEnabled = setFootstepsEnabled;

  const unlockFootsteps = async () => {
    if (footstepsUnlocked) return;
    footstepsUnlocked = true;
    window.__footstepsUnlocked = true;
  };
  window.__unlockFootsteps = unlockFootsteps;
  document.addEventListener('click', unlockFootsteps, {once:true, passive:true});
  document.addEventListener('touchend', unlockFootsteps, {once:true, passive:true});

  const playFootsteps=()=>{
    setWalkingMode(true);
  };
  const stopFootsteps=()=>{
    setWalkingMode(false);
  };

  const roundX=(x)=>Math.round(x);
  const clampX=(x)=>Math.max(8, Math.min(window.innerWidth - mascot.offsetWidth - 8, roundX(x)));

  const setSpriteSheet=(name)=>{
    const anim=getAnimation(name);
    mascot.style.backgroundImage = `url('${getSpriteSheet(name)}')`;
    const rows = Math.ceil(anim.frames / frameCols);
    mascot.style.backgroundSize = `${frameCols * mascot.clientWidth}px ${rows * mascot.clientHeight}px`;
    mascot.style.backgroundPosition = '0 0';
  };

  const setFramePosition=(frame)=>{
    const anim=getAnimation(state);
    const actualFrame=Math.max(1, Math.min(frame, anim.frames));
    const index=actualFrame - 1;
    const col = index % frameCols;
    const row = Math.floor(index / frameCols);
    const x = col * mascot.clientWidth;
    const y = row * mascot.clientHeight;
    mascot.style.backgroundPosition = `-${x}px -${y}px`;
  };

  const setAnimationFrame=(frame)=>{
    currentFrame=frame;
    if(currentAnimation) currentAnimation.currentFrame=frame;
    setFramePosition(frame);
  };

  const updateMascot=()=>{
    mascot.style.transform=`translate3d(${roundX(currentX)}px, 0, 0)`;
    if(shadow){
      const shadowWidth = Math.round(mascot.clientWidth * 0.72);
      const shadowHeight = Math.round(mascot.clientWidth * 0.16);
      shadow.style.width = `${shadowWidth}px`;
      shadow.style.height = `${shadowHeight}px`;
      shadow.style.left = `${roundX(currentX + (mascot.clientWidth - shadowWidth) / 2)}px`;
      shadow.style.bottom = `0px`;
    }
    setFramePosition(currentFrame);
  };

  const showSprite=()=>{ mascot.style.visibility='visible'; };
  const hideSprite=()=>{ mascot.style.visibility='hidden'; };

  const preloadSpriteSheets=()=>{
    Object.values(animations).forEach(anim=>{
      [anim.sheet, anim.sheetRight].forEach(src=>{
        const preloader=new Image();
        preloader.src=src;
        spriteCache[src] = preloader;
      });
    });
  };

  const clearStateTimer=()=>{
    if(stateTimer){ clearTimeout(stateTimer); stateTimer=null; }
  };

  const setLoopAnimation=(name, options={})=>{
    const {keepHidden=false} = options;
    if(animationRaf){ cancelAnimationFrame(animationRaf); animationRaf=0; }
    const anim=getAnimation(name);
    const sequence=getFrameSequence(name);
    state=name;
    currentAnimation={name, loop:true, sequence, totalFrames:sequence.length, frameDuration:anim.frameDuration, currentFrame:1, startedAt:performance.now()};
    currentFrame=1;
    animationStartTime=performance.now();
    setSpriteSheet(name);
    setAnimationFrame(1);
    if(!keepHidden){ showSprite(); }

    const loopTick=(now)=>{
      if(!currentAnimation || currentAnimation.name!==name || !currentAnimation.loop) return;
      const elapsed=now-currentAnimation.startedAt;
      const nextFrameIdx = Math.floor(elapsed/currentAnimation.frameDuration) % currentAnimation.totalFrames;
      const nextFrame = currentAnimation.sequence[nextFrameIdx];
      if(nextFrame !== currentFrame){ setAnimationFrame(nextFrame); }
      animationRaf=requestAnimationFrame(loopTick);
    };
    animationRaf=requestAnimationFrame(loopTick);
  };

  const startOneShotAnimation=(name, onComplete)=>{
    const anim=getAnimation(name);
    if(!anim || anim.loop) return;
    if(currentAnimation && currentAnimation.name===name) return;
    if(currentAnimation && !currentAnimation.loop) return;
    clearStateTimer();
    cancelWalk();
    if(animationRaf){ cancelAnimationFrame(animationRaf); animationRaf=0; }
    let oneShotTimer=0;
    state=name;
    const sequence=getFrameSequence(name);
    const totalFrames=sequence.length;
    const duration = totalFrames * anim.frameDuration;
    currentAnimation={name, loop:false, sequence, totalFrames, frameDuration:anim.frameDuration, currentFrame:1, startedAt:0};
    currentFrame=1;
    setSpriteSheet(name);
    setAnimationFrame(1);
    showSprite();

    const completeOneShot=()=>{
      if(!currentAnimation || currentAnimation.loop || currentAnimation.name!==name) return;
      currentAnimation=null;
      currentFrame = currentAnimation ? currentAnimation.sequence[currentAnimation.sequence.length - 1] : sequence[sequence.length - 1];
      setAnimationFrame(currentFrame);
      if(animationRaf){ cancelAnimationFrame(animationRaf); animationRaf=0; }
      if(oneShotTimer){ clearTimeout(oneShotTimer); oneShotTimer=0; }
      onComplete();
    };

    const tick=(now)=>{
      if(!currentAnimation || currentAnimation.name!==name || currentAnimation.loop) return;
      const elapsed=now-currentAnimation.startedAt;
      if(elapsed >= duration){
        completeOneShot();
        return;
      }
      const nextFrameIdx=Math.min(Math.floor(elapsed/currentAnimation.frameDuration), currentAnimation.totalFrames-1);
      const nextFrame=currentAnimation.sequence[nextFrameIdx];
      if(nextFrame !== currentFrame){ setAnimationFrame(nextFrame); }
      animationRaf=requestAnimationFrame(tick);
    };

    const startAnimation=()=>{
      if(!currentAnimation || currentAnimation.loop) return;
      currentAnimation.startedAt = performance.now();
      animationStartTime = currentAnimation.startedAt;
      if(animationRaf){ cancelAnimationFrame(animationRaf); animationRaf=0; }
      animationRaf=requestAnimationFrame(tick);
      if(oneShotTimer){ clearTimeout(oneShotTimer); oneShotTimer=0; }
      oneShotTimer = window.setTimeout(completeOneShot, duration + 50);
    };

    startAnimation();
  };

  const finishTurn=(nextDirection)=>{
    if(state!=='turning') return;
    facingRight=nextDirection>0;
    isTurning=false;
    setLoopAnimation('walking');
    playFootsteps();
    beginWalkFrame();
  };

  const cancelWalk=()=>{
    if(walkRaf){ cancelAnimationFrame(walkRaf); walkRaf=0; }
    stopFootsteps();
  };

  const isOneShotActive=()=> currentAnimation && !currentAnimation.loop;

  const startPawing=()=>{
    if(isOneShotActive() || state==='turning') return;
    clearStateTimer();
    cancelWalk();
    oneShotAction='pawing';
    resumeAfterOneShot=state==='walking' ? 'walking' : 'idle';
    startOneShotAnimation('pawing', ()=>{
      oneShotAction=null;
      if(state!=='pawing') return;
      if(resumeAfterOneShot==='walking'){
        setLoopAnimation('walking');
        playFootsteps();
        beginWalkFrame();
      } else {
        setLoopAnimation('idle');
        enterIdlePause('idle');
      }
    });
  };

  const startYawning=()=>{
    if(isOneShotActive() || state==='turning') return;
    clearStateTimer();
    cancelWalk();
    oneShotAction='yawning';
    resumeAfterOneShot = state==='walking' ? 'walking' : 'idle';
    startOneShotAnimation('yawning', ()=>{
      oneShotAction=null;
      if(state!=='yawning') return;
      if(resumeAfterOneShot==='walking'){
        setLoopAnimation('walking');
        playFootsteps();
        beginWalkFrame();
      } else {
        setLoopAnimation('idle');
        enterIdlePause('idle');
      }
    });
  };

  const enterIdlePause=(kind='idle')=>{
    if(state==='turning' || isOneShotActive()) return;
    clearStateTimer();
    cancelWalk();
    if(kind==='yawn'){
      startYawning();
      return;
    }
    setLoopAnimation('idle');
    const duration=1500 + Math.random()*1800;
    stateTimer=setTimeout(()=>{
      if(isOneShotActive() || state!=='idle') return;
      clearStateTimer();
      chooseDestination();
    }, duration);
  };

  const startWalking=(destination)=>{
    if(state==='turning' || isOneShotActive()) return;
    clearStateTimer();
    cancelWalk();
    targetX=clampX(destination);
    const distance=targetX-currentX;
    if(Math.abs(distance)<2){ enterIdlePause('idle'); return; }

    const direction=distance>0 ? 1 : -1;
    const shouldTurn=direction !== (facingRight ? 1 : -1);
    if(shouldTurn){
      if(isTurning) return;
      isTurning=true;
      startOneShotAnimation('turning', ()=>{
        if(isOneShotActive()) return;
        finishTurn(direction);
      });
      updateMascot();
      return;
    }

    setLoopAnimation('walking');
    playFootsteps();
    beginWalkFrame();
  };

  const beginWalkFrame=()=>{
    if(state!=='walking' || isOneShotActive()) return;
    cancelWalk();
    const distance=targetX-currentX;
    if(Math.abs(distance)<2){ enterIdlePause('idle'); return; }
    const speed=17;
    walkDuration=Math.abs(distance)/speed*1000;
    walkStartX=currentX;
    walkStartTime=performance.now();
    const step=(now)=>{
      if(state!=='walking' || isOneShotActive()) return;
      const progress=Math.min(1, (now-walkStartTime)/walkDuration);
      currentX=clampX(walkStartX + (targetX-walkStartX)*progress);
      updateMascot();
      if(progress<1){ walkRaf=requestAnimationFrame(step); }
      else {
        currentX=clampX(targetX);
        updateMascot();
        stopFootsteps();
        enterIdlePause(Math.random()<0.15 ? 'yawn' : 'idle');
      }
    };
    walkRaf=requestAnimationFrame(step);
  };

  const chooseDestination=()=>{
    if(state==='turning' || isOneShotActive()) return;
    clearStateTimer();
    cancelWalk();
    const maxX=window.innerWidth - mascot.offsetWidth - 8;
    const nextTarget=8 + Math.random()*(maxX - 8);
    startWalking(nextTarget);
  };

  const reactToInteraction=()=>{
    startPawing();
  };

  mascot.addEventListener('click', reactToInteraction);
  mascot.addEventListener('touchend', (e)=>{
    e.preventDefault();
    reactToInteraction();
  }, {passive:false});
  mascot.addEventListener('keydown', (e)=>{
    if(e.key==='Enter' || e.key===' '){
      e.preventDefault();
      reactToInteraction();
    }
  });

  window.__debugCougar = {
    startYawning,
    startPawing,
    startWalking,
    getState: ()=>state,
    getFacingRight: ()=>facingRight,
    getCurrentX: ()=>currentX,
    getTargetX: ()=>targetX,
    getIsTurning: ()=>isTurning,
    getOneShotAction: ()=>oneShotAction,
    getCurrentAnimation: ()=>currentAnimation,
    getCurrentFrame: ()=>currentFrame,
    getAnimationFinished: ()=>!currentAnimation
  };

  const resizeMascotSprite=()=>{
    if(!mascot) return;
    setSpriteSheet(state);
    setFramePosition(currentFrame);
    currentX=clampX(currentX);
    targetX=clampX(targetX);
  };

  window.addEventListener('resize', ()=>{
    resizeMascotSprite();
    updateMascot();
  });

  preloadSpriteSheets();
  setLoopAnimation('idle', {keepHidden:true});
  showSprite();
  resizeMascotSprite();
  updateMascot();
  enterIdlePause('idle');
};

createCougarMascot();

// music
const music=document.getElementById('bgMusic');
const btn=document.getElementById('musicBtn');
if(btn && music){
  music.volume=0.6;

  const setMusicState=(playing)=>{
    localStorage.setItem('bgMusicPlaying', playing ? 'true' : 'false');
  };

  const setMusicTime=(time)=>{
    localStorage.setItem('bgMusicTime', time.toString());
  };

  const saveMusicStatus=()=>{
    setMusicState(!music.paused);
    setMusicTime(music.currentTime);
  };

  const updateButton=()=>{
    btn.innerHTML = music.paused ? '<span class="icon">🔇</span>' : '<span class="icon">🎵</span>';
  };

  btn.onclick=()=>{
    if(music.paused){
      if(window.__unlockFootsteps) window.__unlockFootsteps();
      music.play().then(()=>{
        updateButton();
        setMusicState(true);
        if(window.__setFootstepsEnabled) window.__setFootstepsEnabled(true);
      }).catch(()=>{
        updateButton();
        if(window.__setFootstepsEnabled) window.__setFootstepsEnabled(true);
      });
    } else {
      music.pause();
      updateButton();
      setMusicState(false);
    }
  };

  music.addEventListener('play',()=>{
    updateButton();
    setMusicState(true);
    if (window.__unlockFootsteps) window.__unlockFootsteps();
    if(window.__setFootstepsEnabled) window.__setFootstepsEnabled(true);
  });
  music.addEventListener('pause',()=>{
    updateButton();
    setMusicState(false);
  });
  music.addEventListener('timeupdate',()=>{
    setMusicTime(music.currentTime);
  });

  const savedTime=parseFloat(localStorage.getItem('bgMusicTime') || '0');
  const savedState=localStorage.getItem('bgMusicPlaying');

  const restoreMusic=()=>{
    if(savedTime > 0 && music.duration){
      music.currentTime = Math.min(savedTime, music.duration - 0.1);
    }

    if(savedState==='true'){
      music.play().then(()=>{
        updateButton();
        if(window.__setFootstepsEnabled) window.__setFootstepsEnabled(true);
      }).catch(()=>{
        updateButton();
      });
    } else {
      updateButton();
      if(window.__setFootstepsEnabled) window.__setFootstepsEnabled(false);
    }
  };

  if(savedTime > 0 && music.readyState < 1){
    music.addEventListener('loadedmetadata', restoreMusic, { once: true });
  } else {
    restoreMusic();
  }

  window.addEventListener('beforeunload',()=>{
    saveMusicStatus();
  });
  window.addEventListener('pagehide',()=>{
    saveMusicStatus();
  });

  document.querySelectorAll('a.page-link').forEach(link=>{
    link.addEventListener('click',()=>{
      saveMusicStatus();
    });
  });
}

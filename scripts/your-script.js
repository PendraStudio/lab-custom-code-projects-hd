console.log('🚀 Webflow custom code loaded from localhost!');

document.addEventListener('DOMContentLoaded', () => {
  // --- Selectors ---
  const card         = document.getElementById('videoCard');
  const videoWrapper = card ? card.querySelector('.v2-video-wrapper') : null;
  const video        = document.getElementById('myVideo');
  const overlay      = document.getElementById('overlay');
  const closeBtn     = document.getElementById('closeBtn');
  const playIcon     = card ? card.querySelector('.play-icon') : null;

  if (!card || !videoWrapper || !video || !overlay || !closeBtn) {
    console.error('Elementen niet gevonden:', { card, videoWrapper, video, overlay, closeBtn });
    return;
  }

  let isExpanded = false;
  let cardRect = null;
  let animationInProgress = false;

  // 📹 Video setup voor autoplay muted inline (desktop + mobile)
  video.muted        = true;
  video.loop         = true;
  video.playsInline  = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  video.setAttribute('autoplay', '');
  video.play().catch(err => {
    console.warn('Direct autoplay geblokkeerd:', err);
  });

  video.addEventListener('canplay', () => {
    if (!isExpanded) {
      video.play().catch(err => console.warn('Autoplay na canplay geblokkeerd:', err));
    }
  }, { once: true });

  function playVideoWithSoundFromStart() {
    video.muted = false;
    video.currentTime = 0;
    video.play().catch(err => console.warn('Play with sound error:', err));
  }
  function pauseVideo() {
    video.pause();
  }
  function saveOriginalPosition() {
    cardRect = card.getBoundingClientRect();
  }

  function expandVideo() {
    if (isExpanded || animationInProgress) return;
    animationInProgress = true;
    saveOriginalPosition();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const targetW = Math.min(vw * 0.8, 1200);
    const targetH = targetW * (9 / 16);
    const targetX = (vw - targetW) / 2;
    const targetY = (vh - targetH) / 2;

    gsap.set(card, {
      position: 'fixed',
      left:     cardRect.left,
      top:      cardRect.top,
      width:    cardRect.width,
      height:   cardRect.height,
      zIndex:   2000
    });
    gsap.set(overlay, { opacity: 0 });
    overlay.classList.add('active');

    const tl = gsap.timeline({
      onComplete: () => {
        card.classList.add('expanded');
        card.classList.remove('animating');
        animationInProgress = false;
        addCloseListeners();
        playVideoWithSoundFromStart();
      }
    });

    card.classList.add('animating');

    tl.to(card, {
      left:        targetX,
      top:         targetY,
      width:       targetW,
      height:      targetH,
      boxShadow:   "0 24px 48px rgba(0, 0, 0, 0.3)",
      borderRadius:'12px',
      duration:    0.8,
      ease:        "cubic.inOut",
      force3D:     true
    }, 0);

    tl.to(videoWrapper, {
      height:    '100%',
      duration:  0.8,
      ease:      "cubic.inOut",
      overwrite: "auto"
    }, 0);

    tl.to(overlay, { opacity: 1, duration: 0.5, ease: "power2.out" }, "-=0.6");
    tl.to(closeBtn, { opacity: 1, duration: 0.4, ease: "power2.out", onStart: () => closeBtn.classList.add('active') }, "-=0.4");

    if (playIcon) {
      tl.to(playIcon, { opacity: 0, scale: 1.5, duration: 0.3, ease: "power3.in" }, "<");
    }

    card.setAttribute('aria-expanded', 'true');
    isExpanded = true;
  }

  function collapseVideo() {
    if (!isExpanded || animationInProgress) return;
    animationInProgress = true;
    removeCloseListeners();
    pauseVideo();

    card.classList.remove('expanded');
    card.classList.add('animating');

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(card, { clearProps: "all" });
        gsap.set(videoWrapper, { clearProps: "height" });
        card.classList.remove('animating');
        animationInProgress = false;
        video.muted = true;
        video.play().catch(err => console.warn('Autoplay na collapse faalde:', err));
      }
    });

    tl.to(card, {
      left:        cardRect.left,
      top:         cardRect.top,
      width:       cardRect.width,
      height:      cardRect.height,
      boxShadow:   "0 4px 12px rgba(0, 0, 0, 0.15)",
      borderRadius:'8px',
      duration:    0.8,
      ease:        "cubic.inOut",
      force3D:     true
    }, 0);

    tl.to(videoWrapper, {
      height:    '90%',
      duration:  0.8,
      ease:      "cubic.inOut",
      overwrite: "auto"
    }, 0);

    tl.to(overlay, { opacity: 0, duration: 0.4, ease: "power2.in", onComplete: () => overlay.classList.remove('active') }, "<+=0.2");
    tl.to(closeBtn, { opacity: 0, duration: 0.3, ease: "power2.in", onComplete: () => closeBtn.classList.remove('active') }, "<");

    if (playIcon) {
      tl.to(playIcon, { opacity: 1, scale: 1, duration: 0.4, ease: "power3.out" }, "<+=0.1");
    }

    card.setAttribute('aria-expanded', 'false');
    isExpanded = false;
  }

  function handleEscKey(e) {
    if (e.key === 'Escape' && isExpanded) collapseVideo();
  }
  function addCloseListeners() {
    overlay.addEventListener('click', collapseVideo);
    closeBtn.addEventListener('click', collapseVideo);
    document.addEventListener('keydown', handleEscKey);
  }
  function removeCloseListeners() {
    overlay.removeEventListener('click', collapseVideo);
    closeBtn.removeEventListener('click', collapseVideo);
    document.removeEventListener('keydown', handleEscKey);
  }

  // Event listeners
  card.addEventListener('click', () => { if (!isExpanded) expandVideo(); });
  card.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && !isExpanded) {
      e.preventDefault();
      expandVideo();
    }
  });
});


// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !START!
// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !start!

// HERO ANIMATION - GEOPTIMALISEERDE VERSIE

//Registreer GSAP plugins en stel ticker in
gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);

/**
 * ========== GLOBALE VARIABELEN EN FUNCTIES VOOR ANIMATIES ==========
 */
let masterTimeline;
let splitAutomaticText;

/**
 * Functie voor het automatisch splitsen van tekst
 * Maakt voor elk element met de klasse "automatic-split-text" een SplitText instantie
 */
function createAutomaticSplits() {
  const elements = $(".automatic-split-text");
  if (elements.length === 0) return;
  
  elements.each(function () {
    new SplitText($(this), { type: "chars", charsClass: "split-chars-automatic" });
  });
}

/**
 * Extra SplitText voor links
 * Splitst tekst in elementen met het attribuut [stagger-automatic-link]
 */
function runAutomaticSplit() {
  const linkElements = $("[stagger-automatic-link]");
  if (linkElements.length === 0) return;
  
  splitAutomaticText = new SplitText(linkElements, { type: "chars" });
}

// Bij window resize de split opnieuw uitvoeren
let windowWidthAutomatic = $(window).innerWidth();
$(window).on("resize", function () {
  if (windowWidthAutomatic !== $(window).innerWidth()) {
    windowWidthAutomatic = $(window).innerWidth();
    if (splitAutomaticText) {
      splitAutomaticText.revert();
      runAutomaticSplit();
    }
  }
});

/**
 * Functie: updateBackgroundColors
 * Past de achtergrondkleur aan van elementen met [data-color-change-bg]
 */
function updateBackgroundColors(color) {
  const elements = $('[data-color-change-bg]');
  if (elements.length === 0) return;
  
  elements.each(function() {
    gsap.to(this, {
      backgroundColor: color,
      duration: 0.8,
      ease: "power3.inOut"
    });
  });
}

/**
 * Functie: updateTextColors
 * Past de tekstkleur aan van elementen met [data-color-change-text]
 */
function updateTextColors(color) {
  const elements = $('[data-color-change-text]');
  if (elements.length === 0) return;
  
  elements.each(function() {
    gsap.to(this, {
      color: color,
      duration: 0.8,
      ease: "power3.inOut"
    });
  });
}

/**
 * Functie: getPatternCount
 * Bepaalt het aantal patterns op basis van schermgrootte
 */
function getPatternCount() {
  return $(window).width() > 767 ? 20 : 10;
}

/**
 * Functie: checkCollision
 * Controleert of twee posities overlappen (met buffer) - in percentages
 */
function checkCollision(pos1, pos2, sizePercent = 15, bufferPercent = 3) {
  const totalSize = sizePercent + bufferPercent;
  const dx = pos1.x - pos2.x;
  const dy = pos1.y - pos2.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < totalSize;
}

/**
 * Functie: createRandomPatterns
 * Maakt pattern divjes aan in elke wrapper met [data-random-patterns]
 * Aantal is responsive: 20 op desktop, 10 op mobile
 */
function createRandomPatterns() {
  const wrappers = $('[data-random-patterns]');
  if (wrappers.length === 0) return;
  
  const patternCount = getPatternCount();
  
  wrappers.each(function() {
    const wrapper = $(this);
    
    // Verwijder bestaande patterns (voor resize)
    wrapper.find('.random-pattern').remove();
    
    // Maak nieuwe pattern divjes aan
    for (let i = 0; i < patternCount; i++) {
      const pattern = $('<div></div>');
      pattern.addClass('random-pattern');
      pattern.attr('data-pattern-index', i);
      
      wrapper.append(pattern);
    }
  });
}

/**
 * Functie: getRandomPosition
 * Genereert een random positie BINNEN de wrapper met collision detection
 * Gebruikt percentages voor betere responsive gedrag
 */
function getRandomPosition(existingPositions = [], patternSizePercent = 15) {
  // Padding in percentages om binnen de wrapper te blijven
  const paddingPercent = patternSizePercent / 2;
  
  let attempts = 0;
  const maxAttempts = 100;
  let position;
  
  while (attempts < maxAttempts) {
    // Volledig random positie BINNEN de wrapper in percentages (0-100%)
    position = {
      x: paddingPercent + Math.random() * (100 - patternSizePercent),
      y: paddingPercent + Math.random() * (100 - patternSizePercent)
    };
    
    // Check collision met bestaande posities
    let hasCollision = false;
    for (let existingPos of existingPositions) {
      if (checkCollision(position, existingPos, patternSizePercent)) {
        hasCollision = true;
        break;
      }
    }
    
    if (!hasCollision) {
      return position;
    }
    
    attempts++;
  }
  
  // Als na 100 pogingen geen plek gevonden, return de laatste poging
  return position;
}

/**
 * Functie: animateRandomPatterns
 * Animeert de random patterns naar nieuwe posities (in percentages)
 */
function animateRandomPatterns() {
  const wrappers = $('[data-random-patterns]');
  if (wrappers.length === 0) return;
  
  wrappers.each(function() {
    const wrapper = $(this);
    const patterns = wrapper.find('.random-pattern');
    
    if (patterns.length === 0) return;
    
    // Array om nieuwe posities bij te houden (voor collision detection)
    const newPositions = [];
    
    patterns.each(function() {
      const pattern = $(this);
      
      // Bereken nieuwe positie zonder overlap (in percentages)
      const newPos = getRandomPosition(newPositions);
      newPositions.push(newPos);
      
      // Animeer: fade out → verplaats → fade in (naar 50% opacity)
      gsap.timeline()
        .to(pattern, {
          opacity: 0,
          duration: 0.3,
          ease: "power2.in"
        })
        .set(pattern, {
          left: newPos.x + '%',
          top: newPos.y + '%'
        })
        .to(pattern, {
          opacity: 0.5,
          duration: 0.3,
          ease: "power2.out"
        });
    });
  });
}

/**
 * Functie: initializeRandomPatterns
 * Zet initiële posities voor alle random patterns (in percentages)
 */
function initializeRandomPatterns() {
  const wrappers = $('[data-random-patterns]');
  if (wrappers.length === 0) return;
  
  wrappers.each(function() {
    const wrapper = $(this);
    const patterns = wrapper.find('.random-pattern');
    
    if (patterns.length === 0) return;
    
    // Array om posities bij te houden (voor collision detection)
    const positions = [];
    
    patterns.each(function() {
      const pattern = $(this);
      
      // Zet initiële positie zonder overlap (in percentages)
      const pos = getRandomPosition(positions);
      positions.push(pos);
      
      gsap.set(pattern, {
        left: pos.x + '%',
        top: pos.y + '%',
        opacity: 0.5
      });
    });
  });
}

/**
 * ========== CODE VOOR GESYNCHRONISEERDE ANIMATIE ==========
 */

$(document).ready(function() {
  // Fix voor scroll positie bij pagina refresh
  $(window).scrollTop(0);
  
  // Zorg dat de tekst splits worden uitgevoerd als de DOM gereed is
  createAutomaticSplits();
  runAutomaticSplit();
  
  // Maak random patterns aan en initialiseer posities
  createRandomPatterns();
  initializeRandomPatterns();
  
  // Hermaak patterns bij window resize (voor responsive aanpassing)
  let resizeTimer;
  $(window).on("resize", function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
      const currentWidth = $(window).width();
      if ((currentWidth > 767 && windowWidthAutomatic <= 767) || 
          (currentWidth <= 767 && windowWidthAutomatic > 767)) {
        createRandomPatterns();
        initializeRandomPatterns();
      }
    }, 250);
  });

  /**
   * Grid genereren
   * Maakt dynamisch grid-cellen aan binnen containers en positioneert achtergrondafbeeldingen
   */
  const gridConfigs = [
    { containerClass: 'grid-container8', cellClass: 'grid-cell8' },
    { containerClass: 'grid-container8-1', cellClass: 'grid-cell8-1' },
    { containerClass: 'grid-container8-2', cellClass: 'grid-cell8-2' },
    { containerClass: 'grid-container8-3', cellClass: 'grid-cell8-3' },
    { containerClass: 'grid-container8-4', cellClass: 'grid-cell8-4' },
    { containerClass: 'grid-container8-5', cellClass: 'grid-cell8-5' }
  ];

  gridConfigs.forEach(config => {
    const container = $(`.${config.containerClass}`);
    if (container.length === 0) return;
    
    container.empty();
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 8; x++) {
        const cell = $('<div></div>');
        cell.addClass(config.cellClass);
        const xPos = (x / 7) * 100;
        const yPos = (y / 5) * 100;
        cell.css('backgroundPosition', `${xPos}% ${yPos}%`);
        container.append(cell);
      }
    }
  });

  /**
   * Helper functie: shuffle
   * Schudt een array willekeurig door elkaar
   */
  function shuffle(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }

  // Grid en tekst animatie variabelen
  const gridAnimation = $('.grid-animation-2');
  const gridCells = gridAnimation.length ? Array.from(gridAnimation[0].children) : [];
  const imageGrids = $('.grid-container8, .grid-container8-1, .grid-container8-2, .grid-container8-3, .grid-container8-4, .grid-container8-5');
  const colors = ['#6E90DB', '#D49C0C', '#EB625E', '#A2C617', '#EB008B', '#e7cc44'];
  
  // Defineer tekstparen voor synchronisatie
  const textPairs = [
    { texts: ['#text1', '#text5'], gridIndex: 0 },
    { texts: ['#text2', '#text6'], gridIndex: 1 },
    { texts: ['#text3', '#text7'], gridIndex: 2 },
    { texts: ['#text4', '#text8'], gridIndex: 3 },
    { texts: ['#text9', '#text10'], gridIndex: 4 },
    { texts: ['#text11', '#text12'], gridIndex: 5 }
  ];
  
  /**
   * Instelbare waardes voor animatie-timing - OPNIEUW VERFIJND
   */
  const PHASE_DURATION = 4.2;        // Kortere totale fase
  const TEXT_IN_DURATION = 0.75;     // Iets snellere tekstanimatie
  const TEXT_VISIBLE_DURATION = 2.7; // Kortere zichtbaarheid
  const TEXT_OUT_DURATION = 0.75;    // Consistent met in-animatie
  
  // Grid animatie parameters - zonder scale animaties
  const FIRST_PHASE_PERCENT = 0.20;  // Eerste 20% van de cellen
  const FIRST_PHASE_DURATION = 0.4;  // Terug naar originele waarde
  const PAUSE_BETWEEN_PHASES = 1.8;  // Kortere pauze dan origineel
  const SECOND_PHASE_DURATION = 0.4; // Terug naar originele waarde
  const FULL_GRID_DURATION = 0.3;    // Iets langer zichtbaar dan origineel
  const DISAPPEAR_DURATION = 0.5;    // Originele waarde
  const STAGGER_VALUE = 0.02;        // Terug naar originele stagger waarde
  
  let currentImageIndex = 0;
  let currentColorIndex = 0;

  /**
   * Functie: resetAllAnimations
   * Zet alle animatie-elementen terug naar hun startpositie
   */
  function resetAllAnimations() {
    // Reset alle tekstelementen
    $(".split-chars-automatic").each(function() {
      gsap.set(this, { yPercent: 100 });
    });
    
    // Reset alle grid-cellen
    $(gridCells).each(function() {
      gsap.set(this, { scale: 0, backgroundColor: 'transparent' });
    });
    
    // Reset actieve grid
    imageGrids.removeClass('image-grid-active');
    if (imageGrids.eq(0).length) {
      imageGrids.eq(0).addClass('image-grid-active');
    }
    
    // Reset indices
    currentImageIndex = 0;
    currentColorIndex = 0;
    
    // Reset random patterns
    initializeRandomPatterns();
  }

  /**
   * Functie: animateTextPair - VERBETERD
   * Animeert een paar teksten (in en uit) met vloeiende beweging, maar iets sneller
   */
  function animateTextPair(textIds, timeline, position = 0) {
    const elements = [];
    
    // Verzamel alle geldige tekstelementen
    textIds.forEach(id => {
      const el = $(id);
      if (el.length === 0) return;
      
      const chars = el.find(".split-chars-automatic");
      if (chars.length === 0) return;
      
      elements.push(chars);
    });
    
    if (elements.length === 0) return timeline;
    
    // Reset elementen aan het begin
    timeline.set(elements, { yPercent: 100 }, position);
    
    // Animeer in - snellere versie
    timeline.to(elements, {
      yPercent: 0,
      duration: TEXT_IN_DURATION, 
      ease: "power3.out", // Behoud vloeiende curve
      stagger: { each: STAGGER_VALUE, from: "start" } 
    }, position);
    
    // Animeer uit - snellere versie
    timeline.to(elements, {
      yPercent: -100,
      duration: TEXT_OUT_DURATION,
      ease: "power3.in", // Behoud vloeiende curve
      stagger: { each: STAGGER_VALUE, from: "start" }
    }, position + TEXT_IN_DURATION + TEXT_VISIBLE_DURATION);
    
    return timeline;
  }

  /**
   * Functie: animateGridPhase - VERBETERD (zonder scale)
   * Animeert de gridcellen in fasen
   */
  function animateGridPhase(phaseIndex, timeline, position = 0) {
    if (gridCells.length === 0) return timeline;
    
    // Bereken het aantal cellen
    const totalCells = gridCells.length;
    const firstPhaseCount = Math.floor(totalCells * FIRST_PHASE_PERCENT);
    const secondPhaseCount = totalCells - firstPhaseCount;
    
    // Stel de kleur in
    const color = colors[phaseIndex % colors.length];
    
    // Update achtergrondkleuren, tekstkleuren EN animeer random patterns
    timeline.call(() => {
      updateBackgroundColors(color);
      updateTextColors(color);
      animateRandomPatterns();
    }, null, position);
    
    // Activeer de juiste grid aan het begin van de fase
    timeline.call(() => {
      imageGrids.removeClass('image-grid-active');
      imageGrids.eq(phaseIndex % imageGrids.length).addClass('image-grid-active');
    }, null, position);
    
    // Reset grid aan het begin
    timeline.set(gridCells, { 
      scale: 0,
      backgroundColor: color 
    }, position);
    
    // Shuffle alle cellen voor willekeurigheid
    const shuffledCells = shuffle([...gridCells]);
    
    // FASE 1: Eerste 20% snel animeren (instant zoals origineel)
    const firstPhaseCells = shuffledCells.slice(0, firstPhaseCount);
    timeline.to(firstPhaseCells, {
      scale: 1,
      duration: 0, // Instant zoals origineel
      stagger: FIRST_PHASE_DURATION / firstPhaseCount,
    }, position);
    
    // FASE 2: Resterende 80% animeren (instant zoals origineel)
    const secondPhaseCells = shuffledCells.slice(firstPhaseCount);
    timeline.to(secondPhaseCells, {
      scale: 1,
      duration: 0, // Instant zoals origineel
      stagger: SECOND_PHASE_DURATION / secondPhaseCount,
    }, position + FIRST_PHASE_DURATION + PAUSE_BETWEEN_PHASES);
    
    // Grid volledig zichtbaar houden en dan afbeelding wijzigen
    const fullGridTime = position + FIRST_PHASE_DURATION + PAUSE_BETWEEN_PHASES + SECOND_PHASE_DURATION;
    const changeImageAt = fullGridTime + FULL_GRID_DURATION;
    
    timeline.call(() => {
      const nextImageIndex = (phaseIndex + 1) % imageGrids.length;
      imageGrids.removeClass('image-grid-active');
      imageGrids.eq(nextImageIndex).addClass('image-grid-active');
    }, null, changeImageAt);
    
    // FASE 3: Alle cellen laten verdwijnen (instant zoals origineel)
    const disappearStart = changeImageAt + 0.1;
    
    // Nieuwe willekeurige volgorde voor het verdwijnen
    const disappearCells = shuffle([...gridCells]);
    timeline.to(disappearCells, {
      scale: 0,
      duration: 0, // Instant zoals origineel
      stagger: DISAPPEAR_DURATION / totalCells,
    }, disappearStart);
    
    return timeline;
  }

  /**
   * Functie: createSynchronizedAnimation
   * Creëert een master timeline die alle tekst- en grid-animaties perfect synchroniseert
   */
  function createSynchronizedAnimation() {
    // Stop bestaande animaties
    if (masterTimeline) masterTimeline.kill();
    
    // Reset alle animaties
    resetAllAnimations();
    
    // Maak nieuwe master timeline
    masterTimeline = gsap.timeline({
      repeat: -1,
      repeatDelay: 0.2, // Kortere pauze tussen herhalingen
    });
    
    // Voeg elke fase toe aan de master timeline
    let position = 0;
    
    textPairs.forEach((pair, index) => {
      // Animeer tekstpaar
      animateTextPair(pair.texts, masterTimeline, position);
      
      // Animeer bijbehorende grid-fase, start kort na de tekst begint
      animateGridPhase(index, masterTimeline, position + 0.3); 
      
      // Ga naar de volgende fase met minimale pauze ertussen
      position += PHASE_DURATION;
    });
    
    // Start de master timeline
    masterTimeline.play(0);
    return masterTimeline;
  }

  /**
   * Functie: restartAllAnimations
   * Herstart de volledige gesynchroniseerde animatie
   */
  function restartAllAnimations() {
    if (masterTimeline) masterTimeline.kill();
    createSynchronizedAnimation();
  }

  // Start de gesynchroniseerde animatie bij laden
  createSynchronizedAnimation();

  /**
   * Page Visibility API - Herstart animaties wanneer tabblad weer actief wordt
   */
  $(document).on("visibilitychange", function() {
    if (document.visibilityState === "visible") {
      restartAllAnimations();
    }
  });
});


// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!





// SCROLL TRIGGER ANIMATIE CODE KAART SECTION
window.addEventListener('DOMContentLoaded', () => {
  // ScrollTrigger inschakelen
  gsap.registerPlugin(ScrollTrigger);

  // Selecteer alle icon-elementen voor animatie
  const icons = document.querySelectorAll('.icons-wrap .icon');

  // Animatie instellen
  gsap.fromTo(icons,
    { scale: 0, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '.icons-wrap',
        start: 'top center',
        end: 'bottom center',
        toggleActions: 'play none none reverse',
        // markers: true // Zet aan voor debugging
      }
    }
  );
});
// SCROLL TRIGGER ANIMATIE CODE KAART SECTION END





// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!


// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!





// SCROLL TRIGGER ANIMATIE CODE KAART SECTION
window.addEventListener('DOMContentLoaded', () => {
  // ScrollTrigger inschakelen
  gsap.registerPlugin(ScrollTrigger);

  // Selecteer alle icon-elementen voor animatie
  const icons = document.querySelectorAll('.icons-wrap .icon');

  // Animatie instellen
  gsap.fromTo(icons,
    { scale: 0, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '.icons-wrap',
        start: 'top center',
        end: 'bottom center',
        toggleActions: 'play none none reverse',
        // markers: true // Zet aan voor debugging
      }
    }
  );
});
// SCROLL TRIGGER ANIMATIE CODE KAART SECTION END





// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!

// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!





// SCROLL TRIGGER ANIMATIE CODE KAART SECTION
window.addEventListener('DOMContentLoaded', () => {
  // ScrollTrigger inschakelen
  gsap.registerPlugin(ScrollTrigger);

  // Selecteer alle icon-elementen voor animatie
  const icons = document.querySelectorAll('.icons-wrap .icon');

  // Animatie instellen
  gsap.fromTo(icons,
    { scale: 0, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '.icons-wrap',
        start: 'top center',
        end: 'bottom center',
        toggleActions: 'play none none reverse',
        // markers: true // Zet aan voor debugging
      }
    }
  );
});
// SCROLL TRIGGER ANIMATIE CODE KAART SECTION END





// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!

// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!





// SCROLL TRIGGER ANIMATIE CODE KAART SECTION
window.addEventListener('DOMContentLoaded', () => {
  // ScrollTrigger inschakelen
  gsap.registerPlugin(ScrollTrigger);

  // Selecteer alle icon-elementen voor animatie
  const icons = document.querySelectorAll('.icons-wrap .icon');

  // Animatie instellen
  gsap.fromTo(icons,
    { scale: 0, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '.icons-wrap',
        start: 'top center',
        end: 'bottom center',
        toggleActions: 'play none none reverse',
        // markers: true // Zet aan voor debugging
      }
    }
  );
});
// SCROLL TRIGGER ANIMATIE CODE KAART SECTION END





// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!


// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!





// SCROLL TRIGGER ANIMATIE CODE KAART SECTION
window.addEventListener('DOMContentLoaded', () => {
  // ScrollTrigger inschakelen
  gsap.registerPlugin(ScrollTrigger);

  // Selecteer alle icon-elementen voor animatie
  const icons = document.querySelectorAll('.icons-wrap .icon');

  // Animatie instellen
  gsap.fromTo(icons,
    { scale: 0, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '.icons-wrap',
        start: 'top center',
        end: 'bottom center',
        toggleActions: 'play none none reverse',
        // markers: true // Zet aan voor debugging
      }
    }
  );
});
// SCROLL TRIGGER ANIMATIE CODE KAART SECTION END





// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!
// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!





// SCROLL TRIGGER ANIMATIE CODE KAART SECTION
window.addEventListener('DOMContentLoaded', () => {
  // ScrollTrigger inschakelen
  gsap.registerPlugin(ScrollTrigger);

  // Selecteer alle icon-elementen voor animatie
  const icons = document.querySelectorAll('.icons-wrap .icon');

  // Animatie instellen
  gsap.fromTo(icons,
    { scale: 0, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '.icons-wrap',
        start: 'top center',
        end: 'bottom center',
        toggleActions: 'play none none reverse',
        // markers: true // Zet aan voor debugging
      }
    }
  );
});
// SCROLL TRIGGER ANIMATIE CODE KAART SECTION END





// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!

// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!





// SCROLL TRIGGER ANIMATIE CODE KAART SECTION
window.addEventListener('DOMContentLoaded', () => {
  // ScrollTrigger inschakelen
  gsap.registerPlugin(ScrollTrigger);

  // Selecteer alle icon-elementen voor animatie
  const icons = document.querySelectorAll('.icons-wrap .icon');

  // Animatie instellen
  gsap.fromTo(icons,
    { scale: 0, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'elastic.out(1, 0.5)',
      scrollTrigger: {
        trigger: '.icons-wrap',
        start: 'top center',
        end: 'bottom center',
        toggleActions: 'play none none reverse',
        // markers: true // Zet aan voor debugging
      }
    }
  );
});
// SCROLL TRIGGER ANIMATIE CODE KAART SECTION END





// FULL HERO ANIMATION CODE  -----------------------------------------------------------------------------  !END!






  // Initialize GSAP
  gsap.registerPlugin(ScrollTrigger);

function initStackingNav() {
    const e = document.querySelectorAll(".stacking-card");
    if (!e) return;
    e.forEach(((e, t) => {
        let o = e.previousElementSibling;
        gsap.timeline({
            scrollTrigger: {
                trigger: e,
                start: "top 65%",
                end: "top top",
                scrub: 1
            }
        }).fromTo(o, {
            scale: 1,
            filter: "blur(0px)" // Start without blur
        }, {
            scale: .85,
            filter: "blur(3px)" // End with blur
        }).fromTo(e, {
            boxShadow: "0px 0px 0px 0px rgba(0, 0, 0, 0.02)"
        }, {
            boxShadow: "0px -49px 49px 0px rgba(0, 0, 0, 0.02)"
        })
    }));
}
initStackingNav(); // Call the function to initialize





// GSAP CMS Slider Animatie - Per kaartje
(function() {
    if (typeof gsap === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js';
        script.onload = init;
        document.head.appendChild(script);
    } else {
        init();
    }

    function init() {
        // Vind alle event cards
        const eventCards = document.querySelectorAll('.event-card2');
        
        eventCards.forEach(card => {
            // Vind elementen binnen deze specifieke card
            const outerCard = card.querySelector('.flipcard-wrapper-outer');
            const impressieCard = card.querySelector('.flipcard-wrapper-impressie');
            const impressieBtn = card.querySelector('[data-impressie-btn]');
            const terugBtn = card.querySelector('[data-terug-btn]');
            
            // Skip als elementen niet gevonden worden
            if (!outerCard || !impressieCard || !impressieBtn) return;
            
            // Initiële state voor deze card
            gsap.set(impressieCard, { 
                opacity: 0, 
                scale: 0.8, 
                display: 'none'
            });
            
            // Naar impressie animatie
            function showImpressie() {
                const tl = gsap.timeline();
                
                tl.to(outerCard, {
                    duration: 0.4,
                    scale: 0.8,
                    opacity: 0,
                    ease: "back.in(1.7)",
                    onComplete: () => gsap.set(outerCard, { display: 'none' })
                })
                .set(impressieCard, { display: 'block', opacity: 0, scale: 0.8 })
                .to(impressieCard, {
                    duration: 0.5,
                    scale: 1,
                    opacity: 1,
                    ease: "back.out(1.7)"
                }, "-=0.1");
            }
            
            // Terug naar outer animatie
            function showOuter() {
                const tl = gsap.timeline();
                
                tl.to(impressieCard, {
                    duration: 0.4,
                    scale: 0.8,
                    opacity: 0,
                    ease: "back.in(1.7)",
                    onComplete: () => gsap.set(impressieCard, { display: 'none' })
                })
                .set(outerCard, { display: 'block', opacity: 0, scale: 0.8 })
                .to(outerCard, {
                    duration: 0.5,
                    scale: 1,
                    opacity: 1,
                    ease: "back.out(1.7)"
                }, "-=0.1");
            }
            
            // Event listeners voor deze specifieke card
            impressieBtn.addEventListener('click', showImpressie);
            
            if (terugBtn) {
                terugBtn.addEventListener('click', showOuter);
            }
        });
    }
})();














    // footer 3x3 code 

    document.addEventListener('DOMContentLoaded', () => {
      // Genereer grids
      const gridConfigs = [
        { containerClass: 'grid-container-footer-cards-1',  cellClass: 'grid-cell-footer-cards-1' },
        { containerClass: 'grid-container-footer-cards-1-2', cellClass: 'grid-cell-footer-cards-2' },
        
         { containerClass: 'grid-container-footer-cards-3',  cellClass: 'grid-cell-footer-cards-3' },
        { containerClass: 'grid-container-footer-cards-3-3', cellClass: 'grid-cell-footer-cards-3-3' },
      ];
    
      gridConfigs.forEach(config => {
        // Selecteer *alle* containers met deze class
        const containers = document.querySelectorAll(`.${config.containerClass}`);
        
        // Voor elke container:
        containers.forEach(container => {
          // Maak de container leeg voor we nieuwe cellen toevoegen
          container.innerHTML = '';
          
          // We willen 3 rijen en 3 kolommen
          for (let y = 0; y < 3; y++) {
            for (let x = 0; x < 3; x++) {
              const cell = document.createElement('div');
              cell.className = config.cellClass;
    
              // De positie (%) van dit blokje binnen de achtergrond
              // (3 kolommen => denominator 2, 3 rijen => denominator 2)
              const xPos = (x / 2) * 100; // 0%, 50%, 100%
              const yPos = (y / 2) * 100; // 0%, 50%, 100%
    
              // Stel de background-position in op dit percentage
              cell.style.backgroundPosition = `${xPos}% ${yPos}%`;
              
              container.appendChild(cell);
            }
          }
        });
      });
    });




// pixelated card code zonder kleur change 


  document.addEventListener('DOMContentLoaded', function () {
    // Configuratie voor het eerste grid
    const grid1Config = {
      rows: 4,  // Aantal rijen voor grid 1
      cols: 5,  // Aantal kolommen voor grid 1
      pixelClass: 'pixelated-image-card__pixel1',  // Klasse voor pixels in grid 1 die van kleur veranderd moet worden op basis van een kleur binnen mijn Webflow cms ( dit moet jij doen)
      revealAttr: '[data-pixelated-image-reveal-1]',  // Attribuut voor grid 1
      gridAttr: '[data-pixelated-image-reveal-grid-1]',  // Attribuut voor grid 1
      activeAttr: '[data-pixelated-image-reveal-active-1]'  // Attribuut voor actieve kaart in grid 1
    };
  
    // Configuratie voor het tweede grid
    const grid2Config = {
      rows: 3,  // Aantal rijen voor grid 2
      cols: 3,  // Aantal kolommen voor grid 2
      pixelClass: 'pixelated-image-card__pixel2',  //  Klasse voor pixels in grid 2 waarvan ik ook de kleur wil kunnen uikiezen
      revealAttr: '[data-pixelated-image-reveal-2]',  // Attribuut voor grid 2
      gridAttr: '[data-pixelated-image-reveal-grid-2]',  // Attribuut voor grid 2
      activeAttr: '[data-pixelated-image-reveal-active-2]'  // Attribuut voor actieve kaart in grid 2
    };
  
    const animationStepDuration = 0.3;
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches;
  
  
  
    function initializeGrid(config) {
      const pixelWidth = 100 / config.cols;
      const pixelHeight = 100 / config.rows;
    
      const cards = document.querySelectorAll(config.revealAttr);
    
      cards.forEach((card) => {
        const pixelGrid = card.querySelector(config.gridAttr);
        const activeCard = card.querySelector(config.activeAttr);
        const pixelColor = card.getAttribute('data-pixel-color'); // Lees de kleur uit het data-attribuut
    
        // Verwijder bestaande pixels
        const existingPixels = pixelGrid.querySelectorAll(`.${config.pixelClass}`);
        existingPixels.forEach(pixel => pixel.remove());
    
        // Maak het grid
        for (let row = 0; row < config.rows; row++) {
          for (let col = 0; col < config.cols; col++) {
            const pixel = document.createElement('div');
            pixel.classList.add(config.pixelClass);
            pixel.style.width = `${pixelWidth}%`;
            pixel.style.height = `${pixelHeight}%`;
            pixel.style.left = `${col * pixelWidth}%`;
            pixel.style.top = `${row * pixelHeight}%`;
            pixel.style.borderRadius = '15px';
    
            // Gebruik de kleur uit het data-attribuut
            if (pixelColor) {
              pixel.style.backgroundColor = pixelColor;
            }
    
            pixelGrid.appendChild(pixel);
          }
        }
    
        const pixels = pixelGrid.querySelectorAll(`.${config.pixelClass}`);
        const totalPixels = pixels.length;
        const staggerDuration = animationStepDuration / totalPixels;
    
        let isActive = false;
        let delayedCall;
    
        const animatePixels = (activate) => {
          isActive = activate;
          gsap.killTweensOf(pixels);
          if (delayedCall) delayedCall.kill();
          gsap.set(pixels, { display: 'none' });
    
          gsap.to(pixels, {
            display: 'block',
            duration: 0,
            stagger: { each: staggerDuration, from: 'random' }
          });
    
          delayedCall = gsap.delayedCall(animationStepDuration, () => {
            activate ? activeCard.style.display = 'block' : activeCard.style.display = 'none';
            activeCard.style.pointerEvents = 'none';
          });
    
          gsap.to(pixels, {
            display: 'none',
            duration: 0,
            delay: animationStepDuration,
            stagger: { each: staggerDuration, from: 'random' }
          });
        };
    
        if (isTouchDevice) {
          card.addEventListener('click', () => animatePixels(!isActive));
        } else {
          card.addEventListener('mouseenter', () => !isActive && animatePixels(true));
          card.addEventListener('mouseleave', () => isActive && animatePixels(false));
        }
      });
    }

  initializeGrid(grid1Config);
  initializeGrid(grid2Config);
});







// SLIDER INITIALISATIE - Werkt met data-slider="naam"
document.querySelectorAll("[data-slider]").forEach((swiperEl) => {
  const sliderName = swiperEl.getAttribute("data-slider");
  
  new Swiper(swiperEl, {
    loop: false,
    spaceBetween: 32,
    allowTouchMove: true,
    freeMode: false,
    slidesPerView: "auto",
    navigation: {
      nextEl: `[data-slider-next="${sliderName}"]`,
      prevEl: `[data-slider-prev="${sliderName}"]`
    }
  });
});



function initMarqueeScrollDirection() {
  document.querySelectorAll('[data-marquee-scroll-direction-target]').forEach((marquee) => {
    // Query marquee elements
    const marqueeContent = marquee.querySelector('[data-marquee-collection-target]');
    const marqueeScroll = marquee.querySelector('[data-marquee-scroll-target]');
    if (!marqueeContent || !marqueeScroll) return;

    // Get data attributes
    const { marqueeSpeed: speed, marqueeDirection: direction, marqueeDuplicate: duplicate, marqueeScrollSpeed: scrollSpeed } = marquee.dataset;

    // Convert data attributes to usable types
    const marqueeSpeedAttr = parseFloat(speed);
    const marqueeDirectionAttr = direction === 'right' ? 1 : -1; // 1 for right, -1 for left
    const duplicateAmount = parseInt(duplicate || 0);
    const scrollSpeedAttr = parseFloat(scrollSpeed);
    const speedMultiplier = window.innerWidth < 479 ? 0.25 : window.innerWidth < 991 ? 0.5 : 1;

    let marqueeSpeed = marqueeSpeedAttr * (marqueeContent.offsetWidth / window.innerWidth) * speedMultiplier;

    // Precompute styles for the scroll container
    marqueeScroll.style.marginLeft = `${scrollSpeedAttr * -1}%`;
    marqueeScroll.style.width = `${(scrollSpeedAttr * 2) + 100}%`;

    // Duplicate marquee content
    if (duplicateAmount > 0) {
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < duplicateAmount; i++) {
        fragment.appendChild(marqueeContent.cloneNode(true));
      }
      marqueeScroll.appendChild(fragment);
    }

    // GSAP animation for marquee content
    const marqueeItems = marquee.querySelectorAll('[data-marquee-collection-target]');
    const animation = gsap.to(marqueeItems, {
      xPercent: -100, // Move completely out of view
      repeat: -1,
      duration: marqueeSpeed,
      ease: 'linear'
    }).totalProgress(0.5);

    // Initialize marquee in the correct direction
    gsap.set(marqueeItems, { xPercent: marqueeDirectionAttr === 1 ? 100 : -100 });
    animation.timeScale(marqueeDirectionAttr); // Set correct direction
    animation.play(); // Start animation immediately

    // Set initial marquee status
    marquee.setAttribute('data-marquee-status', 'normal');

    // ScrollTrigger logic for direction inversion
    ScrollTrigger.create({
      trigger: marquee,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const isInverted = self.direction === 1; // Scrolling down
        const currentDirection = isInverted ? -marqueeDirectionAttr : marqueeDirectionAttr;

        // Update animation direction and marquee status
        animation.timeScale(currentDirection);
        marquee.setAttribute('data-marquee-status', isInverted ? 'normal' : 'inverted');
      }
    });

    // Extra speed effect on scroll
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: marquee,
        start: '0% 100%',
        end: '100% 0%',
        scrub: 0
      }
    });

    const scrollStart = marqueeDirectionAttr === -1 ? scrollSpeedAttr : -scrollSpeedAttr;
    const scrollEnd = -scrollStart;

    tl.fromTo(marqueeScroll, { x: `${scrollStart}vw` }, { x: `${scrollEnd}vw`, ease: 'none' });
  });
}

// VERTICAL MARQUEE (rotated 90deg, still uses xPercent) - voor [data-marquee-scroll-direction-vertical-target]
function initMarqueeScrollDirectionVertical() {
  document.querySelectorAll('[data-marquee-scroll-direction-vertical-target]').forEach((marquee) => {
    // Query marquee elements
    const marqueeContent = marquee.querySelector('[data-marquee-collection-target]');
    const marqueeScroll = marquee.querySelector('[data-marquee-scroll-target]');
    if (!marqueeContent || !marqueeScroll) return;

    // Get data attributes
    const { marqueeSpeed: speed, marqueeDirection: direction, marqueeDuplicate: duplicate, marqueeScrollSpeed: scrollSpeed } = marquee.dataset;

    // Convert data attributes to usable types
    const marqueeSpeedAttr = parseFloat(speed);
    const marqueeDirectionAttr = direction === 'right' ? 1 : -1; // right = down visueel, left = up visueel
    const duplicateAmount = parseInt(duplicate || 0);
    const scrollSpeedAttr = parseFloat(scrollSpeed);
    const speedMultiplier = window.innerWidth < 479 ? 0.25 : window.innerWidth < 991 ? 0.5 : 1;

    let marqueeSpeed = marqueeSpeedAttr * (marqueeContent.offsetWidth / window.innerWidth) * speedMultiplier;

    // Precompute styles for the scroll container (blijft horizontaal, maar gedraaid)
    marqueeScroll.style.marginLeft = `${scrollSpeedAttr * -1}%`;
    marqueeScroll.style.width = `${(scrollSpeedAttr * 2) + 100}%`;

    // Duplicate marquee content
    if (duplicateAmount > 0) {
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < duplicateAmount; i++) {
        fragment.appendChild(marqueeContent.cloneNode(true));
      }
      marqueeScroll.appendChild(fragment);
    }

    // GSAP animation - nog steeds xPercent (want element is gedraaid)
    const marqueeItems = marquee.querySelectorAll('[data-marquee-collection-target]');
    const animation = gsap.to(marqueeItems, {
      xPercent: -100, // Blijft horizontal, maar lijkt vertical door rotatie
      repeat: -1,
      duration: marqueeSpeed,
      ease: 'linear'
    }).totalProgress(0.5);

    // Initialize marquee in the correct direction
    gsap.set(marqueeItems, { xPercent: marqueeDirectionAttr === 1 ? 100 : -100 });
    animation.timeScale(marqueeDirectionAttr);
    animation.play();

    // Set initial marquee status
    marquee.setAttribute('data-marquee-status', 'normal');

    // ScrollTrigger logic for direction inversion
    ScrollTrigger.create({
      trigger: marquee,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const isInverted = self.direction === 1; // Scrolling down
        const currentDirection = isInverted ? -marqueeDirectionAttr : marqueeDirectionAttr;

        // Update animation direction and marquee status
        animation.timeScale(currentDirection);
        marquee.setAttribute('data-marquee-status', isInverted ? 'normal' : 'inverted');
      }
    });

    // Extra speed effect on scroll - gebruik Y omdat element 90deg gedraaid is
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: marquee,
        start: '0% 100%',
        end: '100% 0%',
        scrub: 0
      }
    });

    const scrollStart = marqueeDirectionAttr === -1 ? scrollSpeedAttr : -scrollSpeedAttr;
    const scrollEnd = -scrollStart;

    tl.fromTo(marqueeScroll, { y: `${scrollStart}vw` }, { y: `${scrollEnd}vw`, ease: 'none' });
  });
}

// Initialize Both Marquees
document.addEventListener('DOMContentLoaded', () => {
  initMarqueeScrollDirection(); // Horizontal
  initMarqueeScrollDirectionVertical(); // Vertical
});






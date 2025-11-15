// Custom code for main page

console.log('customcode-mainpage.js loaded');

// Image loop animation
document.addEventListener('DOMContentLoaded', function() {
  const wrapper = document.querySelector('.imageloop-wrapper');

  if (!wrapper) {
    console.log('imageloop-wrapper not found');
    return;
  }

  const images = wrapper.querySelectorAll('.streetart-img');

  if (images.length === 0) {
    console.log('No images found');
    return;
  }

  // Hide all images initially
  images.forEach(img => {
    img.style.display = 'none';
  });

  let currentIndex = 0;

  // Show first image
  images[0].style.display = 'block';

  // Loop through images
  setInterval(() => {
    // Hide current image
    images[currentIndex].style.display = 'none';

    // Move to next image
    currentIndex = (currentIndex + 1) % images.length;

    // Show next image
    images[currentIndex].style.display = 'block';
  }, 250); // Change image every 250ms (adjust speed here)
});

// Nav scroll animation with GSAP
document.addEventListener('DOMContentLoaded', function() {
  const navLeft = document.querySelector('.nav-main-left');
  const navRight = document.querySelector('.nav-main-right');
  const navCenter = document.querySelector('.nav-center-desktop');

  if (!navLeft || !navRight || !navCenter) {
    console.log('Nav elements not found');
    return;
  }

  let lastScrollTop = 0;
  let scrollTimeout;
  let isNavHidden = false;

  function hideNav() {
    if (isNavHidden) return;
    isNavHidden = true;

    // Funky animations voor bold design
    gsap.to(navLeft, {
      x: -200,
      opacity: 0,
      duration: 0.6,
      ease: "back.in(1.7)"
    });

    gsap.to(navRight, {
      x: 200,
      opacity: 0,
      duration: 0.6,
      ease: "back.in(1.7)"
    });

    gsap.to(navCenter, {
      y: -150,
      opacity: 0,
      duration: 0.6,
      ease: "back.in(1.7)"
    });
  }

  function showNav() {
    if (!isNavHidden) return;
    isNavHidden = false;

    // Funky animations terug
    gsap.to(navLeft, {
      x: 0,
      opacity: 1,
      duration: 0.8,
      ease: "back.out(1.7)"
    });

    gsap.to(navRight, {
      x: 0,
      opacity: 1,
      duration: 0.8,
      ease: "back.out(1.7)"
    });

    gsap.to(navCenter, {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: "back.out(1.7)"
    });
  }

  window.addEventListener('scroll', function() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // Clear previous timeout
    clearTimeout(scrollTimeout);

    // Als we naar boven scrollen
    if (scrollTop < lastScrollTop) {
      showNav();
    }
    // Als we naar beneden scrollen en niet helemaal bovenaan zijn
    else if (scrollTop > 100) {
      hideNav();
    }

    // Als we stoppen met scrollen, show nav na 0.8sec
    scrollTimeout = setTimeout(() => {
      showNav();
    }, 800);

    lastScrollTop = scrollTop;
  });
});

// Swiper slider card animations with ScrollTrigger
document.addEventListener('DOMContentLoaded', function() {
  // Wacht tot GSAP en ScrollTrigger geladen zijn
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.log('GSAP of ScrollTrigger niet gevonden');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const swiperSlides = document.querySelectorAll('.swiper-slide');

  if (swiperSlides.length === 0) {
    console.log('Geen swiper slides gevonden');
    return;
  }

  // Set initial state voor alle cards
  gsap.set(swiperSlides, {
    opacity: 0,
    y: 150,
    scale: 0.7,
    rotation: -8
  });

  // Set initial state voor icons in de cards
  swiperSlides.forEach(slide => {
    const hartje = slide.querySelector('.midden-boven-like');
    const themaIcon = slide.querySelector('.midden-boven2');

    if (hartje) {
      gsap.set(hartje, {
        opacity: 0,
        scale: 0,
        rotation: 180
      });
    }

    if (themaIcon) {
      gsap.set(themaIcon, {
        opacity: 0,
        scale: 0,
        rotation: -90
      });
    }
  });

  // ScrollTrigger voor de slider
  ScrollTrigger.create({
    trigger: swiperSlides[0].closest('.swiper-container') || swiperSlides[0].parentElement,
    start: 'top 80%',
    onEnter: () => {
      // Animeer cards 1 voor 1 snel binnen met timeline
      swiperSlides.forEach((slide, index) => {
        const tl = gsap.timeline({
          delay: index * 0.12 // Snelle stagger
        });

        const hartje = slide.querySelector('.midden-boven-like');
        const themaIcon = slide.querySelector('.midden-boven2');

        // Card animatie
        tl.to(slide, {
          opacity: 1,
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 0.7,
          ease: 'power3.out'
        });

        // Hartje komt er METEEN achteraan
        if (hartje) {
          tl.to(hartje, {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.5,
            ease: 'back.out(1.7)'
          }, '-=0.5'); // Overlapt met card animatie
        }

        // Thema icon iets later
        if (themaIcon) {
          tl.to(themaIcon, {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.5,
            ease: 'back.out(1.7)'
          }, '-=0.3');
        }
      });
    },
    once: true
  });
});

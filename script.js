document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollReveal();
  initCursorGlow();
  initParticles();
  initParallax();
  initLightbox();
  initGalleryUpload();
  initContactForm();
  initActiveNavLink();
  initTyping();
  initCounters();
  initSkillBars();
  initProjectSliders();
  initHero3D();
  initTiltCards();
  initMagneticGlow();
});

function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, (index % 6) * 70);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  reveals.forEach(el => observer.observe(el));
}

function initCursorGlow() {
  const glow = document.querySelector('.cursor-glow');
  if (!glow || !window.matchMedia('(pointer: fine)').matches) return;

  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    const count = Math.min(80, Math.floor(window.innerWidth / 18));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 0.5,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.5 + 0.2,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p, i) => {
      p.x += p.speedX;
      p.y += p.speedY;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(167, 139, 250, ${p.opacity})`;
      ctx.fill();

      particles.slice(i + 1).forEach((p2) => {
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(6, 182, 212, ${0.12 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });

    animationId = requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animationId);
    } else {
      draw();
    }
  });
}

function initParallax() {
  const orbs = document.querySelectorAll('.hero-orb, .aurora');
  if (!orbs.length) return;

  window.addEventListener('scroll', () => {
    const scroll = window.scrollY;
    orbs.forEach((orb, i) => {
      const speed = 0.08 + i * 0.04;
      orb.style.transform = `translateY(${scroll * speed}px)`;
    });
  });
}

function initGalleryUpload() {
  const uploadInput = document.getElementById('galleryUpload');
  const galleryGrid = document.getElementById('galleryGrid');

  if (!uploadInput || !galleryGrid) return;

  uploadInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    files.forEach((file, index) => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const placeholders = galleryGrid.querySelectorAll('.gallery-placeholder');
        const emptySlot = Array.from(placeholders).find(
          slot => !slot.querySelector('img')
        );

        if (emptySlot) {
          const img = document.createElement('img');
          img.src = event.target.result;
          img.alt = `App screenshot ${index + 1}`;
          img.className = 'gallery-img';
          emptySlot.appendChild(img);
        } else {
          const item = document.createElement('div');
          item.className = 'gallery-item reveal visible';
          const img = document.createElement('img');
          img.src = event.target.result;
          img.alt = `App screenshot ${galleryGrid.children.length + 1}`;
          img.className = 'gallery-img';
          item.appendChild(img);
          galleryGrid.appendChild(item);
          if (window.initLightboxForItem) window.initLightboxForItem(item);
        }
      };
      reader.readAsDataURL(file);
    });

    uploadInput.value = '';
  });
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let slides = [];
  let currentIndex = 0;

  function updateNav() {
    const showNav = slides.length > 1;
    lightboxPrev.classList.toggle('hidden', !showNav);
    lightboxNext.classList.toggle('hidden', !showNav);
    lightboxCounter.textContent = showNav ? `${currentIndex + 1} / ${slides.length}` : '';
  }

  function showSlide(index) {
    if (!slides.length) return;
    currentIndex = (index + slides.length) % slides.length;
    const slide = slides[currentIndex];
    lightboxImg.src = slide.src;
    lightboxImg.alt = slide.alt;
    lightboxCaption.textContent = slide.caption || slide.alt || '';
    updateNav();
  }

  function openLightbox(newSlides, startIndex = 0) {
    slides = newSlides;
    currentIndex = startIndex;
    showSlide(currentIndex);
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function openSingleLightbox(src, alt) {
    openLightbox([{ src, alt, caption: alt }], 0);
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    slides = [];
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', (e) => { e.stopPropagation(); prevSlide(); });
  lightboxNext.addEventListener('click', (e) => { e.stopPropagation(); nextSlide(); });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
  });

  function getProjectSlides(group) {
    return Array.from(group.querySelectorAll('.project-image img')).map((img) => {
      const card = img.closest('.project-card');
      const title = card?.querySelector('.project-info h3')?.textContent?.trim();
      return {
        src: img.src,
        alt: img.alt,
        caption: title || img.alt,
      };
    });
  }

  function initLightboxForItem(item) {
    const placeholder = item.querySelector('.gallery-placeholder') || item;
    placeholder.style.cursor = 'pointer';
    placeholder.addEventListener('click', () => {
      const img = item.querySelector('.gallery-img') || item.querySelector('img');
      if (img) openSingleLightbox(img.src, img.alt);
    });
  }

  document.querySelectorAll('.gallery-item').forEach(initLightboxForItem);

  document.querySelectorAll('details.project-group').forEach((group) => {
    const slidesForGroup = () => getProjectSlides(group);

    group.querySelectorAll('.project-card').forEach((card) => {
      const img = card.querySelector('.project-image img');
      if (!img) return;

      const openProjectLightbox = () => {
        const allSlides = slidesForGroup();
        const index = allSlides.findIndex((slide) => slide.src === img.src);
        openLightbox(allSlides, index >= 0 ? index : 0);
      };

      card.querySelector('.project-image')?.addEventListener('click', openProjectLightbox);
      card.querySelectorAll('.project-view-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          openProjectLightbox();
        });
      });
    });
  });

  window.initLightboxForItem = initLightboxForItem;
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:iqra.rasheed@email.com?subject=${subject}&body=${body}`;

    form.reset();
  });
}

function initActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');

  function updateActiveLink() {
    // Only run if lightbox is not open
    if (document.getElementById('lightbox')?.classList.contains('active')) return;

    let current = '';
    const scrollY = window.scrollY;
    const offset = 150; // navbar height + buffer

    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      const sectionTop = rect.top + scrollY - offset;
      const sectionBottom = sectionTop + rect.height;

      if (scrollY >= sectionTop && scrollY < sectionBottom) {
        current = section.getAttribute('id');
      }
    });

    // Fallback: if no section matched, pick the last one above viewport
    if (!current) {
      sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const sectionTop = rect.top + scrollY - offset;
        if (scrollY >= sectionTop) {
          current = section.getAttribute('id');
        }
      });
    }

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  // Also run on load after images settle
  window.addEventListener('load', updateActiveLink);
}


function initTyping() {
  const typedTextSpan = document.querySelector('.typed-text');
  if (!typedTextSpan) return;
  const textArray = ['Flutter Developer', 'Mobile App Developer', 'UI Designer'];
  const typingDelay = 100;
  const erasingDelay = 50;
  const newTextDelay = 2000;
  let textArrayIndex = 0;
  let charIndex = 0;

  function type() {
    if (charIndex < textArray[textArrayIndex].length) {
      typedTextSpan.textContent += textArray[textArrayIndex].charAt(charIndex);
      charIndex++;
      setTimeout(type, typingDelay);
    } else {
      setTimeout(erase, newTextDelay);
    }
  }

  function erase() {
    if (charIndex > 0) {
      typedTextSpan.textContent = textArray[textArrayIndex].substring(0, charIndex - 1);
      charIndex--;
      setTimeout(erase, erasingDelay);
    } else {
      textArrayIndex++;
      if (textArrayIndex >= textArray.length) textArrayIndex = 0;
      setTimeout(type, typingDelay + 1100);
    }
  }

  setTimeout(type, newTextDelay + 250);
}

function initCounters() {
  const counters = document.querySelectorAll('.stat-number');
  const speed = 200;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = +counter.getAttribute('data-target');
        
        const updateCount = () => {
          const count = +counter.innerText;
          const inc = target / speed;
          
          if (count < target) {
            counter.innerText = Math.ceil(count + inc);
            setTimeout(updateCount, 15);
          } else {
            counter.innerText = target;
          }
        };
        
        updateCount();
        observer.unobserve(counter);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

function initSkillBars() {
  const skillFills = document.querySelectorAll('.skill-progress-fill');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        fill.style.width = fill.getAttribute('data-width');
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.5 });

  skillFills.forEach(fill => observer.observe(fill));
}

function initProjectSliders() {
  const sliders = document.querySelectorAll('.project-slider-container');
  
  sliders.forEach(container => {
    const slider = container.querySelector('.project-slider');
    const images = slider.querySelectorAll('img');
    const prevBtn = container.querySelector('.prev-btn');
    const nextBtn = container.querySelector('.next-btn');
    const dotsContainer = container.querySelector('.slider-dots');
    
    if (images.length <= 1) {
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      return;
    }
    
    let currentIndex = 0;
    
    // Create dots
    images.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.classList.add('slider-dot');
      if (idx === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);
    });
    
    const dots = dotsContainer.querySelectorAll('.slider-dot');
    
    function goToSlide(index) {
      images[currentIndex].classList.remove('active');
      dots[currentIndex].classList.remove('active');
      
      currentIndex = index;
      
      images[currentIndex].classList.add('active');
      dots[currentIndex].classList.add('active');
    }
    
    prevBtn.addEventListener('click', () => {
      let index = currentIndex - 1;
      if (index < 0) index = images.length - 1;
      goToSlide(index);
    });
    
    nextBtn.addEventListener('click', () => {
      let index = currentIndex + 1;
      if (index >= images.length) index = 0;
      goToSlide(index);
    });
  });
}

/* =========================================
   3D UPGRADE — hero device + tilt cards
   ========================================= */

function initHero3D() {
  const stage = document.getElementById('heroStage');
  const phone = document.getElementById('heroPhone');
  if (!stage || !phone) return;

  const fine = window.matchMedia('(pointer: fine)').matches;
  if (!fine) return;

  let targetX = -18, targetY = 6;
  let currentX = -18, currentY = 6;

  stage.addEventListener('mousemove', (e) => {
    const rect = stage.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;   // 0 -> 1
    const py = (e.clientY - rect.top) / rect.height;    // 0 -> 1
    targetY = -18 + (px - 0.5) * 34;   // rotateY range
    targetX = 6 - (py - 0.5) * 26;     // rotateX range
  });

  stage.addEventListener('mouseleave', () => {
    targetX = 6;
    targetY = -18;
  });

  function animate() {
    currentX += (targetX - currentX) * 0.06;
    currentY += (targetY - currentY) * 0.06;
    phone.style.transform = `rotateX(${currentX}deg) rotateY(${currentY}deg)`;
    requestAnimationFrame(animate);
  }
  animate();
}

function initTiltCards() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const selector = '.skill-card, .featured-project-card, .certificate-card, .gallery-item, .about-profile-card';
  const cards = document.querySelectorAll(selector);

  cards.forEach((card) => {
    card.classList.add('tilt-3d');
    let rafId = null;

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.08s linear';
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 14;
      const rotateX = (0.5 - py) * 14;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });
    });

    card.addEventListener('mouseleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
      card.style.transform = '';
    });
  });
}

function initMagneticGlow() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const targets = document.querySelectorAll('.btn-primary, .btn-outline, .float-cta');

  targets.forEach((el) => {
    const glow = document.createElement('span');
    glow.className = 'btn-magnet-glow';
    el.appendChild(glow);

    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      glow.style.left = (e.clientX - rect.left) + 'px';
      glow.style.top = (e.clientY - rect.top) + 'px';
    });
  });
}

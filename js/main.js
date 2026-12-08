/**
 * U&I Physiotherapy Clinic — Core Shared Interactions (js/main.js)
 * Handles header state, active page navigation, mobile drawer,
 * treatment & condition filters, verified testimonial carousel,
 * scroll-to-top button, and progressive reveal animations.
 */

(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* 1. Sticky Header & Scroll-to-Top Button */
  const header = document.getElementById('siteHeader');
  const topBtn = document.getElementById('scrollTopBtn');

  function handleScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (topBtn) topBtn.classList.toggle('is-visible', y > 360);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 2. Active Navigation Highlighting across Multi-Page Routes */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav .nav-link, .mobile-nav-list .mobile-nav-link').forEach((link) => {
    const href = (link.getAttribute('href') || '').split('#')[0] || 'index.html';
    const isMatch = href === currentPage;
    link.classList.toggle('is-active', isMatch);
    if (isMatch) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  /* 3. Mobile Drawer Menu */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && drawerClose) {
      drawerClose.focus();
    } else if (!open) {
      menuToggle.focus();
    }
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      setDrawerOpen(!mobileDrawer.classList.contains('is-open'));
    });

    if (drawerClose) {
      drawerClose.addEventListener('click', () => setDrawerOpen(false));
    }

    mobileDrawer.querySelectorAll('[data-close-drawer], .mobile-nav-link').forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  /* 3b. Home Page Interactive Treatment Switcher */
  const switcherItems = document.querySelectorAll('[data-switcher-item]');
  const switcherTitle = document.getElementById('switcherTitle');
  const switcherCopy = document.getElementById('switcherCopy');
  const switcherImg = document.getElementById('switcherImg');
  const switcherLink = document.getElementById('switcherLink');

  if (switcherItems.length && switcherTitle && switcherCopy && switcherImg) {
    switcherItems.forEach((item) => {
      const btn = item.querySelector('.treatment-btn');
      btn?.addEventListener('click', () => {
        switcherItems.forEach((el) => el.classList.remove('is-active'));
        item.classList.add('is-active');
        switcherTitle.textContent = item.getAttribute('data-title') || '';
        switcherCopy.textContent = item.getAttribute('data-copy') || '';
        const imgSrc = item.getAttribute('data-img');
        const imgAlt = item.getAttribute('data-alt') || '';
        const href = item.getAttribute('data-href') || 'treatments.html';
        if (imgSrc) switcherImg.src = imgSrc;
        switcherImg.alt = imgAlt;
        if (switcherLink) switcherLink.href = href;
      });
    });
  }

  /* 4. Treatments Page Category Filter */
  const treatmentFilterBtns = document.querySelectorAll('[data-filter-treatment]');
  const treatmentBlocks = document.querySelectorAll('[data-treatment-category]');

  if (treatmentFilterBtns.length && treatmentBlocks.length) {
    treatmentFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter-treatment');
        treatmentFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        treatmentBlocks.forEach((block) => {
          const itemCat = block.getAttribute('data-treatment-category') || '';
          block.hidden = cat !== 'all' && !itemCat.includes(cat);
        });
      });
    });
  }

  /* 5. Conditions Page Search & Category Filter */
  const conditionSearch = document.getElementById('conditionSearch');
  const conditionFilterBtns = document.querySelectorAll('[data-filter-condition]');
  const conditionItems = document.querySelectorAll('[data-condition-category]');
  const conditionEmpty = document.getElementById('conditionEmpty');
  let activeConditionCat = 'all';

  function filterConditions() {
    const query = (conditionSearch ? conditionSearch.value : '').trim().toLowerCase();
    let visibleCount = 0;

    conditionItems.forEach((item) => {
      const cat = item.getAttribute('data-condition-category') || '';
      const text = item.textContent.toLowerCase();
      const matchesCat = activeConditionCat === 'all' || cat === activeConditionCat;
      const matchesQuery = !query || text.includes(query);
      const show = matchesCat && matchesQuery;
      item.hidden = !show;
      if (show) visibleCount++;
    });

    if (conditionEmpty) {
      conditionEmpty.hidden = visibleCount > 0;
    }
  }

  if (conditionFilterBtns.length && conditionItems.length) {
    conditionFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeConditionCat = btn.getAttribute('data-filter-condition') || 'all';
        conditionFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        filterConditions();
      });
    });
  }

  if (conditionSearch) {
    conditionSearch.addEventListener('input', filterConditions);
  }

  /* 6. Verified Patient Reviews Carousel (Reference Website Verified Reviews Only) */
  const VERIFIED_REVIEWS = [
    {
      quote: '“The doctor is highly knowledgeable, patient, and takes the time to explain the treatment plan clearly. The exercises and guidance provided have helped me improve my recovery and mobility significantly.”',
      author: 'Krunal Patel',
      meta: '5.0 ★ Google Review'
    },
    {
      quote: '“I was suffering from neck and shoulder pain due to cervical spondylosis. Within just two weeks, I experienced significant relief from my pain.”',
      author: 'Ashwini Pawar',
      meta: '5.0 ★ Google Review'
    },
    {
      quote: '“I have rotator cuff arthropathy, and within 15 sessions I feel almost relief in pain. The behaviour of Dr. Shweta and her staff is so good.”',
      author: 'Bhavin Patel',
      meta: '5.0 ★ Google Review'
    }
  ];

  const quoteEl = document.getElementById('carouselQuote');
  const authorEl = document.getElementById('carouselAuthor');
  const prevReviewBtn = document.getElementById('prevReviewBtn');
  const nextReviewBtn = document.getElementById('nextReviewBtn');
  let reviewIndex = 0;

  function renderReview(idx) {
    if (!quoteEl || !authorEl) return;
    const item = VERIFIED_REVIEWS[idx];
    quoteEl.textContent = item.quote;
    authorEl.textContent = `${item.author} · ${item.meta}`;
  }

  if (quoteEl && authorEl) {
    renderReview(0);
    if (prevReviewBtn) {
      prevReviewBtn.addEventListener('click', () => {
        reviewIndex = (reviewIndex - 1 + VERIFIED_REVIEWS.length) % VERIFIED_REVIEWS.length;
        renderReview(reviewIndex);
      });
    }
    if (nextReviewBtn) {
      nextReviewBtn.addEventListener('click', () => {
        reviewIndex = (reviewIndex + 1) % VERIFIED_REVIEWS.length;
        renderReview(reviewIndex);
      });
    }
  }

  /* 6b. Mobile Button-Controlled Review Slider (reviews.html) */
  const mobileReviewCards = Array.from(document.querySelectorAll('.reviews-slide-grid .review-card'));
  const mobilePrevBtn = document.getElementById('mobilePrevReview');
  const mobileNextBtn = document.getElementById('mobileNextReview');
  const mobileCounter = document.getElementById('mobileReviewCounter');
  let mobileSlideIdx = 0;

  function showMobileReview(idx) {
    if (!mobileReviewCards.length) return;
    mobileSlideIdx = (idx + mobileReviewCards.length) % mobileReviewCards.length;
    mobileReviewCards.forEach((card, i) => {
      card.classList.toggle('is-active-slide', i === mobileSlideIdx);
    });
    if (mobileCounter) {
      mobileCounter.textContent = `${mobileSlideIdx + 1} / ${mobileReviewCards.length}`;
    }
  }

  if (mobileReviewCards.length && (mobilePrevBtn || mobileNextBtn)) {
    showMobileReview(0);
    mobilePrevBtn?.addEventListener('click', () => showMobileReview(mobileSlideIdx - 1));
    mobileNextBtn?.addEventListener('click', () => showMobileReview(mobileSlideIdx + 1));
  }

  /* 7. Copyright Year */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 8. Progressive Scroll-Reveal Animations */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealItems.forEach((el, idx) => {
      el.style.transitionDelay = `${(idx % 4) * 55}ms`;
      observer.observe(el);
    });
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }
})();

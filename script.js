// KIRDAAR — Minimalist Interactive Behaviours (Soft Fades, Case Notes & Commission Inquiry)

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // 2. Understated Case Notes Modal
  const studies = {
    stationery: {
      tag: '01 / PRINT & STATIONERY SYSTEM',
      title: 'Archival Cotton & Foil Stationery',
      summary:
        'Designed for physical permanence. Every printed touchpoint pairs matte Obsidian Forest dyed board with tactile uncoated cotton cards, anchored by blind debossing and subtle Antique Brass foil.',
      specs: [
        ['Paper Stock', '350–400 GSM Uncoated Cotton & Matte Stock'],
        ['Finishing', 'Gold Foil Stamping & Blind Debossed “K” Monogram'],
        ['Colour Lock', 'Obsidian Forest (#022019) & Parchment Ivory (#F6F1E7)'],
        ['Clear Space', 'Minimum 0.5x width of letter “K” around frame']
      ]
    },
    materiality: {
      tag: '02 / ART DIRECTION & TEXTURE',
      title: 'Natural Stone, Linen & Brass Mood Study',
      summary:
        'Brand photography rejects harsh studio flash in favour of soft directional window shadows. Natural travertine, raw alabaster linen, brushed brass, and botanical silhouettes cultivate calm authority.',
      specs: [
        ['Lighting', 'Soft directional natural window light & shadow play'],
        ['Materials', 'Travertine stone, raw linen, brushed brass, matte wood'],
        ['Canvas Tone', 'Warm Alabaster (#FAF8F3) & Slate Moss (#4A5450)'],
        ['Restraint Rule', 'Zero neon tints, zero artificial glow overlays']
      ]
    },
    editorial: {
      tag: '03 / DIGITAL & SOCIAL ARCHITECTURE',
      title: 'Rhythmic Dark & Light Editorial Cadence',
      summary:
        'Across web pages, 4:5 editorial carousels, and 9:16 Reels, Obsidian Forest and Parchment Ivory alternate intentionally—preserving 25–30% empty margin space so every headline commands quiet attention.',
      specs: [
        ['Grid Balance', '60% Obsidian Forest · 30% Ivory · 10% Antique Brass'],
        ['Display Font', 'Playfair Display Regular (+0.04em to +0.08em)'],
        ['Labels & Body', 'Montserrat Light/Regular (+0.22em caps · 1.5 line-height)'],
        ['Watermark', 'Framed “K” Monogram in top-right safe zone (40–60% opacity)']
      ]
    }
  };

  const modal = document.getElementById('studyModal');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalClose = document.getElementById('modalClose');
  const modalTag = document.getElementById('modalTag');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalSpecs = document.getElementById('modalSpecs');

  function openStudy(key) {
    const data = studies[key];
    if (!data || !modal) return;

    modalTag.textContent = data.tag;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalSpecs.innerHTML = data.specs
      .map(
        ([label, value]) => `
        <div class="modal-spec-row">
          <dt>${label}</dt>
          <dd>${value}</dd>
        </div>`
      )
      .join('');

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeStudy() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-study]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openStudy(btn.getAttribute('data-open-study'));
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeStudy);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeStudy);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeStudy();
    }
  });

  // 4. Commission Brief Form Handling
  const inquiryForm = document.getElementById('inquiryForm');
  const formFeedback = document.getElementById('formFeedback');

  if (inquiryForm && formFeedback) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('clientName').value.trim();
      const brand = document.getElementById('brandName').value.trim();
      const email = document.getElementById('clientEmail').value.trim();

      if (!name || !brand || !email || !email.includes('@')) {
        formFeedback.textContent =
          'Please share your name, brand venture, and a valid email address.';
        return;
      }

      formFeedback.textContent = `Thank you, ${name}. Your commission brief for ${brand} has been recorded — our studio will respond within 48 hours.`;
      inquiryForm.reset();
    });
  }
});


// 5. The Growth Gap Interactive Cards
(function () {
  const cards = document.querySelectorAll('#growthGapGrid .gap-card');
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const wasActive = card.classList.contains('is-active');
      cards.forEach((c) => {
        c.classList.remove('is-active');
        c.setAttribute('aria-expanded', 'false');
        const toggle = c.querySelector('.gap-card-toggle');
        if (toggle) toggle.textContent = '+';
      });

      if (!wasActive) {
        card.classList.add('is-active');
        card.setAttribute('aria-expanded', 'true');
        const toggle = card.querySelector('.gap-card-toggle');
        if (toggle) toggle.innerHTML = '&minus;';
      }
    });
  });
})();


// 6. Growth Calculator Interactive Estimator
(function () {
  const spendEl = document.getElementById('calcSpend');
  const cplEl = document.getElementById('calcCpl');
  const rateEl = document.getElementById('calcRate');
  const resetEl = document.getElementById('calcReset');

  const spendVal = document.getElementById('calcSpendVal');
  const cplVal = document.getElementById('calcCplVal');
  const rateVal = document.getElementById('calcRateVal');
  const customersOut = document.getElementById('calcCustomers');
  const leadsOut = document.getElementById('calcLeads');
  const cacOut = document.getElementById('calcCac');

  if (!spendEl || !cplEl || !rateEl) return;

  function formatINR(num) {
    return '\u20B9' + Math.round(num).toLocaleString('en-IN');
  }

  function paintTrack(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const val = Number(input.value);
    const pct = ((val - min) / (max - min)) * 100;
    const isDark = document.getElementById('growth-calculator')?.classList.contains('calc-section--dark');
    const fill = isDark ? '#C9AD74' : '#022019';
    const track = isDark ? 'rgba(246, 241, 231, 0.22)' : 'rgba(2, 32, 25, 0.22)';
    input.style.background = `linear-gradient(to right, ${fill} 0%, ${fill} ${pct}%, ${track} ${pct}%, ${track} 100%)`;
  }

  function updateCalc() {
    const spend = Number(spendEl.value);
    const cpl = Number(cplEl.value);
    const rate = Number(rateEl.value);

    const leads = Math.max(1, Math.round(spend / cpl));
    const customers = Math.max(1, Math.round(leads * (rate / 100)));
    const cac = Math.round(spend / customers);

    if (spendVal) spendVal.textContent = formatINR(spend);
    if (cplVal) cplVal.textContent = formatINR(cpl);
    if (rateVal) rateVal.textContent = `${rate}%`;
    if (customersOut) customersOut.textContent = customers.toLocaleString('en-IN');
    if (leadsOut) leadsOut.textContent = leads.toLocaleString('en-IN');
    if (cacOut) cacOut.textContent = formatINR(cac);

    paintTrack(spendEl);
    paintTrack(cplEl);
    paintTrack(rateEl);
  }

  [spendEl, cplEl, rateEl].forEach((el) => el.addEventListener('input', updateCalc));

  if (resetEl) {
    resetEl.addEventListener('click', () => {
      spendEl.value = 30000;
      cplEl.value = 300;
      rateEl.value = 10;
      updateCalc();
    });
  }

  updateCalc();
})();


// 7. Our Expertise Accordion
(function () {
  const items = document.querySelectorAll('#expertiseList .exp-item');
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector('.exp-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      items.forEach((el) => {
        el.classList.remove('is-open');
        const btn = el.querySelector('.exp-trigger');
        const tog = el.querySelector('.exp-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        if (tog) tog.textContent = '+';
      });

      if (!wasOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        const tog = item.querySelector('.exp-toggle');
        if (tog) tog.innerHTML = '&minus;';
      }
    });
  });
})();


// 8. Concept Reels Carousel
(function () {
  const cards = Array.from(document.querySelectorAll('#reelsStage .reel-card'));
  const prevBtn = document.getElementById('reelsPrev');
  const nextBtn = document.getElementById('reelsNext');
  const progressEl = document.getElementById('reelsProgress');
  if (!cards.length) return;

  let activeIdx = 2;

  function renderReels() {
    const total = cards.length;
    cards.forEach((card, idx) => {
      const diff = (idx - activeIdx + total) % total;
      // Map circular offset so activeIdx (diff === 0) always sits in center slot (order 3)
      let slotOrder = 3;
      if (diff === 1) slotOrder = 4;
      else if (diff === 2) slotOrder = 5;
      else if (diff === 3) slotOrder = 1;
      else if (diff === 4) slotOrder = 2;

      card.style.order = String(slotOrder);
      card.classList.toggle('is-center', diff === 0);
    });
    if (progressEl) {
      progressEl.style.width = `${((activeIdx + 1) / total) * 100}%`;
    }
  }

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      activeIdx = idx;
      renderReels();
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      activeIdx = (activeIdx - 1 + cards.length) % cards.length;
      renderReels();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      activeIdx = (activeIdx + 1) % cards.length;
      renderReels();
    });
  }

  renderReels();
})();


// 9. Frequently Asked Questions Accordion
(function () {
  const items = document.querySelectorAll('#faqList .faq-item');
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      items.forEach((el) => {
        el.classList.remove('is-open');
        const btn = el.querySelector('.faq-trigger');
        const tog = el.querySelector('.faq-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        if (tog) tog.textContent = '+';
      });

      if (!wasOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        const tog = item.querySelector('.faq-toggle');
        if (tog) tog.innerHTML = '&minus;';
      }
    });
  });
})();


// 10. Get In Touch Form
(function () {
  const form = document.getElementById('touchForm');
  const feedback = document.getElementById('touchFeedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('touchName').value.trim();
    const biz = document.getElementById('touchBiz').value.trim();
    const phone = document.getElementById('touchPhone').value.trim();
    const consent = document.getElementById('touchConsent').checked;

    if (!name || !biz || !phone || !consent) {
      feedback.textContent = 'Please enter your name, business, phone number, and consent.';
      return;
    }

    feedback.textContent = `Thank you, ${name}. Our team will call you shortly regarding ${biz}.`;
    form.reset();
  });
})();


// 11. Mobile Footer Accordions
(function () {
  const accCols = document.querySelectorAll('[data-footer-acc]');
  if (!accCols.length) return;

  accCols.forEach((col) => {
    const btn = col.querySelector('.footer-acc-trigger');
    const icon = col.querySelector('.footer-acc-icon');
    if (!btn) return;

    btn.addEventListener('click', () => {
      if (window.innerWidth > 640) return;
      const isOpen = col.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
      if (icon) icon.innerHTML = isOpen ? '&minus;' : '+';
    });
  });
})();


// 12. Your Brand Challenge Interactive Cards
(function () {
  const cards = document.querySelectorAll('#challengeGrid .challenge-card');
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      cards.forEach((c) => {
        c.classList.remove('is-selected');
        c.setAttribute('aria-pressed', 'false');
        const st = c.querySelector('.challenge-status');
        if (st) st.textContent = '+';
      });
      card.classList.add('is-selected');
      card.setAttribute('aria-pressed', 'true');
      const st = card.querySelector('.challenge-status');
      if (st) st.innerHTML = '&#10003;';
    });
  });
})();


// 13. Our Expertise 16-Service Showcase (Text-Only Detail Card on Hover/Click)
(function () {
  const btns = document.querySelectorAll('#exp16List .exp16-btn');
  const titleEl = document.getElementById('exp16PreviewTitle');
  const descEl = document.getElementById('exp16PreviewDesc');
  const pointsEl = document.getElementById('exp16PreviewPoints');
  if (!btns.length) return;

  const servicePoints = {
    'Brand Strategy': [
      'Deep competitor and audience positioning audit',
      'Core brand narrative, tone of voice, and value proposition',
      'Clear strategic roadmap before any design begins'
    ],
    'Social Media': [
      'Monthly content pillars, Reels hooks, and 4:5 editorial carousels',
      'Consistent visual grid and caption storytelling that builds trust',
      'Weekly reach, save, and follower growth optimization'
    ],
    'Logo & Identity': [
      'Primary lockup, monogram, and wordmark suite',
      '60-30-10 colour system and serif/sans typography pairing',
      'Complete brand guidelines manual for print and digital'
    ],
    'Content Strategy': [
      'Audience-led content buckets and funnel mapping',
      'Scripting frameworks for short-form video and carousels',
      'Data-backed iteration on what drives saves and enquiries'
    ],
    'Packaging Design': [
      '350-400 GSM tactile material, foil, and deboss direction',
      'Label hierarchy and shelf-ready luxury presence',
      'Print-ready dielines and vendor production specs'
    ],
    'Influencer Marketing': [
      'Vetted creator shortlisting aligned with your brand aesthetic',
      'Campaign brief, deliverables, and usage rights management',
      'Tracking referral traffic, codes, and real conversions'
    ],
    'Graphic Design': [
      'Client pitch decks, lookbooks, and campaign collateral',
      'Cohesive social templates and ad creative systems',
      'Crisp editorial layouts with generous negative space'
    ],
    'Community Management': [
      'Timely, on-brand replies across comments and DMs',
      'Lead qualification workflows that turn DMs into calls',
      'Monthly sentiment and audience feedback summaries'
    ],
    'Product Photography': [
      'Art-directed lighting, props, and composition tailored to your brand',
      'High-resolution e-commerce, campaign, and 4:5 social deliverables',
      'Consistent visual language that builds instant buyer trust'
    ],
    'Web Development': [
      'Fast, mobile-first editorial websites built for conversion',
      'Clear user journeys with friction-free enquiry forms',
      'Clean semantic code, SEO structure, and analytics tracking'
    ],
    'Video Production': [
      'Concept scripting, moodboards, and shot-list direction',
      'Studio or on-location brand films and product showcases',
      'Multi-aspect edits ready for web, YouTube, and ads'
    ],
    'SEO': [
      'Technical site health, speed, and schema optimization',
      'High-intent keyword targeting for service and product pages',
      'Compounding organic traffic and qualified inbound leads'
    ],
    'Reels & Editing': [
      'Scroll-stopping first 3-second hooks and tight pacing',
      'Sound design, clean typography, and luxury colour grading',
      'Vertical 9:16 cuts engineered for retention and shares'
    ],
    'Meta Ads': [
      'Full-funnel Facebook and Instagram campaign architecture',
      'Continuous creative testing to lower cost per lead',
      'Weekly ROAS, CPA, and conversion tracking reports'
    ],
    'Copywriting': [
      'Conversion-focused website headlines and landing page copy',
      'Direct-response ad copy and email nurture sequences',
      'Distinctive brand voice that sounds human and authoritative'
    ],
    'Google Ads': [
      'High-intent Search and Shopping campaigns for ready buyers',
      'Negative keyword sculpting to eliminate wasted ad spend',
      'Landing page alignment and conversion tracking setup'
    ]
  };

  function activateService(btn) {
    btns.forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const title = btn.dataset.title || btn.textContent.trim();
    if (titleEl) titleEl.textContent = title;
    if (descEl && btn.dataset.desc) descEl.textContent = btn.dataset.desc;
    if (pointsEl && servicePoints[title]) {
      pointsEl.innerHTML = servicePoints[title].map((p) => `<li>${p}</li>`).join('');
    }
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => activateService(btn));
    btn.addEventListener('mouseenter', () => activateService(btn));
  });
})();


// 14. Your Goals Interactive Selector
(function () {
  const rows = document.querySelectorAll('#goalsList .goal-row');
  const titleEl = document.getElementById('goalsCardTitle');
  const descEl = document.getElementById('goalsCardDesc');
  const trackEl = document.getElementById('goalsCardTrack');
  if (!rows.length) return;

  function selectGoal(row) {
    rows.forEach((r) => r.classList.remove('is-active'));
    row.classList.add('is-active');
    if (titleEl && row.dataset.title) titleEl.textContent = row.dataset.title;
    if (descEl && row.dataset.approach) descEl.textContent = row.dataset.approach;
    if (trackEl && row.dataset.track) trackEl.textContent = row.dataset.track;
  }

  rows.forEach((row) => {
    row.addEventListener('click', () => selectGoal(row));
    row.addEventListener('mouseenter', () => selectGoal(row));
  });
})();

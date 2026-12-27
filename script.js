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
    input.style.background = `linear-gradient(to right, #022019 0%, #022019 ${pct}%, rgba(2, 32, 25, 0.22) ${pct}%, rgba(2, 32, 25, 0.22) 100%)`;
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

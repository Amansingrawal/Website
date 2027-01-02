

/* ==========================================
   GLOBAL POPUP ENQUIRY FORM MODAL
   ========================================== */
(function initKirdaarPopupForm() {
  if (document.body.classList.contains('contact-page')) return;
  if (document.getElementById('kirdaarPopupModal')) return;

  const modal = document.createElement('div');
  modal.id = 'kirdaarPopupModal';
  modal.className = 'kirdaar-popup-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'kirdaarPopupTitle');
  modal.hidden = true;

  modal.innerHTML = `
    <div class="kirdaar-popup-backdrop" data-popup-close></div>
    <div class="kirdaar-popup-panel">
      <button type="button" class="kirdaar-popup-close" data-popup-close aria-label="Close form">&times;</button>
      <span class="kirdaar-popup-eyebrow">GET IN TOUCH</span>
      <h2 class="kirdaar-popup-title" id="kirdaarPopupTitle">Let&rsquo;s talk about <em>your brand.</em></h2>
      <form class="contact-split-form" id="kirdaarPopupForm">
        <div class="contact-field">
          <label for="popupName">Your name</label>
          <input type="text" id="popupName" name="name" required />
        </div>
        <div class="contact-field">
          <label for="popupContact">Email or phone number</label>
          <input type="text" id="popupContact" name="contact" required />
        </div>
        <div class="contact-field">
          <label for="popupService">What do you need help with?</label>
          <select id="popupService" name="service">
            <option value="not-sure">Not sure yet</option>
            <option value="brand">Brand Strategy &amp; Design</option>
            <option value="social">Social Media &amp; Reels</option>
            <option value="ads">SEO &amp; Paid Advertising</option>
            <option value="web">Websites &amp; E-commerce</option>
            <option value="retention">Email &amp; WhatsApp</option>
          </select>
        </div>
        <div class="contact-field">
          <label for="popupGoal">What&rsquo;s your goal?</label>
          <textarea id="popupGoal" name="goal" rows="2"></textarea>
        </div>
        <button type="submit" class="contact-split-submit">Send enquiry &#8599;</button>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const form = document.getElementById('kirdaarPopupForm');
  const submitBtn = form ? form.querySelector('.contact-split-submit') : null;

  function openPopup() {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const firstInput = document.getElementById('popupName');
    if (firstInput) firstInput.focus();
  }

  function closePopup() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  modal.addEventListener('click', (e) => {
    if (e.target.hasAttribute('data-popup-close')) closePopup();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closePopup();
  });

  if (form && submitBtn) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitBtn.textContent = 'Enquiry sent \u2713';
      setTimeout(() => {
        form.reset();
        submitBtn.innerHTML = 'Send enquiry &#8599;';
        closePopup();
      }, 1100);
    });
  }

  const triggerSelector = [
    '[data-open-popup]',
    '.nav-cta',
    '.mobile-cta',
    '.btn-hero-services',
    '.hero-cta',
    '.btn-pill',
    '.cta-btn',
    '[class*="btn-"]:not(.formats-arrow-btn):not(.checkout-tab-btn)',
    '[class*="cta"]:not(.kirdaar-popup-close)',
    '.over-to-you-cta',
    '.values-link',
    '.services-cta',
    '.service-detail-cta',
    '.reach-cta',
    '.launch-cta',
    '.reels-showcase-cta',
    '.storyboard-cta',
    '.webdev-cta',
    '.results-cta',
    '.footer-connect-contact',
    'a[href*="#get-in-touch"]',
    'a[href*="#contact"]'
  ].join(', ');

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest(triggerSelector);
    if (!trigger || modal.contains(trigger)) return;
    e.preventDefault();
    openPopup();
  });
})();

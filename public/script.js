const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-nav');

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    navigation.classList.toggle('is-open', !isOpen);
  });

  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      navigation.classList.remove('is-open');
    });
  });
}

document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    const select = document.querySelector('#contact-form select[name="service"]');
    if (select) {
      const service = link.dataset.service;
      const option = Array.from(select.options).find((item) => item.textContent.trim() === service);
      if (option) select.value = option.value || option.textContent;
    }
  });
});

const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');

if (form && status) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const button = form.querySelector('button[type="submit"]');
    const buttonLabel = button.querySelector('span');
    button.disabled = true;
    buttonLabel.textContent = 'Sending…';
    status.textContent = '';
    status.className = 'form-status';

    const fields = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'We could not send your enquiry right now. Please try WhatsApp or email instead.');

      status.textContent = result.message || 'Thanks for getting in touch. Our team will be in touch soon.';
      status.classList.add('success');
      form.reset();
    } catch (error) {
      status.textContent = error.message || 'Something went wrong. Please try WhatsApp or email instead.';
      status.classList.add('error');
    } finally {
      button.disabled = false;
      buttonLabel.textContent = 'Send enquiry';
    }
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

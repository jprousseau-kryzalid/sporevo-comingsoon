/*
  Sporevo — coming soon forms
  ------------------------------------------------------------
  Field names match the current Brevo contact attributes
  (fields[PRENOM], fields[email], fields[OPT_IN]…).

  To connect a form to Brevo, put the form's endpoint in the
  <form data-endpoint="…"> attribute. Without an endpoint, a valid
  form simply goes to thank-you.html (preview mode).
*/
{
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const messageFor = (el) => {
    if (el.type === 'checkbox') return 'Please check this box to continue.';
    if (el.tagName === 'SELECT') return 'Please choose an option.';
    if (el.type === 'email') return el.value.trim() ? 'Please enter a valid email address.' : 'Please enter your email.';
    return 'This field is required.';
  };

  const isValid = (el) => {
    if (el.type === 'checkbox') return !el.required || el.checked;
    const v = el.value.trim();
    if (el.required && !v) return false;
    if (el.type === 'email' && v && !EMAIL_RE.test(v)) return false;
    if (el.type === 'tel' && v && v.replace(/\D/g, '').length < 7) return false;
    return true;
  };

  const wrapOf = (el) => el.closest('.field, .check');

  const setState = (el) => {
    const wrap = wrapOf(el);
    if (!wrap) return true;
    const ok = isValid(el);
    wrap.classList.toggle('is-invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    const err = wrap.querySelector('.field__error');
    if (err) err.textContent = ok ? '' : (el.type === 'tel' ? 'Please enter a valid phone number.' : messageFor(el));
    return ok;
  };

  document.querySelectorAll('form[data-sporevo-form]').forEach((form) => {
    const controls = [...form.querySelectorAll('input:not([type=hidden]), select')];

    controls.forEach((el) => {
      const evt = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'blur';
      el.addEventListener(evt, () => setState(el));
      el.addEventListener('input', () => { if (wrapOf(el)?.classList.contains('is-invalid')) setState(el); });
    });

    form.addEventListener('submit', (e) => {
      const results = controls.map(setState);
      const firstBad = controls[results.indexOf(false)];
      if (firstBad) {
        e.preventDefault();
        firstBad.focus();
        return;
      }
      const endpoint = (form.dataset.endpoint || '').trim();
      if (!endpoint) {
        e.preventDefault();
        const btn = form.querySelector('[type=submit]');
        if (btn) btn.disabled = true;
        window.location.href = 'thank-you.html';
        return;
      }
      form.action = endpoint;
      form.method = 'post';
    });
  });
}

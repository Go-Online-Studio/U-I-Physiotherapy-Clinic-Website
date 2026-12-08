/**
 * U&I Physiotherapy Clinic — Appointment & Contact Validation (js/appointment.js)
 * Validates Indian mobile numbers, blocks past dates, requires privacy consent,
 * and opens an encoded WhatsApp request to +91 97246 01053 without displaying
 * false confirmation messages.
 */

(() => {
  'use strict';

  const CLINIC_WHATSAPP = '919724601053';

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function isValidIndianPhone(raw) {
    const normalized = raw.replace(/[\s()-]/g, '');
    return /^(\+91)?[6-9]\d{9}$/.test(normalized);
  }

  /* 1. Appointment Booking Page Form (#appointmentForm) */
  const apptForm = document.getElementById('appointmentForm');
  const apptFeedback = document.getElementById('apptFeedback');

  if (apptForm && apptFeedback) {
    const nameInput = document.getElementById('apptName');
    const phoneInput = document.getElementById('apptPhone');
    const treatmentSelect = document.getElementById('apptTreatment');
    const dateInput = document.getElementById('apptDate');
    const sessionSelect = document.getElementById('apptSession');
    const notesInput = document.getElementById('apptNotes');
    const consentInput = document.getElementById('apptConsent');

    if (dateInput) {
      dateInput.setAttribute('min', getTodayISO());
    }

    // Pre-select treatment from query string (?treatment=...)
    const preselected = new URLSearchParams(window.location.search).get('treatment');
    if (preselected && treatmentSelect) {
      const match = Array.from(treatmentSelect.options).find((o) => o.value === preselected);
      if (match) treatmentSelect.value = preselected;
    }

    function setError(field, errId, msg) {
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = msg;
      if (field && field.type !== 'checkbox') {
        field.classList.toggle('is-invalid', Boolean(msg));
      }
    }

    function validateField(key) {
      if (key === 'name') {
        const ok = nameInput.value.trim().length >= 2;
        setError(nameInput, 'apptNameError', ok ? '' : 'Please enter your full name.');
        return ok;
      }
      if (key === 'phone') {
        const ok = isValidIndianPhone(phoneInput.value.trim());
        setError(phoneInput, 'apptPhoneError', ok ? '' : 'Enter a valid 10-digit Indian mobile number.');
        return ok;
      }
      if (key === 'treatment') {
        const ok = Boolean(treatmentSelect.value);
        setError(treatmentSelect, 'apptTreatmentError', ok ? '' : 'Please select a treatment category.');
        return ok;
      }
      if (key === 'date') {
        const val = dateInput.value;
        const ok = Boolean(val) && val >= getTodayISO();
        setError(dateInput, 'apptDateError', ok ? '' : 'Please select today or an upcoming date (Mon–Sat).');
        return ok;
      }
      if (key === 'session') {
        const ok = Boolean(sessionSelect.value);
        setError(sessionSelect, 'apptSessionError', ok ? '' : 'Please choose morning or evening session.');
        return ok;
      }
      if (key === 'consent') {
        const ok = consentInput.checked;
        setError(consentInput, 'apptConsentError', ok ? '' : 'Please confirm privacy consent before sending your request.');
        return ok;
      }
      return true;
    }

    // Real-time validation listeners
    nameInput?.addEventListener('blur', () => validateField('name'));
    phoneInput?.addEventListener('input', () => {
      if (phoneInput.classList.contains('is-invalid')) validateField('phone');
    });
    phoneInput?.addEventListener('blur', () => validateField('phone'));
    treatmentSelect?.addEventListener('change', () => validateField('treatment'));
    dateInput?.addEventListener('change', () => validateField('date'));
    sessionSelect?.addEventListener('change', () => validateField('session'));
    consentInput?.addEventListener('change', () => validateField('consent'));

    apptForm.addEventListener('submit', (e) => {
      e.preventDefault();
      apptFeedback.hidden = true;

      const checks = ['name', 'phone', 'treatment', 'date', 'session', 'consent'].map(validateField);
      if (checks.includes(false)) return;

      const lines = [
        'Hello Dr. Sweta Patel, I would like to request an appointment at U&I Physiotherapy Clinic.',
        `Full Name: ${nameInput.value.trim()}`,
        `Phone Number: ${phoneInput.value.trim()}`,
        `Treatment Category: ${treatmentSelect.value}`,
        `Preferred Date: ${dateInput.value}`,
        `Preferred Session: ${sessionSelect.value}`,
        notesInput?.value.trim() ? `Notes: ${notesInput.value.trim()}` : null
      ].filter(Boolean);

      const waUrl = `https://wa.me/${CLINIC_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;

      apptFeedback.innerHTML = `
        <h3>Appointment Request Prepared (Subject to Clinic Confirmation)</h3>
        <p>Your request for <strong>${treatmentSelect.value}</strong> on <strong>${dateInput.value}</strong> (${sessionSelect.value}) is ready. Click below to send this request via WhatsApp to +91 97246 01053. Your slot is confirmed only after clinic confirmation.</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:0.85rem;">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Send Request via WhatsApp</a>
          <a href="tel:+919724601053" class="btn btn-secondary btn-sm">Call +91 97246 01053</a>
        </div>
      `;
      apptFeedback.hidden = false;
    });
  }

  /* 2. Contact Page Quick Enquiry Form (#contactEnquiryForm) */
  const contactForm = document.getElementById('contactEnquiryForm');
  const contactFeedback = document.getElementById('contactFeedback');

  if (contactForm && contactFeedback) {
    const cName = document.getElementById('contactName');
    const cPhone = document.getElementById('contactPhone');
    const cMessage = document.getElementById('contactMessage');
    const cConsent = document.getElementById('contactConsent');

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      contactFeedback.hidden = true;
      let valid = true;

      if (cName.value.trim().length < 2) {
        document.getElementById('contactNameError').textContent = 'Please enter your name.';
        cName.classList.add('is-invalid');
        valid = false;
      } else {
        document.getElementById('contactNameError').textContent = '';
        cName.classList.remove('is-invalid');
      }

      if (!isValidIndianPhone(cPhone.value.trim())) {
        document.getElementById('contactPhoneError').textContent = 'Enter a valid 10-digit Indian mobile number.';
        cPhone.classList.add('is-invalid');
        valid = false;
      } else {
        document.getElementById('contactPhoneError').textContent = '';
        cPhone.classList.remove('is-invalid');
      }

      if (!cConsent.checked) {
        document.getElementById('contactConsentError').textContent = 'Please confirm privacy consent.';
        valid = false;
      } else {
        document.getElementById('contactConsentError').textContent = '';
      }

      if (!valid) return;

      const text = encodeURIComponent(
        `Hello U&I Physiotherapy Clinic,\nName: ${cName.value.trim()}\nPhone: ${cPhone.value.trim()}\nEnquiry: ${cMessage.value.trim() || 'General clinic enquiry'}`
      );
      const waUrl = `https://wa.me/${CLINIC_WHATSAPP}?text=${text}`;
      contactFeedback.innerHTML = `
        <h3>Enquiry Ready to Send</h3>
        <p>Click below to send your enquiry to U&amp;I Physiotherapy Clinic on WhatsApp or call +91 97246 01053 directly.</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:0.8rem;">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Send via WhatsApp</a>
          <a href="tel:+919724601053" class="btn btn-secondary btn-sm">Call +91 97246 01053</a>
        </div>
      `;
      contactFeedback.hidden = false;
    });
  }
})();

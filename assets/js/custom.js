/**
 * Swarajya Infotech Enterprise Google Sheets CRM v2.8.0 Client Integration
 * Standardized for High Performance Web Architecture, Real-Time Lead Tracking & PPC UTM Attribution
 */

// Deployed Google Apps Script Web App URL connected to Google Sheets CRM
const GOOGLE_SCRIPT_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbx8-SG9cvQmGxZyzrjAoyqTqJ40bRwQZTtWz7ZagTxfPOVGh67dfVq92zttaaUG0SHf/exec";

function initSwarajyaApp() {

  /* -------------------------------------------------------------
   * 0. Capture & Persist PPC / UTM / Click-ID Attribution
   * ------------------------------------------------------------- */
  function captureMarketingAttribution() {
    try {
      const params = new URLSearchParams(window.location.search);
      const keys = ['gclid', 'wbraid', 'gbraid', 'fbclid', 'msclkid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
      const storedRaw = sessionStorage.getItem('sit_ppc_attribution');
      const stored = storedRaw ? JSON.parse(storedRaw) : {};
      let updated = false;
      keys.forEach((k) => {
        const v = params.get(k);
        if (v) {
          stored[k] = v.trim();
          updated = true;
        }
      });
      if (!stored.landing_page) {
        stored.landing_page = window.location.pathname || '/';
        updated = true;
      }
      if (!stored.referrer && document.referrer) {
        stored.referrer = document.referrer;
        updated = true;
      }
      if (updated) {
        sessionStorage.setItem('sit_ppc_attribution', JSON.stringify(stored));
      }
      return stored;
    } catch (err) {
      return {};
    }
  }

  const ppcAttribution = captureMarketingAttribution();

  /* -------------------------------------------------------------
   * 1. Dual-Selector Light / Dark Theme Switcher with localStorage
   * ------------------------------------------------------------- */
  const themeToggleBtn = document.querySelector('#themeToggleBtn');
  const themeIcon = document.querySelector('#themeIcon');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'light') {
      document.body.classList.add('light-mode');
      if (themeIcon) themeIcon.className = 'bi bi-moon-stars-fill';
    } else {
      document.body.classList.remove('light-mode');
      if (themeIcon) themeIcon.className = 'bi bi-sun-fill';
    }
    localStorage.setItem('sit_theme', theme);
  }

  const savedTheme = localStorage.getItem('sit_theme') || 'dark';
  applyTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme);
    });
  }

  /* -------------------------------------------------------------
   * 2. Typing Effect for Hero Title
   * ------------------------------------------------------------- */
  const typedTarget = document.querySelector('#typedText');
  if (typedTarget) {
    const phrases = [
      "Custom Business Software",
      "Swarajya Infotech Enterprise ERP Systems",
      "Web & Mobile Applications",
      "Industrial Automation & IoT",
      "Barcode & QR Smart Systems",
      "Cloud & AI Intelligence Solutions"
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 70;

    function typeLoop() {
      const currentPhrase = phrases[phraseIndex];
      if (isDeleting) {
        typedTarget.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 35;
      } else {
        typedTarget.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 70;
      }

      if (!isDeleting && charIndex === currentPhrase.length) {
        typingSpeed = 2200;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typingSpeed = 400;
      }

      setTimeout(typeLoop, typingSpeed);
    }

    typeLoop();
  }

  /* -------------------------------------------------------------
   * 3. Intelligent Service Auto-Selection for Demo Modal
   * ------------------------------------------------------------- */
  const demoModal = document.querySelector('#demoModal');
  if (demoModal) {
    demoModal.addEventListener('show.bs.modal', (event) => {
      const selectElem = demoModal.querySelector('#demoProduct');
      if (selectElem) {
        const currentUrl = window.location.pathname.toLowerCase();

        if (currentUrl.includes('erp-crm')) {
          selectElem.value = 'ERP & CRM Platform';
        } else if (currentUrl.includes('billing') || currentUrl.includes('inventory')) {
          selectElem.value = 'Billing & Inventory System';
        } else if (currentUrl.includes('mobile-app')) {
          selectElem.value = 'Web & Mobile Applications';
        } else if (currentUrl.includes('automation') || currentUrl.includes('iot')) {
          selectElem.value = 'Industrial Automation & IoT';
        } else if (currentUrl.includes('web-application') || currentUrl.includes('website')) {
          selectElem.value = 'Web & Mobile Applications';
        } else if (currentUrl.includes('custom-software')) {
          selectElem.value = 'Custom Business Software';
        }
      }

      const triggerLabel = event && event.relatedTarget ? (event.relatedTarget.textContent || '').trim() : 'Button';
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'swarajya_demo_modal_open',
        cta_label: triggerLabel,
        page_path: window.location.pathname
      });
    });
  }

  // Track client page initialization time for anti-bot heuristics
  const pageInitTime = Date.now();

  /* -------------------------------------------------------------
   * Helper: Escape HTML strings & Prevent Google Sheets Formula Errors
   * ------------------------------------------------------------- */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function sanitizeSheetText(val) {
    if (val === null || val === undefined) return '';
    const trimmed = String(val).trim();
    if (!trimmed) return '';
    // Google Sheets evaluates cells starting with =, +, -, @ as formulas (#ERROR! / #NAME?)
    if (/^[=+\-@]/.test(trimmed)) {
      if (trimmed.startsWith('- ') || trimmed.startsWith('+ ')) {
        return '• ' + trimmed.substring(2).trim();
      }
      return 'Note: ' + trimmed;
    }
    return trimmed;
  }

  /* -------------------------------------------------------------
   * 4. Unified Toast Notification Helper (Success, Warning, Error)
   * ------------------------------------------------------------- */
  function showFormNotification(message, type = "success") {
    const formToast = document.querySelector('#formToast');
    const toastMessage = document.querySelector('#toastMessage');

    if (!formToast || !toastMessage) {
      alert(String(message).replace(/<[^>]+>/g, ''));
      return;
    }

    formToast.classList.remove('bg-success', 'bg-warning', 'bg-danger', 'text-white', 'text-dark');

    const safeMessage = escapeHtml(message);

    if (type === "warning") {
      formToast.classList.add('bg-warning', 'text-dark');
      toastMessage.innerHTML = `<i class="bi bi-exclamation-triangle-fill text-dark me-2"></i> ${safeMessage}`;
    } else if (type === "error") {
      formToast.classList.add('bg-danger', 'text-white');
      toastMessage.innerHTML = `<i class="bi bi-x-circle-fill text-white me-2"></i> ${safeMessage}`;
    } else {
      formToast.classList.add('bg-success', 'text-white');
      toastMessage.innerHTML = `<i class="bi bi-check-circle-fill text-white me-2"></i> ${safeMessage}`;
    }

    if (typeof bootstrap !== 'undefined' && bootstrap.Toast) {
      const toastInstance = bootstrap.Toast.getOrCreateInstance(formToast, { delay: 6000 });
      toastInstance.show();
    } else {
      alert(String(message).replace(/<[^>]+>/g, ''));
    }
  }

  function sanitizeSheetPhone(val) {
    if (val === null || val === undefined) return '';
    return String(val).trim().replace(/^[=+\-@']+/, '').trim();
  }

  /* -------------------------------------------------------------
   * 5. Strict Input Validation & Sheet-Safe Phone Formatting
   * ------------------------------------------------------------- */
  function validatePhone(rawPhone) {
    if (!rawPhone || typeof rawPhone !== 'string') {
      return { valid: false, message: "Please enter your mobile or contact number." };
    }

    const stripped = rawPhone.replace(/[\s\-\(\)\.]/g, "").trim();
    const digitsOnly = stripped.replace(/\D/g, "");

    const dummyPatterns = [
      "0000000000", "1111111111", "2222222222", "3333333333", "4444444444",
      "5555555555", "6666666666", "7777777777", "8888888888", "9999999999",
      "1234567890", "0123456789", "9876543210"
    ];
    // Allow 9876543210 only? Better keep standard repeating dummy check without blocking test numbers unnecessarily
    const strictDummies = dummyPatterns.filter(d => d !== "9876543210");

    let indianCore = digitsOnly;
    if (indianCore.startsWith("91") && indianCore.length === 12) {
      indianCore = indianCore.substring(2);
    } else if (indianCore.startsWith("0") && indianCore.length === 11) {
      indianCore = indianCore.substring(1);
    }

    if (strictDummies.includes(indianCore) || /^(\d)\1{7,}$/.test(digitsOnly)) {
      return { valid: false, message: "Please enter an active mobile number, not a repeating dummy sequence." };
    }

    // Never prefix with '+' when sending to Google Sheets appendRow (leading '+' triggers #ERROR! formula parse error).
    // Include a space so Sheets keeps plain text and never converts 12-digit numbers to scientific notation (9.19E+11).
    if (/^[6-9]\d{9}$/.test(indianCore)) {
      return { valid: true, formatted: "91 " + indianCore, cleanDigits: indianCore };
    }

    // Accept international / landline numbers (8 to 15 digits, with or without leading '+')
    if (digitsOnly.length >= 8 && digitsOnly.length <= 15) {
      const spacedIntl = digitsOnly.length > 4
        ? (digitsOnly.slice(0, digitsOnly.length - 10 > 0 ? digitsOnly.length - 10 : 3) + " " + digitsOnly.slice(digitsOnly.length - 10 > 0 ? digitsOnly.length - 10 : 3)).trim()
        : digitsOnly;
      return { valid: true, formatted: spacedIntl, cleanDigits: digitsOnly };
    }

    return {
      valid: false,
      message: "Please enter a valid 10-digit mobile number or international phone number (8-15 digits)."
    };
  }

  function validateEmail(email) {
    if (!email) return false;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
  }

  /* -------------------------------------------------------------
   * 6. Production Form Submission & Real-Time Page Origin Tracking
   * ------------------------------------------------------------- */
  async function submitLeadToGoogleSheets(form, e) {
    e.preventDefault();

    if (form.dataset.submitting === "true") {
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnContent = submitBtn ? submitBtn.innerHTML : 'Submit';

    // Clear previous validation highlights
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));

    // 1. Extract Form Data
    const formData = new FormData(form);
    const data = {};
    formData.forEach((value, key) => {
      data[key] = value.toString().trim();
    });

    // Honeypot Bot Trap Check
    if (data.website_hp && data.website_hp !== "") {
      console.warn("Spam bot submission blocked via honeypot.");
      return;
    }

    // Anti-Bot minimum reaction time check (300ms)
    if (Date.now() - pageInitTime < 300) {
      console.warn("Spam bot submission blocked via minimum reaction time threshold.");
      return;
    }

    // Derive Exact Page Context & Name
    const pageTitle = document.title.replace(/\s*\|.*$/, '').trim() || "Website";
    const pageFilename = window.location.pathname.split('/').filter(Boolean).pop() || "index.html";
    const fullUrl = window.location.href;
    const rawFormType = data.formType || data.form_type || data.pageName || data._subject || "Lead Inquiry";
    const formTypeStr = rawFormType.toLowerCase();

    // 2. Form Type Specific Validations
    if (formTypeStr === "newsletter") {
      const emailVal = data.email || "";
      if (!validateEmail(emailVal)) {
        showFormNotification("Please enter a valid email address (e.g., corporate@company.in).", "error");
        const emailInput = form.querySelector('input[type="email"]');
        if (emailInput) {
          emailInput.classList.add('is-invalid');
          emailInput.focus();
        }
        return;
      }
      const consentBox = form.querySelector('input[type="checkbox"][required]');
      if (consentBox && !consentBox.checked) {
        showFormNotification("Please check the consent box to subscribe.", "error");
        consentBox.classList.add('is-invalid');
        consentBox.focus();
        return;
      }
    } else if (formTypeStr === "career" || formTypeStr === "careers") {
      const applicantName = data.applicant_name || data.name || "";
      const applicantEmail = data.applicant_email || data.email || "";
      const profileUrl = data.profile_url || "";
      const summaryVal = data.summary || data.message || "";
      if (applicantName.length < 2) {
        showFormNotification("Please enter your full name.", "error");
        const el = form.querySelector('input[name="applicant_name"], input[name="name"]');
        if (el) { el.classList.add('is-invalid'); el.focus(); }
        return;
      }
      if (!validateEmail(applicantEmail)) {
        showFormNotification("Please enter a valid email address.", "error");
        const el = form.querySelector('input[name="applicant_email"], input[name="email"]');
        if (el) { el.classList.add('is-invalid'); el.focus(); }
        return;
      }
      if (!profileUrl) {
        showFormNotification("Please provide your LinkedIn, GitHub, or Portfolio URL.", "error");
        const el = form.querySelector('input[name="profile_url"]');
        if (el) { el.classList.add('is-invalid'); el.focus(); }
        return;
      }
      if (summaryVal.length < 5) {
        showFormNotification("Please briefly describe your technical background.", "error");
        const el = form.querySelector('textarea[name="summary"]');
        if (el) { el.classList.add('is-invalid'); el.focus(); }
        return;
      }
    } else {
      // General Lead / Demo / Contact Form Validations
      const nameVal = data.name || data.fullName || "";
      if (nameVal.length < 2) {
        showFormNotification("Please enter your full name (minimum 2 characters).", "error");
        const nameInput = form.querySelector('input[name="name"], input[name="fullName"]');
        if (nameInput) {
          nameInput.classList.add('is-invalid');
          nameInput.focus();
        }
        return;
      }

      const companyInput = form.querySelector('input[name="company"][required], input[name="companyName"][required]');
      if (companyInput && !(data.company || data.companyName)) {
        showFormNotification("Please enter your company or organization name.", "error");
        companyInput.classList.add('is-invalid');
        companyInput.focus();
        return;
      }

      const rawPhone = data.phone || data.phoneNumber || "";
      const phoneValidation = validatePhone(rawPhone);
      if (!phoneValidation.valid) {
        showFormNotification(phoneValidation.message, "error");
        const phoneInput = form.querySelector('input[name="phone"], input[name="phoneNumber"], input[type="tel"]');
        if (phoneInput) {
          phoneInput.classList.add('is-invalid');
          phoneInput.focus();
        }
        return;
      }
      data.phone = phoneValidation.formatted;

      // Format WhatsApp safely without leading '+' to prevent Google Sheets #ERROR!
      const rawWa = data.whatsapp || data.whatsappNumber || "";
      if (rawWa) {
        const waValidation = validatePhone(rawWa);
        data.whatsapp = waValidation.valid ? waValidation.formatted : sanitizeSheetText(rawWa);
      } else {
        data.whatsapp = data.phone;
      }

      if (data.email && !validateEmail(data.email)) {
        showFormNotification("Please enter a valid corporate or personal email address.", "error");
        const emailInput = form.querySelector('input[type="email"]');
        if (emailInput) {
          emailInput.classList.add('is-invalid');
          emailInput.focus();
        }
        return;
      }

      const reqMessageInput = form.querySelector('textarea[name="message"][required]');
      if (reqMessageInput && !(data.message || "").trim()) {
        showFormNotification("Please describe your project requirements or message.", "error");
        reqMessageInput.classList.add('is-invalid');
        reqMessageInput.focus();
        return;
      }
    }

    // 2B. Universal DPDP Consent Verification Across All Form Types
    const dpdpConsentBox = form.querySelector('input[type="checkbox"][required]');
    if (dpdpConsentBox && !dpdpConsentBox.checked) {
      showFormNotification("Please agree to our Privacy Policy and consent checkbox before submitting.", "error");
      dpdpConsentBox.classList.add('is-invalid');
      dpdpConsentBox.focus();
      return;
    }

    // 3. Client Session-Level Duplicate Submission Check (per page & short 30s window)
    const submissionKey = `${pageFilename}_${formTypeStr}_${data.phone || data.email || data.applicant_email || ""}`;
    try {
      const lastSubmission = sessionStorage.getItem("sit_lead_last_sent");
      if (lastSubmission) {
        const parsed = JSON.parse(lastSubmission);
        if (parsed.key === submissionKey && (Date.now() - parsed.time) < 30000) {
          showFormNotification("Your request was just submitted. Our engineering team is already processing it.", "warning");
          return;
        }
      }
    } catch (err) {}

    // 4. Construct Payload Matching Apps Script v2.5.0 Exact Routing & Column Schema + PPC Attribution
    const attrib = captureMarketingAttribution();
    const attribParts = [];
    if (attrib.utm_source) attribParts.push(`Source=${attrib.utm_source}`);
    if (attrib.utm_medium) attribParts.push(`Medium=${attrib.utm_medium}`);
    if (attrib.utm_campaign) attribParts.push(`Campaign=${attrib.utm_campaign}`);
    if (attrib.utm_term) attribParts.push(`Keyword=${attrib.utm_term}`);
    if (attrib.gclid) attribParts.push(`GCLID=${attrib.gclid}`);
    const attribLine = attribParts.length ? `\nAttribution: ${attribParts.join(' | ')}` : '';

    const rawUserMsg = sanitizeSheetText(data.message || data.summary || "");
    const sourceTracking = `[Inquiry Origin Metadata]\nSubmitted From Page: ${pageTitle} (${pageFilename})\nPage URL: ${fullUrl}${attribLine}\nTime: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`;
    const fullMessage = rawUserMsg ? `${rawUserMsg}\n\n${sourceTracking}` : sourceTracking;

    // IMPORTANT: Keep exact "newsletter" / "career" formType strings because Apps Script Code.gs matches exact equality (`formType === "newsletter"` / `"career"`).
    let routedFormType;
    if (formTypeStr === "newsletter") {
      routedFormType = "newsletter";
    } else if (formTypeStr === "career" || formTypeStr === "careers") {
      routedFormType = "career";
    } else {
      routedFormType = `${rawFormType} [Page: ${pageTitle} (${pageFilename})]`;
    }

    const payload = {
      name: sanitizeSheetText(data.name || data.fullName || data.applicant_name || ""),
      applicant_name: sanitizeSheetText(data.applicant_name || data.name || ""),
      company: sanitizeSheetText(data.company || data.companyName || ""),
      email: (data.email || data.applicant_email || "").trim(),
      applicant_email: (data.applicant_email || data.email || "").trim(),
      phone: sanitizeSheetPhone(data.phone || data.phoneNumber || ""),
      whatsapp: sanitizeSheetPhone(data.whatsapp || data.whatsappNumber || data.phone || ""),
      country: sanitizeSheetText(data.country || "India") || "India",
      state: sanitizeSheetText(data.state || ""),
      city: sanitizeSheetText(data.city || ""),
      service: sanitizeSheetText(data.service || data.serviceRequired || data.product || "General Technical Inquiry") || "General Technical Inquiry",
      budget: sanitizeSheetText(data.budget || "Discuss Later") || "Discuss Later",
      contact_time: sanitizeSheetText(data.preferredContactTime || data.contact_time || ""),
      message: fullMessage,
      summary: sanitizeSheetText(data.summary || data.message || ""),
      formType: routedFormType,
      pageName: pageTitle,
      pageUrl: fullUrl,
      pageFilename: pageFilename,
      utm_source: sanitizeSheetText(attrib.utm_source || ""),
      utm_medium: sanitizeSheetText(attrib.utm_medium || ""),
      utm_campaign: sanitizeSheetText(attrib.utm_campaign || ""),
      utm_term: sanitizeSheetText(attrib.utm_term || ""),
      gclid: sanitizeSheetText(attrib.gclid || ""),
      consent: "Accepted Data Privacy & Technical Consultation Terms",
      profile_url: (data.profile_url || "").trim(),
      website_hp: data.website_hp || "",
      origin: fullUrl
    };

    // 5. Lock Form & Set UI Loading State
    form.dataset.submitting = "true";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Submitting...';
    }

    try {
      let isDuplicate = false;
      let leadId = "";
      let serverError = "";

      if (GOOGLE_SCRIPT_WEB_APP_URL && GOOGLE_SCRIPT_WEB_APP_URL !== "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE") {
        const response = await fetch(GOOGLE_SCRIPT_WEB_APP_URL, {
          method: 'POST',
          mode: 'cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(payload)
        });

        const rawText = await response.text();
        let result = {};
        try {
          result = JSON.parse(rawText);
        } catch (parseErr) {
          if (!response.ok) {
            throw new Error("Server returned status " + response.status);
          }
        }

        if (result.status === "error") {
          serverError = result.message || "Unable to save your submission. Please verify your details.";
        } else if (result.status === "exists" || result.duplicate === true) {
          isDuplicate = true;
        } else if (result.leadId) {
          leadId = result.leadId;
        }
      }

      // 6. Provide Honest, Clear User-Centric Feedback
      if (serverError) {
        showFormNotification(serverError, "error");
        return;
      }

      if (isDuplicate) {
        showFormNotification(
          "Notice: A request with this Phone Number or Email is already registered in our CRM. Our engineering team is currently reviewing your requirement.",
          "warning"
        );
      } else {
        try {
          sessionStorage.setItem("sit_lead_last_sent", JSON.stringify({
            key: submissionKey,
            time: Date.now()
          }));
        } catch (err) {}

        if (formTypeStr === "newsletter") {
          showFormNotification("Thank you for subscribing! You will receive tech updates and architectural benchmarks.", "success");
        } else if (formTypeStr === "career" || formTypeStr === "careers") {
          showFormNotification("Application submitted successfully! Our engineering team will review your profile.", "success");
        } else {
          const refText = leadId ? ` (Ref: ${leadId})` : "";
          showFormNotification(
            `Thank you! Your inquiry${refText} has been received. Our Pune technical team will connect with you within 2 to 4 business hours.`,
            "success"
          );
        }

        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'swarajya_lead_conversion',
          lead_id: leadId || '',
          form_type: rawFormType || 'Website Inquiry',
          service_interest: payload.service,
          page_name: pageTitle,
          page_filename: pageFilename,
          utm_source: attrib.utm_source || '',
          utm_campaign: attrib.utm_campaign || '',
          gclid: attrib.gclid || ''
        });

        if (typeof gtag === 'function') {
          gtag('event', 'generate_lead', {
            event_category: 'Lead',
            event_label: rawFormType || 'Website Inquiry',
            lead_id: leadId || '',
            service_interest: payload.service,
            page_title: pageTitle,
            page_location: window.location.href
          });
          gtag('event', 'form_submission', {
            form_type: rawFormType || 'Lead Form',
            page_name: pageTitle
          });
        }

        form.reset();

        const modalElement = form.closest('.modal');
        if (modalElement && typeof bootstrap !== 'undefined' && bootstrap.Modal) {
          const modalInstance = bootstrap.Modal.getInstance(modalElement);
          if (modalInstance) {
            setTimeout(() => modalInstance.hide(), 1200);
          }
        }
      }

    } catch (error) {
      console.error("Submission exception:", error);
      showFormNotification("Network issue while submitting. Please try again or WhatsApp us at +91 9404190417.", "error");
    } finally {
      form.dataset.submitting = "false";
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnContent;
      }
    }
  }

  // Delegated submit listener catches all existing and dynamic forms reliably
  document.addEventListener('submit', (e) => {
    const targetForm = e.target;
    if (targetForm && targetForm.tagName === 'FORM') {
      return submitLeadToGoogleSheets(targetForm, e);
    }
  });

  /* -------------------------------------------------------------
   * GA4 Custom Conversion Tracking (WhatsApp Clicks & Phone Calls)
   * ------------------------------------------------------------- */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href') || '';

    if (href.includes('wa.me') || href.includes('whatsapp.com')) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'swarajya_contact_click',
        contact_channel: 'WhatsApp',
        page_location: window.location.href
      });
      if (typeof gtag === 'function') {
        gtag('event', 'whatsapp_click', {
          event_category: 'Lead Engagement',
          event_label: href,
          page_location: window.location.href,
          page_title: document.title
        });
        gtag('event', 'generate_lead', {
          method: 'WhatsApp',
          page_location: window.location.href
        });
      }
    }

    if (href.startsWith('tel:')) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'swarajya_contact_click',
        contact_channel: 'Phone Call',
        page_location: window.location.href
      });
      if (typeof gtag === 'function') {
        gtag('event', 'phone_call_click', {
          event_category: 'Lead Engagement',
          event_label: href,
          page_location: window.location.href,
          page_title: document.title
        });
        gtag('event', 'generate_lead', {
          method: 'Phone Call',
          page_location: window.location.href
        });
      }
    }
  });

}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSwarajyaApp);
} else {
  initSwarajyaApp();
}

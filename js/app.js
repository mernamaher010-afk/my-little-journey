document.addEventListener('DOMContentLoaded', async () => {
  const storage = window.Storage;

  function notify(message, isError = false) {
    const toast = document.createElement('div');
    toast.textContent = message;

    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '25px',
      right: '25px',
      padding: '14px 22px',
      borderRadius: '16px',
      background: isError ? '#b83250' : '#527d59',
      color: '#fff',
      zIndex: '99999',
      fontSize: '16px'
    });

    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  function getFormData(form) {
    return Object.fromEntries(new FormData(form));
  }

  async function loadToday() {
    const form = document.querySelector('[data-daily-form]');
    if (!form) return;

    try {
      const result = await storage.getDay(today());
      if (!result?.data) return;

      Object.entries(result.data).forEach(([key, value]) => {
        const input = form.elements.namedItem(key);
        if (input) input.value = value;
      });
    } catch (error) {
      console.error(error);
    }
  }

  document.querySelectorAll('[data-daily-form]')
    .forEach(form => {
      form.addEventListener('submit', async event => {
        event.preventDefault();

        try {
          await storage.saveDay(
            today(),
            getFormData(form),
            true
          );

          notify('تم حفظ يومك بنجاح 💗');
        } catch (error) {
          notify('تعذر الحفظ: ' + error.message, true);
        }
      });
    });

  document.querySelectorAll('[data-measurement-form]')
    .forEach(form => {
      form.addEventListener('submit', async event => {
        event.preventDefault();

        try {
          const values = getFormData(form);
          const date = values.date || today();

          await storage.saveMeasurement(date, values);
          notify('تم حفظ قياساتك 💗');
        } catch (error) {
          notify('تعذر الحفظ: ' + error.message, true);
        }
      });
    });

  document.querySelectorAll('[data-settings-form]')
    .forEach(form => {
      form.addEventListener('submit', async event => {
        event.preventDefault();

        try {
          await storage.saveSettings(getFormData(form));
          notify('تم حفظ إعداداتك 💗');
        } catch (error) {
          notify('تعذر الحفظ: ' + error.message, true);
        }
      });
    });

  if (window.sb) {
    const { data } = await window.sb.auth.getSession();

    if (data.session) {
      await loadToday();
    }

    window.sb.auth.onAuthStateChange((event, session) => {
      if (session) {
        setTimeout(loadToday, 0);
      }
    });
  }
});

window.sb = (() => {
  const { url, key } = window.APP_CONFIG;

  if (!url.startsWith('https://')) {
    document.getElementById('loader').textContent =
      'لسه محتاجين نحط بيانات Supabase في js/config.js';
    return null;
  }

  return window.supabase.createClient(url, key);
})();

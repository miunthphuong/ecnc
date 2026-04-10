import { useState } from 'react';

const LANG_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'zh-CN', label: 'Chinese' },
  { code: 'vi', label: 'Vietnamese' },
];

/** Read the target language from the googtrans cookie set by GTranslate. */
function getLangFromCookie() {
  const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
  if (match) {
    const lang = decodeURIComponent(match[1]);
    return lang === 'en' ? 'en' : lang;
  }
  return 'en';
}

/** Write the googtrans cookie in the format Google Translate expects. */
function setGoogTransCookie(langCode) {
  const value = langCode === 'en' ? '/en/en' : `/en/${langCode}`;
  // Set for current path
  document.cookie = `googtrans=${value}; path=/`;
  // Also set for root domain (needed in production with subdomains)
  const host = window.location.hostname;
  if (host && host !== 'localhost') {
    document.cookie = `googtrans=${value}; path=/; domain=.${host}`;
  }
}

export default function LanguageSwitcher() {
  const [selectedLanguage, setSelectedLanguage] = useState(getLangFromCookie);
  const [isApplying, setIsApplying] = useState(false);

  const applyGoogleTranslateLanguage = (langCode) => {
    const target = langCode || 'en';
    const maxAttempts = 20;
    let attempts = 0;

    return new Promise((resolve) => {
      const timer = setInterval(() => {
        attempts += 1;
        const combo = document.querySelector('.goog-te-combo');
        if (combo) {
          combo.value = target;
          combo.dispatchEvent(new Event('change'));
          clearInterval(timer);
          resolve(true);
          return;
        }
        if (attempts >= maxAttempts) {
          clearInterval(timer);
          resolve(false);
        }
      }, 120);
    });
  };

  const handleLanguageChange = async (event) => {
    const nextLang = event.target.value;
    setSelectedLanguage(nextLang);
    setGoogTransCookie(nextLang);
    setIsApplying(true);
    await applyGoogleTranslateLanguage(nextLang);
    setTimeout(() => setIsApplying(false), 280);
  };

  return (
    <div className="lang-switcher-wrap">
      <label htmlFor="lang-switcher" className="sr-only">Select language</label>
      <select
        id="lang-switcher"
        value={selectedLanguage}
        onChange={handleLanguageChange}
        className="lang-switcher"
      >
        {LANG_OPTIONS.map((option) => (
          <option key={option.code} value={option.code}>{option.label}</option>
        ))}
      </select>
      {isApplying && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/20 backdrop-blur-[1px]">
          <div className="rounded-full bg-white px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink shadow-card">
            Updating language...
          </div>
        </div>
      )}
    </div>
  );
}

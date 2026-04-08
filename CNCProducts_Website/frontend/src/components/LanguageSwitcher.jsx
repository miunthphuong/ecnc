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

  const handleLanguageChange = (event) => {
    const nextLang = event.target.value;
    setSelectedLanguage(nextLang);
    setGoogTransCookie(nextLang);
    // Full page reload so Google Translate (loaded in index.html) can re-translate
    // the entire freshly-rendered DOM with the new language.
    window.location.reload();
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
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

const LANG_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'zh-CN', label: 'Chinese' },
  { code: 'vi', label: 'Vietnamese' },
];

function setGoogleTranslateLanguage(targetLanguage) {
  const combo = document.querySelector('.goog-te-combo');
  if (!combo) {
    return false;
  }

  combo.value = targetLanguage;
  combo.dispatchEvent(new Event('change'));
  return true;
}

export default function LanguageSwitcher() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const pendingLanguage = useRef('en');

  useEffect(() => {
    // Keep website default language as English.
    document.cookie = 'googtrans=/en/en;path=/';

    window.googleTranslateElementInit = () => {
      if (!window.google || !window.google.translate) {
        return;
      }

      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          autoDisplay: false,
          includedLanguages: LANG_OPTIONS.map((lang) => lang.code).join(','),
          layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
        },
        'google_translate_element'
      );

      // Apply any language selected before widget was ready.
      setTimeout(() => {
        setGoogleTranslateLanguage(pendingLanguage.current);
      }, 400);
    };

    const existingScript = document.getElementById('google-translate-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    } else if (window.google && window.google.translate) {
      window.googleTranslateElementInit();
    }
  }, []);

  const handleLanguageChange = (event) => {
    const nextLanguage = event.target.value;
    setSelectedLanguage(nextLanguage);
    pendingLanguage.current = nextLanguage;

    if (nextLanguage === 'en') {
      document.cookie = 'googtrans=/en/en;path=/';
    } else {
      document.cookie = `googtrans=/en/${nextLanguage};path=/`;
    }

    const applied = setGoogleTranslateLanguage(nextLanguage);
    if (!applied) {
      setTimeout(() => {
        setGoogleTranslateLanguage(nextLanguage);
      }, 500);
    }
  };

  return (
    <div className="lang-switcher-wrap">
      <label htmlFor="lang-switcher" className="sr-only">Select language</label>
      <select id="lang-switcher" value={selectedLanguage} onChange={handleLanguageChange} className="lang-switcher">
        {LANG_OPTIONS.map((option) => (
          <option key={option.code} value={option.code}>{option.label}</option>
        ))}
      </select>
      <div id="google_translate_element" className="hidden" />
    </div>
  );
}

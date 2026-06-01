// Language management functions

// This file handles only language-specific utilities
// Main language switching is handled in main.js

function getLanguageFromBrowser() {
    const browserLang = navigator.language || navigator.userLanguage;
    return browserLang.startsWith('es') ? 'es' : 'en';
}

function initLanguageFromStorage() {
    const savedLanguage = localStorage.getItem('preferredLanguage');
    return savedLanguage || getLanguageFromBrowser();
}

function saveLanguagePreference(lang) {
    localStorage.setItem('preferredLanguage', lang);
}

// Export function for other modules to use
window.LanguageUtils = {
    getLanguageFromBrowser,
    initLanguageFromStorage,
    saveLanguagePreference
};
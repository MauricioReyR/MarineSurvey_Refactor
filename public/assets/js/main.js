// =============================================================================
// MARINE SURVEY SOLUTIONS - MAIN JAVASCRIPT FILE (CORREGIDO)
// Maritime Technical Services Website
// =============================================================================

// Global variables
let currentLanguage = 'en';
let translations = {};
let servicesData = [];
let isTranslationsLoaded = false;

// Marcar que main.js está cargado
window.mainJsLoaded = true;

// =============================================================================
// INITIALIZATION
// =============================================================================

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    console.log('DOM loaded, initializing Marine Survey Solutions...');

    // Inicializar en orden específico - CORREGIDO
    loadTranslations()
        .then(() => {
            initializeLanguage();
            initNavigation(); // Movido después de loadTranslations
            initForms();
            
            // Notificar a forms.js que las traducciones están listas
            if (typeof window.onTranslationsReady === 'function') {
                console.log('Notifying forms that translations are ready...');
                window.onTranslationsReady();
            }
            
            handleHashChange();
            initSlider(); // Separado en función propia
            initWhatsAppTooltip(); // Initialize WhatsApp tooltip
            console.log('Marine Survey Solutions initialized successfully');
            // Cumplir con CSP: manejar CTA desde JS
            const ctaEn = document.getElementById('cta-services-en');
            if (ctaEn) {
                ctaEn.addEventListener('click', function(e) {
                    e.preventDefault();
                    if (typeof showPage === 'function') showPage('services');
                });
            }
            const ctaEs = document.getElementById('cta-services-es');
            if (ctaEs) {
                ctaEs.addEventListener('click', function(e) {
                    e.preventDefault();
                    if (typeof showPage === 'function') showPage('services');
                });
            }

            // Cumplir con CSP: manejar logo desde JS
            const logoHome = document.getElementById('logo-home');
            if (logoHome) {
                logoHome.addEventListener('click', function(e) {
                    e.preventDefault();
                    if (typeof showPage === 'function') showPage('home');
                });
            }

            // Cumplir con CSP: manejar botones de idioma desde JS
            document.querySelectorAll('.lang-btn[data-lang]').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    if (typeof switchLanguage === 'function') switchLanguage(this.getAttribute('data-lang'));
                });
            });
        })
        .catch(error => {
            console.error('Error initializing application:', error);
        });
});

// =============================================================================
// SLIDER INITIALIZATION (SEPARADO)
// =============================================================================
function initSlider() {
    const images = document.querySelectorAll('.slider-img');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const nextBtn = document.querySelector('.slider-btn.next');
    
    if (images.length && prevBtn && nextBtn) {
        let current = 0;

        function showSlide(index) {
            images.forEach((img, i) => {
                img.classList.toggle('active', i === index);
            });
        }

        prevBtn.addEventListener('click', () => {
            current = (current - 1 + images.length) % images.length;
            showSlide(current);
        });

        nextBtn.addEventListener('click', () => {
            current = (current + 1) % images.length;
            showSlide(current);
        });

        setInterval(() => {
            current = (current + 1) % images.length;
            showSlide(current);
        }, 4000);
    }
}

// =============================================================================
// TRANSLATIONS SYSTEM - CORREGIDO
// =============================================================================

// Load translations data from external JSON file
async function loadTranslations() {
    try {
        console.log('Loading translations...');

        const cacheBuster = Date.now();
        const response = await fetch('assets/translations.json?v=' + cacheBuster);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: Failed to load translations`);
        }
        translations = await response.json();

        // Cargar datos de servicios
        loadServicesData();

        // Hacer traducciones disponibles globalmente para forms.js
        window.translations = translations;
        
        isTranslationsLoaded = true;
        console.log('Translations loaded successfully from external JSON');

        return Promise.resolve();

    } catch (error) {
        console.error('Error loading translations:', error);
        return Promise.reject(error);
    }
}

// Load services data
function loadServicesData() {
    servicesData = [
        { id: 'bunkering', showInHome: true },
        { id: 'transfer', showInHome: true },
        { id: 'draft_survey', showInHome: true },
        { id: 'tanker', showInHome: false },
        { id: 'terminal', showInHome: false },
        { id: 'sampling', showInHome: false },
        { id: 'tankert', showInHome: false }
    ];

    // Cargar servicios después de cargar datos
    loadServices();
    loadContactInfo();
    updateFeedbackForm();
}

// Get translation for a specific key
function getTranslation(key, lang = currentLanguage) {
    if (!isTranslationsLoaded) {
        console.warn('Translations not loaded yet');
        return key;
    }

    const keys = key.split('.');
    let value = translations[lang];

    for (const k of keys) {
        if (value && value[k]) {
            value = value[k];
        } else {
            console.warn(`Translation not found for key: ${key} in language: ${lang}`);
            return key; // Return key if translation not found
        }
    }

    return value;
}

// Switch language - FUNCIÓN CORREGIDA
function switchLanguage(lang) {
    console.log(`Switching to language: ${lang}`);
    
    if (!isTranslationsLoaded) {
        console.warn('Translations not loaded, waiting...');
        setTimeout(() => switchLanguage(lang), 100);
        return;
    }

    currentLanguage = lang;
    updateLanguage(lang);

    // Recargar contenido dependiente del idioma
    if (servicesData.length > 0) {
        loadHomeServices(servicesData.filter(service => service.showInHome));
        loadDetailedServices(servicesData);
    }

    loadContactInfo();
    updateFeedbackForm();

    // Notificar a forms.js del cambio de idioma
    if (typeof updateFormLanguage === 'function') {
        updateFormLanguage(lang);
    }
    
    // Forzar actualización de servicios del formulario con traducciones centralizadas
    if (typeof window.populateFeedbackSelects === 'function') {
        console.log('Forcing feedback services update with centralized translations...');
        setTimeout(() => {
            window.populateFeedbackSelects();
        }, 200);
    }

    console.log(`Language switched to: ${lang}`);
}

// Update language content - FUNCIÓN CORREGIDA
function updateLanguage(lang) {
    if (!isTranslationsLoaded) {
        return;
    }

    currentLanguage = lang;

    // Ocultar todos los contenidos de idioma
    document.querySelectorAll('.lang-content').forEach(content => {
        content.classList.remove('active');
    });

    // Mostrar el contenido del idioma seleccionado
    document.querySelectorAll(`[data-lang="${lang}"]`).forEach(content => {
        content.classList.add('active');
    });

    // Actualizar elementos traducibles
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        const translation = getTranslation(key, lang);
        if (translation && translation !== key) {
            // Si la traducción contiene etiquetas HTML, usar innerHTML
            if (/<[a-z][\s\S]*>/i.test(translation)) {
                element.innerHTML = translation;
            } else {
                element.textContent = translation;
            }
        }
    });

    // Actualizar placeholders
    document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
        const key = element.getAttribute('data-translate-placeholder');
        const translation = getTranslation(key, lang);
        if (translation && translation !== key) {
            element.placeholder = translation;
        }
    });

    // BOTONES DE IDIOMA - MÉTODO CORREGIDO
    updateLanguageButtons(lang);

    // Guardar preferencia
    localStorage.setItem('preferredLanguage', lang);

    // Asegurar que el grid correcto esté visible
    updateServicesGridVisibility(lang);

    console.log(`Language content updated to: ${lang}`);
}

// Función para actualizar botones de idioma
function updateLanguageButtons(lang) {
    // Remover clase active de todos los botones
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Agregar clase active al botón correspondiente
    const buttons = document.querySelectorAll('.lang-btn');
    buttons.forEach(btn => {
        const btnText = btn.textContent.trim().toLowerCase();
        if ((lang === 'en' && btnText === 'en') || (lang === 'es' && btnText === 'es')) {
            btn.classList.add('active');
        }
    });
}

// Update services grid visibility
function updateServicesGridVisibility(lang) {
    const enGrid = document.getElementById('services-grid-en');
    const esGrid = document.getElementById('services-grid-es');

    if (enGrid && esGrid) {
        if (lang === 'es') {
            enGrid.style.display = 'none';
            esGrid.style.display = 'grid';
        } else {
            enGrid.style.display = 'grid';
            esGrid.style.display = 'none';
        }
    }

    // Actualizar visibilidad en página de servicios detallados
    const detailedServices = document.getElementById('detailed-services');
    if (detailedServices) {
        detailedServices.querySelectorAll('.lang-content').forEach(content => {
            content.classList.remove('active');
        });
        detailedServices.querySelectorAll(`[data-lang="${lang}"]`).forEach(content => {
            content.classList.add('active');
        });
    }
}

// Initialize language on page load
function initializeLanguage() {
    const savedLanguage = localStorage.getItem('preferredLanguage') || 'en';
    console.log(`Initializing language: ${savedLanguage}`);
    switchLanguage(savedLanguage);
}

// =============================================================================
// NAVIGATION SYSTEM - MEJORADO
// =============================================================================

// Initialize navigation - FUNCIÓN CORREGIDA
function initNavigation() {
    console.log('Initializing navigation...');

    // CONFIGURAR BOTONES DE IDIOMA - NUEVO
    setupLanguageButtons();
    
    // CONFIGURAR MENÚ HAMBURGUESA - NUEVO
    setupHamburgerMenu();

    // Manejar cambios de hash
    window.addEventListener('hashchange', handleHashChange);

    // Efecto de scroll en navbar
    window.addEventListener('scroll', function () {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    });

    // Agregar handlers a enlaces de navegación
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href && href !== '#') {
                const pageId = href.substring(1);
                showPage(pageId);
                
                // Cerrar menú móvil si está abierto con animación mejorada
                const navContent = document.querySelector('.nav-content');
                const hamburger = document.querySelector('.hamburger');
                if (navContent && hamburger && navContent.classList.contains('active')) {
                    hamburger.classList.remove('active');
                    navContent.classList.remove('active');
                    document.body.classList.remove('menu-open');
                    document.body.style.overflow = '';
                    navContent.classList.add('loading');
                    
                    // Pequeña vibración táctil si está disponible
                    if (navigator.vibrate) {
                        navigator.vibrate(50);
                    }
                }
            }
        });
    });

    console.log('Navigation initialized');
}

// Función para configurar menú hamburguesa
function setupHamburgerMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navContent = document.querySelector('.nav-content');
    
    if (hamburger && navContent) {
        hamburger.addEventListener('click', function() {
            // Toggle clases activas
            hamburger.classList.toggle('active');
            navContent.classList.toggle('active');
            
            // Agregar/remover clase menu-open al body para prevenir scroll
            if (navContent.classList.contains('active')) {
                document.body.classList.add('menu-open');
                document.body.style.overflow = 'hidden';
                
                // Añadir animación a los elementos del menú
                setTimeout(() => {
                    navContent.classList.remove('loading');
                }, 100);
            } else {
                document.body.classList.remove('menu-open');
                document.body.style.overflow = '';
                navContent.classList.add('loading');
            }
        });
        
        // Cerrar menú cuando se hace click fuera de él
        document.addEventListener('click', function(e) {
            if (!hamburger.contains(e.target) && !navContent.contains(e.target)) {
                hamburger.classList.remove('active');
                navContent.classList.remove('active');
                document.body.classList.remove('menu-open');
                document.body.style.overflow = '';
                navContent.classList.add('loading');
            }
        });
        
        // Cerrar menú con tecla Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && navContent.classList.contains('active')) {
                hamburger.classList.remove('active');
                navContent.classList.remove('active');
                document.body.classList.remove('menu-open');
                document.body.style.overflow = '';
                navContent.classList.add('loading');
            }
        });
        
        // Mejorar accesibilidad con Enter y Space
        hamburger.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
        
        console.log('Hamburger menu configured');
    } else {
        console.log('Hamburger menu elements not found');
    }
}

// Función para configurar botones de idioma
function setupLanguageButtons() {
    // Remover onclick atributos y usar event listeners
    const langButtons = document.querySelectorAll('.lang-btn');
    
    langButtons.forEach(button => {
        // Remover onclick existente
        button.removeAttribute('onclick');
        
        // Agregar event listener
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const lang = this.textContent.trim().toLowerCase();
            console.log(`Language button clicked: ${lang}`);
            switchLanguage(lang);
        });
    });
    
    console.log('Language buttons configured:', langButtons.length);
}

// Navigation functions
function showPage(pageId) {
    console.log(`Showing page: ${pageId}`);

    // Ocultar todas las páginas
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));

    // Verificar si la página existe, si no redirigir a home
    const page = document.getElementById(pageId);
    if (!page) {
        console.warn(`Page "${pageId}" not found, redirecting to home`);
        window.location.hash = '#home';
        return;
    }

    page.classList.add('active');

    // Solo actualizar el hash si realmente cambió y NO disparar handleHashChange de nuevo
    if (window.location.hash !== `#${pageId}`) {
        // Usar replaceState para no disparar el evento hashchange
        history.replaceState(null, null, `#${pageId}`);
    }

    console.log(`Page ${pageId} is now active`);
}

// Handle hash changes in URL
function handleHashChange() {
    const hash = window.location.hash.replace('#', '') || 'home';
    console.log(`Hash changed to: ${hash}`);
    showPage(hash);
}

// =============================================================================
// FEEDBACK FORM UPDATE
// =============================================================================

// Update feedback form with correct services and translations
function updateFeedbackForm() {
    if (!isTranslationsLoaded) {
        console.log('Waiting for translations before updating feedback form');
        return;
    }

    const serviceSelect = document.getElementById('service');
    const ratingSelect = document.getElementById('rating');

    if (serviceSelect) {
        // Limpiar opciones existentes excepto la primera
        serviceSelect.innerHTML = `<option value="">${getTranslation('forms.feedback.select_service')}</option>`;

        // Agregar opciones de servicios
        const serviceOptions = [
            { value: 'bunkering', key: 'services.bunkering.title' },
            { value: 'transfer', key: 'services.transfer.title' },
            { value: 'draft_survey', key: 'services.draft_survey.title' },
            { value: 'tanker', key: 'services.tanker.title' },
            { value: 'terminal', key: 'services.terminal.title' },
            { value: 'sampling', key: 'services.sampling.title' },
            { value: 'tankert', key: 'services.tankert.title' }
        ];

        serviceOptions.forEach(service => {
            const option = document.createElement('option');
            option.value = service.value;
            option.textContent = getTranslation(service.key);
            serviceSelect.appendChild(option);
        });

        console.log('Service options updated for feedback form');
    }

    if (ratingSelect) {
        // Actualizar opciones de calificación con traducciones
        ratingSelect.innerHTML = `
            <option value="">${getTranslation('forms.feedback.select_rating')}</option>
            <option value="5">${getTranslation('forms.feedback.rating_excellent')}</option>
            <option value="4">${getTranslation('forms.feedback.rating_very_good')}</option>
            <option value="3">${getTranslation('forms.feedback.rating_good')}</option>
            <option value="2">${getTranslation('forms.feedback.rating_fair')}</option>
            <option value="1">${getTranslation('forms.feedback.rating_needs_improvement')}</option>
        `;

        console.log('Rating options updated for feedback form');
    }
}

// =============================================================================
// SERVICES MANAGEMENT
// =============================================================================

// Load services data
function loadServices() {
    if (!isTranslationsLoaded || servicesData.length === 0) {
        console.log('Waiting for translations and services data...');
        return;
    }

    console.log('Loading services...');

    // Cargar servicios para página principal (solo los marcados)
    loadHomeServices(servicesData.filter(service => service.showInHome));

    // Cargar todos los servicios para página de servicios
    loadDetailedServices(servicesData);

    console.log('Services loaded successfully');
}

// Load services for home page
function loadHomeServices(services) {
    const enContainer = document.getElementById('services-grid-en');
    const esContainer = document.getElementById('services-grid-es');

    if (enContainer && esContainer) {
        enContainer.innerHTML = generateServicesHTML(services, 'en');
        esContainer.innerHTML = generateServicesHTML(services, 'es');

        // Aplicar visibilidad correcta según idioma actual
        updateServicesGridVisibility(currentLanguage);

        console.log('Home services loaded');
    } else {
        console.warn('Services grid containers not found');
    }
}

// Load detailed services for services page
function loadDetailedServices(services) {
    const container = document.getElementById('detailed-services');
    if (container) {
        container.innerHTML = `
            <div class="lang-content ${currentLanguage === 'en' ? 'active' : ''}" data-lang="en">
                <h2 class="section-title">${getTranslation('services.details_title', 'en')}</h2>
                <div class="services-grid">
                    ${generateServicesHTML(services, 'en')}
                </div>
            </div>
            <div class="lang-content ${currentLanguage === 'es' ? 'active' : ''}" data-lang="es">
                <h2 class="section-title">${getTranslation('services.details_title', 'es')}</h2>
                <div class="services-grid">
                    ${generateServicesHTML(services, 'es')}
                </div>
            </div>
        `;

        console.log('Detailed services loaded');
    }
}

// Generate services HTML
function generateServicesHTML(services, language) {
    // Iconos de texto como fallback
    const serviceIcons = {
        'bunkering': '\u26FD',
        'transfer': '\uD83D\uDEA2',
        'draft_survey': '\uD83D\uDCCF',
        'tanker': '\uD83D\uDEE2\uFE0F',
        'terminal': '\uD83C\uDFED',
        'sampling': '\uD83E\uDDEA',
        'tankert': '\uD83D\uDE9A'
    };

    const servicesHTML = services.map(service => `
        <div class="service-card">
            <div class="service-icon">
                <span style="font-size: 2.5rem;">${serviceIcons[service.id] || '\u2693'}</span>
            </div>
            <h3>${getTranslation(`services.${service.id}.title`, language)}</h3>
            <p>${getTranslation(`services.${service.id}.description`, language)}</p>
        </div>
    `).join('');

    return servicesHTML;
}

// =============================================================================
// CONTACT INFORMATION
// =============================================================================

// Load contact information
function loadContactInfo() {
    if (!isTranslationsLoaded) {
        console.log('Waiting for translations before loading contact info');
        return;
    }

    const container = document.getElementById('contact-info');
    if (container) {
        container.innerHTML = `
            <div class="lang-content ${currentLanguage === 'en' ? 'active' : ''}" data-lang="en">
                <h3>${getTranslation('contact_info.title', 'en')}</h3>
                <div class="contact-info-item">
                    <h4>\uD83D\uDCE7 ${getTranslation('contact_info.email', 'en')}</h4>
                    <p>Ana Adames</p>
                    <p>info@jsmarinesurvey.org</p>
                </div>
                <div class="contact-info-item">
                    <h4>\uD83D\uDCDE ${getTranslation('contact_info.phone', 'en')}</h4>
                    <p>+507 6301-9900</p>
                </div>
                <div class="contact-info-item">
                    <h4>\uD83D\uDCCD ${getTranslation('contact_info.address', 'en')}</h4>
                    <p>El Dorado, La Alhambra Shopping Center, Local No. 06 PA BETHANIA<br>Panama City, Panama</p>
                </div>
                <div class="contact-info-item">
                    <h4>\uD83D\uDD52 ${getTranslation('contact_info.hours', 'en')}</h4>
                    <p>${getTranslation('contact_info.hours_value', 'en')}</p>
                </div>
            </div>
            <div class="lang-content ${currentLanguage === 'es' ? 'active' : ''}" data-lang="es">
                <h3>${getTranslation('contact_info.title', 'es')}</h3>
                <div class="contact-info-item">
                    <h4>\uD83D\uDCE7 ${getTranslation('contact_info.email', 'es')}</h4>
                    <p>Ana Adames</p>
                    <p>info@jsmarinesurvey.org</p>
                </div>
                <div class="contact-info-item">
                    <h4>\uD83D\uDCDE ${getTranslation('contact_info.phone', 'es')}</h4>
                    <p>+507 6301-9900</p>
                </div>
                <div class="contact-info-item">
                    <h4>\uD83D\uDCCD ${getTranslation('contact_info.address', 'es')}</h4>
                    <p>El Dorado, Centro Comercial La Alhambra, Local N\u00B0 06 PA BETHANIA<br>Ciudad de Panam\u00E1, Panam\u00E1</p>
                </div>
                <div class="contact-info-item">
                    <h4>\uD83D\uDD52 ${getTranslation('contact_info.hours', 'es')}</h4>
                    <p>${getTranslation('contact_info.hours_value', 'es')}</p>
                </div>
            </div>
        `;

        console.log('Contact info loaded');
    }
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

// Form initialization delegates to forms.js
function initForms() {
    if (typeof window.handleFormsInit === 'function') {
        window.handleFormsInit();
    } else {
        console.warn('forms.js not loaded yet');
    }
}

// Loading indicator functions
function showLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'flex';
        console.log('Loading indicator shown');
    }
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
        console.log('Loading indicator hidden');
    }
}

// Message toast function (mantenida para compatibilidad)
function showMessage(type, message) {
    // Buscar toast específico primero
    let toast = document.getElementById('message-toast-contact') ||
        document.getElementById('message-toast-feedback') ||
        document.getElementById('message-toast');

    if (toast) {
        toast.textContent = message;
        toast.className = `message-toast ${type} show`;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);

        console.log(`Message shown: ${type} - ${message}`);
    }
}

// Smooth scrolling for anchor links
function smoothScrollTo(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// =============================================================================
// ERROR HANDLING
// =============================================================================

// Global error handler
window.addEventListener('error', function (e) {
    console.error('Global error:', e);
    const errorMessage = currentLanguage === 'es' ?
        'Ocurri\u00F3 un error inesperado. Por favor recarga la p\u00E1gina.' :
        'An unexpected error occurred. Please refresh the page.';
    showMessage('error', errorMessage);
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', function (e) {
    console.error('Unhandled promise rejection:', e.reason);
    e.preventDefault();
});

// =============================================================================
// WHATSAPP TOOLTIP FUNCTIONALITY
// =============================================================================

// Initialize WhatsApp tooltip for mobile devices
function initWhatsAppTooltip() {
    const whatsappBtn = document.querySelector('.whatsapp-btn');
    if (!whatsappBtn) {
        console.log('WhatsApp button not found');
        return;
    }

    console.log('Initializing WhatsApp tooltip...');

    // Detect if device is mobile/touch
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    console.log('Device detection:', { isMobile, isTouchDevice });
    
    let tooltipTimer;
    
    // Function to show tooltip
    function showTooltip() {
        console.log('Showing tooltip - adding show-tooltip class');
        whatsappBtn.classList.add('show-tooltip');
        console.log('Current classes:', whatsappBtn.className);
        console.log('Has show-tooltip class:', whatsappBtn.classList.contains('show-tooltip'));
        
        // Auto-hide after 4 seconds
        clearTimeout(tooltipTimer);
        tooltipTimer = setTimeout(() => {
            hideTooltip();
        }, 4000);
    }
    
    // Function to hide tooltip
    function hideTooltip() {
        console.log('Hiding tooltip - removing show-tooltip class');
        whatsappBtn.classList.remove('show-tooltip');
        console.log('Current classes after hide:', whatsappBtn.className);
        clearTimeout(tooltipTimer);
    }
    
    if (isMobile || isTouchDevice) {
        // Mobile/Touch behavior - simplified
        console.log('Setting up mobile behavior');
        
        whatsappBtn.addEventListener('click', function(e) {
            const isTooltipVisible = this.classList.contains('show-tooltip');
            console.log('WhatsApp button clicked, tooltip visible:', isTooltipVisible);
            
            if (!isTooltipVisible) {
                // First click - show tooltip
                e.preventDefault();
                showTooltip();
            } else {
                // Second click - navigate to WhatsApp (let default behavior proceed)
                hideTooltip();
                console.log('Navigating to WhatsApp');
            }
        });
        
        // Show tooltip on touch start for immediate feedback
        whatsappBtn.addEventListener('touchstart', function(e) {
            if (!this.classList.contains('show-tooltip')) {
                console.log('Touch start - showing tooltip');
                showTooltip();
            }
        });
        
        // Hide tooltip when touching elsewhere
        document.addEventListener('touchstart', function(e) {
            if (!whatsappBtn.contains(e.target) && whatsappBtn.classList.contains('show-tooltip')) {
                console.log('Touch outside - hiding tooltip');
                hideTooltip();
            }
        });
        
    } else {
        // Desktop behavior - use hover
        console.log('Setting up desktop behavior');
        whatsappBtn.addEventListener('mouseenter', showTooltip);
        whatsappBtn.addEventListener('mouseleave', hideTooltip);
    }
    
    // Also show tooltip on focus for accessibility
    whatsappBtn.addEventListener('focus', function() {
        if (!isMobile && !isTouchDevice) {
            showTooltip();
        }
    });
    
    whatsappBtn.addEventListener('blur', function() {
        if (!isMobile && !isTouchDevice) {
            hideTooltip();
        }
    });
    
    console.log('WhatsApp tooltip initialized successfully');
}

// =============================================================================
// DEVELOPMENT HELPERS
// =============================================================================

// Debug function to check current state
function debugInfo() {
    console.log('=== MARINE SURVEY DEBUG INFO ===');
    console.log('Current Language:', currentLanguage);
    console.log('Translations Loaded:', isTranslationsLoaded);
    console.log('Services Data:', servicesData.length);
    console.log('Active Page:', document.querySelector('.page.active')?.id || 'none');
    console.log('Active Language Content:', document.querySelectorAll('.lang-content.active').length);
    console.log('Language Buttons:', document.querySelectorAll('.lang-btn').length);
    console.log('================================');
}

// Make debug function available globally
window.debugMarineSurvey = debugInfo;

// Make switchLanguage available globally
window.switchLanguage = switchLanguage;

console.log('Marine Survey Solutions - main.js loaded successfully');
console.log('Type debugMarineSurvey() in console to see current state');

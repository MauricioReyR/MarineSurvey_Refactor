// =============================================================================
// INTEGRACIÓN AUTOMÁTICA CON TRADUCCIONES CENTRALIZADAS
// =============================================================================

// Mapeo entre keys del formulario y servicios en main.js
const SERVICE_MAPPING = {
  'bunkering': 'bunkering',
  'transfer': 'transfer', 
  'draft_survey': 'draft_survey',
  'tanker': 'tanker',
  'terminal': 'terminal',
  'sampling': 'sampling',
  'tankert': 'tankert'
};

// Función para obtener servicios desde las traducciones centralizadas - CON DEBUG DETALLADO
function getServicesFromTranslations(language = 'en') {
  console.log('🔍 Getting services from translations for language:', language);
  
  // DEBUG: Verificar disponibilidad de window.translations
  console.log('🔍 window.translations exists:', typeof window.translations !== 'undefined');
  console.log('🔍 window.translations:', window.translations);
  
  // Verificar si las traducciones están disponibles
  if (typeof window.translations === 'undefined' || !window.translations[language]) {
    console.warn('⚠️ Translations not available, using fallback');
    console.log('🔍 window.translations[language] exists:', window.translations && window.translations[language]);
    return null;
  }

  const services = {};
  const translationsServices = window.translations[language].services;
  
  console.log('🔍 translationsServices:', translationsServices);
  console.log('🔍 SERVICE_MAPPING:', SERVICE_MAPPING);
  
  if (translationsServices) {
    // Mapear servicios desde las traducciones
    Object.keys(SERVICE_MAPPING).forEach(formKey => {
      const translationKey = SERVICE_MAPPING[formKey];
      console.log(`🔍 Checking: formKey=${formKey}, translationKey=${translationKey}`);
      console.log(`🔍 Service exists:`, translationsServices[translationKey]);
      
      if (translationsServices[translationKey] && translationsServices[translationKey].title) {
        services[formKey] = translationsServices[translationKey].title;
        console.log(`✅ Mapped service: ${formKey} -> ${services[formKey]}`);
      } else {
        console.log(`❌ Service not found: ${translationKey}`);
      }
    });
  } else {
    console.warn('⚠️ translationsServices is null/undefined');
  }
  
  console.log('🔍 Final services object:', services);
  console.log('🔍 Services count:', Object.keys(services).length);
  
  // Retornar servicios incluso si está vacío para debugging
  if (Object.keys(services).length > 0) {
    console.log('✅ Returning services from centralized translations');
    return services;
  } else {
    console.log('❌ No services found, returning null');
    return null;
  }
}

// Función fallback para servicios cuando las traducciones centralizadas no están disponibles
function populateServicesFallback(serviceSelect, language) {
  console.log('🔄 Using fallback service population');
  
  // Servicios básicos como fallback
  const fallbackServices = {
    'bunkering': {
      en: 'BUNKER QUANTITY SURVEY',
      es: 'INSPECCIÓN DE CANTIDAD DE COMBUSTIBLE'
    },
    'transfer': {
      en: 'SHIP TO SHIP (STS) TRANSFERS', 
      es: 'TRANSFERENCIAS BUQUE A BUQUE (STS)'
    },
    'draft_survey': {
      en: 'DRAFT SURVEY',
      es: 'INSPECCIÓN DE CALADO'
    },
    'tanker': {
      en: 'TANKER/BARGE LOADING AND DISCHARGE',
      es: 'CARGA Y DESCARGA DE TANQUEROS/BARCAZAS'
    },
    'terminal': {
      en: 'TERMINAL TRANSFER',
      es: 'TRANSFERENCIA DE TERMINAL'
    },
    'sampling': {
      en: 'HYDROCARBON SAMPLING (Comprehensive Quality Control)',
      es: 'MUESTREO DE HIDROCARBUROS (Control Integral de Calidad)'
    },
    'tankert': {
      en: 'TANKER TRUCK DISCHARGE',
      es: 'DESCARGA DE CAMIÓN TANQUE'
    }
  };
  
  // Limpiar y poblra con fallback
  const firstOption = serviceSelect.querySelector('option[value=""]');
  serviceSelect.innerHTML = '';
  if (firstOption) {
    serviceSelect.appendChild(firstOption);
  }
  
  Object.keys(fallbackServices).forEach(key => {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = fallbackServices[key][language] || fallbackServices[key]['en'];
    serviceSelect.appendChild(option);
    console.log(`📋 Fallback service: ${key} = ${option.textContent}`);
  });
}

// Poblar selects de servicio - VERSIÓN AUTOMATIZADA CON TRADUCCIONES CENTRALIZADAS
function populateFeedbackSelects() {
  const language = getCurrentLanguage();
  console.log('🔄 Populating feedback selects with centralized translations, language:', language);
  
  // Servicios del catálogo centralizado
  const serviceSelect = document.getElementById('feedback-service');
  if (serviceSelect) {
    
    // PASO 1: Intentar obtener servicios desde traducciones centralizadas
    const centralizedServices = getServicesFromTranslations(language);
    
    if (centralizedServices) {
      console.log('✅ Using centralized translations from main.js');
      
      let optionsHTML = `<option value="">${language === 'es' ? 'Seleccionar servicio' : 'Select service'}</option>`;
      
      // Usar servicios desde main.js
      Object.keys(centralizedServices).forEach(serviceKey => {
        const serviceText = centralizedServices[serviceKey];
        optionsHTML += `<option value="${serviceKey}">${serviceText}</option>`;
        console.log(`✨ Centralized service: ${serviceKey} -> ${serviceText}`);
      });
      
      serviceSelect.innerHTML = optionsHTML;
      
    } else {
      console.warn('⚠️ Centralized translations not available, using fallback');
      
      // PASO 2: Fallback al catálogo local
      let optionsHTML = `<option value="">${language === 'es' ? 'Seleccionar servicio' : 'Select service'}</option>`;
      
      // Usar SERVICE_CATALOG como fallback si existe
      if (typeof SERVICE_CATALOG !== 'undefined') {
        Object.keys(SERVICE_CATALOG).forEach(serviceKey => {
          const serviceText = SERVICE_CATALOG[serviceKey][language] || SERVICE_CATALOG[serviceKey]['en'];
          optionsHTML += `<option value="${serviceKey}">${serviceText}</option>`;
          console.log(`📋 Fallback service: ${serviceKey} -> ${serviceText}`);
        });
      }
      
      serviceSelect.innerHTML = optionsHTML;
    }
    
    // Forzar actualización del select
    serviceSelect.selectedIndex = 0;
    
    // Disparar evento de cambio para actualizar cualquier listener
    const changeEvent = new Event('change', { bubbles: true });
    serviceSelect.dispatchEvent(changeEvent);
    
    console.log('🎯 Service select updated successfully');
  }
  // Ratings
  const ratingSelect = document.getElementById('feedback-rating');
  if (ratingSelect) {
    ratingSelect.innerHTML = `
      <option value="">${language === 'es' ? 'Seleccionar calificación' : 'Select rating'}</option>
      <option value="5">★★★★★</option>
      <option value="4">★★★★☆</option>
      <option value="3">★★★☆☆</option>
      <option value="2">★★☆☆☆</option>
      <option value="1">★☆☆☆☆</option>
    `;
  }
}
// forms.js - Versión corregida con soporte completo de traducciones

// Traducciones para mensajes del formulario
const formMessages = {
  en: {
    contactSuccess: "Message sent successfully. Thank you for contacting us!",
    contactError: "Error: Could not send message. Please try again later.",
    feedbackSuccess: "Thank you for your feedback!",
    feedbackError: "Error: Could not send feedback. Please try again later.",
    networkError: "Network error. Please check your connection and try again."
  },
  es: {
    contactSuccess: "Mensaje enviado con éxito. ¡Gracias por contactarnos!",
    contactError: "Error: No se pudo enviar el mensaje. Intenta más tarde.",
    feedbackSuccess: "¡Gracias por tu opinión!",
    feedbackError: "Error: No se pudo enviar el feedback. Intenta más tarde.",
    networkError: "Error de conexión. Verifica tu conexión e intenta nuevamente."
  }
};

// Función para obtener mensaje traducido
function getFormMessage(key, language = 'en') {
  // Si existe la función global getTranslation, usarla
  if (typeof getTranslation === 'function') {
    return getTranslation(`forms.messages.${key}`, language);
  }

  // Fallback a traducciones locales
  return formMessages[language]?.[key] || formMessages.en[key] || key;
}

// Función para obtener idioma actual
function getCurrentLanguage() {
  // Intentar obtener el idioma desde la variable global
  if (typeof currentLanguage !== 'undefined') {
    return currentLanguage;
  }

  // Fallback a localStorage
  return localStorage.getItem('preferredLanguage') || 'en';
}

// Función mejorada para mostrar mensajes
function showFormMessage(type, messageKey, formId, customMessage = null) {
  const language = getCurrentLanguage();
  
  // Usar mensaje personalizado si se proporciona, sino usar la traducción
  const message = customMessage || getFormMessage(messageKey, language);

  console.log(`Showing form message: ${type} - ${message}`);

  // Buscar el toast específico del formulario
  const toast = document.getElementById(`message-toast-${formId}`);
  if (toast) {
    toast.textContent = message;
    toast.className = `message-toast ${type} show`;
    toast.style.display = 'block';
    
    // Hacer scroll al toast si está fuera de la vista
    toast.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Auto-hide después de 3 segundos para errores y 2.5 segundos para éxito
    const hideTime = type === 'error' ? 3000 : 2500;
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.style.display = 'none';
      }, 300); // Esperar la transición
    }, hideTime);
    
    console.log(`Form message shown (${language}): ${type} - ${message}`);
  } else {
    // Fallback al toast global si existe
    const globalToast = document.getElementById('message-toast');
    if (globalToast) {
      globalToast.textContent = message;
      globalToast.className = `message-toast ${type} show`;
      globalToast.style.display = 'block';
      globalToast.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      
      const hideTime = type === 'error' ? 3000 : 2500;
      setTimeout(() => {
        globalToast.classList.remove('show');
        setTimeout(() => {
          globalToast.style.display = 'none';
        }, 300);
      }, hideTime);
    } else {
      // Fallback final: crear un toast temporal
      const tempToast = document.createElement('div');
      tempToast.className = `message-toast ${type} show`;
      tempToast.textContent = message;
      tempToast.style.cssText = `
        position: fixed;
        top: 120px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 99999;
        display: block;
      `;
      document.body.appendChild(tempToast);
      
      setTimeout(() => {
        tempToast.remove();
      }, 3000);
    }
    console.warn(`Toast not found for form: ${formId}, using fallback`);
  }
}

// Función de validación de formularios mejorada
function validateForm(formData, formType) {
  const errors = [];
  const language = getCurrentLanguage();

  if (formType === 'contact') {
    // Validaciones para formulario de contacto
    if (!formData.name || formData.name.trim() === '') {
      errors.push(language === 'en' ? 'Name is required.' : 'El nombre es requerido.');
    } else if (formData.name.length < 2) {
      errors.push(language === 'en' ? 'Name must be at least 2 characters long.' : 'El nombre debe tener al menos 2 caracteres.');
    } else if (formData.name.length > 100) {
      errors.push(language === 'en' ? 'Name cannot exceed 100 characters.' : 'El nombre no puede exceder 100 caracteres.');
    }

    if (!formData.email || formData.email.trim() === '') {
      errors.push(language === 'en' ? 'Email is required.' : 'El email es requerido.');
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        errors.push(language === 'en' ? 'Please enter a valid email address.' : 'Por favor ingresa un email válido.');
      }
    }

    // Validar teléfono (opcional pero debe ser válido si se proporciona)
    if (formData.phone && formData.phone.trim() !== '') {
      if (!validatePhoneNumber(formData.phone)) {
        errors.push(language === 'en' 
          ? 'Please enter a valid phone number.'
          : 'Por favor ingresa un número telefónico válido.');
      }
    }

    if (!formData.subject || formData.subject.trim() === '') {
      errors.push(language === 'en' ? 'Subject is required.' : 'El asunto es requerido.');
    } else if (formData.subject.length < 5) {
      errors.push(language === 'en' ? 'Subject must be at least 5 characters long.' : 'El asunto debe tener al menos 5 caracteres.');
    } else if (formData.subject.length > 200) {
      errors.push(language === 'en' ? 'Subject cannot exceed 200 characters.' : 'El asunto no puede exceder 200 caracteres.');
    }

    if (!formData.message || formData.message.trim() === '') {
      errors.push(language === 'en' ? 'Message is required.' : 'El mensaje es requerido.');
    } else if (formData.message.length < 5) {
      errors.push(language === 'en' ? 'Message must be at least 5 characters long.' : 'El mensaje debe tener al menos 5 caracteres.');
    } else if (formData.message.length > 500) {
      errors.push(language === 'en' ? 'Message cannot exceed 500 characters.' : 'El mensaje no puede exceder 500 caracteres.');
    }
  } else if (formType === 'feedback') {
    // Validaciones para formulario de feedback
    if (formData.name && formData.name.trim() !== '') {
      if (formData.name.length < 2) {
        errors.push(language === 'en' ? 'Name must be at least 2 characters long.' : 'El nombre debe tener al menos 2 caracteres.');
      } else if (formData.name.length > 100) {
        errors.push(language === 'en' ? 'Name cannot exceed 100 characters.' : 'El nombre no puede exceder 100 caracteres.');
      }
    }

    if (formData.email && formData.email.trim() !== '') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        errors.push(language === 'en' ? 'Please enter a valid email address.' : 'Por favor ingresa un email válido.');
      }
    }

    if (!formData.feedback || formData.feedback.trim() === '') {
      errors.push(language === 'en' ? 'Feedback is required.' : 'El comentario es requerido.');
    } else if (formData.feedback.length < 5) {
      errors.push(language === 'en' ? 'Feedback must be at least 5 characters long.' : 'El comentario debe tener al menos 5 caracteres.');
    } else if (formData.feedback.length > 500) {
      errors.push(language === 'en' ? 'Feedback cannot exceed 500 characters.' : 'El comentario no puede exceder 500 caracteres.');
    }

    if (formData.rating && (formData.rating < 1 || formData.rating > 5)) {
      errors.push(language === 'en' ? 'Rating must be between 1 and 5 stars.' : 'La calificación debe ser entre 1 y 5 estrellas.');
    }
  }

  return errors;
}

// Validación de números telefónicos
function validatePhoneNumber(phone) {
  if (!phone || phone.trim() === '') return true; // Optional field
  
  const cleaned = phone.replace(/[^0-9+]/g, '');
  
  // Panama national: 8 digits (e.g., 61234567)
  if (/^[0-9]{8}$/.test(cleaned)) return true;
  
  // Panama international: +507 + 8 digits
  if (/^\+507[0-9]{8}$/.test(cleaned)) return true;
  
  // International: + followed by 7-15 digits
  if (/^\+[1-9][0-9]{6,14}$/.test(cleaned)) return true;
  
  // US/Canada: +1 + 10 digits
  if (/^\+1[0-9]{10}$/.test(cleaned)) return true;
  
  return false;
}

// Formatear número telefónico mientras se escribe
function formatPhoneNumber(input) {
  let value = input.replace(/[^0-9+]/g, '');
  
  // Si empieza con +507 (Panamá)
  if (value.startsWith('+507')) {
    const digits = value.substring(4);
    if (digits.length <= 4) {
      return `+507 ${digits}`;
    } else {
      return `+507 ${digits.substring(0, 4)}-${digits.substring(4, 8)}`;
    }
  }
  
  // Si empieza con +1 (US/Canada)
  if (value.startsWith('+1')) {
    const digits = value.substring(2);
    if (digits.length <= 3) {
      return `+1 ${digits}`;
    } else if (digits.length <= 6) {
      return `+1 ${digits.substring(0, 3)}-${digits.substring(3)}`;
    } else {
      return `+1 ${digits.substring(0, 3)}-${digits.substring(3, 6)}-${digits.substring(6, 10)}`;
    }
  }
  
  // Si es internacional genérico
  if (value.startsWith('+')) {
    return value;
  }
  
  // Formato nacional Panamá (8 dígitos)
  if (value.length <= 4) {
    return value;
  } else if (value.length <= 8) {
    return `${value.substring(0, 4)}-${value.substring(4)}`;  
  }
  
  return value;
}

// Función para agregar validación visual a campos básicos
function setupBasicFieldValidation() {
  // Validación para campo de nombre
  const nameField = document.getElementById('contact-name');
  if (nameField) {
    nameField.addEventListener('input', function() {
      const length = this.value.trim().length;
      if (length === 0) {
        this.style.borderColor = ''; // Sin color hasta que pierda el foco
      } else if (length < 2) {
        this.style.borderColor = '#dc3545'; // Rojo para muy corto
      } else if (length > 100) {
        this.style.borderColor = '#dc3545'; // Rojo para muy largo
      } else {
        this.style.borderColor = '#28a745'; // Verde para válido
      }
    });
    
    nameField.addEventListener('blur', function() {
      const length = this.value.trim().length;
      if (length === 0) {
        this.style.borderColor = '#dc3545'; // Rojo si está vacío al perder foco
      } else if (length < 2 || length > 100) {
        this.style.borderColor = '#dc3545';
      } else {
        this.style.borderColor = '#28a745';
      }
    });
  }
  
  // Validación para campo de email
  const emailField = document.getElementById('contact-email');
  if (emailField) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    emailField.addEventListener('input', function() {
      const value = this.value.trim();
      if (value === '') {
        this.style.borderColor = ''; // Sin color hasta que pierda el foco
      } else if (emailRegex.test(value)) {
        this.style.borderColor = '#28a745'; // Verde para válido
      } else {
        this.style.borderColor = '#dc3545'; // Rojo para inválido
      }
    });
    
    emailField.addEventListener('blur', function() {
      const value = this.value.trim();
      if (value === '' || !emailRegex.test(value)) {
        this.style.borderColor = '#dc3545';
      } else {
        this.style.borderColor = '#28a745';
      }
    });
  }
  
  // Validación para campos de feedback (nombre y email opcionales)
  const feedbackNameField = document.getElementById('feedback-name');
  if (feedbackNameField) {
    feedbackNameField.addEventListener('input', function() {
      const length = this.value.trim().length;
      if (length === 0) {
        this.style.borderColor = ''; // Sin color, es opcional
      } else if (length < 2 || length > 100) {
        this.style.borderColor = '#dc3545';
      } else {
        this.style.borderColor = '#28a745';
      }
    });
    
    feedbackNameField.addEventListener('blur', function() {
      const length = this.value.trim().length;
      if (length > 0 && (length < 2 || length > 100)) {
        this.style.borderColor = '#dc3545';
      } else if (length > 0) {
        this.style.borderColor = '#28a745';
      } else {
        this.style.borderColor = ''; // Sin color si está vacío (opcional)
      }
    });
  }
  
  const feedbackEmailField = document.getElementById('feedback-email');
  if (feedbackEmailField) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    feedbackEmailField.addEventListener('input', function() {
      const value = this.value.trim();
      if (value === '') {
        this.style.borderColor = ''; // Sin color, es opcional
      } else if (emailRegex.test(value)) {
        this.style.borderColor = '#28a745';
      } else {
        this.style.borderColor = '#dc3545';
      }
    });
    
    feedbackEmailField.addEventListener('blur', function() {
      const value = this.value.trim();
      if (value !== '' && !emailRegex.test(value)) {
        this.style.borderColor = '#dc3545';
      } else if (value !== '') {
        this.style.borderColor = '#28a745';
      } else {
        this.style.borderColor = ''; // Sin color si está vacío (opcional)
      }
    });
  }
  
  // Validación para select de servicio en feedback (opcional)
  const serviceSelect = document.getElementById('feedback-service');
  if (serviceSelect) {
    serviceSelect.addEventListener('change', function() {
      if (this.value === '') {
        this.style.borderColor = ''; // Sin color, es opcional
      } else {
        this.style.borderColor = '#28a745'; // Verde para válido
      }
    });
  }
  
  // Validación para select de rating en feedback (opcional)
  const ratingSelect = document.getElementById('feedback-rating');
  if (ratingSelect) {
    ratingSelect.addEventListener('change', function() {
      const value = parseInt(this.value);
      if (isNaN(value) || this.value === '') {
        this.style.borderColor = ''; // Sin color, es opcional
      } else if (value >= 1 && value <= 5) {
        this.style.borderColor = '#28a745'; // Verde para válido
      } else {
        this.style.borderColor = '#dc3545'; // Rojo para inválido
      }
    });
  }
}

// Configurar formateo automático del teléfono
function setupPhoneFormatting() {
  const phoneField = document.getElementById('contact-phone');
  if (phoneField) {
    // Agregar placeholder dinámico
    const language = getCurrentLanguage();
    phoneField.placeholder = language === 'en' 
      ? 'Enter your phone number'
      : 'Ingresa tu número telefónico';
    
    // Agregar indicador de formato - eliminado porque ya hay información más útil de formatos
    
    // Formateo en tiempo real
    phoneField.addEventListener('input', function(e) {
      const cursorPos = e.target.selectionStart;
      const oldLength = e.target.value.length;
      
      e.target.value = formatPhoneNumber(e.target.value);
      
      // Mantener posición del cursor
      const newLength = e.target.value.length;
      const newCursorPos = cursorPos + (newLength - oldLength);
      e.target.setSelectionRange(newCursorPos, newCursorPos);
    });
    
    // Validación visual en tiempo real
    phoneField.addEventListener('blur', function(e) {
      if (e.target.value && !validatePhoneNumber(e.target.value)) {
        e.target.style.borderColor = '#dc3545';
        phoneField.nextElementSibling.style.color = '#dc3545';
      } else {
        e.target.style.borderColor = '';
        phoneField.nextElementSibling.style.color = '#6c757d';
      }
    });
  }
}

// Función para agregar contadores de caracteres y validación visual
function addCharacterCounters() {
  // Agregar contador para subject
  const subjectField = document.getElementById('contact-subject');
  if (subjectField && !subjectField.nextElementSibling?.classList.contains('char-counter')) {
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.textContent = '0/200';
    subjectField.parentNode.appendChild(counter);
    
    subjectField.addEventListener('input', function() {
      const length = this.value.length;
      counter.textContent = `${length}/200`;
      
      if (length < 5) {
        counter.className = 'char-counter error';
        this.style.borderColor = '#dc3545';
      } else if (length > 180) {
        counter.className = 'char-counter warning';
        this.style.borderColor = '#ffc107';
      } else {
        counter.className = 'char-counter success';
        this.style.borderColor = '#28a745';
      }
    });
    
    // Validación al perder el foco
    subjectField.addEventListener('blur', function() {
      const length = this.value.length;
      if (length === 0 || length < 5) {
        this.style.borderColor = '#dc3545';
      } else if (length > 200) {
        this.style.borderColor = '#dc3545';
      } else {
        this.style.borderColor = '#28a745';
      }
    });
  }
  
  // Agregar contador para message
  const messageField = document.getElementById('contact-message');
  if (messageField && !messageField.nextElementSibling?.classList.contains('char-counter')) {
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.textContent = '0/500';
    messageField.parentNode.appendChild(counter);
    
    messageField.addEventListener('input', function() {
      const length = this.value.length;
      counter.textContent = `${length}/500`;
      
      if (length < 5) {
        counter.className = 'char-counter error';
        this.style.borderColor = '#dc3545';
      } else if (length > 450) {
        counter.className = 'char-counter warning';  
        this.style.borderColor = '#ffc107';
      } else {
        counter.className = 'char-counter success';
        this.style.borderColor = '#28a745';
      }
    });
    
    // Validación al perder el foco
    messageField.addEventListener('blur', function() {
      const length = this.value.length;
      if (length === 0 || length < 5) {
        this.style.borderColor = '#dc3545';
      } else if (length > 500) {
        this.style.borderColor = '#dc3545';
      } else {
        this.style.borderColor = '#28a745';
      }
    });
  }
  
  // Agregar contador para feedback
  const feedbackField = document.getElementById('feedback-message');
  if (feedbackField && !feedbackField.nextElementSibling?.classList.contains('char-counter')) {
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.textContent = '0/500';
    feedbackField.parentNode.appendChild(counter);
    
    feedbackField.addEventListener('input', function() {
      const length = this.value.length;
      counter.textContent = `${length}/500`;
      
      if (length < 5) {
        counter.className = 'char-counter error';
        this.style.borderColor = '#dc3545';
      } else if (length > 450) {
        counter.className = 'char-counter warning';
        this.style.borderColor = '#ffc107';
      } else {
        counter.className = 'char-counter success';
        this.style.borderColor = '#28a745';
      }
    });
    
    // Validación al perder el foco
    feedbackField.addEventListener('blur', function() {
      const length = this.value.length;
      if (length === 0 || length < 5) {
        this.style.borderColor = '#dc3545';
      } else if (length > 500) {
        this.style.borderColor = '#dc3545';
      } else {
        this.style.borderColor = '#28a745';
      }
    });
  }
}

// Manejador del formulario de contacto
function initContactForm() {
  const contactForm = document.getElementById('contact-form');

  if (!contactForm) {
    console.log('Contact form not found');
    return;
  }
  
  // Agregar contadores de caracteres y validación visual
  addCharacterCounters();
  
  // Agregar validación visual a campos básicos
  setupBasicFieldValidation();
  
  // Agregar formato automático al campo de teléfono
  setupPhoneFormatting();

  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    console.log('Contact form submitted');

    const formData = new FormData(this);
    const data = Object.fromEntries(formData);

    // Validar datos del formulario
    const validationErrors = validateForm(data, 'contact');

    if (validationErrors.length > 0) {
      showFormMessage('error', 'validationError', 'contact', `🚫 ${validationErrors[0]}`);
      return;
    }

    try {
      // Mostrar loading si existe
      const submitButton = this.querySelector('.submit-btn');
      const originalText = submitButton.textContent;
      submitButton.textContent = getCurrentLanguage() === 'es' ? 'Enviando...' : 'Sending...';
      submitButton.disabled = true;

      const response = await fetch('api.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          action: 'contact',
          csrf_token: getCsrfToken(),
          language: getCurrentLanguage(),
          ...data
        })
      });

      const result = await response.json();

      // Restaurar botón
      submitButton.textContent = originalText;
      submitButton.disabled = false;

      if (response.ok) {
        showFormMessage('success', 'contactSuccess', 'contact');
        this.reset();
        // Resetear contadores de caracteres
        const counters = contactForm.querySelectorAll('.char-counter');
        counters.forEach(counter => {
          counter.textContent = counter.textContent.replace(/\d+/, '0');
          counter.className = 'char-counter error';
        });
        // Resetear estilos de validación visual
        const fields = contactForm.querySelectorAll('input, textarea, select');
        fields.forEach(field => {
          field.style.borderColor = '';
        });
        // Obtener nuevo token CSRF (el anterior fue consumido)
        fetchCsrfToken();
      } else {
        console.error('Server error:', result);
        // Obtener nuevo token CSRF si expiró
        if (result.error && result.error.includes('Token')) {
          fetchCsrfToken();
        }
        // Si hay un mensaje específico del servidor, usarlo
        if (result.error && result.type === 'validation') {
          console.log('Server validation error:', result.error);
          showFormMessage('error', 'contactError', 'contact', `🚫 ${result.error}`);
        } else if (result.error) {
          // Error del servidor pero no de validación
          const serverErrorMsg = language === 'es' 
            ? `❌ ${result.error}` 
            : `❌ ${result.error}`;
          showFormMessage('error', 'contactError', 'contact', serverErrorMsg);
        } else {
          // Error genérico
          const genericErrorMsg = language === 'es' 
            ? '⚠️ Error desconocido. Por favor intenta nuevamente.' 
            : '⚠️ Unknown error. Please try again.';
          showFormMessage('error', 'contactError', 'contact', genericErrorMsg);
        }
      }
    } catch (err) {
      console.error('Network error:', err);

      const language = getCurrentLanguage();

      // Restaurar botón en caso de error
      const submitButton = this.querySelector('.submit-btn');
      const originalText = getCurrentLanguage() === 'es' ? 'Enviar Mensaje' : 'Send Message';
      submitButton.textContent = originalText;
      submitButton.disabled = false;

      // Distinguir entre diferentes tipos de errores de red
      let networkErrorMsg;
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        networkErrorMsg = language === 'es' 
          ? '🌐 Sin conexión a internet. Verifica tu conexión e intenta nuevamente.' 
          : '🌐 No internet connection. Check your connection and try again.';
      } else if (err.name === 'AbortError') {
        networkErrorMsg = language === 'es' 
          ? '⏱️ La solicitud tardó demasiado. Intenta nuevamente.' 
          : '⏱️ Request took too long. Please try again.';
      } else {
        networkErrorMsg = language === 'es' 
          ? '🔌 Error de conexión. Verifica tu conexión e intenta nuevamente.' 
          : '🔌 Connection error. Check your connection and try again.';
      }
      
      showFormMessage('error', 'networkError', 'contact', networkErrorMsg);
    }
  });

  console.log('Contact form initialized');
}

// Función para inicializar labels del formulario de feedback
function initializeFeedbackLabels() {
  const language = getCurrentLanguage();
  const feedbackLabels = {
    'feedback-name': language === 'es' ? 'Nombre' : 'Name',
    'feedback-email': language === 'es' ? 'Email (Opcional)' : 'Email (Optional)',
    'feedback-service': language === 'es' ? 'Servicio Utilizado' : 'Service Used',
    'feedback-rating': language === 'es' ? 'Calificación General' : 'Overall Rating',
    'feedback-message': language === 'es' ? 'Su Opinión *' : 'Your Feedback *'
  };

  // Actualizar los labels
  Object.keys(feedbackLabels).forEach(fieldId => {
    const label = document.querySelector(`label[for="${fieldId}"]`);
    if (label) {
      label.textContent = feedbackLabels[fieldId];
    }
  });

  // Actualizar título del formulario
  const feedbackTitle = document.querySelector('#feedback .form-title');
  if (feedbackTitle) {
    feedbackTitle.textContent = language === 'es' ? 'Comparte Tu Experiencia' : 'Share Your Experience';
  }

  // Actualizar texto del checkbox
  const checkboxText = document.querySelector('[data-translate="forms.feedback.recommend"]');
  if (checkboxText) {
    checkboxText.textContent = language === 'es' 
      ? 'Recomendaría JS Marine Survey a otros'
      : 'I would recommend JS Marine Survey to others';
  }

  // Actualizar placeholder del textarea
  const feedbackTextarea = document.getElementById('feedback-message');
  if (feedbackTextarea) {
    feedbackTextarea.placeholder = language === 'es' 
      ? 'Comparte tu experiencia...'
      : 'Share your experience...';
  }
}

// Manejador del formulario de feedback
function initFeedbackForm() {
  populateFeedbackSelects();
  initializeFeedbackLabels();
  
  const feedbackForm = document.getElementById('feedback-form');

  if (!feedbackForm) {
    console.log('Feedback form not found');
    return;
  }
  
  // Agregar contadores de caracteres y validación visual
  addCharacterCounters();
  
  // Agregar validación visual a campos básicos
  setupBasicFieldValidation();

  feedbackForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    console.log('Feedback form submitted');

    const formData = new FormData(this);
    const data = Object.fromEntries(formData);

    // Validar datos del formulario
    const validationErrors = validateForm(data, 'feedback');

    if (validationErrors.length > 0) {
      showFormMessage('error', 'validationError', 'feedback', `🚫 ${validationErrors[0]}`);
      return;
    }

    try {
      // Mostrar loading
      const submitButton = this.querySelector('.submit-btn');
      const originalText = submitButton.textContent;
      submitButton.textContent = getCurrentLanguage() === 'es' ? 'Enviando...' : 'Sending...';
      submitButton.disabled = true;

      const response = await fetch('api.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          action: 'feedback',
          csrf_token: getCsrfToken(),
          language: getCurrentLanguage(),
          ...data
        })
      });

      const result = await response.json();

      // Restaurar botón
      submitButton.textContent = originalText;
      submitButton.disabled = false;

      if (response.ok) {
        showFormMessage('success', 'feedbackSuccess', 'feedback');
        this.reset();
        // Resetear contadores de caracteres
        const counters = feedbackForm.querySelectorAll('.char-counter');
        counters.forEach(counter => {
          counter.textContent = counter.textContent.replace(/\d+/, '0');
          counter.className = 'char-counter error';
        });
        // Resetear estilos de validación visual
        const fields = feedbackForm.querySelectorAll('input, textarea, select');
        fields.forEach(field => {
          field.style.borderColor = '';
        });
        // Obtener nuevo token CSRF (el anterior fue consumido)
        fetchCsrfToken();
      } else {
        console.error('Server error:', result);
        const language = getCurrentLanguage();
        // Obtener nuevo token CSRF si expiró
        if (result.error && result.error.includes('Token')) {
          fetchCsrfToken();
        }
        // Si hay un mensaje específico del servidor, usarlo
        if (result.error && result.type === 'validation') {
          console.log('Server validation error:', result.error);
          showFormMessage('error', 'feedbackError', 'feedback', `🚫 ${result.error}`);
        } else if (result.error) {
          // Error del servidor pero no de validación
          const serverErrorMsg = `${result.error}`;
          showFormMessage('error', 'feedbackError', 'feedback', serverErrorMsg);
        } else {
          // Error genérico
          const genericErrorMsg = language === 'es' 
            ? '⚠️ Error desconocido. Por favor intenta nuevamente.' 
            : '⚠️ Unknown error. Please try again.';
          showFormMessage('error', 'feedbackError', 'feedback', genericErrorMsg);
        }
      }
    } catch (err) {
      console.error('Network error:', err);

      // Restaurar botón en caso de error
      const submitButton = this.querySelector('.submit-btn');
      const originalText = getCurrentLanguage() === 'es' ? 'Enviar Opinión' : 'Submit Feedback';
      submitButton.textContent = originalText;
      submitButton.disabled = false;

      const language = getCurrentLanguage();
      // Distinguir entre diferentes tipos de errores de red
      let networkErrorMsg;
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        networkErrorMsg = language === 'es' 
          ? '🌐 Sin conexión a internet. Verifica tu conexión e intenta nuevamente.' 
          : '🌐 No internet connection. Check your connection and try again.';
      } else if (err.name === 'AbortError') {
        networkErrorMsg = language === 'es' 
          ? '⏱️ La solicitud tardó demasiado. Intenta nuevamente.' 
          : '⏱️ Request took too long. Please try again.';
      } else {
        networkErrorMsg = language === 'es' 
          ? '🔌 Error de conexión. Verifica tu conexión e intenta nuevamente.' 
          : '🔌 Connection error. Check your connection and try again.';
      }
      
      showFormMessage('error', 'networkError', 'feedback', networkErrorMsg);
    }
  });

  console.log('Feedback form initialized');
}

// ──────────────────────────────────────────────
// CSRF Token
// ──────────────────────────────────────────────
let csrfToken = null;

async function fetchCsrfToken() {
  try {
    const res = await fetch('api.php?action=csrf-token');
    const data = await res.json();
    if (data.token) {
      csrfToken = data.token;
      console.log('🔐 CSRF token obtained');
    }
  } catch (e) {
    console.warn('⚠️ Could not fetch CSRF token:', e);
  }
}

function getCsrfToken() {
  return csrfToken;
}

// Función principal de inicialización - VERSIÓN AUTOMATIZADA
function initForms() {
  if (window.formsInitialized) {
    console.log('Forms already initialized, skipping...');
    return;
  }
  window.formsInitialized = true;
  console.log('🚀 Initializing forms with centralized translation support...');
  
  // Inicializar lenguaje base
  window.lastDetectedLanguage = getCurrentLanguage();
  
  // Obtener token CSRF antes de inicializar los formularios
  fetchCsrfToken().then(() => {
    console.log('🔐 CSRF token ready, initializing form handlers...');
    
    // Esperar a que el DOM esté listo
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        initContactForm();
        initFeedbackForm();
        setupLanguageChangeListeners();
      });
    } else {
      initContactForm();
      initFeedbackForm();
      setupLanguageChangeListeners();
    }
    
    console.log('✅ Forms initialized with automatic translation updates');
  });
}

// Función para manejar cambios de idioma en formularios - VERSIÓN MEJORADA
function updateFormLanguage(newLanguage) {
  console.log(`🌐 Updating form language to: ${newLanguage} with centralized integration`);

  // Actualizar textos de botones si es necesario
  const submitButtons = document.querySelectorAll('.submit-btn');
  submitButtons.forEach(btn => {
    const form = btn.closest('form');
    if (form) {
      if (form.id === 'contact-form') {
        btn.textContent = newLanguage === 'es' ? 'Enviar Mensaje' : 'Send Message';
      } else if (form.id === 'feedback-form') {
        btn.textContent = newLanguage === 'es' ? 'Enviar Opinión' : 'Submit Feedback';
      }
    }
  });

  // Actualizar placeholder del teléfono
  const phoneField = document.getElementById('contact-phone');
  if (phoneField) {
    phoneField.placeholder = newLanguage === 'en' 
      ? 'Enter your phone number'
      : 'Ingresa tu número telefónico';
    
    // Hint del teléfono eliminado - ya no es necesario
  }

  // Actualizar labels y selects del formulario de feedback
  initializeFeedbackLabels();
  
  // ACTUALIZACIÓN PRINCIPAL: Poblar selects con traducciones centralizadas
  console.log('🔄 Triggering centralized service update...');
  populateFeedbackSelects();
  
  // Forzar múltiples actualizaciones para asegurar consistencia
  setTimeout(() => {
    console.log('🔄 Secondary centralized service update...');
    populateFeedbackSelects();
  }, 100);
  
  setTimeout(() => {
    console.log('🔄 Final centralized service update...');
    populateFeedbackSelects();
  }, 300);
}

// Función para configurar listeners automáticos de actualización de idioma
function setupLanguageChangeListeners() {
  console.log('🎯 Setting up automatic language change listeners...');
  
  // Listener para botones de idioma
  document.addEventListener('click', function(event) {
    if (event.target.matches('.lang-btn[data-lang]')) {
      const newLang = event.target.getAttribute('data-lang');
      console.log(`🌐 Language button clicked: ${newLang}`);
      
      // Esperar un poco para que main.js procese el cambio
      setTimeout(() => {
        updateFormLanguage(newLang);
      }, 200);
    }
  });
  
  // Observer para cambios en el DOM que puedan indicar cambio de idioma
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.type === 'childList' || mutation.type === 'characterData') {
        // Verificar si hubo cambio de idioma
        const currentLang = getCurrentLanguage();
        if (window.lastDetectedLanguage !== currentLang) {
          console.log(`🔍 Language change detected: ${window.lastDetectedLanguage} -> ${currentLang}`);
          window.lastDetectedLanguage = currentLang;
          updateFormLanguage(currentLang);
        }
      }
    });
  });
  
  // Observar cambios en el body
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
  
  console.log('✅ Language change listeners configured');
}

// Función para manejar inicialización desde main.js
function handleFormsInit() {
  if (window.formsInitialized) {
    console.log('Forms already initialized, skipping...');
    return;
  }
  window.formsInitialized = true;
  console.log('🚀 Initializing forms via handleFormsInit...');

  window.lastDetectedLanguage = getCurrentLanguage();

  fetchCsrfToken().then(() => {
    console.log('🔐 CSRF token ready, initializing form handlers...');
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        initContactForm();
        initFeedbackForm();
        setupLanguageChangeListeners();
      });
    } else {
      initContactForm();
      initFeedbackForm();
      setupLanguageChangeListeners();
    }
    console.log('✅ Forms initialized with automatic translation updates');
  });
}

// Función especial para notificar que las traducciones están listas
function onTranslationsReady() {
  console.log('🎯 Translations ready notification received');
  
  // Esperar un momento para asegurar que las traducciones estén completamente cargadas
  setTimeout(() => {
    console.log('🔄 Refreshing forms with loaded translations...');
    populateFeedbackSelects();
    
    // Actualizar cualquier texto que dependa de traducciones
    const currentLang = getCurrentLanguage();
    updateFormLanguage(currentLang);
  }, 100);
}

// Hacer funciones disponibles globalmente
window.handleFormsInit = handleFormsInit;
window.initForms = initForms;
window.updateFormLanguage = updateFormLanguage;
window.onTranslationsReady = onTranslationsReady; // ✨ NUEVO: Para sincronizar con main.js
window.populateFeedbackSelects = populateFeedbackSelects; // ✨ NUEVO: Acceso directo

console.log('Forms module loaded successfully');

// Eliminar auto-inicialización aquí. La inicialización se hace solo desde main.js
// if (typeof window.mainJsLoaded === 'undefined') {
//   initForms();
// }

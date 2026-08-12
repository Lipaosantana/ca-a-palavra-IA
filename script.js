// ==========================================
// Script Principal - Cá a Palavra IA
// ==========================================

// Configurações Globais
const config = {
  animationDuration: 300,
  debounceDelay: 300,
};

// ==========================================
// Utilitários
// ==========================================

/**
 * Debounce - Limita a frequência de chamadas de função
 * @param {Function} func - Função a executar
 * @param {Number} delay - Tempo de espera em ms
 */
function debounce(func, delay = config.debounceDelay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Throttle - Executa função no máximo uma vez a cada intervalo
 * @param {Function} func - Função a executar
 * @param {Number} limit - Intervalo em ms
 */
function throttle(func, limit = config.debounceDelay) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Mostra uma notificação
 * @param {String} message - Mensagem a exibir
 * @param {String} type - Tipo de notificação (success, error, info, warning)
 * @param {Number} duration - Duração em ms
 */
function showNotification(message, type = 'info', duration = 3000) {
  const alertClass = `alert alert-${type}`;
  const alertElement = document.createElement('div');
  alertElement.className = alertClass;
  alertElement.textContent = message;
  alertElement.style.position = 'fixed';
  alertElement.style.top = '20px';
  alertElement.style.right = '20px';
  alertElement.style.zIndex = '9999';
  alertElement.style.maxWidth = '400px';

  document.body.appendChild(alertElement);

  setTimeout(() => {
    alertElement.style.opacity = '0';
    alertElement.style.transition = 'opacity 0.3s ease';
    setTimeout(() => alertElement.remove(), 300);
  }, duration);
}

/**
 * Verifica se um elemento está visível na viewport
 * @param {HTMLElement} element - Elemento a verificar
 */
function isElementInViewport(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

// ==========================================
// DOM Manipulation
// ==========================================

/**
 * Adiciona classe com animação
 * @param {HTMLElement} element - Elemento
 * @param {String} className - Nome da classe
 */
function addClassWithAnimation(element, className) {
  element.classList.add('fade-in');
  element.classList.add(className);
}

/**
 * Remove classe com animação
 * @param {HTMLElement} element - Elemento
 * @param {String} className - Nome da classe
 */
function removeClassWithAnimation(element, className) {
  element.style.opacity = '0';
  setTimeout(() => {
    element.classList.remove(className);
    element.style.opacity = '1';
  }, config.animationDuration);
}

// ==========================================
// Validação de Formulário
// ==========================================

/**
 * Valida email
 * @param {String} email - Email a validar
 */
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Valida campo obrigatório
 * @param {String} value - Valor do campo
 */
function validateRequired(value) {
  return value.trim().length > 0;
}

/**
 * Valida comprimento mínimo
 * @param {String} value - Valor do campo
 * @param {Number} minLength - Comprimento mínimo
 */
function validateMinLength(value, minLength) {
  return value.trim().length >= minLength;
}

/**
 * Valida senha
 * @param {String} password - Senha a validar
 */
function validatePassword(password) {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
}

/**
 * Valida formulário
 * @param {HTMLFormElement} form - Formulário
 * @param {Object} rules - Regras de validação
 */
function validateForm(form, rules) {
  let isValid = true;
  const errors = {};

  Object.keys(rules).forEach((fieldName) => {
    const field = form.querySelector(`[name="${fieldName}"]`);
    if (!field) return;

    const value = field.value;
    const rule = rules[fieldName];

    if (rule.required && !validateRequired(value)) {
      errors[fieldName] = `${fieldName} é obrigatório`;
      isValid = false;
    }

    if (rule.email && !validateEmail(value)) {
      errors[fieldName] = `${fieldName} deve ser um email válido`;
      isValid = false;
    }

    if (rule.minLength && !validateMinLength(value, rule.minLength)) {
      errors[fieldName] = `${fieldName} deve ter pelo menos ${rule.minLength} caracteres`;
      isValid = false;
    }

    if (rule.password && !validatePassword(value)) {
      errors[fieldName] = `Senha deve conter maiúscula, minúscula, número e caractere especial`;
      isValid = false;
    }
  });

  return { isValid, errors };
}

// ==========================================
// API / Data Fetching
// ==========================================

/**
 * Faz requisição GET
 * @param {String} url - URL da requisição
 */
async function fetchGet(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Erro: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Erro na requisição GET:', error);
    showNotification('Erro ao carregar dados', 'error');
    throw error;
  }
}

/**
 * Faz requisição POST
 * @param {String} url - URL da requisição
 * @param {Object} data - Dados a enviar
 */
async function fetchPost(url, data) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`Erro: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Erro na requisição POST:', error);
    showNotification('Erro ao enviar dados', 'error');
    throw error;
  }
}

// ==========================================
// Event Listeners
// ==========================================

/**
 * Adiciona listener de clique a múltiplos elementos
 * @param {String} selector - Seletor CSS
 * @param {Function} callback - Função de callback
 */
function onClickElements(selector, callback) {
  document.querySelectorAll(selector).forEach((element) => {
    element.addEventListener('click', callback);
  });
}

/**
 * Adiciona listener de mudança a múltiplos elementos
 * @param {String} selector - Seletor CSS
 * @param {Function} callback - Função de callback
 */
function onChangeElements(selector, callback) {
  document.querySelectorAll(selector).forEach((element) => {
    element.addEventListener('change', callback);
  });
}

// ==========================================
// Local Storage
// ==========================================

/**
 * Salva dados no localStorage
 * @param {String} key - Chave
 * @param {*} value - Valor (será convertido para JSON)
 */
function saveToLocalStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Erro ao salvar no localStorage:', error);
  }
}

/**
 * Recupera dados do localStorage
 * @param {String} key - Chave
 * @param {*} defaultValue - Valor padrão se não encontrar
 */
function getFromLocalStorage(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Erro ao recuperar do localStorage:', error);
    return defaultValue;
  }
}

/**
 * Remove dados do localStorage
 * @param {String} key - Chave
 */
function removeFromLocalStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Erro ao remover do localStorage:', error);
  }
}

// ==========================================
// Inicialização
// ==========================================

document.addEventListener('DOMContentLoaded', function () {
  console.log('✅ Script inicializado com sucesso!');

  // Inicializa tooltips se existirem
  initializeTooltips();

  // Adiciona listeners de scroll para lazy loading
  window.addEventListener('scroll', throttle(onScrollElements, 300));
});

/**
 * Inicializa tooltips
 */
function initializeTooltips() {
  document.querySelectorAll('[data-tooltip]').forEach((element) => {
    element.addEventListener('mouseenter', showTooltip);
    element.addEventListener('mouseleave', hideTooltip);
  });
}

/**
 * Mostra tooltip
 */
function showTooltip(e) {
  const tooltip = document.createElement('div');
  tooltip.className = 'tooltip';
  tooltip.textContent = this.dataset.tooltip;
  tooltip.style.position = 'absolute';
  tooltip.style.background = 'rgba(0, 0, 0, 0.8)';
  tooltip.style.color = 'white';
  tooltip.style.padding = '8px 12px';
  tooltip.style.borderRadius = '4px';
  tooltip.style.fontSize = '12px';
  tooltip.style.zIndex = '1000';
  tooltip.style.pointerEvents = 'none';

  document.body.appendChild(tooltip);

  const rect = this.getBoundingClientRect();
  tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';
  tooltip.style.left = rect.left + (rect.width - tooltip.offsetWidth) / 2 + 'px';

  this._tooltip = tooltip;
}

/**
 * Oculta tooltip
 */
function hideTooltip() {
  if (this._tooltip) {
    this._tooltip.remove();
    this._tooltip = null;
  }
}

/**
 * Trata scroll para lazy loading
 */
function onScrollElements() {
  document.querySelectorAll('[data-lazy]').forEach((element) => {
    if (isElementInViewport(element) && !element.loaded) {
      element.src = element.dataset.lazy;
      element.loaded = true;
    }
  });
}

// ==========================================
// Exportar funções globais
// ==========================================

window.app = {
  debounce,
  throttle,
  showNotification,
  isElementInViewport,
  addClassWithAnimation,
  removeClassWithAnimation,
  validateEmail,
  validateRequired,
  validateMinLength,
  validatePassword,
  validateForm,
  fetchGet,
  fetchPost,
  onClickElements,
  onChangeElements,
  saveToLocalStorage,
  getFromLocalStorage,
  removeFromLocalStorage,
};

console.log('🚀 Aplicação pronta para uso. Acesse window.app para usar as funções!');

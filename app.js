/**
 * CAFÉ IA - APLICACIÓN WEB INTERACTIVA
 * Motor Sensorial, Login, Checkout, Calificaciones y Encuesta de Mercado (Anexo B)
 */

document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  initQuizListeners();
  initSurveyTool();
  initMobileMenu();
});

/* ============================================================
   1. GESTIÓN DE AUTENTICACIÓN (Login / Registro en LocalStorage)
   ============================================================ */

let isRegisterMode = false;

function getCurrentUser() {
  const storedUser = localStorage.getItem('cafeia_user');
  if (storedUser) {
    try {
      return JSON.parse(storedUser);
    } catch (e) {
      return null;
    }
  }
  return null;
}

function initAuth() {
  const user = getCurrentUser();
  if (user) {
    updateAuthUI(user);
  } else {
    updateSurveyAuthUI(null);
  }

  const btnLogin = document.getElementById('btnLoginModal');
  if (btnLogin) {
    btnLogin.addEventListener('click', () => openLoginModal());
  }

  const btnLogout = document.getElementById('btnLogout');
  if (btnLogout) {
    btnLogout.addEventListener('click', () => logoutUser());
  }

  initModalDismissHandlers();
  updateMasterFlowState();
}

function initModalDismissHandlers() {
  // Cerrar al hacer clic en el backdrop fuera del diálogo
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.add('hidden');
      }
    });
  });

  // Cerrar con la tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.classList.add('hidden');
      });
    }
  });
}

function openLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) modal.classList.remove('hidden');
}

function closeLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) modal.classList.add('hidden');
}

function toggleAuthMode() {
  isRegisterMode = !isRegisterMode;
  const title = document.getElementById('modalAuthTitle');
  const subtitle = document.getElementById('modalAuthSubtitle');
  const nameGroup = document.getElementById('nameGroup');
  const btnSubmit = document.getElementById('btnAuthSubmit');
  const toggleText = document.getElementById('authToggleText');
  const toggleLink = document.getElementById('authToggleLink');

  if (isRegisterMode) {
    title.textContent = 'Crea tu Cuenta';
    subtitle.textContent = 'Guarda tu perfil cafetero y tus cajas recomendadas.';
    nameGroup.style.display = 'block';
    document.getElementById('authName').required = true;
    btnSubmit.textContent = 'Registrarme';
    toggleText.textContent = '¿Ya tienes una cuenta?';
    toggleLink.textContent = 'Inicia sesión aquí';
  } else {
    title.textContent = 'Ingreso a tu Cuenta';
    subtitle.textContent = 'Gestiona tu suscripción y consulta tu perfil sensorial.';
    nameGroup.style.display = 'none';
    document.getElementById('authName').required = false;
    btnSubmit.textContent = 'Entrar';
    toggleText.textContent = '¿No tienes cuenta aún?';
    toggleLink.textContent = 'Regístrate aquí';
  }
}

function handleAuthSubmit(event) {
  event.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const name = document.getElementById('authName').value.trim() || email.split('@')[0];

  if (!email || !password) return;

  const userData = {
    name: name,
    email: email,
    avatarLetter: name.charAt(0).toUpperCase()
  };

  localStorage.setItem('cafeia_user', JSON.stringify(userData));
  updateAuthUI(userData);
  updateMasterFlowState();
  closeLoginModal();
  alert(`¡Bienvenido a Café IA, ${userData.name}! Tu sesión está lista.`);
}

function updateAuthUI(user) {
  const profileArea = document.getElementById('userProfileArea');
  const btnLogin = document.getElementById('btnLoginModal');
  const navAvatar = document.getElementById('navAvatar');
  const navGreeting = document.getElementById('navUserGreeting');

  if (profileArea && btnLogin && user) {
    profileArea.classList.remove('hidden');
    btnLogin.classList.add('hidden');
    navAvatar.textContent = user.avatarLetter || 'U';
    navGreeting.textContent = user.name;
  }

  updateSurveyAuthUI(user);
}

function updateSurveyAuthUI(user) {
  const notice = document.getElementById('surveyAuthNotice');
  if (!notice) return;

  if (user) {
    notice.innerHTML = `
      <div class="survey-auth-status logged-in">
        <span class="auth-icon">✅</span>
        <div>
          <strong>Sesión verificada:</strong> Encuesta vinculada a <strong>${user.name}</strong> (<code>${user.email}</code>). Tus respuestas quedarán certificadas en el estudio.
        </div>
      </div>
    `;
  } else {
    notice.innerHTML = `
      <div class="survey-auth-status logged-out">
        <span class="auth-icon">🔒</span>
        <div>
          <strong>Inicio de sesión obligatorio para guardar:</strong> Para validar la integridad metodológica de la muestra en Querétaro, debes <button type="button" class="btn-link-login" onclick="openLoginModal()">iniciar sesión o registrarte aquí</button> antes de guardar tu encuesta.
        </div>
      </div>
    `;
  }
}

function logoutUser() {
  localStorage.removeItem('cafeia_user');
  const profileArea = document.getElementById('userProfileArea');
  const btnLogin = document.getElementById('btnLoginModal');
  if (profileArea && btnLogin) {
    profileArea.classList.add('hidden');
    btnLogin.classList.remove('hidden');
  }
  updateSurveyAuthUI(null);
  updateMasterFlowState();
}

/* ============================================================
   FLUJO CENTRALIZADO (1. Login -> 2. Encuesta -> 3. Cápsula)
   ============================================================ */

function hasUserCompletedSurvey(email) {
  if (!email) return false;
  const surveys = getStoredSurveys();
  return surveys.some(s => s.userEmail && s.userEmail.toLowerCase() === email.toLowerCase());
}

function handleMasterFlowNavigation(event) {
  if (event) event.preventDefault();

  const user = getCurrentUser();
  if (!user) {
    openLoginModal();
    const subtitle = document.getElementById('modalAuthSubtitle');
    if (subtitle) {
      subtitle.innerHTML = '🔒 <strong style="color: var(--accent-gold);">Paso 1: Inicia sesión primero</strong><br>Para construir tu cápsula perfecta y participar en el estudio, ingresa a tu cuenta o regístrate.';
    }
    return;
  }

  const surveyDone = hasUserCompletedSurvey(user.email);
  if (!surveyDone) {
    const surveySection = document.getElementById('encuesta-campo');
    if (surveySection) {
      surveySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return;
  }

  const quizSection = document.getElementById('huella-quiz');
  if (quizSection) {
    quizSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function updateMasterFlowState() {
  const user = getCurrentUser();
  const jNodeAuth = document.getElementById('jNodeAuth');
  const jNodeSurvey = document.getElementById('jNodeSurvey');
  const jNodeQuiz = document.getElementById('jNodeQuiz');

  const jStatusAuth = document.getElementById('jStatusAuth');
  const jStatusSurvey = document.getElementById('jStatusSurvey');
  const jStatusQuiz = document.getElementById('jStatusQuiz');

  const authGate = document.getElementById('quizAuthGate');
  const surveyGate = document.getElementById('quizSurveyGate');
  const formWrapper = document.getElementById('quizFormWrapper');

  const userNameTags = document.querySelectorAll('.gate-user-name');

  if (!user) {
    // 1. Sin sesión: Paso 1 pendiente
    if (jNodeAuth) jNodeAuth.className = 'journey-node active';
    if (jNodeSurvey) jNodeSurvey.className = 'journey-node';
    if (jNodeQuiz) jNodeQuiz.className = 'journey-node';

    if (jStatusAuth) jStatusAuth.textContent = 'Paso 1 Obligatorio';
    if (jStatusSurvey) jStatusSurvey.textContent = 'Bloqueado';
    if (jStatusQuiz) jStatusQuiz.textContent = 'Bloqueado';

    if (authGate) authGate.classList.remove('hidden');
    if (surveyGate) surveyGate.classList.add('hidden');
    if (formWrapper) formWrapper.classList.add('hidden');
  } else {
    userNameTags.forEach(el => el.textContent = user.name);

    if (jNodeAuth) jNodeAuth.className = 'journey-node completed';
    if (jStatusAuth) jStatusAuth.textContent = 'Completado ✓';

    const surveyDone = hasUserCompletedSurvey(user.email);

    if (!surveyDone) {
      // 2. Con sesión, pero sin encuesta previa
      if (jNodeSurvey) jNodeSurvey.className = 'journey-node active';
      if (jNodeQuiz) jNodeQuiz.className = 'journey-node';

      if (jStatusSurvey) jStatusSurvey.textContent = 'Paso 2 Obligatorio';
      if (jStatusQuiz) jStatusQuiz.textContent = 'Bloqueado';

      if (authGate) authGate.classList.add('hidden');
      if (surveyGate) surveyGate.classList.remove('hidden');
      if (formWrapper) formWrapper.classList.add('hidden');
    } else {
      // 3. Con sesión y encuesta completada: ¡Cápsula Desbloqueada!
      if (jNodeSurvey) jNodeSurvey.className = 'journey-node completed';
      if (jNodeQuiz) jNodeQuiz.className = 'journey-node active';

      if (jStatusSurvey) jStatusSurvey.textContent = 'Completado ✓';
      if (jStatusQuiz) jStatusQuiz.textContent = 'En Calibración';

      if (authGate) authGate.classList.add('hidden');
      if (surveyGate) surveyGate.classList.add('hidden');
      if (formWrapper) formWrapper.classList.remove('hidden');
    }
  }

  updateSurveyAuthUI(user);
}


/* ============================================================
   2. QUIZ DE HUELLA CAFETERA & MOTOR DE RECOMENDACIÓN IA
   ============================================================ */

let currentQuizStep = 1;
const quizState = {
  machineType: 'nespresso',
  capsuleMaterial: 'aluminio',
  drinkLength: 'espresso',
  coffeeStyle: 'solo',
  sweetener: 'sin_azucar',
  intensity: 7,
  roastLevel: 'medio',
  bitterness: 'medio',
  acidity: 'media',
  processing: 'ia_blend',
  selectedNotes: ['chocolate', 'caramelo'],
  avoidNotes: 'ninguna',
  body: 'medio',
  caffeine: 'regular',
  cupsPerDay: '1_taza',
  moment: 'manana',
  city: 'queretaro_centro'
};

function initQuizListeners() {
  // Helper para grupos de botones pills
  function setupPillGroup(groupId, stateKey) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.querySelectorAll('.pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.pill-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        quizState[stateKey] = btn.dataset.val;
      });
    });
  }

  // Radio button de tipo de máquina
  document.querySelectorAll('input[name="machine_type"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      quizState.machineType = e.target.value;
    });
  });

  // Pill groups en todos los pasos del formulario
  setupPillGroup('capsuleMaterialGroup', 'capsuleMaterial');
  setupPillGroup('drinkLengthGroup', 'drinkLength');
  setupPillGroup('coffeeStyleGroup', 'coffeeStyle');
  setupPillGroup('sweetenerGroup', 'sweetener');
  setupPillGroup('roastLevelGroup', 'roastLevel');
  setupPillGroup('bitternessGroup', 'bitterness');
  setupPillGroup('acidityGroup', 'acidity');
  setupPillGroup('processingGroup', 'processing');
  setupPillGroup('avoidNotesGroup', 'avoidNotes');
  setupPillGroup('bodyLevelGroup', 'body');
  setupPillGroup('caffeineGroup', 'caffeine');
  setupPillGroup('cupsPerDayGroup', 'cupsPerDay');

  // Selectores de momento y ciudad
  const momentSelect = document.getElementById('consumptionTime');
  if (momentSelect) {
    momentSelect.addEventListener('change', (e) => {
      quizState.moment = e.target.value;
    });
  }

  const citySelect = document.getElementById('userCity');
  if (citySelect) {
    citySelect.addEventListener('change', (e) => {
      quizState.city = e.target.value;
    });
  }

  // Manejo de chips de notas aromáticas (Máx 4 notas)
  const notesGrid = document.getElementById('flavorNotesGrid');
  if (notesGrid) {
    notesGrid.querySelectorAll('.note-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const note = chip.dataset.note;
        if (chip.classList.contains('selected')) {
          chip.classList.remove('selected');
          quizState.selectedNotes = quizState.selectedNotes.filter(n => n !== note);
        } else {
          if (quizState.selectedNotes.length >= 4) {
            alert('Puedes seleccionar hasta 4 notas aromáticas principales para una fórmula balanceada.');
            return;
          }
          chip.classList.add('selected');
          quizState.selectedNotes.push(note);
        }
      });
    });
  }
}

function nextQuizStep(stepNumber) {
  // Ocultar todos los paneles (1 a 8)
  for (let i = 1; i <= 8; i++) {
    const panel = document.getElementById(`quizStep${i}`);
    if (panel) panel.classList.remove('active');
  }

  // Mostrar el panel seleccionado
  const target = document.getElementById(`quizStep${stepNumber}`);
  if (target) {
    target.classList.add('active');
    currentQuizStep = stepNumber;
  }

  // Actualizar barra de progreso e indicadores (8 pasos totales)
  const progressPercent = stepNumber === 8 ? 100 : Math.round((stepNumber / 8) * 100);
  const progressFill = document.getElementById('quizProgress');
  if (progressFill) progressFill.style.width = `${progressPercent}%`;

  const dots = document.querySelectorAll('.step-dot');
  dots.forEach((dot, idx) => {
    if (idx + 1 <= stepNumber) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });

  // Scroll suave al contenedor del quiz
  const quizElem = document.getElementById('huella-quiz');
  if (quizElem && stepNumber > 1) {
    quizElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function updateIntensityDisplay(val) {
  quizState.intensity = parseInt(val, 10);
  const display = document.getElementById('intensityValueDisplay');
  let label = 'Equilibrado';
  if (val <= 3) label = 'Suave & Floral';
  else if (val <= 5) label = 'Medio & Sedoso';
  else if (val <= 7) label = 'Intenso & Equilibrado';
  else if (val <= 9) label = 'Fuerte & Con Mucho Cuerpo';
  else label = 'Extremo & Tostado Intenso';

  if (display) display.textContent = `${val} - ${label}`;
}

function runRecommendationEngine() {
  const {
    intensity,
    acidity,
    selectedNotes,
    roastLevel,
    coffeeStyle,
    drinkLength,
    processing,
    avoidNotes,
    body,
    caffeine,
    sweetener,
    capsuleMaterial
  } = quizState;

  // Lógica Avanzada del Motor Sensorial Barista IA
  let archetypeTitle = "Equilibrio Maestro de Altura";
  let archetypeDesc = "Tu paladar busca una armonía redonda entre dulzura natural, cuerpo aterciopelado y notas finas de cacao y nuez.";
  let match = 98.4;

  let bodyVal = body === 'denso' ? 9.2 : body === 'ligero' ? 6.0 : 7.8;
  let acidityVal = acidity === 'baja' ? 3.5 : acidity === 'alta' ? 8.5 : 5.5;
  if (avoidNotes === 'acidez_agria') acidityVal = Math.max(2.5, acidityVal - 1.5);
  let sweetnessVal = 7.5;
  let cremaVal = 8.5;

  let specOrigin = "65% Coatepec Lavado (Veracruz) + 35% Huatusco Honey";
  let specGrind = "5.7g • Granulometría fina micrométrica (240µ)";
  let specRoast = "Tueste Medio Full City (Curva de 14 min)";
  let specExtraction = "Espresso 35-40 ml • Temperatura 92°C";
  let specPairing = "Panqué de plátano, frutos secos o galletas de avena";

  // Arquetipos basados en la combinación profunda de variables
  if (caffeine === 'descafeinado') {
    archetypeTitle = "Sibarita Mountain Water Descafeinado";
    archetypeDesc = "Disfrutas el ritual y la riqueza aromática del café de especialidad mexicano 100% descafeinado con agua de glaciar, sin químicos ni pérdida de crema.";
    specOrigin = "100% Pluma Hidalgo, Oaxaca (Mountain Water Process)";
    specGrind = "5.8g • Molienda media-fina (235µ)";
    specRoast = "Tueste Medio City Plus • Cero químicos";
    specPairing = "Postres de chocolate, tarta de manzana o para después de la cena";
    sweetnessVal = 8.2;
    match = 99.2;
  } else if (caffeine === 'mixto') {
    archetypeTitle = "Alquimista Bicolor Día & Noche";
    archetypeDesc = "Fórmula dual inteligente: cápsulas con cafeína y cuerpo vigoroso para mañanas productivas + cápsulas descafeinadas gourmet para disfrutar la tarde.";
    specOrigin = "50% Chiapas Tapachula (Energía) + 50% Oaxaca Mountain Water (Relax)";
    specGrind = "5.7g • Dosis dual calibrada al vacío";
    specRoast = "Curva adaptada según cápsula matutina o vespertina";
    specPairing = "Adaptable: frutas por la mañana, frutos secos por la tarde";
    match = 98.7;
  } else if (coffeeStyle === 'con_leche' || coffeeStyle === 'vegetal') {
    archetypeTitle = "Barista Velvet & Capuccino de Especialidad";
    archetypeDesc = "Calibrado con mayor cuerpo, tueste oscuro medio y notas a chocolate que atraviesan la leche (entera o vegetal) con emulsión cremosa.";
    bodyVal = 9.4;
    sweetnessVal = 8.8;
    cremaVal = 9.3;
    specOrigin = "70% Huatusco Enmelado (Veracruz) + 30% Soconusco Natural (Chiapas)";
    specGrind = "5.9g • Prensado denso para máxima extracción";
    specRoast = "Tueste Medio-Oscuro (French Roast suave con notas a cacao puro)";
    specExtraction = "Ristretto o Espresso corto (30 ml) + 120 ml de leche espumada";
    specPairing = "Croissant de mantequilla, repostería fina o pan de elote";
    match = 99.1;
  } else if (coffeeStyle === 'frio') {
    archetypeTitle = "Cold Brew Master & Iced Espresso";
    archetypeDesc = "Perfil de alta concentración soluble y baja astringencia, formulado para preservar crema, notas dulces y cuerpo incluso sobre hielo.";
    bodyVal = 8.8;
    sweetnessVal = 8.5;
    specOrigin = "60% Veracruz Huatusco + 40% Oaxaca Natural";
    specGrind = "5.8g • Molienda optimizada para choque térmico";
    specRoast = "Tueste Medio Ámbar (13 min)";
    specExtraction = "Doble shot (60 ml) extraído directamente sobre hielos";
    specPairing = "Tarta fría de queso, frutas deshidratadas o galletas de canela";
    match = 97.9;
  } else if (intensity >= 8 || roastLevel === 'oscuro' || avoidNotes === 'acidez_agria') {
    archetypeTitle = "Maestro del Espresso Napolitano Mexicano";
    archetypeDesc = "Prefieres tuestes oscuros de altura con cuerpo redondo, notas profundas a cacao amargo, crema espesa avellanada y acidez prácticamente nula.";
    bodyVal = 9.6;
    acidityVal = 2.8;
    cremaVal = 9.5;
    sweetnessVal = 6.8;
    specOrigin = "75% Tapachula Soconusco (Chiapas) + 25% Coatepec Tueste Oscuro";
    specGrind = "5.8g • Molienda micrométrica compactada";
    specRoast = "Tueste Oscuro Tradicional (Italian Roast - 15 min)";
    specExtraction = "Ristretto 25 ml o Espresso 35 ml a 94°C";
    specPairing = "Trufas de chocolate oscuro, churros artesanales o digestivo";
    match = 98.9;
  } else if (acidity === 'alta' || roastLevel === 'claro' || processing === 'lavado' || selectedNotes.includes('citricos') || selectedNotes.includes('frutos_rojos')) {
    archetypeTitle = "Explorador de Altura & Frutas Silvestres";
    archetypeDesc = "Tu paladar disfruta perfiles complejos, vibrantes y limpios, con notas brillantes a cítricos confitados, cereza silvestre y flor de azahar.";
    bodyVal = 6.4;
    acidityVal = 8.8;
    sweetnessVal = 8.6;
    cremaVal = 7.9;
    specOrigin = "Microlote Geisha & Typica • Pluma Hidalgo (Oaxaca 1,650 msnm)";
    specGrind = "5.5g • Molienda media-fina para flujo cristalino";
    specRoast = "Tueste Claro Cinnamon (11 min, resalta aromas de origen)";
    specExtraction = "Espresso 40 ml o Lungo 100 ml a 91°C";
    specPairing = "Pay de limón, frutos rojos frescos o quesos suaves";
    match = 97.6;
  } else if (processing === 'honey' || selectedNotes.includes('caramelo') || selectedNotes.includes('miel') || sweetener !== 'sin_azucar') {
    archetypeTitle = "Gourmet Terciopelo, Miel & Piloncillo";
    archetypeDesc = "Tu taza ideal es untuosa, aromática y naturalmente dulce, con notas a caramelo líquido, avellana tostada y textura de miel.";
    bodyVal = 8.2;
    sweetnessVal = 9.3;
    cremaVal = 8.9;
    specOrigin = "60% Huatusco Honey (Veracruz) + 40% Cuetzalan (Puebla)";
    specGrind = "5.7g • Calibración sedosa";
    specRoast = "Tueste Medio City (Curva caramelizada 13.5 min)";
    specExtraction = "Espresso clásico 35 ml a 92°C";
    specPairing = "Galletas de mantequilla, nueces caramelizadas o panna cotta";
    match = 99.4;
  }

  // Ajuste según material de cápsula
  let materialDesc = "Aluminio Barista 100% Reciclable";
  if (capsuleMaterial === 'compostable') {
    materialDesc = "100% Bio-compostable Vegetal (OK Compost Home)";
  } else if (capsuleMaterial === 'reutilizable') {
    materialDesc = "Dosis calibradas para cápsula reutilizable";
  }

  // Renderizar valores en el DOM (Step 8)
  const matchElem = document.getElementById('matchPercent');
  if (matchElem) matchElem.textContent = `${match}%`;

  const titleElem = document.getElementById('profileArchetypeTitle');
  if (titleElem) titleElem.textContent = `Arquetipo: "${archetypeTitle}"`;

  const descElem = document.getElementById('profileArchetypeDesc');
  if (descElem) descElem.textContent = archetypeDesc;

  // Ficha técnica barista
  const originElem = document.getElementById('specOrigin');
  if (originElem) originElem.textContent = specOrigin;

  const grindElem = document.getElementById('specGrind');
  if (grindElem) grindElem.textContent = specGrind;

  const roastElem = document.getElementById('specRoast');
  if (roastElem) roastElem.textContent = specRoast;

  const matElem = document.getElementById('specMaterial');
  if (matElem) matElem.textContent = materialDesc;

  const extElem = document.getElementById('specExtraction');
  if (extElem) extElem.textContent = specExtraction;

  const pairElem = document.getElementById('specPairing');
  if (pairElem) pairElem.textContent = specPairing;

  // Actualizar barras sensoriales
  const setBar = (idVal, idFill, value, maxVal = 10) => {
    const valElem = document.getElementById(idVal);
    const fillElem = document.getElementById(idFill);
    if (valElem) valElem.textContent = `${value.toFixed(1)}/10`;
    if (fillElem) fillElem.style.width = `${Math.min(100, (value / maxVal) * 100)}%`;
  };

  setBar('barValIntensity', 'barFillIntensity', intensity);
  setBar('barValBody', 'barFillBody', bodyVal);
  setBar('barValAcidity', 'barFillAcidity', acidityVal);
  setBar('barValSweetness', 'barFillSweetness', sweetnessVal);
  setBar('barValCrema', 'barFillCrema', cremaVal);

  // Generar las 10 cápsulas personalizadas visuales de la caja
  renderCapsulesRack(intensity, selectedNotes, roastLevel, caffeine);

  // Guardar resultado completo en localStorage
  localStorage.setItem('cafeia_last_profile', JSON.stringify({
    archetype: archetypeTitle,
    intensity,
    acidity,
    notes: selectedNotes,
    roastLevel,
    coffeeStyle,
    drinkLength,
    processing,
    caffeine,
    capsuleMaterial,
    date: new Date().toISOString()
  }));

  // Pasar al Step 8 (Resultado IA)
  nextQuizStep(8);
}

function renderCapsulesRack(intensity, notes, roastLevel, caffeine) {
  const rack = document.getElementById('capsulesRack');
  if (!rack) return;
  rack.innerHTML = '';

  let capsulePalette = [];

  if (caffeine === 'descafeinado') {
    capsulePalette = [
      { name: 'Oaxaca Decaf al Agua', color: '#4a6b82', tag: 'Decaf 1' },
      { name: 'Oaxaca Decaf al Agua', color: '#4a6b82', tag: 'Decaf 1' },
      { name: 'Veracruz Decaf Miel', color: '#5b7e98', tag: 'Decaf 2' },
      { name: 'Veracruz Decaf Miel', color: '#5b7e98', tag: 'Decaf 2' },
      { name: 'Chiapas Decaf Suave', color: '#3d5c73', tag: 'Decaf 3' },
      { name: 'Chiapas Decaf Suave', color: '#3d5c73', tag: 'Decaf 3' },
      { name: 'Puebla Decaf Nuez', color: '#688da8', tag: 'Decaf 4' },
      { name: 'Puebla Decaf Nuez', color: '#688da8', tag: 'Decaf 4' },
      { name: 'Microlote Decaf Especial', color: '#d4a373', tag: 'Edición' },
      { name: 'Microlote Decaf Especial', color: '#00bcd4', tag: 'Descubre' }
    ];
  } else if (caffeine === 'mixto') {
    capsulePalette = [
      { name: 'Chiapas Fuerte (Mañana)', color: '#3b281c', tag: 'Día ⚡' },
      { name: 'Chiapas Fuerte (Mañana)', color: '#3b281c', tag: 'Día ⚡' },
      { name: 'Veracruz Huatusco (Mañana)', color: '#543d2b', tag: 'Día ⚡' },
      { name: 'Veracruz Huatusco (Mañana)', color: '#543d2b', tag: 'Día ⚡' },
      { name: 'Microlote Energía (Mañana)', color: '#8d4925', tag: 'Día ⚡' },
      { name: 'Oaxaca Decaf al Agua (Tarde)', color: '#4a6b82', tag: 'Noche 🌙' },
      { name: 'Oaxaca Decaf al Agua (Tarde)', color: '#4a6b82', tag: 'Noche 🌙' },
      { name: 'Veracruz Decaf Miel (Tarde)', color: '#5b7e98', tag: 'Noche 🌙' },
      { name: 'Veracruz Decaf Miel (Tarde)', color: '#5b7e98', tag: 'Noche 🌙' },
      { name: 'Microlote Bicolor IA', color: '#00bcd4', tag: 'IA Mix' }
    ];
  } else if (roastLevel === 'oscuro' || intensity >= 8) {
    capsulePalette = [
      { name: 'Chiapas Soconusco Oscuro', color: '#251912', tag: 'Fuerte' },
      { name: 'Chiapas Soconusco Oscuro', color: '#251912', tag: 'Fuerte' },
      { name: 'Coatepec Tueste Italiano', color: '#302017', tag: 'Cacao' },
      { name: 'Coatepec Tueste Italiano', color: '#302017', tag: 'Cacao' },
      { name: 'Pluma Hidalgo Intenso', color: '#3d291e', tag: 'Crema' },
      { name: 'Pluma Hidalgo Intenso', color: '#3d291e', tag: 'Crema' },
      { name: 'Blend Barista Ristretto', color: '#4a3325', tag: 'Ristretto' },
      { name: 'Blend Barista Ristretto', color: '#4a3325', tag: 'Ristretto' },
      { name: 'Microlote Fuego IA', color: '#d4a373', tag: 'Especial' },
      { name: 'Microlote Experimental IA', color: '#00bcd4', tag: 'Descubre' }
    ];
  } else {
    capsulePalette = [
      { name: 'Oaxaca Pluma Hidalgo', color: '#543d2b', tag: 'Choc' },
      { name: 'Oaxaca Pluma Hidalgo', color: '#543d2b', tag: 'Choc' },
      { name: 'Veracruz Huatusco Honey', color: '#8d4925', tag: 'Caramel' },
      { name: 'Veracruz Huatusco Honey', color: '#8d4925', tag: 'Caramel' },
      { name: 'Chiapas Tapachula Lavado', color: '#6e432b', tag: 'Balance' },
      { name: 'Chiapas Tapachula Lavado', color: '#6e432b', tag: 'Balance' },
      { name: 'Puebla Cuetzalan', color: '#a06535', tag: 'Nuez' },
      { name: 'Puebla Cuetzalan', color: '#a06535', tag: 'Nuez' },
      { name: 'Microlote Geisha de Altura', color: '#d4a373', tag: 'Geisha' },
      { name: 'Cápsula Descubre IA', color: '#00bcd4', tag: 'Descubre' }
    ];
  }

  capsulePalette.forEach((cap, index) => {
    const item = document.createElement('div');
    item.className = 'rack-capsule';
    item.innerHTML = `
      <div class="rack-cap-head" style="background: ${cap.color};" title="${cap.name} (#${index + 1})"></div>
      <span class="rack-cap-label">${cap.tag}</span>
    `;
    rack.appendChild(item);
  });
}


/* ============================================================
   3. CHECKOUT & ORDENES DE SUSCRIPCIÓN
   ============================================================ */

let currentCheckoutPlan = {
  id: 'personal',
  title: 'Plan Personal (20 cápsulas)',
  price: 440
};

function openCheckoutModal(planId, planTitle) {
  const modal = document.getElementById('checkoutModal');
  if (!modal) return;

  let price = 440;
  if (planId === 'descubre') price = 220;
  if (planId === 'coffeelover') price = 660;

  currentCheckoutPlan = { id: planId, title: planTitle, price: price };

  document.getElementById('checkoutPlanTitle').textContent = planTitle;
  document.getElementById('summaryPlanLabel').textContent = planTitle;
  document.getElementById('summaryPlanCost').textContent = `$${price}.00 MXN`;
  document.getElementById('summaryTotalCost').textContent = `$${price}.00 MXN`;

  // Autocompletar si el usuario tiene sesión
  const storedUser = localStorage.getItem('cafeia_user');
  if (storedUser) {
    try {
      const u = JSON.parse(storedUser);
      const nameInput = document.getElementById('shipName');
      if (nameInput && !nameInput.value) nameInput.value = u.name;
    } catch(e) {}
  }

  modal.classList.remove('hidden');
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkoutModal');
  if (modal) modal.classList.add('hidden');
}

function handleCheckoutSubmit(event) {
  event.preventDefault();

  const recipient = document.getElementById('shipName').value;
  const street = document.getElementById('shipStreet').value;
  const colonia = document.getElementById('shipColonia').value;
  const postal = document.getElementById('shipPostal').value;
  const phone = document.getElementById('shipPhone').value;

  const orderNum = `QRO-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

  const orderRecord = {
    orderNum,
    plan: currentCheckoutPlan,
    recipient,
    address: `${street}, ${colonia}, C.P. ${postal}, Querétaro`,
    phone,
    timestamp: new Date().toISOString()
  };

  localStorage.setItem('cafeia_last_order', JSON.stringify(orderRecord));

  closeCheckoutModal();

  // Abrir modal de éxito
  const successModal = document.getElementById('orderSuccessModal');
  const msgElem = document.getElementById('successOrderTrackingMsg');
  if (msgElem) {
    msgElem.innerHTML = `Hemos recibido tu suscripción para <strong>${recipient}</strong>. Tu orden <strong class="text-gradient">#${orderNum}</strong> será preparada en nuestra bodega de Querétaro y entregada en <em>${colonia}</em>.`;
  }
  if (successModal) successModal.classList.remove('hidden');
}

function closeOrderSuccessModal() {
  const modal = document.getElementById('orderSuccessModal');
  if (modal) modal.classList.add('hidden');
  const simElem = document.getElementById('simulador-ia');
  if (simElem) simElem.scrollIntoView({ behavior: 'smooth' });
}


/* ============================================================
   4. SIMULADOR DE CALIFICACIONES Y APRENDIZAJE IA
   ============================================================ */

const userCapsuleRatings = {
  1: 5, // Oaxaca
  2: 3, // Veracruz
  3: 4  // Chiapas
};

function rateCapsule(capsuleId, stars) {
  userCapsuleRatings[capsuleId] = stars;

  // Actualizar estrellas visuales
  const picker = document.querySelector(`.stars-picker[data-id="${capsuleId}"]`);
  if (picker) {
    const starSpans = picker.querySelectorAll('.star');
    starSpans.forEach((s, idx) => {
      if (idx + 1 <= stars) {
        s.classList.add('active');
      } else {
        s.classList.remove('active');
      }
    });
  }

  recalculateAILearning();
}

function toggleMicroTag(btn) {
  btn.classList.toggle('active');
  recalculateAILearning();
}

function recalculateAILearning() {
  const r1 = userCapsuleRatings[1] || 4;
  const r2 = userCapsuleRatings[2] || 3;
  const r3 = userCapsuleRatings[3] || 4;

  const avg = (r1 + r2 + r3) / 3;
  let affinity = Math.min(99.4, Math.round(75 + (avg * 4.6)));

  const gauge = document.getElementById('liveAffinDisplay');
  if (gauge) {
    gauge.textContent = `${affinity}% (Caja #2 optimizada)`;
  }

  const logBody = document.getElementById('algorithmLogText');
  if (logBody) {
    logBody.innerHTML = `
      > [SISTEMA] Recibiendo retroalimentación sensorial en tiempo real...<br>
      > [ANÁLISIS] Variedad Oaxaca: ${r1}⭐ | Veracruz: ${r2}⭐ | Chiapas: ${r3}⭐.<br>
      > [MOTOR REGLAS] Reducción de varietales ácidos en ${(5 - r2) * 15}%.<br>
      > [OPTIMIZACIÓN] Ponderación de microlotes chocolatosos aumentada al ${Math.round(r1 * 18)}%.<br>
      > [RESULTADO CAJA #2] Afinidad calculada al <strong>${affinity}%</strong>. Surtido programado para próximo ciclo mensual.
    `;
  }
}


/* ============================================================
   5. HERRAMIENTA DE ENCUESTA DE CAMPO (ANEXO B DEL PROYECTO)
   ============================================================ */

const SURVEY_STORAGE_KEY = 'cafeia_market_surveys_v1';

function getStoredSurveys() {
  try {
    const data = localStorage.getItem(SURVEY_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function initSurveyTool() {
  refreshSurveyDashboard();
}

function handleSurveySubmit(event) {
  event.preventDefault();

  // Validar autenticación obligatoria para registrar la encuesta
  const user = getCurrentUser();
  if (!user) {
    openLoginModal();
    const title = document.getElementById('modalAuthTitle');
    const subtitle = document.getElementById('modalAuthSubtitle');
    if (subtitle) {
      subtitle.innerHTML = '🔒 <strong style="color: var(--accent-gold);">Inicio de sesión obligatorio</strong><br>Para validar la veracidad de la muestra de mercado en Querétaro, debes iniciar sesión o registrarte antes de guardar tu encuesta.';
    }
    const alertMsg = document.getElementById('surveyMsg');
    if (alertMsg) {
      alertMsg.textContent = '❌ Es obligatorio iniciar sesión para registrar tu encuesta.';
      alertMsg.style.color = '#f87171';
      alertMsg.classList.remove('hidden');
    }
    alert('⚠️ Es obligatorio iniciar sesión para registrar tu respuesta en la encuesta oficial de mercado.');
    return;
  }

  const form = event.target;
  const formData = new FormData(form);

  const surveyEntry = {
    id: Date.now(),
    date: new Date().toLocaleString('es-MX'),
    userEmail: user.email,
    userName: user.name,
    q1_age: formData.get('q1_age'),
    q1_residence: formData.get('q1_residence'),
    q2_drinks_coffee: formData.get('q2_drinks_coffee'),
    q3_cups_per_day: formData.get('q3_cups_per_day'),
    q4_location: formData.get('q4_location'),
    q5_used_capsules: formData.get('q5_used_capsules'),
    q6_machine: formData.get('q6_machine'),
    q7_spend: formData.get('q7_spend'),
    q8_problem: formData.get('q8_problem'),
    q9_interest: formData.get('q9_interest'),
    q10_ai_acceptance: formData.get('q10_ai_acceptance'),
    q11_privacy: formData.get('q11_privacy'),
    q12_subscription: formData.get('q12_subscription'),
    q13_willingness_to_pay: formData.get('q13_willingness_to_pay'),
    q14_preferred_plan: formData.get('q14_preferred_plan')
  };

  const currentList = getStoredSurveys();
  currentList.push(surveyEntry);
  localStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(currentList));

  form.reset();

  // Actualizar flujo maestro: ¡desbloquea inmediatamente la construcción de la cápsula!
  updateMasterFlowState();

  const alertMsg = document.getElementById('surveyMsg');
  if (alertMsg) {
    alertMsg.textContent = `✅ Encuesta completada exitosamente. ¡Desbloqueando la creación de tu cápsula perfecta!`;
    alertMsg.style.color = '#34d399';
    alertMsg.classList.remove('hidden');
    setTimeout(() => alertMsg.classList.add('hidden'), 5000);
  }

  refreshSurveyDashboard();

  // Redirigir suavemente a la calibración de la cápsula desbloqueada
  setTimeout(() => {
    const quizSection = document.getElementById('huella-quiz');
    if (quizSection) {
      quizSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 900);
}

function refreshSurveyDashboard() {
  const surveys = getStoredSurveys();
  const total = surveys.length;

  const counterElem = document.getElementById('surveyCounterDisplay');
  if (counterElem) counterElem.textContent = `${total} / 50 encuestas registradas`;

  const mTotal = document.getElementById('metricTotal');
  const mAdoption = document.getElementById('metricAdoption');
  const mIntention = document.getElementById('metricIntention');
  const mPrice = document.getElementById('metricTargetPrice');

  if (mTotal) mTotal.textContent = total;

  if (total === 0) {
    if (mAdoption) mAdoption.textContent = '0%';
    if (mIntention) mIntention.textContent = '0%';
    if (mPrice) mPrice.textContent = '0%';
    return;
  }

  const capsuleUsers = surveys.filter(s => s.q5_used_capsules === 'si').length;
  const adoptionRate = Math.round((capsuleUsers / total) * 100);

  const subYes = surveys.filter(s => s.q12_subscription === 'si').length;
  const intentionRate = Math.round((subYes / total) * 100);

  const priceOk = surveys.filter(s => s.q13_willingness_to_pay === '201_240' || s.q13_willingness_to_pay === 'mas_240').length;
  const priceRate = Math.round((priceOk / total) * 100);

  if (mAdoption) mAdoption.textContent = `${adoptionRate}%`;
  if (mIntention) mIntention.textContent = `${intentionRate}%`;
  if (mPrice) mPrice.textContent = `${priceRate}%`;
}

function exportSurveyDataCSV() {
  const surveys = getStoredSurveys();
  if (surveys.length === 0) {
    alert('Aún no hay respuestas registradas para exportar. Llena al menos una encuesta.');
    return;
  }

  const headers = [
    'ID', 'Fecha', 'Edad', 'Vive_Querétaro', 'Consume_Café', 'Tazas_Día',
    'Lugar_Consumo', 'Usa_Cápsulas', 'Tipo_Cafetera', 'Gasto_Mensual',
    'Mayor_Dificultad', 'Interés_Personalización_1a5', 'Aceptación_IA_1a5',
    'Preocupación_Privacidad_1a5', 'Pagaría_Suscripción', 'Disposición_Pago_10Cápsulas', 'Plan_Preferido'
  ];

  const rows = surveys.map(s => [
    s.id,
    `"${s.date}"`,
    `"${s.q1_age}"`,
    `"${s.q1_residence}"`,
    `"${s.q2_drinks_coffee}"`,
    `"${s.q3_cups_per_day}"`,
    `"${s.q4_location}"`,
    `"${s.q5_used_capsules}"`,
    `"${s.q6_machine}"`,
    `"${s.q7_spend}"`,
    `"${s.q8_problem}"`,
    s.q9_interest,
    s.q10_ai_acceptance,
    s.q11_privacy,
    `"${s.q12_subscription}"`,
    `"${s.q13_willingness_to_pay}"`,
    `"${s.q14_preferred_plan}"`
  ]);

  let csvContent = '\uFEFF' + headers.join(',') + '\n';
  rows.forEach(row => {
    csvContent += row.join(',') + '\n';
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Cafe_IA_Encuestas_Mercado_Querétaro_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function resetSurveyData() {
  const confirmAction = confirm('¿Estás seguro de que deseas borrar todas las respuestas registradas en este navegador?');
  if (confirmAction) {
    localStorage.removeItem(SURVEY_STORAGE_KEY);
    refreshSurveyDashboard();
    alert('Base de respuestas reiniciada.');
  }
}


/* ============================================================
   6. MODALES LEGALES Y MENÚ MÓVIL
   ============================================================ */

function openPrivacyModal() {
  const m = document.getElementById('privacyModal');
  if (m) m.classList.remove('hidden');
}

function closePrivacyModal() {
  const m = document.getElementById('privacyModal');
  if (m) m.classList.add('hidden');
}

function openTermsModal() {
  const m = document.getElementById('termsModal');
  if (m) m.classList.remove('hidden');
}

function closeTermsModal() {
  const m = document.getElementById('termsModal');
  if (m) m.classList.add('hidden');
}

function initMobileMenu() {
  const toggle = document.getElementById('mobileToggle');
  const nav = document.getElementById('mainNav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('show');
    });

    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('show');
      });
    });
  }
}

const initialPatients = [
  {
    id: 1,
    name: "Ana Martins",
    cpf: "123.456.789-00",
    age: 34,
    condition: "Hipertensão controlada",
    risk: "Moderado",
    lastVisit: "05/06/2026",
    consent: "Consentimento LGPD ativo",
    notes: "Acompanhamento cardiológico, exames laboratoriais sem alterações críticas."
  },
  {
    id: 2,
    name: "Bruno Alves",
    cpf: "987.654.321-00",
    age: 47,
    condition: "Diabetes tipo 2",
    risk: "Alto",
    lastVisit: "04/06/2026",
    consent: "Compartilhamento limitado a profissionais vinculados",
    notes: "Necessita reavaliação de glicemia e orientação nutricional."
  },
  {
    id: 3,
    name: "Helena Sousa",
    cpf: "111.222.333-44",
    age: 29,
    condition: "Retorno teleconsulta",
    risk: "Baixo",
    lastVisit: "02/06/2026",
    consent: "Termo de telemedicina pendente",
    notes: "Retorno clínico por sintomas respiratórios leves."
  },
  {
    id: 4,
    name: "Carlos Nunes",
    cpf: "555.666.777-88",
    age: 62,
    condition: "Pós-operatório ortopédico",
    risk: "Moderado",
    lastVisit: "01/06/2026",
    consent: "Consentimento LGPD ativo",
    notes: "Acompanhamento de fisioterapia domiciliar e controle de dor."
  }
];

const appState = {
  selectedRole: "Paciente",
  selectedPatientId: null,
  patients: loadPatients(),
  textScale: 0
};

const loginView = document.querySelector("#loginView");
const appShell = document.querySelector("#appShell");
const activeRole = document.querySelector("#activeRole");
const sidebar = document.querySelector("#sidebar");
const toast = document.querySelector("#toast");

function loadPatients() {
  const saved = localStorage.getItem("vidaplus-patients");
  return saved ? JSON.parse(saved) : initialPatients;
}

function savePatients() {
  localStorage.setItem("vidaplus-patients", JSON.stringify(appState.patients));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2800);
}

function setRole(role) {
  appState.selectedRole = role;
  document.querySelectorAll(".profile-option").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.role === role);
  });
}

function openApp() {
  loginView.classList.add("is-hidden");
  appShell.classList.remove("is-hidden");
  activeRole.textContent = appState.selectedRole;
  renderPatients();
  showToast(`Acesso como ${appState.selectedRole} realizado com sucesso.`);
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.querySelector("#mainContent").focus({ preventScroll: true });
}

function logout() {
  appShell.classList.add("is-hidden");
  loginView.classList.remove("is-hidden");
  sidebar.classList.remove("is-open");
}

function switchView(viewName) {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === viewName);
  });
  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.panel === viewName);
  });
  sidebar.classList.remove("is-open");
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.querySelector("#mainContent").focus({ preventScroll: true });
}

function riskClass(risk) {
  return `risk-${risk.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`;
}

function renderPatients() {
  const list = document.querySelector("#patientList");
  const count = document.querySelector("#patientCount");
  const searchValue = document.querySelector("#patientSearch")?.value.trim().toLowerCase() || "";
  const riskValue = document.querySelector("#riskFilter")?.value || "Todos";

  const filtered = appState.patients.filter((patient) => {
    const content = `${patient.name} ${patient.cpf} ${patient.condition}`.toLowerCase();
    const matchesSearch = content.includes(searchValue);
    const matchesRisk = riskValue === "Todos" || patient.risk === riskValue;
    return matchesSearch && matchesRisk;
  });

  count.textContent = `${filtered.length} registro${filtered.length === 1 ? "" : "s"}`;

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <svg><use href="#icon-search"></use></svg>
        <strong>Nenhum paciente encontrado</strong>
        <span>Ajuste a busca ou cadastre um novo paciente.</span>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered
    .map(
      (patient) => `
        <button class="patient-card ${appState.selectedPatientId === patient.id ? "is-selected" : ""}" type="button" data-patient-id="${patient.id}">
          <span>
            <strong>${patient.name}</strong>
            <span>${patient.condition} | CPF ${patient.cpf}</span>
          </span>
          <span class="status-pill risk-badge ${riskClass(patient.risk)}">${patient.risk}</span>
        </button>
      `
    )
    .join("");
}

function renderPatientDetail(patientId) {
  const patient = appState.patients.find((item) => item.id === patientId);
  const detail = document.querySelector("#patientDetail");
  if (!patient) return;

  appState.selectedPatientId = patientId;
  detail.innerHTML = `
    <div class="panel-heading">
      <h3>${patient.name}</h3>
      <span class="status-pill risk-badge ${riskClass(patient.risk)}">${patient.risk}</span>
    </div>
    <div class="detail-stack">
      <div class="detail-item">
        <span>Idade e CPF</span>
        <p>${patient.age} anos | ${patient.cpf}</p>
      </div>
      <div class="detail-item">
        <span>Condição principal</span>
        <p>${patient.condition}</p>
      </div>
      <div class="detail-item">
        <span>Último atendimento</span>
        <p>${patient.lastVisit}</p>
      </div>
      <div class="detail-item">
        <span>Consentimento</span>
        <p>${patient.consent}</p>
      </div>
      <div class="detail-item">
        <span>Resumo clínico</span>
        <p>${patient.notes}</p>
      </div>
    </div>
  `;
  renderPatients();
}

function openModal(id) {
  document.querySelector(`#${id}`).classList.remove("is-hidden");
  const firstInput = document.querySelector(`#${id} input, #${id} select, #${id} textarea, #${id} button`);
  firstInput?.focus();
}

function closeModal(modal) {
  modal.classList.add("is-hidden");
}

function setupForms() {
  document.querySelector("#loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.querySelector("#email");
    const password = document.querySelector("#password");
    if (!email.value.includes("@") || password.value.length < 6) {
      showToast("Preencha e-mail e senha para acessar o protótipo.");
      return;
    }
    openApp();
  });

  document.querySelector("#patientForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const requiredValues = ["name", "cpf", "condition"].map((field) => formData.get(field)?.toString().trim());
    if (requiredValues.some((value) => !value)) {
      showToast("Preencha os campos obrigatórios do paciente.");
      return;
    }

    const newPatient = {
      id: Date.now(),
      name: formData.get("name").toString().trim(),
      cpf: formData.get("cpf").toString().trim(),
      age: 0,
      condition: formData.get("condition").toString().trim(),
      risk: formData.get("risk").toString(),
      lastVisit: "Cadastro novo",
      consent: "Consentimento pendente de validação",
      notes: "Cadastro criado no protótipo front-end."
    };

    appState.patients.unshift(newPatient);
    savePatients();
    renderPatients();
    renderPatientDetail(newPatient.id);
    event.currentTarget.reset();
    closeModal(document.querySelector("#patientModal"));
    showToast("Paciente cadastrado com sucesso.");
  });

  document.querySelector("#appointmentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (!formData.get("patient") || !formData.get("date")) {
      showToast("Informe paciente, tipo e data do agendamento.");
      return;
    }
    event.currentTarget.reset();
    closeModal(document.querySelector("#appointmentModal"));
    showToast("Consulta agendada no protótipo.");
  });
}

function setupEvents() {
  document.querySelectorAll(".profile-option").forEach((button) => {
    button.addEventListener("click", () => setRole(button.dataset.role));
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  document.querySelector("#logoutButton").addEventListener("click", logout);
  document.querySelector("#mobileMenuButton").addEventListener("click", () => sidebar.classList.toggle("is-open"));

  document.querySelector("#patientSearch").addEventListener("input", renderPatients);
  document.querySelector("#riskFilter").addEventListener("change", renderPatients);

  document.querySelector("#patientList").addEventListener("click", (event) => {
    const card = event.target.closest("[data-patient-id]");
    if (card) renderPatientDetail(Number(card.dataset.patientId));
  });

  document.querySelectorAll("[data-open-modal]").forEach((button) => {
    button.addEventListener("click", () => openModal(button.dataset.openModal));
  });

  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => closeModal(button.closest(".modal-backdrop")));
  });

  document.querySelectorAll(".modal-backdrop").forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal-backdrop:not(.is-hidden)").forEach(closeModal);
      sidebar.classList.remove("is-open");
    }
  });

  document.querySelector("#contrastButton").addEventListener("click", () => {
    document.body.classList.toggle("high-contrast");
    showToast("Preferência visual atualizada.");
  });

  document.querySelector("#textSizeButton").addEventListener("click", () => {
    appState.textScale = appState.textScale >= 2 ? 0 : appState.textScale + 1;
    document.documentElement.style.setProperty("--font-size", `${16 + appState.textScale * 2}px`);
    showToast("Tamanho do texto ajustado.");
  });

  document.querySelector("#startCallButton").addEventListener("click", () => {
    showToast("Sala de telemedicina iniciada em modo simulado.");
  });
}

setupForms();
setupEvents();
renderPatients();

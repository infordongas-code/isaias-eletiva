/* =========================================================
   LÓGICA DO SISTEMA - EDUELETIVAS
   ========================================================= */

const DEFAULT_ELETIVAS = [
    {
        id: 1,
        titulo: "Robótica Criativa & Arduino",
        area: "Tecnologia",
        professor: "Prof. Ricardo Almeida",
        horario: "Terça-feira • 14h00",
        sala: "Laboratório Maker 01",
        vagasTotais: 25,
        vagasOcupadas: 21,
        descricao: "Desenvolvimento de protótipos eletrônicos, programação em C++ para microcontroladores e automação residencial sustentável."
    },
    {
        id: 2,
        titulo: "Debate Contemporâneo & Oratória",
        area: "Humanas",
        professor: "Profa. Helena Costa",
        horario: "Quinta-feira • 14h00",
        sala: "Auditório Anexo",
        vagasTotais: 30,
        vagasOcupadas: 18,
        descricao: "Técnicas de argumentação, simulações da ONU, leitura crítica da mídia e expressão em público com segurança."
    },
    {
        id: 3,
        titulo: "Biotecnologia e Sustentabilidade",
        area: "Ciências",
        professor: "Prof. Dr. Marcos Vinicius",
        horario: "Terça-feira • 14h00",
        sala: "Lab. de Biologia",
        vagasTotais: 20,
        vagasOcupadas: 20,
        descricao: "Práticas laboratoriais sobre genética básica, produção de bioplásticos e soluções ecológicas para o ambiente urbano."
    },
    {
        id: 4,
        titulo: "Produção Audiovisual & Cinema",
        area: "Artes",
        professor: "Profa. Camila Nogueira",
        horario: "Sexta-feira • 10h20",
        sala: "Sala Multimídia 03",
        vagasTotais: 25,
        vagasOcupadas: 14,
        descricao: "Roteirização, fotografia, captação de áudio e edição de curtas-metragens utilizando ferramentas digitais."
    },
    {
        id: 5,
        titulo: "Inglês para Cultura Pop & Games",
        area: "Linguagens",
        professor: "Prof. Lucas Ferreira",
        horario: "Quinta-feira • 14h00",
        sala: "Sala 12 - Bloco B",
        vagasTotais: 30,
        vagasOcupadas: 24,
        descricao: "Conversação imersiva analisando trilhas sonoras, narrativas de jogos eletrônicos, séries e podcasts internacionais."
    },
    {
        id: 6,
        titulo: "Empreendedorismo Jovem & Finanças",
        area: "Humanas",
        professor: "Profa. Patrícia Lima",
        horario: "Sexta-feira • 10h20",
        sala: "Sala 08 - Bloco A",
        vagasTotais: 35,
        vagasOcupadas: 19,
        descricao: "Educação financeira pessoal, modelagem de negócios com Canvas e criação de projetos de impacto social."
    }
];

const MAX_INSCRICOES = 2;

// Estado da aplicação
let eletivas = JSON.parse(localStorage.getItem("edu_eletivas")) || structuredClone(DEFAULT_ELETIVAS);
let minhasInscricoes = JSON.parse(localStorage.getItem("edu_inscricoes")) || [1];

// Elementos DOM
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");
const menuToggle = document.getElementById("menu-toggle");
const menuClose = document.getElementById("menu-close");
const navItems = document.querySelectorAll(".nav-item");
const tabContents = document.querySelectorAll(".tab-content");

const viewTitle = document.getElementById("view-title");
const viewSubtitle = document.getElementById("view-subtitle");

const searchInput = document.getElementById("search-input");
const filterArea = document.getElementById("filter-area");
const filterTurno = document.getElementById("filter-turno");

const eletivasGrid = document.getElementById("eletivas-grid");
const minhasGrid = document.getElementById("minhas-grid");
const adminTableBody = document.getElementById("admin-table-body");

const detailModal = document.getElementById("detail-modal");
const modalBody = document.getElementById("modal-body");
const closeModalBtn = document.getElementById("close-modal");

// =========================================================
// PERSISTÊNCIA & NOTIFICAÇÕES
// =========================================================
function saveState() {
    localStorage.setItem("edu_eletivas", JSON.stringify(eletivas));
    localStorage.setItem("edu_inscricoes", JSON.stringify(minhasInscricoes));
    updateStats();
}

function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    const icon = type === "success" ? "fa-circle-check" : type === "error" ? "fa-circle-exclamation" : "fa-circle-info";
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(20px)";
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

// =========================================================
// NAVEGAÇÃO & RESPONSIVIDADE
// =========================================================
function openSidebar() {
    sidebar.classList.add("open");
    sidebarOverlay.classList.add("open");
}

function closeSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("open");
}

menuToggle.addEventListener("click", openSidebar);
menuClose.addEventListener("click", closeSidebar);
sidebarOverlay.addEventListener("click", closeSidebar);

const TAB_HEADERS = {
    "catalogo": {
        title: "Catálogo de Eletivas",
        subtitle: "Explore as disciplinas disponíveis e garanta sua vaga para o semestre."
    },
    "minhas-eletivas": {
        title: "Minhas Inscrições",
        subtitle: "Acompanhe as disciplinas em que você está matriculado."
    },
    "informacoes": {
        title: "Informações & Regras",
        subtitle: "Diretrizes acadêmicas, critérios de avaliação e calendário oficial."
    },
    "gerenciamento": {
        title: "Gerenciamento de Eletivas",
        subtitle: "Painel administrativo para cadastro, edição e controle de vagas."
    }
};

navItems.forEach(item => {
    item.addEventListener("click", () => {
        const target = item.dataset.tab;

        navItems.forEach(btn => btn.classList.remove("active"));
        item.classList.add("active");

        tabContents.forEach(tab => tab.classList.remove("active"));
        document.getElementById(`tab-${target}`).classList.add("active");

        viewTitle.textContent = TAB_HEADERS[target].title;
        viewSubtitle.textContent = TAB_HEADERS[target].subtitle;

        closeSidebar();
    });
});

// =========================================================
// RENDERIZAÇÃO DE ELETIVAS & INSCRIÇÕES
// =========================================================
function updateStats() {
    const totalEletivas = eletivas.length;
    const vagasLivres = eletivas.reduce((acc, el) => acc + Math.max(0, el.vagasTotais - el.vagasOcupadas), 0);

    document.getElementById("stat-total").textContent = totalEletivas;
    document.getElementById("stat-vagas").textContent = vagasLivres;
    document.getElementById("badge-inscricoes").textContent = minhasInscricoes.length;
}

function createEletivaCard(eletiva, isMinhaLista = false) {
    const inscrito = minhasInscricoes.includes(eletiva.id);
    const vagasRestantes = Math.max(0, eletiva.vagasTotais - eletiva.vagasOcupadas);
    const lotada = vagasRestantes === 0;
    const percentual = Math.min(100, Math.round((eletiva.vagasOcupadas / eletiva.vagasTotais) * 100));

    let fillClass = "";
    if (lotada) fillClass = "full";
    else if (percentual >= 80) fillClass = "warning";

    const card = document.createElement("article");
    card.className = "eletiva-card";

    card.innerHTML = `
        <div>
            <div class="card-top">
                <span class="area-tag area-${eletiva.area}">${eletiva.area}</span>
                <span class="status-tag ${lotada ? "full" : ""}">
                    <i class="fa-solid ${lotada ? "fa-lock" : "fa-circle-check"}"></i>
                    ${lotada ? "Turma Lotada" : `${vagasRestantes} vagas`}
                </span>
            </div>
            <h3 class="card-title">${eletiva.titulo}</h3>
            <p class="card-desc">${eletiva.descricao}</p>
        </div>

        <div>
            <div class="card-meta">
                <span><i class="fa-solid fa-chalkboard-user"></i> ${eletiva.professor}</span>
                <span><i class="fa-regular fa-clock"></i> ${eletiva.horario}</span>
                <span><i class="fa-solid fa-location-dot"></i> ${eletiva.sala}</span>
            </div>

            <div class="vagas-progress">
                <div class="vagas-label">
                    <span>Ocupação</span>
                    <span>${eletiva.vagasOcupadas}/${eletiva.vagasTotais} alunos</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill ${fillClass}" style="width: ${percentual}%"></div>
                </div>
            </div>

            <div class="card-actions">
                <button class="btn btn-secondary" onclick="openDetails(${eletiva.id})" title="Ver Ementa Completa">
                    <i class="fa-solid fa-eye"></i> Detalhes
                </button>
                ${
                    inscrito
                        ? `<button class="btn btn-danger" onclick="cancelarInscricao(${eletiva.id})">
                               <i class="fa-solid fa-xmark"></i> Cancelar
                           </button>`
                        : `<button class="btn btn-primary" onclick="inscrever(${eletiva.id})" ${lotada ? "disabled" : ""}>
                               <i class="fa-solid fa-plus"></i> ${lotada ? "Lotada" : "Inscrever-se"}
                           </button>`
                }
            </div>
        </div>
    `;
    return card;
}

function renderCatalogo() {
    const termo = searchInput.value.toLowerCase().trim();
    const areaSelecionada = filterArea.value;
    const turnoSelecionado = filterTurno.value;

    const filtradas = eletivas.filter(el => {
        const matchTexto = el.titulo.toLowerCase().includes(termo) ||
                           el.professor.toLowerCase().includes(termo) ||
                           el.descricao.toLowerCase().includes(termo);
        const matchArea = areaSelecionada === "todas" || el.area === areaSelecionada;
        const matchTurno = turnoSelecionado === "todos" || el.horario === turnoSelecionado;
        return matchTexto && matchArea && matchTurno;
    });

    eletivasGrid.innerHTML = "";
    if (filtradas.length === 0) {
        eletivasGrid.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-magnifying-glass"></i>
                <h3>Nenhuma eletiva encontrada</h3>
                <p>Tente ajustar os filtros ou buscar por outro termo.</p>
            </div>
        `;
        return;
    }

    filtradas.forEach(el => eletivasGrid.appendChild(createEletivaCard(el)));
}

function renderMinhasInscricoes() {
    minhasGrid.innerHTML = "";
    const lista = eletivas.filter(el => minhasInscricoes.includes(el.id));

    if (lista.length === 0) {
        minhasGrid.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-bookmark"></i>
                <h3>Você ainda não possui inscrições</h3>
                <p>Acesse o catálogo para escolher até ${MAX_INSCRICOES} eletivas para este semestre.</p>
            </div>
        `;
        return;
    }

    lista.forEach(el => minhasGrid.appendChild(createEletivaCard(el, true)));
}

// =========================================================
// AÇÕES DE INSCRIÇÃO E MODAL
// =========================================================
window.inscrever = function(id) {
    if (minhasInscricoes.includes(id)) return;

    if (minhasInscricoes.length >= MAX_INSCRICOES) {
        showToast(`Limite máximo de ${MAX_INSCRICOES} eletivas atingido!`, "error");
        return;
    }

    const eletiva = eletivas.find(e => e.id === id);
    if (!eletiva || eletiva.vagasOcupadas >= eletiva.vagasTotais) {
        showToast("Esta turma já está lotada.", "error");
        return;
    }

    // Verifica conflito de horário
    const conflito = eletivas.find(e => minhasInscricoes.includes(e.id) && e.horario === eletiva.horario);
    if (conflito) {
        showToast(`Conflito de horário com "${conflito.titulo}" (${eletiva.horario}).`, "error");
        return;
    }

    eletiva.vagasOcupadas += 1;
    minhasInscricoes.push(id);
    saveState();
    refreshAll();
    showToast(`Inscrição confirmada em "${eletiva.titulo}"!`, "success");
};

window.cancelarInscricao = function(id) {
    const eletiva = eletivas.find(e => e.id === id);
    if (!eletiva) return;

    minhasInscricoes = minhasInscricoes.filter(item => item !== id);
    eletiva.vagasOcupadas = Math.max(0, eletiva.vagasOcupadas - 1);

    saveState();
    refreshAll();
    showToast(`Inscrição cancelada em "${eletiva.titulo}".`, "info");
};

window.openDetails = function(id) {
    const el = eletivas.find(e => e.id === id);
    if (!el) return;

    const inscrito = minhasInscricoes.includes(el.id);
    const vagasRestantes = Math.max(0, el.vagasTotais - el.vagasOcupadas);

    modalBody.innerHTML = `
        <span class="area-tag area-${el.area}" style="margin-bottom: 0.75rem; display: inline-block;">${el.area}</span>
        <h2 style="font-size: 1.45rem; margin-bottom: 0.75rem;">${el.titulo}</h2>
        <p style="color: var(--text-muted); line-height: 1.6; margin-bottom: 1.25rem;">${el.descricao}</p>

        <div class="card-meta" style="margin-bottom: 1.5rem;">
            <span><i class="fa-solid fa-chalkboard-user"></i> <strong>Docente:</strong> ${el.professor}</span>
            <span><i class="fa-regular fa-clock"></i> <strong>Horário:</strong> ${el.horario}</span>
            <span><i class="fa-solid fa-location-dot"></i> <strong>Local:</strong> ${el.sala}</span>
            <span><i class="fa-solid fa-users"></i> <strong>Disponibilidade:</strong> ${vagasRestantes} de ${el.vagasTotais} vagas livres</span>
        </div>

        <div style="display: flex; gap: 0.75rem;">
            ${
                inscrito
                    ? `<button class="btn btn-danger" onclick="cancelarInscricao(${el.id}); detailModal.classList.remove('open');">
                           <i class="fa-solid fa-xmark"></i> Cancelar Minha Inscrição
                       </button>`
                    : `<button class="btn btn-primary" onclick="inscrever(${el.id}); detailModal.classList.remove('open');" ${vagasRestantes === 0 ? "disabled" : ""}>
                           <i class="fa-solid fa-check"></i> Confirmar Inscrição
                       </button>`
            }
        </div>
    `;
    detailModal.classList.add("open");
};

closeModalBtn.addEventListener("click", () => detailModal.classList.remove("open"));
detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) detailModal.classList.remove("open");
});

// =========================================================
// GERENCIAMENTO (CRUD ADMINISTRATIVO)
// =========================================================
const eletivaForm = document.getElementById("eletiva-form");
const editIdInput = document.getElementById("edit-id");
const formTitle = document.getElementById("form-title");
const btnCancelEdit = document.getElementById("btn-cancel-edit");

function renderAdminTable() {
    adminTableBody.innerHTML = "";
    eletivas.forEach(el => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>
                <strong>${el.titulo}</strong><br>
                <small style="color: var(--text-muted);">${el.area} • ${el.horario}</small>
            </td>
            <td>${el.professor}</td>
            <td>${el.vagasOcupadas}/${el.vagasTotais}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editarEletiva(${el.id})" title="Editar">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="excluirEletiva(${el.id})" title="Excluir">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        adminTableBody.appendChild(tr);
    });
}

eletivaForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const id = editIdInput.value ? Number(editIdInput.value) : null;
    const dados = {
        titulo: document.getElementById("titulo").value.trim(),
        area: document.getElementById("area").value,
        vagasTotais: Number(document.getElementById("vagas").value),
        professor: document.getElementById("professor").value.trim(),
        horario: document.getElementById("horario").value,
        sala: document.getElementById("sala").value.trim(),
        descricao: document.getElementById("descricao").value.trim()
    };

    if (id) {
        const index = eletivas.findIndex(item => item.id === id);
        if (index !== -1) {
            eletivas[index] = {
                ...eletivas[index],
                ...dados,
                vagasOcupadas: Math.min(eletivas[index].vagasOcupadas, dados.vagasTotais)
            };
            showToast("Eletiva atualizada com sucesso!", "success");
        }
    } else {
        const novoId = eletivas.length ? Math.max(...eletivas.map(e => e.id)) + 1 : 1;
        eletivas.unshift({
            id: novoId,
            ...dados,
            vagasOcupadas: 0
        });
        showToast("Nova eletiva cadastrada!", "success");
    }

    resetForm();
    saveState();
    refreshAll();
});

window.editarEletiva = function(id) {
    const el = eletivas.find(item => item.id === id);
    if (!el) return;

    editIdInput.value = el.id;
    document.getElementById("titulo").value = el.titulo;
    document.getElementById("area").value = el.area;
    document.getElementById("vagas").value = el.vagasTotais;
    document.getElementById("professor").value = el.professor;
    document.getElementById("horario").value = el.horario;
    document.getElementById("sala").value = el.sala;
    document.getElementById("descricao").value = el.descricao;

    formTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Editando Eletiva`;
    btnCancelEdit.classList.remove("hidden");
    eletivaForm.scrollIntoView({ behavior: "smooth" });
};

window.excluirEletiva = function(id) {
    if (!confirm("Tem certeza que deseja excluir esta eletiva?")) return;

    eletivas = eletivas.filter(item => item.id !== id);
    minhasInscricoes = minhasInscricoes.filter(item => item !== id);

    saveState();
    refreshAll();
    showToast("Eletiva removida do sistema.", "info");
};

function resetForm() {
    eletivaForm.reset();
    editIdInput.value = "";
    formTitle.innerHTML = `<i class="fa-solid fa-plus-circle"></i> Cadastrar Nova Eletiva`;
    btnCancelEdit.classList.add("hidden");
}

btnCancelEdit.addEventListener("click", resetForm);

document.getElementById("btn-reset-demo").addEventListener("click", () => {
    eletivas = structuredClone(DEFAULT_ELETIVAS);
    minhasInscricoes = [1];
    resetForm();
    saveState();
    refreshAll();
    showToast("Dados de demonstração restaurados.", "info");
});

// =========================================================
// EVENTOS DE FILTRO E INICIALIZAÇÃO
// =========================================================
searchInput.addEventListener("input", renderCatalogo);
filterArea.addEventListener("change", renderCatalogo);
filterTurno.addEventListener("change", renderCatalogo);

function refreshAll() {
    updateStats();
    renderCatalogo();
    renderMinhasInscricoes();
    renderAdminTable();
}

refreshAll();

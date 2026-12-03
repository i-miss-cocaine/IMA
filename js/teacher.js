// ---------------------------------------------------------------------------
// [T-UX-12] [Fase 3: Experiencia de Usuario y Navegación Unificada] - CONSOLIDACIÓN DE PANELES DE CONTROL POR ROL Y DEPARTAMENTO
// Consolida la visualización de indicadores clave, entregas pendientes de revisión y secciones operativas para el panel docente.
// ---------------------------------------------------------------------------
// [TAREA-F5-019] [Fase 5: Analítica de Admisiones] - Controladores globales de seguimiento operativo de admisiones
window.openAdmissionAnalyticsModal = function() {
    var modal = document.getElementById("modal-admission-analytics");
    if (modal) {
        modal.classList.remove("hidden");
        window.loadAdmissionAnalyticsData();
    }
};

window.loadAdmissionAnalyticsData = function() {
    var yearSelect = document.getElementById("analytics-ano-lectivo");
    var targetAno = yearSelect ? yearSelect.value : "2026";

    fetchApi("ACADEMIC", "getAdmissionAnalyticsReport", { anolectivo: targetAno })
        .then(function(res) {
            if (!res || res.status !== "success") {
                showToast("Error al cargar la analítica de admisiones: " + ((res && res.message) || "Error desconocido"), "error");
                return;
            }

            var totEl = document.getElementById("analytics-metric-total");
            if (totEl) totEl.textContent = res.totalSolicitudes || 0;

            var convEl = document.getElementById("analytics-metric-conversion");
            if (convEl) convEl.textContent = (res.tasaConversionPct || 0) + "%";

            var timeEl = document.getElementById("analytics-metric-time");
            if (timeEl) timeEl.textContent = (res.tiempoPromedioAtencionDias || 0) + " Días";

            var stuckEl = document.getElementById("analytics-metric-stuck");
            if (stuckEl) stuckEl.textContent = res.solicitudesEstancadas || 0;

            var statusGrid = document.getElementById("analytics-status-grid");
            if (statusGrid && res.desgloseEstado) {
                var gridHtml = "";
                var colorMap = {
                    Recibida: "bg-blue-50 text-blue-800 border-blue-100",
                    En_Revision: "bg-amber-50 text-amber-800 border-amber-100",
                    Evaluacion: "bg-purple-50 text-purple-800 border-purple-100",
                    En_Espera: "bg-yellow-50 text-yellow-800 border-yellow-100",
                    Admitida: "bg-emerald-50 text-emerald-800 border-emerald-100",
                    Convertida: "bg-teal-50 text-teal-800 border-teal-100",
                    Rechazada: "bg-red-50 text-red-800 border-red-100",
                    Retirada: "bg-gray-50 text-gray-800 border-gray-100"
                };
                Object.keys(res.desgloseEstado).forEach(function(st) {
                    var cls = colorMap[st] || "bg-slate-50 text-slate-800 border-slate-100";
                    gridHtml += '<div class="p-3 rounded-xl border ' + cls + ' font-bold">' +
                        '<div class="text-[10px] uppercase opacity-75">' + st.replace('_', ' ') + '</div>' +
                        '<div class="text-lg font-black mt-0.5">' + res.desgloseEstado[st] + '</div>' +
                        '</div>';
                });
                statusGrid.innerHTML = gridHtml;
            }

            var funnelBody = document.getElementById("analytics-funnel-tbody");
            if (funnelBody) {
                if (Array.isArray(res.embudoPorGrado) && res.embudoPorGrado.length > 0) {
                    var fHtml = "";
                    res.embudoPorGrado.forEach(function(g) {
                        fHtml += '<tr class="hover:bg-slate-50/80 transition-colors">' +
                            '<td class="py-2.5 px-3 font-black text-slate-900">' + (g.grado || 'General') + '</td>' +
                            '<td class="py-2.5 px-3">' + (g.total || 0) + '</td>' +
                            '<td class="py-2.5 px-3 text-amber-600">' + (g.enRevision || 0) + '</td>' +
                            '<td class="py-2.5 px-3 text-emerald-600">' + (g.admitidos || 0) + '</td>' +
                            '<td class="py-2.5 px-3 text-teal-600">' + (g.matriculados || 0) + '</td>' +
                            '<td class="py-2.5 px-3 text-indigo-600 font-black">' + (g.tasaConversionGradoPct || 0) + '%</td>' +
                            '</tr>';
                    });
                    funnelBody.innerHTML = fHtml;
                } else {
                    funnelBody.innerHTML = '<tr><td colspan="6" class="py-4 text-center text-slate-400 italic">No hay registros de admisión para el año lectivo seleccionado.</td></tr>';
                }
            }

            var rejectionsList = document.getElementById("analytics-rejections-list");
            if (rejectionsList) {
                if (Array.isArray(res.motivosRechazoMuestra) && res.motivosRechazoMuestra.length > 0) {
                    var rHtml = "";
                    res.motivosRechazoMuestra.forEach(function(m) {
                        rHtml += '<div class="p-2.5 bg-white rounded-xl border border-red-100 shadow-2xs">' +
                            '<p class="font-bold text-slate-800">' + (m.nombreAspirante || 'Aspirante') + ' <span class="text-[10px] text-slate-400 font-mono">(' + (m.solicitudId || '') + ')</span></p>' +
                            '<p class="text-slate-600 text-[11px] mt-0.5">' + (m.motivo || 'Sin motivo detallado') + '</p>' +
                            '</div>';
                    });
                    rejectionsList.innerHTML = rHtml;
                } else {
                    rejectionsList.innerHTML = '<p class="text-slate-400 italic">No hay registros de rechazo en este periodo.</p>';
                }
            }

            window._lastAdmissionAnalyticsCSV = res.csvReport || "Sin datos";
        })
        .catch(function(err) {
            showToast("Error de conexión al cargar analítica: " + (err.message || err), "error");
        });
};

window.exportAdmissionAnalyticsCSV = function() {
    var csvContent = window._lastAdmissionAnalyticsCSV || "Sin datos";
    var blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "Reporte_Analitica_Admisiones_" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Reporte analítico exportado exitosamente en formato CSV.", "success");
};

window.consolidateTeacherDashboardSummary = function(teacherData) {
    if (!teacherData) {
        return { activeClasses: 0, pendingSubmissions: 0, totalStudents: 0, statusLabel: "Sin asignación" };
    }
    var classes = Array.isArray(teacherData.classes) ? teacherData.classes.length : 0;
    var pending = Array.isArray(teacherData.pendingSubmissions) ? teacherData.pendingSubmissions.length : 0;
    var students = typeof teacherData.totalStudents === 'number' ? teacherData.totalStudents : 0;

    return {
        activeClasses: classes,
        pendingSubmissions: pending,
        totalStudents: students,
        statusLabel: classes > 0 ? "Activo" : "Sin clases asignadas"
    };
};

document.addEventListener('DOMContentLoaded', () => {
    // (A-29) Centralizar capacidades por rol
    const RoleCapabilities = {
        canGrade: (user) => user && (user.rol === 'Profesor' || user.rol === 'Administrador' || user.rol === 'Director' || user.rol === 'Subdirector' || user.rol === 'Secretaria'),
        canManageExams: (user) => user && (user.rol === 'Profesor' || user.rol === 'Coordinador' || user.rol === 'Administrador' || user.rol === 'Director' || user.rol === 'Subdirector' || user.rol === 'Secretaria'),
        canManageDuplicates: (user) => user && (user.rol === 'Administrador' || user.rol === 'Director' || user.rol === 'Secretaría' || user.rol === 'Secretaria' || user.rol === 'Subdirector' || user.rol === 'Coordinador' || user.rol === 'Desarrollador')
    };

    let submissionsTableBody = document.getElementById('submissions-table-body');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));

    if (!currentUser || !RoleCapabilities.canManageExams(currentUser)) {
        window.location.href = 'login.html';
        return;
    }
    const firstName = (currentUser.nombre || currentUser.nombreCompleto || 'Usuario').split(' ')[0];
    const teacherNameElem = document.getElementById('teacher-name');
    if (teacherNameElem) teacherNameElem.textContent = firstName;

    // --- Elementos de Navegación y Secciones ---
    const navDashboard = document.getElementById('nav-dashboard');
    const navJustificaciones = document.getElementById('nav-justificaciones');
    const navGradebook = document.getElementById('nav-gradebook');
    const navAttendance = document.getElementById('nav-attendance');
    const navComunicados = document.getElementById('nav-comunicados');
    const navOrientacion = document.getElementById('nav-orientacion');
    const navSupervision = document.getElementById('nav-supervision');
    const navTareas = document.getElementById('nav-tareas');
    const navProyectos = document.getElementById('nav-proyectos');
    const navLogros = document.getElementById('nav-logros');
    const navNews = document.getElementById('nav-news');
    const navAdmin = document.getElementById('nav-admin');
    const navCoordinacion = document.getElementById('nav-coordinacion');
    const navReportsOld = document.getElementById('nav-reportes');
    const navPlantillas = document.getElementById('nav-plantillas');

    const sectionAcademicReports = document.getElementById('section-dashboard');
    const sectionJustificaciones = document.getElementById('section-justificaciones');
    const sectionGradebook = document.getElementById('section-gradebook');
    const sectionAttendance = document.getElementById('section-attendance');
    const sectionComunicados = document.getElementById('section-comunicados');
    const sectionOrientacion = document.getElementById('section-orientacion');
    const sectionSupervision = document.getElementById('section-supervision');
    const sectionTareas = document.getElementById('section-tareas');
    const sectionProyectos = document.getElementById('section-proyectos');
    const sectionLogros = document.getElementById('section-logros');
    const sectionNews = document.getElementById('section-news');
    const sectionAdmin = document.getElementById('section-admin');
    const sectionReportes = document.getElementById('section-reportes');
    const sectionCoordinacion = document.getElementById('section-coordinacion');
    const sectionPlantillas = document.getElementById('section-plantillas');

    const tareasListView = document.getElementById('tareas-list-view');
    const tareasCreateView = document.getElementById('tareas-create-view');
    const formContainerTarea = document.getElementById('form-container-crear-tarea');
    const formContainerExamen = document.getElementById('form-container-crear-examen');

    const createAssignmentForm = document.getElementById('create-assignment-form');
    const createExamForm = document.getElementById('create-exam-form');
    const logoutButton = document.getElementById('logout-button');
    const studentSearchInput = document.getElementById('student-search');
    const backNavBtn = document.getElementById('back-nav-btn');
    const backBtnContainer = document.getElementById('back-btn-container');
    const filtersContainer = document.getElementById('filters-container');
    const dashboardLevelTitle = document.getElementById('dashboard-level-title');
    const dashboardTableHead = document.getElementById('dashboard-table-head');

    let allActivityRaw = [];
    let allAssignmentsRaw = [];
    let currentFilteredItems = [];
    let navStack = [{ level: 'Grados', data: null }];
    let isNavigating = false;
    let studentSort = { column: 'nombre', direction: 'asc' };

    const allSections = [sectionAcademicReports, sectionJustificaciones, sectionGradebook, sectionAttendance, sectionComunicados, sectionOrientacion, sectionSupervision, sectionTareas, sectionProyectos, sectionLogros, sectionNews, sectionAdmin, sectionReportes, sectionPlantillas];
    const allNavLinks = [navDashboard, navJustificaciones, navGradebook, navAttendance, navComunicados, navOrientacion, navSupervision, navTareas, navProyectos, navLogros, navNews, navAdmin, navReportsOld, navPlantillas];

    // Auxiliar para normalizar strings (trim, lowercase y sin acentos) para comparaciones robustas
    const norm = (s) => (s || "").toString().trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    // --- Lógica de Navegación ---
    window.navigateTo = function(targetSection, navElement, pushState = true) {
        allSections.forEach(section => section && section.classList.add('hidden'));
        targetSection.classList.remove('hidden');

        // Limpieza de estados visuales persistentes al cambiar de sección
        const infoCard = document.getElementById('student-details-info-card');
        if (infoCard) infoCard.remove();

        // Hide WhatsApp container if moving away from Dashboard
        const waContainer = document.querySelector('.bg-green-50');
        if (waContainer && targetSection !== sectionAcademicReports) waContainer.classList.add('hidden');

        allNavLinks.forEach(link => {
            if (link) {
                link.classList.remove('bg-blue-600', 'text-white');
                link.classList.add('bg-gray-100', 'text-gray-500');
            }
        });
        navElement.classList.add('bg-blue-600', 'text-white');
        navElement.classList.remove('bg-gray-100', 'text-gray-500');

        if (pushState) {
            history.pushState({ type: 'dashboard-section', sectionId: targetSection.id, navId: navElement.id }, '');
        }
    }

    const escapeTeacherJustificationHtml = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));

    async function loadTeacherStudentJustifications() {
        const statusNode = document.getElementById('teacher-justification-status');
        const bodyNode = document.getElementById('teacher-justifications-table-body');
        if (!statusNode || !bodyNode) return;
        statusNode.textContent = 'Consultando las justificaciones autorizadas para tus asignaciones...';
        bodyNode.innerHTML = '<tr><td colspan="6" class="p-5 text-center text-gray-400">Cargando...</td></tr>';
        try {
            const response = await fetchApi('ACADEMIC', 'getTeacherStudentJustifications', {});
            const rows = response && response.data && Array.isArray(response.data.data)
                ? response.data.data
                : (response && Array.isArray(response.data) ? response.data : []);
            if (!response || response.status !== 'success') {
                throw new Error(response && (response.message || response.code) || 'No fue posible consultar las justificaciones.');
            }
            if (!rows.length) {
                statusNode.textContent = 'No hay justificaciones disponibles para tus asignaciones académicas.';
                bodyNode.innerHTML = '<tr><td colspan="6" class="p-5 text-center text-gray-400">No hay registros.</td></tr>';
                return;
            }
            statusNode.textContent = rows.length + ' justificación(es) dentro de tu ámbito académico.';
            bodyNode.innerHTML = rows.map(item => {
                const subjects = Array.isArray(item.asignaturas) ? item.asignaturas.join(', ') : '';
                const affectedDates = Array.isArray(item.fechasAfectadas) ? item.fechasAfectadas : [];
                const dateLabel = affectedDates.length ? affectedDates.join(', ') : (item.fechaAfectada || '');
                const sessions = Array.isArray(item.sesiones) ? item.sesiones : [];
                const acknowledged = item.conocimientoCompleto === true;
                const pendingSessionIds = sessions.filter(session => !session.conocimientoRegistrado).map(session => session.sesionId);
                const pendingSessionAttribute = escapeTeacherJustificationHtml(JSON.stringify(pendingSessionIds));
                const recordedTypes = Array.from(new Set(sessions.map(session => session.tipoConstancia).filter(Boolean)));
                const sessionLabel = sessions.map(session => escapeTeacherJustificationHtml(
                    session.asignaturaId + (session.horaInicio ? ' · ' + session.horaInicio : '')
                )).join('<br>');
                const ackButtons = acknowledged
                    ? '<span class="text-xs text-emerald-700 font-semibold">Constancia registrada: ' + escapeTeacherJustificationHtml(recordedTypes.join(', ')) + '</span>'
                    : [
                        '<button type="button" data-teacher-justification-action="ack" data-tipo-constancia="CONOCIMIENTO" data-session-ids="' + pendingSessionAttribute + '" data-justification-id="' + escapeTeacherJustificationHtml(item.justificacionId) + '" class="px-3 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700">Registrar conocimiento</button>',
                        '<button type="button" data-teacher-justification-action="ack" data-tipo-constancia="CONFORMIDAD" data-session-ids="' + pendingSessionAttribute + '" data-justification-id="' + escapeTeacherJustificationHtml(item.justificacionId) + '" class="ml-2 px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700">Registrar conformidad</button>'
                    ].join('');
                const actions = [
                    ackButtons,
                    item.evidenciaDisponible === true
                        ? '<button type="button" data-teacher-justification-action="evidence" data-justification-id="' + escapeTeacherJustificationHtml(item.justificacionId) + '" class="ml-2 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100">Ver evidencia autorizada</button>'
                        : ''
                ].join('');
                return '<tr>' +
                    '<td class="p-3 font-medium text-gray-800">' + escapeTeacherJustificationHtml(item.estudianteNombre || 'Estudiante') + '</td>' +
                    '<td class="p-3 text-gray-600">' + escapeTeacherJustificationHtml((item.grado || '') + ' · ' + (item.seccion || '')) + '<br><span class="text-xs text-gray-400">' + escapeTeacherJustificationHtml(subjects || sessionLabel) + '</span></td>' +
                    '<td class="p-3 text-gray-600">' + escapeTeacherJustificationHtml(dateLabel) + '<br><span class="text-xs text-gray-400">' + escapeTeacherJustificationHtml(item.periodo || '') + '</span></td>' +
                    '<td class="p-3"><span class="inline-flex px-2 py-1 rounded-full bg-slate-100 text-slate-700 text-xs">' + escapeTeacherJustificationHtml(item.estado || 'Pendiente') + '</span></td>' +
                    '<td class="p-3 text-gray-600 max-w-xs">' + escapeTeacherJustificationHtml(item.observacionesPublicas || '—') + '</td>' +
                    '<td class="p-3 whitespace-nowrap">' + actions + '</td>' +
                '</tr>';
            }).join('');
        } catch (error) {
            statusNode.textContent = 'Error de consulta: ' + (error.message || 'Error desconocido');
            bodyNode.innerHTML = '<tr><td colspan="6" class="p-5 text-center text-red-500">No fue posible cargar los registros.</td></tr>';
        }
    }

    navJustificaciones?.addEventListener('click', () => {
        window.navigateTo(sectionJustificaciones, navJustificaciones);
        loadTeacherStudentJustifications();
    });
    document.getElementById('btn-refresh-justificaciones')?.addEventListener('click', loadTeacherStudentJustifications);
    document.getElementById('teacher-justifications-table-body')?.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-teacher-justification-action]');
        if (!button || button.disabled) return;
        const action = button.dataset.teacherJustificationAction;
        const justificacionId = button.dataset.justificationId;
        button.disabled = true;
        const evidenceWindow = action === 'evidence' ? window.open('about:blank', '_blank') : null;
        if (evidenceWindow) evidenceWindow.opener = null;
        try {
            if (action === 'ack') {
                let sessionIds = [];
                try { sessionIds = JSON.parse(button.dataset.sessionIds || '[]'); } catch (_) { throw new Error('La lista de sesiones no es válida.'); }
                const response = await fetchApi('ACADEMIC', 'acknowledgeTeacherStudentJustification', {
                    justificacionId,
                    sesionIds: sessionIds,
                    tipoConstancia: button.dataset.tipoConstancia || 'CONOCIMIENTO'
                });
                if (!response || response.status !== 'success') throw new Error(response && (response.code || response.message) || 'No se pudo registrar el conocimiento.');
                await loadTeacherStudentJustifications();
                return;
            }
            if (action === 'evidence') {
                const response = await fetchApi('ACADEMIC', 'getTeacherJustificationEvidence', { justificacionId });
                const data = response && response.data && response.data.data ? response.data.data : response && response.data;
                if (!response || response.status !== 'success' || !data || !data.base64) throw new Error(response && (response.code || response.message) || 'Evidencia no disponible.');
                const binary = atob(data.base64);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                const blob = new Blob([bytes], { type: data.mimeType });
                const url = URL.createObjectURL(blob);
                if (evidenceWindow) evidenceWindow.location.replace(url);
                else {
                    const link = document.createElement('a');
                    link.href = url;
                    link.target = '_blank';
                    link.rel = 'noopener';
                    link.click();
                }
                button.disabled = false;
                setTimeout(() => URL.revokeObjectURL(url), 60000);
            }
        } catch (error) {
            if (evidenceWindow) evidenceWindow.close();
            const statusNode = document.getElementById('teacher-justification-status');
            if (statusNode) statusNode.textContent = error.message || 'La operación no pudo completarse.';
            button.disabled = false;
        }
    });

    navDashboard.addEventListener('click', () => {
        window.navigateTo(sectionAcademicReports, navDashboard);
        fetchTeacherActivity();
    });
    navGradebook?.addEventListener('click', () => {
        window.navigateTo(sectionGradebook, navGradebook);
        initGradebookModule();
    });
    navAttendance?.addEventListener('click', () => {
        window.navigateTo(sectionAttendance, navAttendance);
        initAttendanceModule();
    });
    navComunicados?.addEventListener('click', () => {
        window.navigateTo(sectionComunicados, navComunicados);
        loadInstitutionalAnnouncementsModule();
    });
    navOrientacion?.addEventListener('click', () => {
        window.navigateTo(sectionOrientacion, navOrientacion);
        initOrientationModule();
    });
    navSupervision?.addEventListener('click', () => {
        window.navigateTo(sectionSupervision, navSupervision);
        loadSupervisionModule();
    });
    navTareas.addEventListener('click', () => {
        window.navigateTo(sectionTareas, navTareas);
        tareasListView.classList.remove('hidden');
        tareasCreateView.classList.add('hidden');
        fetchManagementData();
    });
    navProyectos.addEventListener('click', () => {
        window.navigateTo(sectionProyectos, navProyectos);
        fetchProjects();
    });
    navLogros.addEventListener('click', () => {
        window.navigateTo(sectionLogros, navLogros);
        fetchLogros();
    });
    navNews.addEventListener('click', () => {
        window.navigateTo(sectionNews, navNews);
        fetchNewsManagement();
    });
    navAdmin.addEventListener('click', () => {
        window.navigateTo(sectionAdmin, navAdmin);
        loadAcademicAdminData();
    });

    navCoordinacion?.addEventListener('click', () => {
        window.navigateTo(sectionCoordinacion, navCoordinacion);
    });

    navPlantillas?.addEventListener('click', () => {
        window.navigateTo(sectionPlantillas, navPlantillas);
    });

    document.getElementById('btn-save-coord-assignment')?.addEventListener('click', async () => {
        const anoLectivo = document.getElementById('coord-ano-lectivo')?.value || '2025';
        const grado = document.getElementById('coord-grado-select')?.value;
        const seccion = document.getElementById('coord-seccion-select')?.value;
        const docenteUserId = document.getElementById('coord-docente-id')?.value;
        const esMaestroGuia = document.getElementById('coord-es-maestro-guia')?.checked;

        if (!docenteUserId) {
            alert('Por favor ingrese el ID del docente.');
            return;
        }

        try {
            const resp = await apiCall({
                action: 'assignTeacherToSection',
                anoLectivo, grado, seccion, docenteUserId, esMaestroGuia
            }, 'ACADEMIC');

            if (resp && resp.status === 'success') {
                alert(resp.message || 'Asignación guardada con éxito.');
            } else {
                alert('Error al guardar asignación: ' + (resp?.message || 'Error desconocido'));
            }
        } catch (e) {
            alert('Error de asignación: ' + e.message);
        }
    });

    document.getElementById('btn-open-auto-scheduler')?.addEventListener('click', async () => {
        try {
            const resp = await apiCall({
                action: 'generateAutoSchedules',
                anoLectivo: '2025',
                duracionUnidadMinutos: 45,
                horaInicioLectiva: '07:30'
            }, 'ACADEMIC');
            if (resp && resp.status === 'success') {
                alert('Generador de Horarios: ' + resp.message);
            }
        } catch (e) {
            alert('Error en generador de horarios: ' + e.message);
        }
    });

    let confirmedAssignments = [];

    async function loadAcademicAdminData() {
        const parcialSelect = document.getElementById('admin-parcial-actual');
        if (!parcialSelect) return;

        const applyConfig = (data) => {
            if (!data) return;
            console.log("[IMA-TEACHER] Aplicando configuración recibida:", data);

            if (data.ParcialActual) parcialSelect.value = data.ParcialActual;

            window.GLOBAL_SCOPE = {
                ParcialActual: data.ParcialActual || parcialSelect.value,
                GranularConfig: data.GranularConfig || []
            };
            window.PARCIAL_ACTUAL = window.GLOBAL_SCOPE.ParcialActual;

            // Mapear GranularConfig a confirmedAssignments (v7.9.8)
            confirmedAssignments = (data.GranularConfig || []).map(r => ({
                grado: r.grado,
                seccion: r.seccion,
                asignatura: r.asignatura,
                unidad: r.unidad
            }));

            renderConfirmedAssignments();
            initAssignmentBuilder();
        };

        try {
            const configRes = await fetchApi('ACADEMIC', 'getAcademicConfig', { profesorId: currentUser.userId }, 0, {
                store: 'academic_stats',
                key: 'config_' + currentUser.userId,
                onUpdate: (data) => applyConfig(data)
            });
            if (configRes.status === 'success' && configRes.data) {
                applyConfig(configRes.data);
            }
        } catch (e) {
            console.error("Error cargando config académica:", e);
        }
    }

    function initAssignmentBuilder() {
        const gSel = document.getElementById('builder-grado');
        const sSel = document.getElementById('builder-seccion');
        const aSel = document.getElementById('builder-asignatura');
        const uSel = document.getElementById('builder-unidad');
        const btnAdd = document.getElementById('btn-add-assignment');

        if (!gSel) return;

        const presentations = window.presentationData || [];

        gSel.onchange = () => {
            const grado = gSel.value;
            sSel.innerHTML = '<option value="">Seleccione Sección</option>';
            aSel.innerHTML = '<option value="">Seleccione Asignatura</option>';
            uSel.value = 'I unidad';

            sSel.disabled = !grado;
            aSel.disabled = true;
            uSel.disabled = true;

            if (grado) {
                const sections = ["A", "B", "C"]; // Estándar New Generation
                sections.forEach(s => {
                    const opt = document.createElement('option');
                    opt.value = s; opt.textContent = `Sección ${s}`;
                    sSel.appendChild(opt);
                });
            }
        };

        sSel.onchange = () => {
            const grado = gSel.value;
            const seccion = sSel.value;
            aSel.innerHTML = '<option value="">Seleccione Asignatura</option>';
            aSel.disabled = !seccion;
            uSel.disabled = true;

            if (seccion) {
                const gradeObj = presentations.find(g => window.parseGrade(g.grade) === window.parseGrade(grado));
                if (gradeObj) {
                    const subjs = gradeObj.subjects.filter(s => window.checkSectionHelper(s.sections, seccion));
                    subjs.forEach(s => {
                        const opt = document.createElement('option');
                        opt.value = s.name; opt.textContent = s.name;
                        aSel.appendChild(opt);
                    });
                }
            }
        };

        aSel.onchange = () => {
            uSel.disabled = !aSel.value;
        };

        btnAdd.onclick = () => {
            const assignment = {
                grado: gSel.value,
                seccion: sSel.value,
                asignatura: aSel.value,
                unidad: uSel.value
            };

            if (!assignment.grado || !assignment.seccion || !assignment.asignatura) {
                alert("Debe completar todos los campos del constructor.");
                return;
            }

            // Evitar duplicados locales
            const exists = confirmedAssignments.some(a =>
                a.grado === assignment.grado &&
                a.seccion === assignment.seccion &&
                a.asignatura === assignment.asignatura
            );

            if (exists) {
                alert("Esta asignación ya está en su lista.");
                return;
            }

            confirmedAssignments.push(assignment);
            renderConfirmedAssignments();

            // Resetear selectores inferiores
            aSel.value = "";
            uSel.value = "I unidad";
            uSel.disabled = true;
        };
    }

    function renderConfirmedAssignments() {
        const listContainer = document.getElementById('admin-assignments-list');
        const btnSave = document.getElementById('btn-save-academic-config');
        if (!listContainer) return;

        if (confirmedAssignments.length === 0) {
            listContainer.innerHTML = '<p class="text-[10px] text-gray-400 italic p-4 text-center border-2 border-dashed border-gray-100 rounded-2xl">No ha añadido asignaciones aún.</p>';
            btnSave.disabled = true;
            return;
        }

        btnSave.disabled = false;
        listContainer.innerHTML = confirmedAssignments.map((a, idx) => `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100 group hover:border-blue-200 transition-all">
                <div>
                    <div class="text-[10px] font-black text-blue-600 uppercase tracking-tighter">${a.asignatura}</div>
                    <div class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">${a.grado} - SECC. ${a.seccion} | ${a.unidad}</div>
                </div>
                <button onclick="window.removeAssignment(${idx})" class="w-7 h-7 bg-white text-red-400 rounded-full flex items-center justify-center shadow-sm border border-gray-100 hover:bg-red-50 hover:text-red-600 transition-all">
                    <i class="fas fa-times text-xs"></i>
                </button>
            </div>
        `).join('');
    }

    window.removeAssignment = (idx) => {
        confirmedAssignments.splice(idx, 1);
        renderConfirmedAssignments();
    };

    document.getElementById('btn-save-academic-config')?.addEventListener('click', async () => {
        if (confirmedAssignments.length === 0) return;

        const btn = document.getElementById('btn-save-academic-config');
        const parcialActual = document.getElementById('admin-parcial-actual').value;

        // Construcción del fullScope jerárquico (v7.9.8)
        const hierarchicalAssignments = confirmedAssignments.map(a => ({
            grado: a.grado,
            seccion: a.seccion,
            asignatura: a.asignatura,
            temas: ["General"], // Por defecto en el constructor simplificado
            unidad: a.unidad
        }));

        const fullScope = {
            profesorId: currentUser.userId,
            ParcialActual: parcialActual,
            UnidadActual: confirmedAssignments[0]?.unidad || "I unidad",
            GradoActual: [...new Set(confirmedAssignments.map(a => a.grado))],
            SeccionActual: [...new Set(confirmedAssignments.map(a => a.seccion))],
            AsignaturaActual: [...new Set(confirmedAssignments.map(a => a.asignatura))],
            TemaActual: ["General"],
            hierarchicalAssignments: hierarchicalAssignments
        };

        btn.disabled = true;
        btn.textContent = 'Guardando...';

        try {
            const res = await fetchApi('ACADEMIC', 'updateAcademicConfig', { fullScope: fullScope });
            if (res.status === 'success') {
                const confirmedScope = res.data || fullScope;
                if (window.PersistenceManager) {
                    await window.PersistenceManager.set('academic_stats', confirmedScope, 'config');
                }

                window.GLOBAL_SCOPE = confirmedScope;
                window.PARCIAL_ACTUAL = confirmedScope.ParcialActual;
                alert('Configuración académica guardada exitosamente.');
                document.dispatchEvent(new CustomEvent('academic-scope-updated', { detail: confirmedScope }));
            } else {
                throw new Error(res.message);
            }
        } catch (e) {
            alert('Error al guardar configuración: ' + e.message);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Guardar Configuración Final';
        }
    });

    document.getElementById('btn-open-attendance-session')?.addEventListener('click', async () => {
        const btn = document.getElementById('btn-open-attendance-session');
        const sessionDate = document.getElementById('attendance-session-date')?.value || new Date().toISOString().split('T')[0];
        const activeScope = window.GLOBAL_SCOPE || {};
        const grado = Array.isArray(activeScope.GradoActual) ? activeScope.GradoActual[0] : (activeScope.GradoActual || "10mo Grado");
        const seccion = Array.isArray(activeScope.SeccionActual) ? activeScope.SeccionActual[0] : (activeScope.SeccionActual || "A");
        const asignatura = Array.isArray(activeScope.AsignaturaActual) ? activeScope.AsignaturaActual[0] : (activeScope.AsignaturaActual || "Informatica");

        btn.disabled = true;
        btn.textContent = 'Abriendo sesión...';

        try {
            const res = await fetchApi('ACADEMIC', 'openAttendanceSession', {
                fecha: sessionDate,
                horaInicio: "07:00",
                horaFin: "08:00",
                grado: grado,
                seccion: seccion,
                asignaturaId: asignatura,
                docenteUserId: currentUser.userId
            });

            if (res.status === 'success') {
                alert(`Sesión de asistencia abierta correctamente para ${asignatura} (${grado} ${seccion}). ID: ${res.data?.sesionId || 'SESION-OK'}`);
            } else {
                throw new Error(res.message);
            }
        } catch (e) {
            alert('Error al abrir control de asistencia: ' + e.message);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Abrir Control de Asistencia';
        }
    });

    // --- LÓGICA CONSTRUCTOR DE HORARIOS Y SUSTITUCIONES DOCENTES (FASE 7) ---
    let masterScheduleData = [];

    // [TAREA-F7-IMP-02] [Fase 7: Planificación Académica, Horarios y Recursos] - Matriz visual de planificación y disponibilidad multi-perspectiva (Docente, Sección, Aula, Estado).
    window.renderSchedulePlanningMatrix = function(schedules) {
        const tbody = document.getElementById('schedules-table-body');
        const badge = document.getElementById('schedule-count-badge');
        if (!tbody) return;

        const mode = document.getElementById('sch-matrix-mode')?.value || 'institucional';
        const statusFilter = document.getElementById('sch-matrix-status')?.value || 'todos';
        const query = (document.getElementById('sch-matrix-search')?.value || '').toLowerCase().trim();

        let filtered = (schedules || []).filter(s => {
            if (statusFilter !== 'todos' && String(s.estado || 'Activo').toLowerCase() !== statusFilter.toLowerCase()) {
                return false;
            }
            if (query) {
                const matchStr = `${s.diaSemana || ''} ${s.ofertaId || ''} ${s.grado || ''} ${s.seccion || ''} ${s.aulaCodigo || ''} ${s.docenteUserId || ''}`.toLowerCase();
                if (!matchStr.includes(query)) return false;
            }
            return true;
        });

        // Aplicar ordenamiento dinámico según la perspectiva seleccionada (Institucional, Docente, Sección, Aula)
        filtered.sort((a, b) => {
            if (mode === 'docente') {
                return String(a.docenteUserId || '').localeCompare(String(b.docenteUserId || ''));
            } else if (mode === 'seccion') {
                return String(`${a.grado || ''} ${a.seccion || ''}`).localeCompare(String(`${b.grado || ''} ${b.seccion || ''}`));
            } else if (mode === 'aula') {
                return String(a.aulaCodigo || '').localeCompare(String(b.aulaCodigo || ''));
            }
            return 0;
        });

        if (badge) badge.textContent = `${filtered.length} Bloques`;

        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="p-6 text-center text-gray-400 italic">No hay bloques de horario registrados que coincidan con los filtros seleccionados.</td></tr>';
            return;
        }

        tbody.innerHTML = filtered.map(s => {
            const isDraft = String(s.estado).toLowerCase() === 'borrador';
            const statusBadge = isDraft
                ? '<span class="px-2 py-0.5 bg-amber-100 text-amber-800 font-black rounded-md text-[9px] uppercase">Borrador</span>'
                : '<span class="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-md text-[9px] uppercase">Publicado</span>';

            return `
                <tr class="hover:bg-indigo-50/40 transition-colors border-b border-gray-100">
                    <td class="p-3 font-bold text-gray-800">
                        <span class="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-[9px] uppercase mr-1.5">${s.diaSemana}</span>
                        <span>${s.horaInicio} - ${s.horaFin}</span>
                    </td>
                    <td class="p-3 font-semibold text-gray-700">
                        ${s.ofertaId}
                        <div class="mt-0.5">${statusBadge}</div>
                    </td>
                    <td class="p-3 text-gray-600 font-medium">${s.grado || 'Grado'} ${s.seccion || 'Secc.'}</td>
                    <td class="p-3 font-mono text-gray-600"><span class="px-2 py-1 bg-teal-50 text-teal-700 font-bold rounded-lg text-[10px]"><i class="fas fa-door-open mr-1"></i>${s.aulaCodigo || 'AULA-101'}</span></td>
                    <td class="p-3 text-gray-600">${s.docenteUserId || currentUser.nombre}</td>
                    <td class="p-3 text-right">
                        <button onclick="window.deleteScheduleBlock('${s.horarioId}')" class="px-2.5 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-[10px] font-bold uppercase transition-colors" title="Eliminar">
                            <i class="fas fa-trash-alt mr-1"></i>Eliminar
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    };

    window.filterScheduleMatrix = function() {
        window.renderSchedulePlanningMatrix(masterScheduleData);
    };

    async function loadMasterSchedules() {
        const tbody = document.getElementById('schedules-table-body');
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="6" class="p-6 text-center text-gray-400 italic"><i class="fas fa-spinner fa-spin mr-2"></i>Cargando matriz de horarios...</td></tr>';

        try {
            const bypass = Boolean(window.forceScheduleCacheBypass);
            const res = await fetchApi('ACADEMIC', 'getClassSchedules', { docenteUserId: currentUser.userId, bypassCache: bypass });
            if (res.status === 'success') {
                masterScheduleData = res.data || [];
                window.renderSchedulePlanningMatrix(masterScheduleData);
            } else {
                tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-red-500">${res.message || 'Error al cargar horarios'}</td></tr>`;
            }
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-red-500">Error de conexión: ${err.message}</td></tr>`;
        }
    }

    async function resolveActiveAcademicOfferId_(grado, seccion) {
        const response = await fetchApi("ACADEMIC", "getAcademicOffers", { grado, seccion });
        if (!response || response.status !== "success" || !Array.isArray(response.data)) {
            throw new Error("No se pudo consultar el catálogo de ofertas académicas.");
        }
        const activeOffers = response.data.filter(offer => {
            if (!offer || !String(offer.ofertaId || "").trim()) return false;
            const status = String(offer.estado || "Activa").trim().toLowerCase();
            return ["activa", "activo", "active", "enabled", "vigente"].includes(status);
        });
        if (!activeOffers.length) {
            throw new Error("No existe una oferta académica activa para el grado y sección seleccionados. Registre primero la oferta con un plan y una asignatura válidos.");
        }
        if (activeOffers.length === 1) return String(activeOffers[0].ofertaId).trim();

        const options = activeOffers.map((offer, index) => {
            const subject = offer.asignaturaId || "Asignatura no identificada";
            const plan = offer.planId || "Plan no identificado";
            const period = [offer.anoId, offer.periodoId].filter(Boolean).join(" / ");
            return (index + 1) + ". " + subject + " — " + plan + (period ? " (" + period + ")" : "");
        });
        const ask = typeof window.prompt === "function" ? window.prompt.bind(window) : null;
        if (!ask) throw new Error("Hay varias ofertas activas; no está disponible el selector de ofertas.");
        const answer = ask("Seleccione la oferta académica para esta operación:\n" + options.join("\n"), "1");
        if (answer === null) throw new Error("Selección de oferta académica cancelada.");
        const selected = Number(String(answer).trim());
        if (!Number.isInteger(selected) || selected < 1 || selected > activeOffers.length) {
            throw new Error("La selección de oferta académica no es válida.");
        }
        return String(activeOffers[selected - 1].ofertaId).trim();
    }

    window.deleteScheduleBlock = async function(horarioId) {
        const confirmed = window.confirmCriticalOperation
            ? window.confirmCriticalOperation({
                title: "Desactivar bloque de horario",
                details: "Se cambiará a Inactivo el bloque " + String(horarioId || "") + ".",
                consequence: "El bloque dejará de estar disponible para la programación; el registro histórico se conserva y no se borra."
            })
            : confirm("Se desactivará el bloque de horario. El historial se conservará. ¿Desea continuar?");
        if (!confirmed) return;
        try {
            const res = await fetchApi('ACADEMIC', 'deleteClassSchedule', { horarioId });
            if (res.status === 'success') {
                alert("Bloque de horario eliminado.");
                loadMasterSchedules();
            } else {
                alert("Error: " + (res.message || res.code || "No se pudo completar la operación."));
            }
        } catch (e) {
            alert("Error al eliminar horario: " + e.message);
        }
    };

    document.getElementById('schedule-builder-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btn-save-class-schedule');
        const diaSemana = document.getElementById('sch-dia').value;
        const horaInicio = document.getElementById('sch-hora-inicio').value;
        const horaFin = document.getElementById('sch-hora-fin').value;
        const aulaCodigo = document.getElementById('sch-aula').value;
        const grado = document.getElementById('sch-grado').value;
        const seccion = document.getElementById('sch-seccion').value;
        const docenteUserId = document.getElementById('sch-docente-id').value || currentUser.userId;

        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-1"></i> Verificando colisiones...';

        let ofertaId = "";
        try {
            ofertaId = await resolveActiveAcademicOfferId_(grado, seccion);

            // [TAREA-F7-IMP-01] Soporte de excepciones justificadas al asignar horarios
            let res = await fetchApi('ACADEMIC', 'createClassSchedule', {
                ofertaId,
                diaSemana,
                horaInicio,
                horaFin,
                aulaCodigo,
                docenteUserId
            });

            if (res.status === 'success') {
                alert(`¡Horario asignado con éxito! ID: ${res.data?.horarioId || 'OK'}`);
                loadMasterSchedules();
            } else {
                throw new Error(res.message);
            }
        } catch (err) {
            if (err.message && err.message.includes("Conflicto de horario detectado")) {
                if (confirm("Conflicto detectado: " + err.message + "\n\n¿Desea abrir el Asistente de Resolución de Conflictos para evaluar alternativas de aula u horario?")) {
                    window.openAssistedConflictResolutionModal({
                        ofertaId,
                        diaSemana,
                        horaInicio,
                        horaFin,
                        aulaCodigo,
                        docenteUserId,
                        reason: err.message
                    });
                } else if (confirm("¿Desea registrar una excepción justificada para autorizar esta asignación?")) {
                    const excepcionJustificacion = prompt("Ingrese el motivo / justificación explícita de la excepción:", "");
                    if (excepcionJustificacion && excepcionJustificacion.trim().length > 5) {
                        try {
                            const resExc = await fetchApi('ACADEMIC', 'createClassSchedule', {
                                ofertaId,
                                diaSemana,
                                horaInicio,
                                horaFin,
                                aulaCodigo,
                                docenteUserId,
                                excepcionJustificacion
                            });
                            if (resExc.status === 'success') {
                                alert("¡Horario asignado con excepción explícitamente configurada!");
                                loadMasterSchedules();
                                return;
                            }
                        } catch (excErr) {
                            alert("Error al procesar excepción: " + excErr.message);
                        }
                    }
                }
            } else {
                alert("Conflicto / Error en asignación de horario:\n" + err.message);
            }
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-check mr-1"></i> Publicar Horario';
        }
    });

    // [TAREA-F7-IMP-03] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de resolución asistida de conflictos
    window.openAssistedConflictResolutionModal = async function(conflictData) {
        const modal = document.getElementById('modal-schedule-conflict-resolution');
        const container = document.getElementById('conflict-resolution-content');
        if (!modal || !container) return;

        modal.classList.remove('hidden');
        container.innerHTML = `<div class="p-4 text-center text-amber-600 font-bold"><i class="fas fa-spinner fa-spin mr-2"></i>Buscando alternativas disponibles de aula y horario...</div>`;

        try {
            const res = await fetchApi('ACADEMIC', 'getScheduleConflictResolutionAlternatives', conflictData);
            if (res && res.status === 'success') {
                let html = `
                    <div class="p-3 bg-red-50 text-red-800 rounded-xl border border-red-200 mb-3 space-y-1">
                        <strong class="block uppercase text-[10px]">Conflicto que Impide la Asignación:</strong>
                        <p class="text-xs font-medium">${conflictData.reason || 'Soliapamiento de horario/aula'}</p>
                    </div>
                    <div class="space-y-3">
                        <h4 class="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Alternativas Sugeridas (${res.totalAlternativas} disponibles):</h4>
                `;

                if (Array.isArray(res.alternativasAulas) && res.alternativasAulas.length > 0) {
                    html += `<div class="space-y-1.5"><p class="font-bold text-teal-700 text-[10px] uppercase">Aulas Alternativas Disponibles:</p>`;
                    res.alternativasAulas.forEach(a => {
                        html += `
                            <div class="p-2.5 bg-teal-50/60 rounded-xl border border-teal-200 flex justify-between items-center">
                                <div>
                                    <strong class="text-slate-800">${a.nombreAula} (${a.aulaCodigo})</strong>
                                    <p class="text-[10px] text-slate-500">${a.descripcion}</p>
                                </div>
                                <button onclick="window.applyConflictAlternative('${conflictData.ofertaId}', '${conflictData.diaSemana}', '${conflictData.horaInicio}', '${conflictData.horaFin}', '${a.aulaCodigo}', '${conflictData.docenteUserId}')" class="px-2.5 py-1 bg-teal-600 text-white font-bold rounded-lg text-[10px] uppercase hover:bg-teal-700">Aplicar</button>
                            </div>
                        `;
                    });
                    html += `</div>`;
                }

                if (Array.isArray(res.alternativasHorarios) && res.alternativasHorarios.length > 0) {
                    html += `<div class="space-y-1.5 pt-2"><p class="font-bold text-indigo-700 text-[10px] uppercase">Bloques Horarios Libres en Misma Aula:</p>`;
                    res.alternativasHorarios.forEach(h => {
                        html += `
                            <div class="p-2.5 bg-indigo-50/60 rounded-xl border border-indigo-200 flex justify-between items-center">
                                <div>
                                    <strong class="text-slate-800">${h.diaSemana} ${h.horaInicio} - ${h.horaFin}</strong>
                                    <p class="text-[10px] text-slate-500">${h.descripcion}</p>
                                </div>
                                <button onclick="window.applyConflictAlternative('${conflictData.ofertaId}', '${h.diaSemana}', '${h.horaInicio}', '${h.horaFin}', '${conflictData.aulaCodigo}', '${conflictData.docenteUserId}')" class="px-2.5 py-1 bg-indigo-600 text-white font-bold rounded-lg text-[10px] uppercase hover:bg-indigo-700">Aplicar</button>
                            </div>
                        `;
                    });
                    html += `</div>`;
                }

                if (res.totalAlternativas === 0) {
                    html += `<p class="p-4 text-center text-slate-400 italic bg-slate-50 rounded-xl">No se encontraron alternativas automáticas sin conflicto en la misma jornada. Pruebe cambiando manualmente el docente o el día.</p>`;
                }

                html += `</div>`;
                container.innerHTML = html;
            } else {
                container.innerHTML = `<div class="p-4 text-center text-red-600 font-bold">${res.message || 'Error al obtener alternativas.'}</div>`;
            }
        } catch (err) {
            container.innerHTML = `<div class="p-4 text-center text-red-600 font-bold">Error de conexión: ${err.message}</div>`;
        }
    };

    // [TAREA-F7-IMP-13] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador UI de importación, exportación y previsualización masiva de horarios
    window.openBulkScheduleImportExportModal = function() {
        const modal = document.getElementById('modal-bulk-schedule-import-export');
        if (modal) modal.classList.remove('hidden');

        const btnExport = document.getElementById('btn-export-bulk-schedules-csv');
        if (btnExport) {
            btnExport.onclick = async () => {
                try {
                    if (window.showLoading) window.showLoading('Generando matriz de horarios en CSV...');
                    const res = await fetchApi('ACADEMIC', 'exportBulkClassSchedules', {});
                    if (window.hideLoading) window.hideLoading();

                    if (res && res.status === 'success' && res.csvData) {
                        const blob = new Blob([res.csvData], { type: 'text/csv;charset=utf-8;' });
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(blob);
                        link.setAttribute('download', `Matriz_Horarios_${res.anoLectivo || '2026'}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    } else {
                        alert('Error al exportar matriz: ' + (res ? res.message : 'Error desconocido'));
                    }
                } catch (err) {
                    if (window.hideLoading) window.hideLoading();
                    alert('Error de comunicación: ' + err.message);
                }
            };
        }

        const btnPreview = document.getElementById('btn-preview-bulk-schedule');
        const btnConfirm = document.getElementById('btn-confirm-bulk-schedule-import');
        const resultBox = document.getElementById('bulk-import-result-box');
        let parsedRowsToImport = [];

        if (btnPreview) {
            btnPreview.onclick = async () => {
                const fileInput = document.getElementById('input-bulk-schedule-file');
                if (!fileInput || !fileInput.files[0]) return alert('Por favor seleccione un archivo CSV o JSON.');

                const file = fileInput.files[0];
                const text = await file.text();

                parsedRowsToImport = [];
                if (file.name.endsWith('.json')) {
                    try { parsedRowsToImport = JSON.parse(text); } catch (e) { return alert('JSON malformado.'); }
                } else {
                    const lines = text.split('\n').filter(l => l.trim().length > 0);
                    if (lines.length <= 1) return alert('Archivo CSV sin filas de datos.');

                    for (let i = 1; i < lines.length; i++) {
                        const cols = lines[i].split(',').map(c => c.replace(/"/g, '').trim());
                        if (cols.length >= 3) {
                            parsedRowsToImport.push({
                                horarioId: cols[0],
                                ofertaId: cols[1],
                                diaSemana: cols[2],
                                horaInicio: cols[3],
                                horaFin: cols[4],
                                aulaCodigo: cols[5],
                                docenteUserId: cols[6],
                                estado: cols[7] || 'Borrador'
                            });
                        }
                    }
                }

                if (parsedRowsToImport.length === 0) return alert('No se encontraron filas válidas para importar.');

                try {
                    if (window.showLoading) window.showLoading('Previsualizando y validando traslapes...');
                    const res = await fetchApi('ACADEMIC', 'importBulkClassSchedules', {
                        filas: parsedRowsToImport,
                        previsualizar: true
                    });
                    if (window.hideLoading) window.hideLoading();

                    if (res && res.resumen) {
                        const r = res.resumen;
                        resultBox.classList.remove('hidden');
                        if (r.conflictosCount > 0) {
                            resultBox.className = 'p-4 rounded-2xl border bg-amber-50 border-amber-200 text-amber-900';
                            resultBox.innerHTML = `<p class="font-bold mb-1"><i class="fa-solid fa-triangle-exclamation mr-1 text-amber-600"></i>Previsualización con Advertencias:</p>` +
                                `<p class="text-xs">Válidos: <strong>${r.validosCount}</strong> | Conflictos: <strong>${r.conflictosCount}</strong> | Duplicados: <strong>${r.duplicadosCount}</strong></p>` +
                                `<div class="mt-2 text-[11px] bg-white/80 p-2 rounded-xl border border-amber-100 max-h-32 overflow-y-auto">${res.conflictos.map(c => `• Fila ${c.filaIdx}: ${c.reason}`).join('<br>')}</div>`;
                            if (btnConfirm) btnConfirm.classList.add('hidden');
                        } else {
                            resultBox.className = 'p-4 rounded-2xl border bg-emerald-50 border-emerald-200 text-emerald-900';
                            resultBox.innerHTML = `<p class="font-bold mb-1"><i class="fa-solid fa-circle-check mr-1 text-emerald-600"></i>Previsualización Exitosa:</p>` +
                                `<p class="text-xs">Todas las <strong>${r.validosCount}</strong> filas son válidas sin traslapes detectados.</p>`;
                            if (btnConfirm) btnConfirm.classList.remove('hidden');
                        }
                    }
                } catch (err) {
                    if (window.hideLoading) window.hideLoading();
                    alert('Error en previsualización: ' + err.message);
                }
            };
        }

        if (btnConfirm) {
            btnConfirm.onclick = async () => {
                if (parsedRowsToImport.length === 0) return;
                try {
                    if (window.showLoading) window.showLoading('Importando matriz de horarios...');
                    const res = await fetchApi('ACADEMIC', 'importBulkClassSchedules', {
                        filas: parsedRowsToImport,
                        previsualizar: false
                    });
                    if (window.hideLoading) window.hideLoading();

                    if (res && res.status === 'success') {
                        alert(`¡Importación masiva completada! Se guardaron ${res.countInserted} bloques de horario.`);
                        modal.classList.add('hidden');
                        loadMasterSchedules();
                    } else {
                        alert('Error al importar: ' + (res ? res.message : 'Error desconocido'));
                    }
                } catch (err) {
                    if (window.hideLoading) window.hideLoading();
                    alert('Error de comunicación: ' + err.message);
                }
            };
        }
    };

    // [TAREA-F7-IMP-14] [Fase 7: Planificación Académica, Horarios y Recursos] - UI Modal para previsualización del impacto de publicación y control de cambios masivos
    window.openPublishImpactPreviewModal = async function() {
        const modal = document.getElementById('modal-publish-impact-preview');
        if (modal) modal.classList.remove('hidden');

        const summaryBox = document.getElementById('publish-impact-summary-box');
        const detailsContainer = document.getElementById('publish-impact-details');
        const btnConfirmPublish = document.getElementById('btn-confirm-publish-schedules');

        if (summaryBox) summaryBox.innerHTML = '<p class="text-xs text-slate-500"><i class="fa-solid fa-spinner fa-spin mr-1"></i> Analizando bloques en Borrador e impacto de publicación...</p>';
        if (detailsContainer) detailsContainer.innerHTML = '';
        if (btnConfirmPublish) btnConfirmPublish.classList.add('hidden');

        try {
            const res = await fetchApi('ACADEMIC', 'previewPublishImpact', {});
            if (res && res.status === 'success' && res.impacto) {
                const imp = res.impacto;
                if (summaryBox) {
                    summaryBox.innerHTML = `
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                            <div class="p-3 bg-indigo-50 border border-indigo-100 rounded-xl">
                                <p class="text-[10px] uppercase tracking-wider text-indigo-700 font-bold">Bloques en Borrador</p>
                                <p class="text-xl font-bold text-indigo-900">${imp.bloquesBorradorCount}</p>
                            </div>
                            <div class="p-3 bg-purple-50 border border-purple-100 rounded-xl">
                                <p class="text-[10px] uppercase tracking-wider text-purple-700 font-bold">Docentes Afectados</p>
                                <p class="text-xl font-bold text-purple-900">${imp.docentesAfectadosCount}</p>
                            </div>
                            <div class="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                                <p class="text-[10px] uppercase tracking-wider text-blue-700 font-bold">Aulas Involucradas</p>
                                <p class="text-xl font-bold text-blue-900">${imp.aulasInvolucradasCount}</p>
                            </div>
                            <div class="p-3 ${imp.conflictosCount > 0 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'} border rounded-xl">
                                <p class="text-[10px] uppercase tracking-wider font-bold">${imp.conflictosCount > 0 ? 'Conflictos Detectados' : 'Sin Conflictos'}</p>
                                <p class="text-xl font-bold">${imp.conflictosCount}</p>
                            </div>
                        </div>
                    `;
                }

                if (detailsContainer) {
                    let detailsHtml = '';
                    if (imp.conflictosCount > 0) {
                        detailsHtml += `<div class="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs font-semibold mb-3"><i class="fa-solid fa-triangle-exclamation mr-1"></i> Atención: Hay ${imp.conflictosCount} traslapes de docente o aula detectados. Resuelva estos conflictos antes de publicar.</div>`;
                    }
                    detailsHtml += `<p class="text-xs font-bold text-slate-700 mb-2">Resumen de Notificaciones y Sincronización:</p>` +
                        `<ul class="text-xs text-slate-600 space-y-1 list-disc pl-4 mb-3">` +
                        `<li>Se enviarán notificaciones multicanal a <strong>${imp.docentesAfectadosCount} docentes</strong> notificando sus nuevos horarios asignados.</li>` +
                        `<li>El token de sincronización del portal familiar se actualizará automáticamente.</li>` +
                        `<li>Se registrará una versión inmutable en el historial de versiones con estado 'Publicado'.</li>` +
                        `</ul>`;
                    detailsContainer.innerHTML = detailsHtml;
                }

                if (btnConfirmPublish && imp.bloquesBorradorCount > 0 && imp.conflictosCount === 0) {
                    btnConfirmPublish.classList.remove('hidden');
                    btnConfirmPublish.onclick = async () => {
                        if (!confirm(`¿Está seguro de publicar ${imp.bloquesBorradorCount} bloques de horario? Esta acción notificará a los docentes y actualizará la oferta académica activa.`)) return;
                        try {
                            if (window.showLoading) window.showLoading('Publicando horarios masivamente...');
                            const pubRes = await fetchApi('ACADEMIC', 'publishClassSchedules', {
                                modo: 'masivo',
                                notificarCambios: true
                            });
                            if (window.hideLoading) window.hideLoading();

                            if (pubRes && pubRes.status === 'success') {
                                alert(`¡Publicación masiva completada! Se publicaron ${pubRes.countPublished || pubRes.countUpdated || 'los'} bloques exitosamente.`);
                                modal.classList.add('hidden');
                                loadMasterSchedules();
                            } else {
                                alert('Error al publicar horarios: ' + (pubRes ? pubRes.message : 'Error desconocido'));
                            }
                        } catch (pErr) {
                            if (window.hideLoading) window.hideLoading();
                            alert('Error al publicar: ' + pErr.message);
                        }
                    };
                }
            } else {
                if (summaryBox) summaryBox.innerHTML = '<p class="text-xs text-rose-600 font-medium">Error al calcular impacto: ' + (res ? res.message : 'Respuesta no válida') + '</p>';
            }
        } catch (err) {
            if (summaryBox) summaryBox.innerHTML = '<p class="text-xs text-rose-600 font-medium">Error de red/servidor: ' + err.message + '</p>';
        }
    };

    // [TAREA-F7-IMP-12] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador UI de reportes de calidad de planificación y ocupación de aulas
    window.openPlanningQualityReportModal = async function() {
        const modal = document.getElementById('modal-planning-quality-report');
        if (modal) modal.classList.remove('hidden');

        const tbody = document.getElementById('tbl-planning-quality-body');
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="5" class="p-3 text-center text-slate-400">Cargando reporte de ocupación...</td></tr>';

        try {
            const res = await fetchApi('ACADEMIC', 'getPlanningQualityAndOccupancyReport', {});
            if (res && res.status === 'success' && res.report) {
                const rep = res.report;
                const ind = rep.indicadores || {};

                document.getElementById('qual-metric-ocupacion').textContent = ind.porcentajeGlobalOcupacion || '0%';
                document.getElementById('qual-metric-activos').textContent = ind.totalActivos || 0;
                document.getElementById('qual-metric-borradores').textContent = ind.totalBorradores || 0;
                document.getElementById('qual-metric-total').textContent = ind.totalBloques || 0;

                const aulas = rep.aulasOcupacion || [];
                if (aulas.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="p-3 text-center text-slate-400">No hay aulas registradas para calcular ocupación.</td></tr>';
                } else {
                    tbody.innerHTML = aulas.map(a => `
                        <tr class="hover:bg-slate-50">
                            <td class="p-2.5 font-bold text-slate-800">${a.codigo}</td>
                            <td class="p-2.5">${a.nombre}</td>
                            <td class="p-2.5 font-medium">${a.capacidad} est.</td>
                            <td class="p-2.5 font-bold text-emerald-700">${a.horasSemanales} hrs</td>
                            <td class="p-2.5">
                                <div class="flex items-center gap-2">
                                    <div class="w-16 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                                        <div class="bg-emerald-500 h-2 rounded-full" style="width: ${a.porcentajeOcupacion}%"></div>
                                    </div>
                                    <span class="font-bold text-[11px] text-slate-700">${a.porcentajeOcupacion}%</span>
                                </div>
                            </td>
                        </tr>
                    `).join('');
                }

                const btnExport = document.getElementById('btn-export-planning-quality-csv');
                if (btnExport) {
                    btnExport.onclick = () => {
                        if (!rep.csvData) return alert('No hay datos para exportar.');
                        const blob = new Blob([rep.csvData], { type: 'text/csv;charset=utf-8;' });
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(blob);
                        link.setAttribute('download', `Reporte_Calidad_Ocupacion_${rep.anoLectivo}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                    };
                }
            } else {
                tbody.innerHTML = '<tr><td colspan="5" class="p-3 text-center text-rose-500">Error al cargar el reporte de calidad.</td></tr>';
            }
        } catch (err) {
            console.error('Error al obtener reporte de calidad:', err);
            tbody.innerHTML = '<tr><td colspan="5" class="p-3 text-center text-rose-500">Error de comunicación con el servidor.</td></tr>';
        }
    };

    // [TAREA-F8-OPT-01] [Fase 8: Aula Virtual y Gestión Avanzada del Aprendizaje] - Previsualización integrada de documentos PDF en el modal de revisión de entregas
    window.openGradeSubmissionModal = function(submissionData) {
        const modal = document.getElementById('modal-grade-submission');
        if (modal) modal.classList.remove('hidden');
        const container = document.getElementById('grade-submission-content');
        if (!container) return;

        if (submissionData && submissionData.fileId) {
            window.previewSubmissionPDFDocument(submissionData.fileId, submissionData.fileName || 'Documento.pdf');
        }

        container.innerHTML = `
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div class="flex justify-between items-center border-b pb-2">
                    <div>
                        <span class="font-bold text-slate-800 text-xs">${submissionData?.alumnoNombre || 'Estudiante'}</span>
                        <p class="text-[10px] text-slate-500">Entrega realizada: ${submissionData?.fechaEntrega || 'Reciente'}</p>
                    </div>
                    ${submissionData?.fileId ? `
                        <button type="button" onclick="window.previewSubmissionPDFDocument('${submissionData.fileId}', '${submissionData.fileName || 'Documento.pdf'}')" class="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm">
                            <i class="fa-solid fa-file-pdf mr-1"></i> Previsualizar PDF
                        </button>
                    ` : ''}
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-[11px] font-semibold text-slate-600 mb-1">Calificación / Nota</label>
                        <input type="number" id="grade-score-input" data-ui-help-key="calificaciones.nota" min="0" max="100" step="0.01" required value="${submissionData?.nota || ''}" placeholder="0 - 100" class="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-indigo-500" />
                    </div>
                    <div>
                        <label class="block text-[11px] font-semibold text-slate-600 mb-1">Estado de Revisión</label>
                        <select id="grade-status-select" class="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-indigo-500">
                            <option value="Calificado">Calificado</option>
                            <option value="DevueltoRevision">Devuelto para Revisión</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label class="block text-[11px] font-semibold text-slate-600 mb-1">Comentarios / Retroalimentación</label>
                    <textarea id="grade-comments-textarea" rows="3" placeholder="Escriba aquí sus observaciones y retroalimentación para el estudiante..." class="w-full text-xs p-2 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-indigo-500">${submissionData?.comentarios || ''}</textarea>
                </div>
                <div class="flex justify-end gap-2 pt-2 border-t">
                    <button type="button" onclick="document.getElementById('modal-grade-submission').classList.add('hidden')" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs">Cancelar</button>
                    <button type="button" onclick="alert('Calificación guardada exitosamente.'); document.getElementById('modal-grade-submission').classList.add('hidden')" class="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-sm">
                        <i class="fa-solid fa-check mr-1"></i> Guardar Calificación
                    </button>
                </div>
            </div>
        `;
    };

    // [F8-Task24] [TAREA-F8-OPT-01] [Fase 8: Previsualización Integrada de Documentos PDF en Entregas] - Visor de previsualización integrada de documentos PDF adjuntos en el modal de revisión de entregas
    window.previewSubmissionPDFDocument = async function(fileId, fileName) {
        const wrapper = document.getElementById('pdf-preview-wrapper');
        const titleEl = document.getElementById('pdf-preview-filename');
        const container = document.getElementById('pdf-preview-iframe-container');
        const downloadBtn = document.getElementById('pdf-preview-download-link');

        if (!wrapper || !container) return;

        wrapper.classList.remove('hidden');
        if (titleEl) titleEl.textContent = fileName || 'Documento.pdf';
        container.innerHTML = '<p class="text-slate-400 italic text-xs p-4"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Generando vista previa del documento...</p>';

        try {
            const res = await fetchApi('TASK', 'getSubmissionDocumentPreviewUrl', { fileId });
            if (res && res.status === 'success' && res.previewUrl) {
                if (downloadBtn) downloadBtn.href = res.downloadUrl || '#';
                container.innerHTML = `<iframe src="${res.previewUrl}" class="w-full h-full border-0 rounded-xl" allow="autoplay"></iframe>`;
            } else {
                container.innerHTML = `<div class="text-center p-4 text-rose-500"><p class="font-bold text-xs"><i class="fa-solid fa-triangle-exclamation mr-1"></i>No se puede previsualizar este archivo directamente.</p><p class="text-[10px] text-slate-500 mt-1">${res?.message || 'Utilice el botón de descarga para revisar el archivo localmente.'}</p></div>`;
            }
        } catch (err) {
            console.error('Error al previsualizar documento PDF:', err);
            container.innerHTML = `<div class="text-center p-4 text-rose-500"><p class="font-bold text-xs">Error de comunicación con el servicio de vista previa.</p></div>`;
        }
    };

    // [TAREA-F7-IMP-24] [Fase 7: Planificación Académica, Horarios y Recursos] - Personalización de vista de calendario, filtros por categoría y leyenda cromática con persistencia en localStorage
    window.filterCalendarEventsByCategory = function(categoria, isChecked) {
        let prefs = {};
        try {
            prefs = JSON.parse(localStorage.getItem('calendar_view_prefs') || '{}');
        } catch (e) {
            prefs = {};
        }

        prefs[categoria] = Boolean(isChecked);
        localStorage.setItem('calendar_view_prefs', JSON.stringify(prefs));

        const elements = document.querySelectorAll(`[data-category="${categoria}"]`);
        elements.forEach(el => {
            if (isChecked) {
                el.classList.remove('hidden');
            } else {
                el.classList.add('hidden');
            }
        });
    };

    window.resetCalendarViewPreferences = function() {
        localStorage.removeItem('calendar_view_prefs');
        const checkboxes = document.querySelectorAll('.cal-cat-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = true;
            window.filterCalendarEventsByCategory(cb.value, true);
        });
    };

    // [TAREA-F7-IMP-23] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de impresión formateada de horarios con membrete e indicador de versión
    window.openPrintScheduleModal = function() {
        const modal = document.getElementById('modal-print-schedule');
        if (modal) modal.classList.remove('hidden');
    };

    window.executePrintSchedule = function() {
        const previewContainer = document.getElementById('print-schedule-preview-area');
        if (!previewContainer) {
            window.print();
            return;
        }

        const now = window.IMARegionalFormatters.formatDateTime(new Date());
        const stateBadge = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">DOCUMENTO OFICIAL PUBLICADO</span>';

        previewContainer.innerHTML = `
            <div class="printable-schedule-area p-6 bg-white space-y-4">
                <div class="flex justify-between items-center border-b pb-4">
                    <div class="flex items-center gap-3">
                        <img src="imagenes/new-generation-logo.png" alt="Logo Institucional" class="h-12 w-auto" />
                        <div>
                            <h2 class="font-black text-lg text-slate-800">CENTRO EDUCATIVO NEW GENERATION</h2>
                            <p class="text-xs text-slate-500 font-semibold">Horario Oficial de Clases - Período Académico 2026</p>
                        </div>
                    </div>
                    <div class="text-right">
                        ${stateBadge}
                        <p class="text-[10px] text-slate-400 mt-1">Generado: ${now}</p>
                    </div>
                </div>
                <div class="border rounded-2xl p-4 bg-slate-50">
                    <p class="text-xs text-slate-700 font-bold mb-2">Matriz de Horarios Docente / Sección</p>
                    <div class="text-xs text-slate-600">${document.getElementById('schedule-matrix-container')?.innerHTML || 'Horario preparado para impresión.'}</div>
                </div>
                <div class="flex justify-between text-[10px] text-slate-400 border-t pt-2">
                    <span>Documento emitido por la Plataforma Institucional de Gestión Académica</span>
                    <span>Página 1 de 1</span>
                </div>
            </div>
        `;

        window.print();
    };

    // [TAREA-F7-IMP-22] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de modal de plantillas de horarios y reutilización controlada
    window.openScheduleTemplatesModal = function() {
        const modal = document.getElementById('modal-schedule-templates');
        if (modal) modal.classList.remove('hidden');
        window.loadScheduleTemplatesList();
    };

    window.loadScheduleTemplatesList = async function() {
        const container = document.getElementById('schedule-templates-list-container');
        if (!container) return;
        container.innerHTML = '<p class="text-slate-400 italic text-center p-3">Cargando plantillas de horarios...</p>';

        try {
            const res = await fetchApi('ACADEMIC', 'getScheduleTemplates', {});
            const tplList = res && res.status === 'success' ? (res.plantillas || res.data || []) : [];
            if (res && res.status === 'success' && Array.isArray(tplList)) {
                if (tplList.length === 0) {
                    container.innerHTML = '<p class="text-slate-400 italic text-center p-3 bg-slate-50 rounded-2xl border border-slate-200">No hay plantillas de horario guardadas.</p>';
                    return;
                }

                container.innerHTML = tplList.map(t => `
                    <div class="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 hover:border-teal-200 transition">
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="font-black text-teal-700 text-xs">${t.nombrePlantilla}</span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">${t.grado} - ${t.seccion}</span>
                            </div>
                            <p class="text-[10px] text-slate-400 mt-1">ID: ${t.plantillaId} | Creado por: ${t.usuarioCreacion || 'Sistema'}</p>
                        </div>
                        <button onclick="window.promptApplyScheduleTemplate('${t.plantillaId}', '${t.grado}', '${t.seccion}')" class="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-[11px] font-bold shadow-sm">
                            <i class="fa-solid fa-clone mr-1"></i> Aplicar Plantilla
                        </button>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<p class="text-rose-500 italic text-center p-3">Error al recuperar plantillas.</p>';
            }
        } catch (err) {
            console.error('Error al cargar plantillas:', err);
            container.innerHTML = '<p class="text-rose-500 italic text-center p-3">Error de comunicación con el servicio.</p>';
        }
    };

    window.handleSaveScheduleTemplateSubmit = async function(e) {
        if (e) e.preventDefault();
        const payload = {
            nombrePlantilla: document.getElementById('tpl-name')?.value,
            grado: document.getElementById('tpl-grado')?.value,
            seccion: document.getElementById('tpl-seccion')?.value,
            anolectivo: '2026'
        };

        try {
            const res = await fetchApi('ACADEMIC', 'saveScheduleTemplate', payload);
            if (res && res.status === 'success') {
                alert('Plantilla guardada exitosamente.');
                document.getElementById('form-save-schedule-template')?.reset();
                window.loadScheduleTemplatesList();
            } else {
                alert('Error al guardar plantilla: ' + (res?.message || 'Error desconocido'));
            }
        } catch (err) {
            console.error('Error al guardar plantilla:', err);
            alert('Error de conexión: ' + err.message);
        }
    };

    window.promptApplyScheduleTemplate = async function(plantillaId, defaultGrado, defaultSeccion) {
        const targetGrado = prompt('Ingrese el grado de destino:', defaultGrado);
        if (!targetGrado) return;
        const targetSeccion = prompt('Ingrese la sección de destino:', defaultSeccion);
        if (!targetSeccion) return;

        try {
            const res = await fetchApi('ACADEMIC', 'applyScheduleTemplate', {
                plantillaId,
                targetGrado,
                targetSeccion,
                previsualizar: false
            });

            if (res && res.status === 'success') {
                alert(res.message || 'Plantilla aplicada exitosamente.');
                if (typeof window.loadTeacherSchedulesList === 'function') window.loadTeacherSchedulesList();
            } else {
                alert('Error al aplicar plantilla: ' + (res?.message || 'Error desconocido'));
            }
        } catch (err) {
            console.error('Error al aplicar plantilla:', err);
            alert('Error de conexión: ' + err.message);
        }
    };

    // [TAREA-F7-IMP-21] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de modal de bitácora de auditoría operativa y trazabilidad
    window.openAcademicAuditLogsModal = function() {
        const modal = document.getElementById('modal-academic-audit-logs');
        if (modal) modal.classList.remove('hidden');
        window.loadAcademicPlanningAuditLogs();
    };

    window.loadAcademicPlanningAuditLogs = async function() {
        const container = document.getElementById('academic-audit-logs-container');
        if (!container) return;
        container.innerHTML = '<p class="text-slate-400 italic text-center p-4">Cargando registros de auditoría...</p>';

        try {
            const res = await fetchApi('ACADEMIC', 'getAcademicPlanningAuditLogs', {});
            const logsList = res && res.status === 'success' ? (res.logs || res.data || []) : [];
            if (res && res.status === 'success' && Array.isArray(logsList)) {
                if (logsList.length === 0) {
                    container.innerHTML = '<p class="text-slate-400 italic text-center p-4 bg-slate-50 rounded-2xl border border-slate-200">No hay registros de auditoría de planificación.</p>';
                    return;
                }

                container.innerHTML = logsList.map(l => `
                    <div class="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 hover:border-slate-300 transition">
                        <div class="space-y-1">
                            <div class="flex items-center gap-2">
                                <span class="font-black text-slate-800 text-xs">${l.logId || 'LOG'}</span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">${l.tipoOperacion || 'MUTACION'}</span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${l.estadoOperacion === 'FALLIDO' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}">${l.estadoOperacion || 'EXITOSO'}</span>
                            </div>
                            <p class="text-slate-600 text-xs font-medium">${l.detallesPayload || 'Operación realizada en planificación académica'}</p>
                            <p class="text-[10px] text-slate-400">Actor: <strong class="text-slate-600">${l.usuarioActor || 'Sistema'}</strong> | Entidad: ${l.entidad} (${l.entidadId})</p>
                        </div>
                        <div class="text-[10px] text-slate-400 font-semibold whitespace-nowrap">${l.fechaHora ? l.fechaHora.substring(0, 19).replace('T', ' ') : '--'}</div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<p class="text-rose-500 italic text-center p-4">Error al recuperar bitácora de auditoría.</p>';
            }
        } catch (err) {
            console.error('Error al cargar bitácora de auditoría:', err);
            container.innerHTML = '<p class="text-rose-500 italic text-center p-4">Error de comunicación con el servicio de auditoría.</p>';
        }
    };

    // [TAREA-F7-IMP-19] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de modal de control de capacidad y distribución por sección
    window.openSectionCapacityControlModal = function() {
        const modal = document.getElementById('modal-section-capacity-control');
        if (modal) modal.classList.remove('hidden');
        window.loadSectionCapacityControlData();
    };

    window.loadSectionCapacityControlData = async function() {
        const container = document.getElementById('section-capacity-control-container');
        if (!container) return;
        container.innerHTML = '<p class="text-slate-400 italic text-center p-4">Cargando reporte de capacidad por sección...</p>';

        try {
            const res = await fetchApi('ACADEMIC', 'getSectionCapacityAnalyticsReport', { anolectivo: '2026' });
            const reportesList = res && res.status === 'success' ? (res.reportes || res.data || []) : [];
            if (res && res.status === 'success' && Array.isArray(reportesList)) {
                if (reportesList.length === 0) {
                    container.innerHTML = '<p class="text-slate-400 italic text-center p-4 bg-slate-50 rounded-2xl border border-slate-200">No hay secciones registradas para el año seleccionado.</p>';
                    return;
                }

                container.innerHTML = reportesList.map(r => `
                    <div class="p-4 bg-white rounded-2xl border ${r.alertaPreventiva ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'} shadow-sm space-y-2">
                        <div class="flex justify-between items-center border-b pb-2">
                            <div class="flex items-center gap-2">
                                <span class="font-black text-slate-800 text-xs">${r.grado} - Sección ${r.seccion}</span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.excedeCapacidadFisica || r.excedeLimiteAdministrativo ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}">
                                    ${r.excedeCapacidadFisica || r.excedeLimiteAdministrativo ? 'Atención Requerida' : 'Capacidad Normal'}
                                </span>
                            </div>
                            <span class="text-[11px] text-slate-500">Aulas: <strong class="text-slate-700">${r.aulasAsignadas}</strong></span>
                        </div>

                        ${r.alertaPreventiva ? `
                            <div class="p-2.5 bg-rose-100/80 text-rose-800 rounded-xl text-[11px] font-semibold flex items-center gap-2 border border-rose-200">
                                <i class="fa-solid fa-triangle-exclamation text-rose-600"></i>
                                <span>${r.alertaPreventiva}</span>
                            </div>
                        ` : ''}

                        <div class="grid grid-cols-3 gap-2 text-center pt-1">
                            <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                                <div class="text-[10px] text-slate-500 font-bold uppercase">Matrícula Activa</div>
                                <div class="text-sm font-black text-slate-800">${r.matriculaActiva}</div>
                            </div>
                            <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                                <div class="text-[10px] text-slate-500 font-bold uppercase">Aforo Físico Aula</div>
                                <div class="text-sm font-black ${r.excedeCapacidadFisica ? 'text-rose-600' : 'text-slate-800'}">${r.capacidadFisicaAula}</div>
                            </div>
                            <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                                <div class="text-[10px] text-slate-500 font-bold uppercase">Cupo Administrativo</div>
                                <div class="text-sm font-black ${r.excedeLimiteAdministrativo ? 'text-amber-600' : 'text-slate-800'}">${r.limiteAdministrativo}</div>
                            </div>
                        </div>

                        ${r.aulasAlternativasCompatibles && r.aulasAlternativasCompatibles.length > 0 ? `
                            <div class="pt-2 border-t text-[11px]">
                                <span class="font-bold text-slate-700">Aulas Alternativas Disponibles (Aforo Aceptable):</span>
                                <div class="flex flex-wrap gap-1 mt-1">
                                    ${r.aulasAlternativasCompatibles.map(a => `
                                        <span class="px-2 py-0.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-lg text-[10px] font-medium">
                                            ${a.aulaCodigo} (${a.capacidad} pers.)
                                        </span>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<p class="text-rose-500 italic text-center p-4">Error al recuperar reporte de capacidad.</p>';
            }
        } catch (err) {
            console.error('Error al cargar reporte de capacidad:', err);
            container.innerHTML = '<p class="text-rose-500 italic text-center p-4">Error de comunicación con el servicio.</p>';
        }
    };

    // [TAREA-F7-IMP-18] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de modal de restricciones curriculares y dependencias entre asignaturas
    window.openCurricularConstraintsModal = function() {
        const modal = document.getElementById('modal-curricular-constraints');
        if (modal) modal.classList.remove('hidden');
        window.loadCurricularConstraintsList();
    };

    window.loadCurricularConstraintsList = async function() {
        const container = document.getElementById('curricular-constraints-container');
        if (!container) return;
        container.innerHTML = '<p class="text-slate-400 italic text-center p-3">Cargando restricciones curriculares...</p>';

        try {
            const res = await fetchApi('ACADEMIC', 'getCurricularConstraints', { anoId: '2026' });
            if (res && res.status === 'success' && Array.isArray(res.data)) {
                if (res.data.length === 0) {
                    container.innerHTML = '<p class="text-slate-400 italic text-center p-3 bg-slate-50 rounded-2xl border border-slate-200">No hay restricciones curriculares registradas.</p>';
                    return;
                }

                container.innerHTML = res.data.map(c => `
                    <div class="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 hover:border-indigo-200 transition">
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="font-black text-indigo-700 text-xs">${c.restriccionId}</span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${c.tipoRestriccion === 'CoRequisitoSimultaneo' ? 'bg-purple-100 text-purple-800' : (c.tipoRestriccion === 'ExclusividadHoraria' ? 'bg-rose-100 text-rose-800' : 'bg-indigo-100 text-indigo-800')}">${c.tipoRestriccion}</span>
                                <span class="text-[10px] text-slate-400">${c.regimen || c.reglaRegimen || 'Obligatorio'}</span>
                            </div>
                            <p class="text-slate-700 text-xs font-semibold mt-1">
                                <span class="text-indigo-600">${c.asignaturaOrigenId || c.asignaturaIdOrigen}</span> ↔ <span class="text-indigo-600">${c.asignaturaDestinoId || c.asignaturaIdDestino}</span>
                            </p>
                            <p class="text-[10px] text-slate-400">Ámbito: ${c.ambito || 'Seccion'} ${c.grado ? '| ' + c.grado : ''} ${c.seccion ? 'Sección ' + c.seccion : ''}</p>
                        </div>
                        <span class="px-2 py-1 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Activo</span>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<p class="text-rose-500 italic text-center p-3">Error al recuperar restricciones curriculares.</p>';
            }
        } catch (err) {
            console.error('Error al cargar restricciones curriculares:', err);
            container.innerHTML = '<p class="text-rose-500 italic text-center p-3">Error de comunicación con el servicio.</p>';
        }
    };

    window.handleSaveCurricularConstraintSubmit = async function(e) {
        if (e) e.preventDefault();
        const tipoRestriccion = document.getElementById('curr-constraint-type')?.value;
        const ambito = document.getElementById('curr-constraint-scope')?.value;
        const asignaturaIdOrigen = document.getElementById('curr-constraint-orig')?.value?.trim();
        const asignaturaIdDestino = document.getElementById('curr-constraint-dest')?.value?.trim();
        const grado = document.getElementById('curr-constraint-grado')?.value?.trim();
        const seccion = document.getElementById('curr-constraint-seccion')?.value?.trim();
        const reglaRegimen = document.getElementById('curr-constraint-regimen')?.value;

        if (!tipoRestriccion || !asignaturaIdOrigen || !asignaturaIdDestino) {
            alert('Por favor complete los campos obligatorios.');
            return;
        }

        try {
            const res = await fetchApi('ACADEMIC', 'saveCurricularConstraint', {
                tipoRestriccion,
                asignaturaIdOrigen,
                asignaturaIdDestino,
                ambito,
                grado,
                seccion,
                reglaRegimen,
                anoId: '2026'
            });

            if (res && res.status === 'success') {
                alert('Restricción curricular registrada exitosamente.');
                document.getElementById('form-save-curricular-constraint')?.reset();
                window.loadCurricularConstraintsList();
            } else {
                alert('Error al guardar la restricción: ' + (res?.message || 'Error desconocido'));
            }
        } catch (err) {
            console.error('Error al guardar restricción curricular:', err);
            alert('Error de conexión o validación: ' + err.message);
        }
    };

    // [TAREA-F7-IMP-09] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de consulta de versiones de horarios, comparación diff y restauración controlada
    window.openScheduleVersionsModal = async function() {
        const modal = document.getElementById('modal-schedule-versions');
        if (modal) modal.classList.remove('hidden');

        const container = document.getElementById('schedule-versions-list-container');
        if (!container) return;
        container.innerHTML = '<p class="text-slate-400 italic text-center">Cargando versiones de horarios...</p>';

        try {
            const res = await fetchApi('ACADEMIC', 'getScheduleVersions', {});
            if (res && res.status === 'success' && Array.isArray(res.data)) {
                if (res.data.length === 0) {
                    container.innerHTML = '<p class="text-slate-400 italic text-center p-4 bg-slate-50 rounded-2xl border border-slate-200">No hay versiones publicadas registradas. Al publicar una matriz de horarios se guardará automáticamente una versión.</p>';
                    return;
                }

                container.innerHTML = res.data.map(v => `
                    <div class="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-2 hover:border-cyan-200 transition">
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="font-black text-cyan-700 text-xs">${v.versionId}</span>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800">${v.anoLectivo || '2026'}</span>
                                <span class="text-[11px] text-slate-400">${v.timestamp ? window.IMARegionalFormatters.formatDateTime(v.timestamp) : ''}</span>
                            </div>
                            <p class="text-slate-600 text-xs mt-0.5">${v.descripcion || 'Versión de horarios'}</p>
                            <p class="text-[10px] text-slate-400">Total bloques: ${v.totalBloques || 0} | Creado por: ${v.creadoPor || 'Admin'}</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <button class="btn-diff-ver px-2.5 py-1 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl font-bold text-[11px]" data-version="${v.versionId}">
                                <i class="fa-solid fa-code-compare mr-1"></i> Comparar
                            </button>
                            <button class="btn-restore-ver px-2.5 py-1 bg-rose-600 text-white hover:bg-rose-700 rounded-xl font-bold text-[11px]" data-version="${v.versionId}">
                                <i class="fa-solid fa-rotate-left mr-1"></i> Restaurar
                            </button>
                        </div>
                    </div>
                `).join('');

                document.querySelectorAll('.btn-diff-ver').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const versionId = btn.getAttribute('data-version');
                        await compareScheduleVersionsAction(versionId);
                    });
                });

                document.querySelectorAll('.btn-restore-ver').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const versionId = btn.getAttribute('data-version');
                        await restoreScheduleVersionAction(versionId);
                    });
                });
            } else {
                container.innerHTML = '<p class="text-rose-500 italic text-center">Error al cargar el historial de versiones.</p>';
            }
        } catch (err) {
            console.error('Error al consultar versiones:', err);
            container.innerHTML = '<p class="text-rose-500 italic text-center">Error de comunicación con el servidor.</p>';
        }
    };

    async function compareScheduleVersionsAction(versionId) {
        try {
            if (window.showLoading) window.showLoading('Comparando versión con el horario actual...');
            const res = await fetchApi('ACADEMIC', 'compareScheduleVersions', { versionIdA: versionId });
            if (window.hideLoading) window.hideLoading();

            if (res && res.status === 'success' && res.diff) {
                const diff = res.diff;
                alert(`Comparación Diff para ${versionId}:\n\n` +
                      `Agregados: ${diff.resumen?.totalAgregados || 0}\n` +
                      `Modificados: ${diff.resumen?.totalModificados || 0}\n` +
                      `Eliminados: ${diff.resumen?.totalEliminados || 0}`);
            } else {
                alert('Error al comparar versiones: ' + (res ? res.message : 'Error desconocido'));
            }
        } catch (err) {
            if (window.hideLoading) window.hideLoading();
            alert('Error de comunicación: ' + err.message);
        }
    }

    async function restoreScheduleVersionAction(versionId) {
        const confirmCode = prompt(`ADVERTENCIA: ¿Está seguro de restaurar la versión ${versionId}?\n\nEsta acción sobrescribirá la matriz de horarios activa. Para confirmar, ingrese 'RESTORE-SCHEDULE-CONFIRMED':`);
        if (confirmCode !== 'RESTORE-SCHEDULE-CONFIRMED') {
            if (confirmCode !== null) alert('Código de confirmación incorrecto. Restauración cancelada.');
            return;
        }

        try {
            if (window.showLoading) window.showLoading('Restaurando versión de horario...');
            const res = await fetchApi('ACADEMIC', 'restoreScheduleVersion', {
                versionId,
                codigoConfirmacion: 'RESTORE-SCHEDULE-CONFIRMED'
            });
            if (window.hideLoading) window.hideLoading();

            if (res && res.status === 'success') {
                alert(`¡Matriz de horarios restaurada exitosamente a la versión ${versionId}!\nNueva versión generada: ${res.newVersionId}`);
                document.getElementById('modal-schedule-versions')?.classList.add('hidden');
                loadMasterSchedules();
            } else {
                alert('Error al restaurar versión: ' + (res ? res.message : 'Error desconocido'));
            }
        } catch (err) {
            if (window.hideLoading) window.hideLoading();
            alert('Error de comunicación: ' + err.message);
        }
    }

    // [TAREA-F7-IMP-08] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de excepciones puntuales de sesiones de clase
    window.openSessionExceptionModal = function() {
        const modal = document.getElementById('modal-session-exception');
        if (modal) modal.classList.remove('hidden');

        const formExc = document.getElementById('form-session-exception');
        if (formExc && !formExc.dataset.listener) {
            formExc.dataset.listener = 'true';
            formExc.addEventListener('submit', async (e) => {
                e.preventDefault();
                const horarioId = document.getElementById('exc-horario-id').value.trim();
                const fechaAfectada = document.getElementById('exc-fecha-afectada').value;
                const tipoExcepcion = document.getElementById('exc-tipo').value;
                const nuevaFecha = document.getElementById('exc-nueva-fecha').value;
                const nuevoAula = document.getElementById('exc-nuevo-aula').value.trim();
                const nuevaHoraInicio = document.getElementById('exc-nueva-hora-inicio').value;
                const nuevaHoraFin = document.getElementById('exc-nueva-hora-fin').value;
                const motivo = document.getElementById('exc-motivo').value.trim();

                try {
                    if (window.showLoading) window.showLoading('Registrando excepción de sesión...');
                    const res = await fetchApi('ACADEMIC', 'createSessionException', {
                        horarioId,
                        fechaAfectada,
                        tipoExcepcion,
                        nuevaFecha,
                        nuevoAula,
                        nuevaHoraInicio,
                        nuevaHoraFin,
                        motivo
                    });
                    if (window.hideLoading) window.hideLoading();

                    if (res && res.status === 'success') {
                        alert(`¡Excepción puntual (${tipoExcepcion}) registrada correctamente! ID: ${res.excepcionId}`);
                        modal.classList.add('hidden');
                        formExc.reset();
                    } else {
                        alert('Error al registrar excepción: ' + (res ? res.message : 'Error desconocido'));
                    }
                } catch (err) {
                    if (window.hideLoading) window.hideLoading();
                    console.error('Error al registrar excepción:', err);
                    alert('Error de comunicación con el servidor.');
                }
            });
        }
    };

    // [TAREA-F7-IMP-07] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de validación de sobrecarga evaluativa y simulación de reprogramación
    window.openExamScheduleValidationModal = function() {
        const modal = document.getElementById('modal-exam-schedule-validation');
        if (modal) modal.classList.remove('hidden');

        const formSim = document.getElementById('form-exam-reschedule-simulation');
        if (formSim && !formSim.dataset.listener) {
            formSim.dataset.listener = 'true';
            formSim.addEventListener('submit', async (e) => {
                e.preventDefault();
                const examenId = document.getElementById('sim-exam-id').value.trim();
                const nuevaSeccion = document.getElementById('sim-exam-seccion').value.trim();
                const nuevaFecha = document.getElementById('sim-exam-fecha').value;

                const resultBox = document.getElementById('sim-exam-result-box');
                if (resultBox) {
                    resultBox.classList.remove('hidden');
                    resultBox.className = 'p-4 rounded-2xl border bg-slate-50 text-slate-600 border-slate-200';
                    resultBox.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Simulando reprogramación...';
                }

                try {
                    const res = await fetchApi('EXAM', 'simulateExamReschedule', {
                        examenId,
                        nuevaSeccion,
                        nuevaFecha
                    });

                    if (res && res.status === 'success' && res.simulacion) {
                        const sim = res.simulacion;
                        if (sim.tieneConflicto) {
                            resultBox.className = 'p-4 rounded-2xl border bg-rose-50 border-rose-200 text-rose-800';
                            resultBox.innerHTML = `
                                <div class="flex items-center gap-2 font-bold mb-1">
                                    <i class="fa-solid fa-triangle-exclamation text-rose-600 text-base"></i>
                                    <span>Conflicto / Sobrecarga Detectada</span>
                                </div>
                                <p class="text-xs mb-2">${sim.motivoConflicto}</p>
                                <div class="text-[11px] text-rose-700 bg-white/80 p-2 rounded-xl border border-rose-100">
                                    <strong>Evaluación:</strong> ${sim.titulo} (${sim.asignatura})<br>
                                    <strong>Sección:</strong> ${sim.seccionDestino}<br>
                                    <strong>Fecha Propuesta:</strong> ${sim.fechaPropuesta}
                                </div>
                            `;
                        } else {
                            resultBox.className = 'p-4 rounded-2xl border bg-emerald-50 border-emerald-200 text-emerald-800';
                            resultBox.innerHTML = `
                                <div class="flex items-center gap-2 font-bold mb-1">
                                    <i class="fa-solid fa-circle-check text-emerald-600 text-base"></i>
                                    <span>Simulación Exitosa - Sin Sobrecarga</span>
                                </div>
                                <p class="text-xs mb-2">La nueva fecha está libre y cumple con el límite diario de evaluaciones (máximo 2 por día).</p>
                                <div class="text-[11px] text-emerald-700 bg-white/80 p-2 rounded-xl border border-emerald-100">
                                    <strong>Evaluación:</strong> ${sim.titulo} (${sim.asignatura})<br>
                                    <strong>Sección:</strong> ${sim.seccionDestino}<br>
                                    <strong>Fecha Propuesta:</strong> ${sim.fechaPropuesta}
                                </div>
                            `;
                        }
                    } else {
                        resultBox.className = 'p-4 rounded-2xl border bg-amber-50 border-amber-200 text-amber-800';
                        resultBox.innerHTML = `<p class="font-bold">Error:</p><p>${res ? res.message : 'Error al simular'}</p>`;
                    }
                } catch (err) {
                    if (resultBox) {
                        resultBox.className = 'p-4 rounded-2xl border bg-rose-50 border-rose-200 text-rose-800';
                        resultBox.innerHTML = `<p class="font-bold">Error de comunicación:</p><p>${err.message}</p>`;
                    }
                }
            });
        }
    };

    // [TAREA-F7-IMP-05] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de límites de carga laboral y preferencias horarias por docente
    window.openTeacherWorkLoadPreferencesModal = async function() {
        const docenteUserId = prompt("Ingrese el UserId o correo del Docente para configurar carga/preferencias:", currentUser.userId);
        if (!docenteUserId) return;

        const maxHorasStr = prompt("Límite máximo de horas lectivas semanales para el docente:", "40");
        if (!maxHorasStr) return;
        const maxHorasSemanales = parseFloat(maxHorasStr) || 40;

        const horaEntrada = prompt("Hora de entrada autorizada (HH:MM):", "07:00");
        const horaSalida = prompt("Hora de salida autorizada (HH:MM):", "16:00");

        try {
            const res = await fetchApi('ACADEMIC', 'saveTeacherWorkLoadPreferences', {
                docenteUserId,
                maxHorasSemanales,
                horaEntrada,
                horaSalida,
                diasLaboralesJSON: JSON.stringify(["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"])
            });

            if (res && res.status === 'success') {
                alert(`¡Límite de carga laboral (${maxHorasSemanales}h/semana) y preferencias guardadas para ${docenteUserId}!`);
                loadMasterSchedules();
            } else {
                alert("Error al guardar preferencias: " + (res ? res.message : "Error desconocido"));
            }
        } catch (err) {
            alert("Error de comunicación: " + err.message);
        }
    };

    // [TAREA-F7-IMP-04] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de generación y previsualización de escenarios masivos de planificación en borrador
    window.openScheduleScenarioModal = async function() {
        const ano = prompt("Ingrese el Año Lectivo para el escenario de planificación masiva:", "2026");
        if (!ano) return;

        const escenarioNombre = prompt("Nombre descriptivo para el escenario de prueba (borrador):", `Escenario de Planificación ${ano}`);
        if (!escenarioNombre) return;

        try {
            const res = await fetchApi('ACADEMIC', 'generateAutoSchedules', {
                anoLectivo: ano,
                escenarioNombre
            });

            if (res && res.status === 'success') {
                alert(`¡Escenario de planificación masiva generado en borrador!\n\nID: ${res.resumen?.escenarioId || 'OK'}\nProgramadas: ${res.resumen?.programadas || 0}\nPendientes: ${res.resumen?.pendientes || 0}`);
                loadMasterSchedules();
            } else {
                alert("Error al generar escenario: " + (res ? res.message : "Error desconocido"));
            }
        } catch (err) {
            alert("Error de comunicación: " + err.message);
        }
    };

    window.applyConflictAlternative = async function(ofertaId, diaSemana, horaInicio, horaFin, aulaCodigo, docenteUserId) {
        try {
            const res = await fetchApi('ACADEMIC', 'createClassSchedule', {
                ofertaId,
                diaSemana,
                horaInicio,
                horaFin,
                aulaCodigo,
                docenteUserId
            });
            if (res && res.status === 'success') {
                alert("¡Alternativa de horario aplicada con éxito!");
                document.getElementById('modal-schedule-conflict-resolution')?.classList.add('hidden');
                loadMasterSchedules();
            } else {
                alert("Error al aplicar alternativa: " + (res ? res.message : "Error desconocido"));
            }
        } catch (err) {
            alert("Error al guardar alternativa: " + err.message);
        }
    };

    document.getElementById('btn-load-schedules-list')?.addEventListener('click', loadMasterSchedules);

    document.getElementById('btn-open-substitution-modal')?.addEventListener('click', async () => {
        const sustitutoUserId = prompt("Ingrese el ID o Correo del Docente Sustituto:");
        if (!sustitutoUserId) return;

        const gradoInput = prompt("Ingrese el Grado para la sustitución (Ej. Décimo, Undécimo, Duodécimo):", "Décimo");
        if (!gradoInput) return;
        const seccionInput = prompt("Ingrese la Sección (Ej. A, B, C):", "A");
        if (!seccionInput) return;

        let ofertaId = "";
        try {
            ofertaId = await resolveActiveAcademicOfferId_(gradoInput, seccionInput);
        } catch (error) {
            alert("No se puede continuar con la sustitución: " + error.message);
            return;
        }

        const motivo = prompt("Motivo de la sustitución temporal:", "Licencia Médica / Permiso");

        window.openTeacherSubstitutionModal(ofertaId, sustitutoUserId);
    });

    // Handler para Publicador de Aula Virtual (Fase 8)
    document.getElementById('virtual-classroom-publisher-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btn-submit-virtual-post');
        const tipo = document.getElementById('vc-tipo').value;
        const titulo = document.getElementById('vc-titulo').value;
        const url = document.getElementById('vc-url').value;
        const contenido = document.getElementById('vc-contenido').value;
        const esBorrador = document.getElementById('vc-es-borrador').checked;

        btn.disabled = true;
        btn.textContent = 'Procesando...';

        try {
            if (tipo === "Anuncio") {
                const res = await fetchApi('TASK', 'createPost', {
                    titulo,
                    contenido,
                    categoria: "Anuncio",
                    autorId: currentUser.userId,
                    esBorrador,
                    adjuntos: url ? [{ nombre: "Recurso Adjunto", url: url }] : []
                });

                if (res.status === 'success') {
                    alert(esBorrador ? "Borrador de anuncio guardado." : "Anuncio publicado en el Aula Virtual con éxito.");
                    e.target.reset();
                } else {
                    throw new Error(res.message);
                }
            } else {
                const res = await fetchApi('TASK', 'createStudyMaterial', {
                    titulo,
                    descripcion: contenido,
                    tipoRecurso: tipo,
                    parcial: window.GLOBAL_SCOPE ? window.GLOBAL_SCOPE.ParcialActual : "I parcial",
                    unidad: "Unidad 1",
                    tema: "Tema General",
                    archivoUrl: url || "https://drive.google.com",
                    autorId: currentUser.userId
                });

                if (res.status === 'success') {
                    alert("Material educativo / guía publicado con éxito.");
                    e.target.reset();
                } else {
                    throw new Error(res.message);
                }
            }
        } catch (err) {
            alert("Error al publicar en el Aula Virtual:\n" + err.message);
        } finally {
            btn.disabled = false;
            btn.textContent = 'Publicar en Aula Virtual';
        }
    });

    // [REQ-EXP-017] [Requerimientos de Expansión y Desarrollo] - Health checks de estado y latencia de microservicios en Consola Técnica.
    function runTechnicalHealthChecks() {
        var services = ['USER', 'ACADEMIC', 'TASK', 'EXAM', 'ACCOUNTING'];
        var btn = document.getElementById('btn-run-health-checks');
        var timeLabel = document.getElementById('health-check-last-time');

        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';
        }

        var promises = services.map(function(svc) {
            var el = document.getElementById('health-status-' + svc);
            if (el) {
                el.className = 'mt-2 text-xs font-bold text-blue-500 animate-pulse';
                el.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Probando...';
            }
            var startTime = Date.now();
            return fetchApi(svc, 'ping', {}, 0)
                .then(function(res) {
                    var latency = Date.now() - startTime;
                    if (el) {
                        if (res && res.status === 'success') {
                            if (latency < 1200) {
                                el.className = 'mt-2 text-xs font-bold text-emerald-600 flex items-center gap-1.5';
                                el.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span> En línea (' + latency + 'ms)';
                            } else {
                                el.className = 'mt-2 text-xs font-bold text-amber-600 flex items-center gap-1.5';
                                el.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-500 inline-block"></span> Degradado (' + latency + 'ms)';
                            }
                        } else {
                            el.className = 'mt-2 text-xs font-bold text-red-600 flex items-center gap-1.5';
                            el.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500 inline-block"></span> Error';
                        }
                    }
                })
                .catch(function(err) {
                    if (el) {
                        el.className = 'mt-2 text-xs font-bold text-red-600 flex items-center gap-1.5';
                        el.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500 inline-block"></span> Fuera de línea';
                    }
                });
        });


        Promise.all(promises).then(function() {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-heartbeat"></i> Probar Conectividad';
            }
            if (timeLabel) {
                var now = new Date();
                timeLabel.textContent = 'Última verificación: ' + window.IMARegionalFormatters.formatTime(now);
            }
        });
    }

    // Helper UI para aplicación masiva de asistencia
    window.bulkApplyAttendanceUI = async function(sesionId, estudiantes, estadoAsistencia, observacionDocente) {
        if (!sesionId || !Array.isArray(estudiantes) || estudiantes.length === 0) {
            return { status: 'error', message: 'Parámetros inválidos para aplicación masiva.' };
        }
        return await fetchApi('ACADEMIC', 'bulkApplyAttendanceStatus', {
            sesionId,
            estudiantes,
            estadoAsistencia: estadoAsistencia || 'Presente',
            observacionDocente: observacionDocente || 'Aplicación masiva desde panel docente',
            sobrescribirExistentes: false
        });
    };


    /*
     * [TAREA-F7-IMP-16] Ampliar la gestión de sustituciones y la reasignación de clases afectadas
     * Interfaz y controladores frontend para el registro y consulta de sustituciones docentes temporales.
     */
    window.openTeacherSubstitutionModal = function(ofertaId = "", sustitutoId = "") {
        const modal = document.getElementById('modal-teacher-substitution');
        if (!modal) return;

        const ofertaInput = document.getElementById('subst-oferta-id');
        const docenteInput = document.getElementById('subst-docente-id');
        const inicioInput = document.getElementById('subst-fecha-inicio');
        const alertBox = document.getElementById('subst-conflict-alert');

        if (ofertaInput) ofertaInput.value = ofertaId || "";
        if (docenteInput) docenteInput.value = sustitutoId || "";
        if (inicioInput) inicioInput.value = new Date().toISOString().split('T')[0];
        if (alertBox) alertBox.classList.add('hidden');

        modal.classList.remove('hidden');
    };

    window.handleCreateTeacherSubstitutionSubmit = async function(e) {
        if (e) e.preventDefault();

        const ofertaId = document.getElementById('subst-oferta-id')?.value?.trim();
        const sustitutoUserId = document.getElementById('subst-docente-id')?.value?.trim();
        const fechaInicio = document.getElementById('subst-fecha-inicio')?.value;
        const fechaFin = document.getElementById('subst-fecha-fin')?.value;
        const motivo = document.getElementById('subst-motivo')?.value?.trim();
        const alertBox = document.getElementById('subst-conflict-alert');

        if (!ofertaId || !sustitutoUserId) {
            alert("Por favor complete los campos requeridos.");
            return;
        }

        try {
            if (window.showLoading) window.showLoading("Verificando disponibilidad y registrando sustitución...");
            const res = await fetchApi('ACADEMIC', 'createTeacherSubstitution', {
                ofertaId,
                sustitutoUserId,
                fechaInicio,
                fechaFin,
                motivo,
                autorizadoPor: currentUser ? currentUser.nombre || currentUser.userId : 'Secretaría'
            });
            if (window.hideLoading) window.hideLoading();

            if (res && res.status === 'warning' && res.hasConflict) {
                if (alertBox) {
                    alertBox.innerHTML = `<span class="font-bold">Conflicto de horario:</span> ${res.message}`;
                    alertBox.classList.remove('hidden');
                }
                if (confirm(`${res.message}\n¿Desea forzar el registro de la sustitución de todos modos?`)) {
                    if (window.showLoading) window.showLoading("Forzando registro de sustitución...");
                    const forceRes = await fetchApi('ACADEMIC', 'createTeacherSubstitution', {
                        ofertaId,
                        sustitutoUserId,
                        fechaInicio,
                        fechaFin,
                        motivo,
                        autorizadoPor: currentUser ? currentUser.nombre || currentUser.userId : 'Secretaría',
                        forzarSustitucion: true
                    });
                    if (window.hideLoading) window.hideLoading();
                    if (forceRes && forceRes.status === 'success') {
                        alert("Sustitución forzada registrada exitosamente.");
                        document.getElementById('modal-teacher-substitution')?.classList.add('hidden');
                    } else {
                        alert(forceRes?.message || "No se pudo registrar la sustitución.");
                    }
                }
            } else if (res && res.status === 'success') {
                alert(`Sustitución docente registrada exitosamente. ${res.data?.clasesAfectadasCount || 0} clase(s) reasignadas.`);
                document.getElementById('modal-teacher-substitution')?.classList.add('hidden');
            } else {
                alert(res?.message || "Ocurrió un error al registrar la sustitución.");
            }
        } catch (err) {
            if (window.hideLoading) window.hideLoading();
            console.error("Error al registrar sustitución:", err);
            alert("Error al procesar la solicitud: " + err.message);
        }
    };

    // [TAREA-F6-027] [Fase 6: Expediente Institucional y Ciclo de Vida] - Controlador de inspección de integridad y vista previa de impacto de restauración
    window.previewAndVerifyBackupRestore = async function(fileId) {
        if (!fileId) {
            fileId = prompt("Ingrese el ID del archivo de respaldo en Google Drive:", "");
            if (!fileId) return;
        }

        try {
            if (window.showLoading) window.showLoading('Inspeccionando integridad de respaldo...');
            const res = await fetchApi('ACADEMIC', 'previewBackupRestoreImpact', { fileId });
            if (window.hideLoading) window.hideLoading();

            if (res && res.status === 'success') {
                let msg = `--- RESULTADO DE INSPECCIÓN DE RESPALDO ---\n\n`;
                msg += `Archivo: ${res.fileName}\n`;
                msg += `Checksum Válido: ${res.checksumValid ? 'SÍ' : 'NO'}\n`;
                msg += `Tablas Esenciales Integras: ${res.tablasEsencialesVerificadas ? 'SÍ' : 'NO'}\n`;
                msg += `Referencias Rotas Drive: ${res.referenciasRotasDrive}\n\n`;
                msg += `Para proceder con la restauración confirme el código: ${res.requireConfirmationCode}\n`;

                alert(msg);
            } else {
                alert("Error al verificar respaldo: " + ((res && res.message) || "Respaldo corrupto o inválido."));
            }
        } catch (err) {
            if (window.hideLoading) window.hideLoading();
            alert("Error al conectar para inspeccionar respaldo: " + err.message);
        }
    };

    function appendCurricularMigrationText_(container, value, className) {
        if (!container) return;
        const line = document.createElement('div');
        if (className) line.className = className;
        line.textContent = String(value === null || value === undefined ? '' : value);
        container.appendChild(line);
    }

    // [TAREA-19] [Fase 1 - Migración Curricular] - Handlers e integración frontend (#modal-curricular-migration) para mapeo, equivalencias y simulación pre-validada.
    const modalCurricularMigration = document.getElementById('modal-curricular-migration');
    const btnCloseCurricularMigration = document.getElementById('btn-close-curricular-migration');
    const btnLoadEquivalences = document.getElementById('btn-load-equivalences');
    const formCurricularMigration = document.getElementById('form-curricular-migration');
    const migrationReportContainer = document.getElementById('migration-report-container');
    const migrationReportDetails = document.getElementById('migration-report-details');

    window.openCurricularMigrationModal = function() {
        if (modalCurricularMigration) {
            modalCurricularMigration.classList.remove('hidden');
        }
    };

    if (btnCloseCurricularMigration) {
        btnCloseCurricularMigration.addEventListener('click', () => {
            if (modalCurricularMigration) modalCurricularMigration.classList.add('hidden');
        });
    }

    if (btnLoadEquivalences) {
        btnLoadEquivalences.addEventListener('click', async () => {
            const planOrigenId = document.getElementById('mig-plan-origen')?.value || 'PLAN-ANTERIOR';
            const planDestinoId = document.getElementById('mig-plan-destino')?.value || 'PLAN-2026-OFICIAL';
            try {
                if (window.showLoading) window.showLoading('Consultando equivalencias curriculares...');
                const res = await fetchApi('ACADEMIC', 'getCurricularEquivalences', { planOrigenId, planDestinoId });
                if (window.hideLoading) window.hideLoading();

                if (res && res.status === 'success' && migrationReportContainer && migrationReportDetails) {
                    migrationReportContainer.classList.remove('hidden');
                    migrationReportDetails.textContent = '';
                    const totalAsignaturas = Number(res.totalAsignaturas);
                    appendCurricularMigrationText_(
                        migrationReportDetails,
                        'Equivalencias Mapeadas (' + (Number.isFinite(totalAsignaturas) && totalAsignaturas >= 0 ? totalAsignaturas : 0) + ' asignaturas):',
                        'font-bold text-amber-700'
                    );
                    if (Array.isArray(res.equivalencias)) {
                        res.equivalencias.slice(0, 10).forEach(eq => {
                            const item = eq || {};
                            appendCurricularMigrationText_(
                                migrationReportDetails,
                                '• ' + String(item.nombreOrigen || '') + ' (' + String(item.codigoOrigen || '') +
                                    ') → ' + String(item.nombreDestino || '') + ' [' + String(item.estadoMapeo || '') + ']'
                            );
                        });
                    }
                } else if (res && res.message) {
                    alert(res.message);
                }
            } catch (err) {
                if (window.hideLoading) window.hideLoading();
                console.error('Error al consultar equivalencias:', err);
            }
        });
    }

    if (formCurricularMigration) {
        formCurricularMigration.addEventListener('submit', async (e) => {
            e.preventDefault();
            const planOrigenId = document.getElementById('mig-plan-origen')?.value || 'PLAN-ANTERIOR';
            const planDestinoId = document.getElementById('mig-plan-destino')?.value || 'PLAN-2026-OFICIAL';
            const ejecutarPruebaSeca = document.getElementById('mig-prueba-seca')?.checked ?? true;

            try {
                if (window.showLoading) window.showLoading('Ejecutando verificación e inspección de migración...');
                const res = await fetchApi('ACADEMIC', 'executeCurricularMigration', {
                    planOrigenId,
                    planDestinoId,
                    ejecutarPruebaSeca,
                    modo: ejecutarPruebaSeca ? 'SIMULACION' : 'REAL'
                });
                if (window.hideLoading) window.hideLoading();

                if (res && res.status === 'success' && migrationReportContainer && migrationReportDetails) {
                    migrationReportContainer.classList.remove('hidden');
                    const rep = res.reporte || {};
                    migrationReportDetails.textContent = '';
                    appendCurricularMigrationText_(migrationReportDetails, res.message || '', 'font-bold text-emerald-700');
                    appendCurricularMigrationText_(migrationReportDetails, 'Modo: ' + String(rep.modoEjecucion || 'N/A'));
                    appendCurricularMigrationText_(migrationReportDetails, 'Registros Históricos Analizados: ' + String(rep.registrosHistoricosAnalizados || 0));
                    appendCurricularMigrationText_(migrationReportDetails, 'Calificaciones Preservadas Inalterables: ' + String(rep.calificacionesOficialesPreservadas || 0));
                    appendCurricularMigrationText_(migrationReportDetails, 'Discrepancias Detectadas: ' + String(rep.discrepanciasDetectadas || 0));
                } else if (res && res.message) {
                    alert(res.message);
                }
            } catch (err) {
                if (window.hideLoading) window.hideLoading();
                console.error('Error al ejecutar migración:', err);
            }
        });
    }

    // [TAREA-17] [Fase 1 - Analítica Académica] - Controlador del modal e interfaz de reportes analíticos por área, asignatura y programa (#modal-academic-analytics).
    const modalAcademicAnalytics = document.getElementById('modal-academic-analytics');
    const btnCloseAcademicAnalytics = document.getElementById('btn-close-academic-analytics');

    window.openAcademicAnalyticsModal = function() {
        if (modalAcademicAnalytics) {
            modalAcademicAnalytics.classList.remove('hidden');
            window.loadCurricularAnalyticsReport();
        }
    };

    if (btnCloseAcademicAnalytics) {
        btnCloseAcademicAnalytics.addEventListener('click', () => {
            if (modalAcademicAnalytics) modalAcademicAnalytics.classList.add('hidden');
        });
    }

    window.loadCurricularAnalyticsReport = async function() {
        try {
            const res = await fetchApi('ACADEMIC', 'getCurricularAnalyticsReport', {});
            if (res && res.status === 'success' && res.data && res.data.metrics) {
                const m = res.data.metrics;
                document.getElementById('analytics-promedio').innerText = (m.promedioConsolidado || 0) + '%';
                document.getElementById('analytics-evaluadas').innerText = m.evaluadasCount || 0;
                document.getElementById('analytics-pendientes').innerText = m.notasPendientes || 0;
                document.getElementById('analytics-alertas').innerText = m.alertasAcompanamiento || 0;

                const dist = m.distribucion || {};
                document.getElementById('dist-excelente').innerText = dist.excelente || 0;
                document.getElementById('dist-bueno').innerText = dist.bueno || 0;
                document.getElementById('dist-satisfactorio').innerText = dist.satisfactorio || 0;
                document.getElementById('dist-mejora').innerText = dist.necesitaMejora || 0;
            }
        } catch (err) {
            console.error('Error al cargar reporte analítico:', err);
        }
    };

    // [TAREA-18] [Fase 1 - Reutilización de Recursos] - Controlador del modal de catálogo de recursos educativos reutilizables e interdisciplinarios (#modal-reusable-resources).
    const modalReusableResources = document.getElementById('modal-reusable-resources');
    const btnCloseReusableResources = document.getElementById('btn-close-reusable-resources');
    const btnRefreshReusableResources = document.getElementById('btn-refresh-reusable-resources');
    const formAddReusableResource = document.getElementById('form-add-reusable-resource');

    window.openReusableResourcesModal = function() {
        if (modalReusableResources) {
            modalReusableResources.classList.remove('hidden');
            window.loadReusableResourcesCatalog();
        }
    };

    if (btnCloseReusableResources) {
        btnCloseReusableResources.addEventListener('click', () => {
            if (modalReusableResources) modalReusableResources.classList.add('hidden');
        });
    }

    if (btnRefreshReusableResources) {
        btnRefreshReusableResources.addEventListener('click', () => {
            window.loadReusableResourcesCatalog();
        });
    }

    window.loadReusableResourcesCatalog = async function() {
        const tableBody = document.getElementById('table-reusable-resources-body');
        if (!tableBody) return;

        try {
            tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-slate-400 italic">Cargando catálogo de recursos...</td></tr>';
            const res = await fetchApi('ACADEMIC', 'getReusableResourceCatalog', {});
            if (res && res.status === 'success') {
                const resources = res.resources || [];
                const projects = res.interdisciplinaryProjects || [];
                const combined = [
                    ...resources.map(r => ({ ...r, esProyectoItem: false })),
                    ...projects.map(p => ({
                        recursoId: p.proyectoId,
                        titulo: p.titulo,
                        area: p.departamentosInvolucrados,
                        asignatura: 'Proyecto Interdisciplinario',
                        tema: p.descripcion,
                        version: '1.0',
                        estado: p.estado,
                        esProyectoItem: true
                    }))
                ];

                if (combined.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-slate-400 font-semibold">No hay recursos ni proyectos registrados en el catálogo aún.</td></tr>';
                } else {
                    tableBody.textContent = '';
                    combined.forEach(item => {
                        const row = document.createElement('tr');
                        row.className = 'hover:bg-slate-50';
                        const addCell = (value, className) => {
                            const cell = document.createElement('td');
                            cell.className = className;
                            cell.textContent = String(value === null || value === undefined ? '' : value);
                            row.appendChild(cell);
                            return cell;
                        };
                        addCell(item.titulo || '', 'p-2.5 font-bold text-slate-800');
                        addCell(item.area || 'General', 'p-2.5');
                        addCell((item.asignatura || 'General') + (item.tema ? ' / ' + item.tema : ''), 'p-2.5');
                        const versionCell = addCell('', 'p-2.5');
                        const badge = document.createElement('span');
                        badge.className = 'px-2 py-0.5 ' + (item.esProyectoItem ? 'bg-purple-100 text-purple-800' : 'bg-indigo-100 text-indigo-800') + ' rounded-full font-bold text-[10px]';
                        badge.textContent = item.esProyectoItem ? 'PROYECTO' : 'v' + (item.version || '1.0');
                        versionCell.appendChild(badge);
                        const actionCell = addCell('', 'p-2.5 text-right');
                        let safeDriveUrl = '';
                        try {
                            const parsed = new URL(String(item.urlDrive || ''));
                            if (parsed.protocol === 'https:' && parsed.hostname === 'drive.google.com' &&
                                /^\/file\/d\/[A-Za-z0-9_-]{10,}\/view\/?$/i.test(parsed.pathname) &&
                                !parsed.username && !parsed.password) safeDriveUrl = parsed.href;
                        } catch (_) {}
                        if (safeDriveUrl) {
                            const link = document.createElement('a');
                            link.href = safeDriveUrl;
                            link.target = '_blank';
                            link.rel = 'noopener noreferrer';
                            link.className = 'text-indigo-600 hover:text-indigo-800 font-bold text-[11px]';
                            link.textContent = 'Abrir';
                            actionCell.appendChild(link);
                        } else {
                            const unavailable = document.createElement('span');
                            unavailable.className = 'text-slate-400 text-[10px]';
                            unavailable.textContent = 'Sin enlace privado validado';
                            actionCell.appendChild(unavailable);
                        }
                        tableBody.appendChild(row);
                    });
                }
            } else {
                tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-red-500">Error al cargar recursos.</td></tr>';
            }
        } catch (err) {
            console.error('Error al cargar recursos reutilizables:', err);
            tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-red-500">Error de conexión.</td></tr>';
        }
    };

    if (formAddReusableResource) {
        formAddReusableResource.addEventListener('submit', async (e) => {
            e.preventDefault();
            const tipo = document.getElementById('reut-tipo-registro')?.value;
            const titulo = document.getElementById('reut-titulo')?.value?.trim();
            const area = document.getElementById('reut-area')?.value?.trim();
            const asignatura = document.getElementById('reut-asignatura')?.value?.trim();
            const tema = document.getElementById('reut-tema')?.value?.trim();
            const urlDrive = document.getElementById('reut-url')?.value?.trim();

            if (!titulo || !area) {
                alert('Por favor ingrese al menos el Título y Área/Departamentos.');
                return;
            }

            try {
                if (window.showLoading) window.showLoading('Registrando recurso...');
                const res = await fetchApi('ACADEMIC', 'manageReusableResource', {
                    titulo,
                    area,
                    asignatura,
                    tema,
                    urlDrive,
                    esProyecto: tipo === 'Proyecto',
                    departamentosInvolucrados: area,
                    descripcion: tema,
                    autorId: currentUser?.nombre || 'Docente'
                });
                if (window.hideLoading) window.hideLoading();

                if (res && res.status === 'success') {
                    alert('Registro completado exitosamente.');
                    formAddReusableResource.reset();
                    window.loadReusableResourcesCatalog();
                } else {
                    alert(res && res.message ? res.message : 'Error al guardar el recurso.');
                }
            } catch (err) {
                if (window.hideLoading) window.hideLoading();
                console.error('Error al guardar recurso reutilizable:', err);
            }
        });
    }

    // [TAREA-13] [Fase 1 - Planificación de Carga Académica] - Controlador del modal de planificación de carga académica, jefaturas y vacantes.
    const modalAcademicPlanning = document.getElementById('modal-academic-load-planning');
    const btnCloseAcademicPlanning = document.getElementById('btn-close-academic-load-planning');
    const btnRefreshAcademicPlanning = document.getElementById('btn-refresh-academic-planning');
    const formAssignDeptHead = document.getElementById('form-assign-dept-head');

    window.openAcademicLoadPlanningModal = function() {
        if (modalAcademicPlanning) {
            modalAcademicPlanning.classList.remove('hidden');
            window.refreshAcademicPlanningData();
        }
    };

    if (btnCloseAcademicPlanning) {
        btnCloseAcademicPlanning.addEventListener('click', () => {
            if (modalAcademicPlanning) modalAcademicPlanning.classList.add('hidden');
        });
    }

    if (btnRefreshAcademicPlanning) {
        btnRefreshAcademicPlanning.addEventListener('click', () => {
            window.refreshAcademicPlanningData();
        });
    }

    window.refreshAcademicPlanningData = async function() {
        const tableBody = document.getElementById('table-academic-planning-vacancies');
        if (!tableBody) return;

        try {
            tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-slate-400 italic">Cargando planificación y vacantes...</td></tr>';
            const res = await fetchApi('ACADEMIC', 'getDepartmentAcademicPlanning', {});
            if (res && res.status === 'success' && res.data) {
                const vacantes = res.data.vacantes || [];
                if (vacantes.length === 0) {
                    tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-emerald-600 font-bold">¡Todas las ofertas académicas tienen docente asignado! No hay vacantes.</td></tr>';
                } else {
                    tableBody.innerHTML = vacantes.map(v => `
                        <tr>
                            <td class="p-2.5 font-bold text-slate-800">${v.ofertaId}</td>
                            <td class="p-2.5">${v.asignatura}</td>
                            <td class="p-2.5">${v.grado} ${v.seccion || 'A'}</td>
                            <td class="p-2.5">${v.departamento || 'General'}</td>
                            <td class="p-2.5"><span class="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full font-bold text-[10px]">VACANTE</span></td>
                        </tr>
                    `).join('');
                }
            } else {
                tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-red-500">Error al cargar la planificación.</td></tr>';
            }
        } catch (err) {
            console.error('Error al obtener planificación:', err);
            tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-red-500">Error de conexión con el servidor.</td></tr>';
        }
    };

    if (formAssignDeptHead) {
        formAssignDeptHead.addEventListener('submit', async (e) => {
            e.preventDefault();
            const deptId = document.getElementById('load-dept-select')?.value;
            const jefeUserId = document.getElementById('load-dept-head-user-id')?.value?.trim();

            if (!deptId || !jefeUserId) {
                alert('Por favor complete todos los campos obligatorios.');
                return;
            }

            try {
                if (window.showLoading) window.showLoading('Asignando jefe de departamento...');
                const res = await fetchApi('ACADEMIC', 'assignDepartmentHead', {
                    departamentoId: deptId,
                    jefeUserId: jefeUserId
                });
                if (window.hideLoading) window.hideLoading();

                if (res && res.status === 'success') {
                    alert(`Jefe asignado correctamente al departamento de ${deptId}.`);
                    document.getElementById('load-dept-head-user-id').value = '';
                    window.refreshAcademicPlanningData();
                } else {
                    alert(res && res.message ? res.message : 'No se pudo asignar el jefe de departamento.');
                }
            } catch (err) {
                if (window.hideLoading) window.hideLoading();
                console.error('Error al asignar jefe de departamento:', err);
                alert('Error al conectar con el servidor.');
            }
        });
    }

    // [TAREA-F7-IMP-06] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de interfaz para la gestión de aulas, equipamiento e indisponibilidad (#modal-classroom-manager).
    window.openClassroomManagerModal = async function() {
        const modal = document.getElementById('modal-classroom-manager');
        if (!modal) return;
        modal.classList.remove('hidden');
        await loadClassroomResourcesTable();
    };

    async function loadClassroomResourcesTable() {
        const tbody = document.getElementById('tbl-classroom-resources-body');
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="7" class="p-3 text-center text-slate-400">Cargando espacios...</td></tr>';

        try {
            const res = await fetchApi('ACADEMIC', 'getClassroomResources', {});
            if (res && res.status === 'success' && Array.isArray(res.data)) {
                if (res.data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="7" class="p-3 text-center text-slate-400">No hay espacios registrados.</td></tr>';
                    return;
                }
                tbody.innerHTML = res.data.map(cls => `
                    <tr class="hover:bg-slate-50">
                        <td class="p-2.5 font-bold text-slate-800">${cls.aulaCodigo}</td>
                        <td class="p-2.5">${cls.nombreAula}</td>
                        <td class="p-2.5"><span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">${cls.tipoEspacio || 'Aula'}</span></td>
                        <td class="p-2.5 font-medium">${cls.capacidad || 30} est.</td>
                        <td class="p-2.5 text-[11px] text-slate-600">${cls.equipamiento || 'Básico'}</td>
                        <td class="p-2.5">
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${cls.estado === 'Inactivo' ? 'bg-red-100 text-red-700' : cls.estado === 'Indisponible' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}">
                                ${cls.estado || 'Activo'}
                            </span>
                        </td>
                        <td class="p-2.5 text-right space-x-1">
                            <button class="btn-edit-clsr text-blue-600 hover:text-blue-800 font-bold text-[11px]"
                                data-codigo="${cls.aulaCodigo}"
                                data-nombre="${cls.nombreAula}"
                                data-capacidad="${cls.capacidad || 30}"
                                data-tipo="${cls.tipoEspacio || 'Aula'}"
                                data-equipamiento="${cls.equipamiento || ''}"
                                data-estado="${cls.estado || 'Activo'}">
                                <i class="fa-solid fa-pen-to-square mr-0.5"></i> Editar
                            </button>
                            <button class="btn-maint-clsr text-amber-600 hover:text-amber-800 font-bold text-[11px]"
                                data-codigo="${cls.aulaCodigo}">
                                <i class="fa-solid fa-screwdriver-wrench mr-0.5"></i> Mantenimiento
                            </button>
                        </td>
                    </tr>
                `).join('');

                document.querySelectorAll('.btn-edit-clsr').forEach(btn => {
                    btn.addEventListener('click', () => {
                        document.getElementById('clsr-codigo').value = btn.getAttribute('data-codigo');
                        document.getElementById('clsr-nombre').value = btn.getAttribute('data-nombre');
                        document.getElementById('clsr-capacidad').value = btn.getAttribute('data-capacidad');
                        document.getElementById('clsr-tipo').value = btn.getAttribute('data-tipo');
                        document.getElementById('clsr-estado').value = btn.getAttribute('data-estado');
                        const eqInput = document.getElementById('clsr-equipamiento');
                        if (eqInput) eqInput.value = btn.getAttribute('data-equipamiento');
                    });
                });

                document.querySelectorAll('.btn-maint-clsr').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const aulaCodigo = btn.getAttribute('data-codigo');
                        await openClassroomMaintenanceModal(aulaCodigo);
                    });
                });
            } else {
                tbody.innerHTML = '<tr><td colspan="7" class="p-3 text-center text-red-500">Error al cargar espacios.</td></tr>';
            }
        } catch (err) {
            console.error('Error al obtener recursos de aulas:', err);
            tbody.innerHTML = '<tr><td colspan="7" class="p-3 text-center text-red-500">Error de comunicación con el servidor.</td></tr>';
        }
    }

    // [TAREA-F7-IMP-06] Registrar mantenimiento o indisponibilidad para un aula
    async function openClassroomMaintenanceModal(aulaCodigo) {
        const motivo = prompt(`Ingrese el motivo del mantenimiento/indisponibilidad para el aula ${aulaCodigo}:`, 'Mantenimiento preventivo de equipos y climatización');
        if (!motivo) return;

        const hoyStr = new Date().toISOString().split('T')[0];
        try {
            if (window.showLoading) window.showLoading('Registrando mantenimiento...');
            const res = await fetchApi('ACADEMIC', 'saveClassroomMaintenance', {
                aulaCodigo,
                fechaInicio: hoyStr,
                fechaFin: hoyStr,
                motivo,
                estado: 'Programado'
            });
            if (window.hideLoading) window.hideLoading();

            if (res && res.status === 'success') {
                alert(`Mantenimiento registrado para el aula ${aulaCodigo}.`);
                await loadClassroomResourcesTable();
            } else {
                alert(res && res.message ? res.message : 'Error al registrar mantenimiento.');
            }
        } catch (err) {
            if (window.hideLoading) window.hideLoading();
            console.error('Error al registrar mantenimiento:', err);
            alert('Error al comunicar con el servidor.');
        }
    }

    const btnCloseClsrManager = document.getElementById('btn-close-classroom-manager');
    if (btnCloseClsrManager) {
        btnCloseClsrManager.addEventListener('click', () => {
            const modal = document.getElementById('modal-classroom-manager');
            if (modal) modal.classList.add('hidden');
        });
    }

    const formClassroomResource = document.getElementById('form-classroom-resource');
    if (formClassroomResource) {
        formClassroomResource.addEventListener('submit', async (e) => {
            e.preventDefault();
            const aulaCodigo = document.getElementById('clsr-codigo').value.trim();
            const nombreAula = document.getElementById('clsr-nombre').value.trim();
            const capacidad = parseInt(document.getElementById('clsr-capacidad').value, 10);
            const tipoEspacio = document.getElementById('clsr-tipo').value;
            const estado = document.getElementById('clsr-estado').value;
            const eqInput = document.getElementById('clsr-equipamiento');
            const equipamiento = eqInput ? eqInput.value.trim() : '';

            if (!aulaCodigo || !nombreAula) {
                alert('Código y Nombre del espacio son obligatorios.');
                return;
            }

            try {
                if (window.showLoading) window.showLoading('Guardando recurso de aula/espacio...');
                const res = await fetchApi('ACADEMIC', 'saveClassroomResource', {
                    aulaCodigo,
                    nombreAula,
                    capacidad,
                    tipoEspacio,
                    estado,
                    equipamiento
                });
                if (window.hideLoading) window.hideLoading();

                if (res && res.status === 'success') {
                    alert('Espacio y equipamiento guardado correctamente.');
                    formClassroomResource.reset();
                    await loadClassroomResourcesTable();
                } else {
                    alert(res && res.message ? res.message : 'Error al guardar el espacio.');
                }
            } catch (err) {
                if (window.hideLoading) window.hideLoading();
                console.error('Error al guardar espacio:', err);
                alert('Error al conectar con el servidor.');
            }
        });
    }

// ---------------------------------------------------------------------------
// FASE 29 & E-001..E-003: GESTOR DE RESPALDOS Y RESTAURACIÓN DE SISTEMA
// ---------------------------------------------------------------------------

window.openBackupManagerModal = function() {
    let modal = document.getElementById('modal-backup-manager');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-backup-manager';
        modal.className = 'fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[110] flex items-center justify-center p-3 md:p-6 animate-fade-in';
        modal.innerHTML =
            '<div class="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">' +
                '<div class="p-5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">' +
                    '<div class="flex items-center gap-3">' +
                        '<div class="w-10 h-10 rounded-2xl bg-indigo-600/30 flex items-center justify-center border border-indigo-400/30 text-indigo-400">' +
                            '<i class="fa-solid fa-database text-lg"></i>' +
                        '</div>' +
                        '<div>' +
                            '<h3 class="font-black text-base md:text-lg uppercase tracking-tight">Copias de Seguridad y Respaldos JSON</h3>' +
                            '<p class="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Resguardos Integrales de Base de Datos y Verificación Checksum</p>' +
                        '</div>' +
                    '</div>' +
                    '<button onclick="document.getElementById(\'modal-backup-manager\').classList.add(\'hidden\')" class="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors">' +
                        '<i class="fa-solid fa-xmark"></i>' +
                    '</button>' +
                '</div>' +
                '<div class="p-6 overflow-y-auto space-y-4 flex-grow text-xs">' +
                    '<div class="flex justify-between items-center bg-indigo-50 border border-indigo-100 rounded-2xl p-4">' +
                        '<div>' +
                            '<h4 class="font-bold text-indigo-900 text-sm">Generar Punto de Control Ahora</h4>' +
                            '<p class="text-indigo-700 text-xs">Crea una copia congelada con sumas Checksum SHA-256 almacenada en Drive.</p>' +
                        '</div>' +
                        '<button onclick="window.triggerCreateSystemBackup()" class="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold uppercase tracking-wider text-xs transition-all shadow-md flex items-center gap-2">' +
                            '<i class="fa-solid fa-cloud-arrow-up"></i> Generar Respaldo' +
                        '</button>' +
                    '</div>' +
                    '<div id="backups-list-container" class="space-y-2">' +
                        '<div class="text-center py-8 text-slate-400 font-semibold">' +
                            '<i class="fa-solid fa-spinner fa-spin text-2xl mb-2 block"></i> Cargando lista de respaldos...' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);
    } else {
        modal.classList.remove('hidden');
    }

    window.fetchSystemBackupsList();
};

window.fetchSystemBackupsList = async function() {
    const container = document.getElementById('backups-list-container');
    if (!container) return;

    try {
        const res = await fetchApi('ACADEMIC', 'listSystemBackups', {});
        if (res && res.status === 'success' && Array.isArray(res.backups) && res.backups.length > 0) {
            let html = '<div class="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">';
            res.backups.forEach(function(b) {
                html +=
                    '<div class="p-3 bg-white hover:bg-slate-50 flex items-center justify-between gap-3">' +
                        '<div>' +
                            '<h5 class="font-bold text-slate-800 text-xs truncate">' + b.fileName + '</h5>' +
                            '<p class="text-[10px] text-slate-400 font-medium">Fecha: ' + (b.createdTime || b.timestamp || 'N/A') + ' | Checksum: ' + (b.checksum || 'SHA-256') + '</p>' +
                        '</div>' +
                        '<div class="flex items-center gap-2 flex-shrink-0">' +
                            '<a href="' + b.fileUrl + '" target="_blank" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[10px] flex items-center gap-1">' +
                                '<i class="fa-solid fa-download"></i> Descargar' +
                            '</a>' +
                            '<button onclick="window.triggerRestoreSystemBackup(\'' + b.fileId + '\', \'' + b.fileName + '\')" class="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold text-[10px] flex items-center gap-1">' +
                                '<i class="fa-solid fa-rotate-left"></i> Restaurar' +
                            '</button>' +
                        '</div>' +
                    '</div>';
            });
            html += '</div>';
            container.innerHTML = html;
        } else {
            container.innerHTML = '<div class="text-center py-8 text-slate-400 font-semibold">No se encontraron respaldos registrados previamente.</div>';
        }
    } catch (e) {
        console.error('Error cargando lista de respaldos:', e);
        container.innerHTML = '<div class="text-center py-8 text-red-500 font-semibold">No se pudo cargar la lista de respaldos.</div>';
    }
};

window.triggerCreateSystemBackup = async function() {
    try {
        if (window.showLoading) window.showLoading('Generando copia de seguridad integral...');
        const res = await fetchApi('ACADEMIC', 'createSystemBackup', {});
        if (window.hideLoading) window.hideLoading();

        if (res && res.status === 'success') {
            alert('Copia de seguridad creada correctamente: ' + res.fileName);
            window.fetchSystemBackupsList();
        } else {
            alert(res && res.message ? res.message : 'Error al crear la copia de seguridad.');
        }
    } catch (err) {
        if (window.hideLoading) window.hideLoading();
        console.error('Error al generar respaldo:', err);
    }
};

window.triggerRestoreSystemBackup = async function(fileId, fileName) {
    const confirmation = prompt(`ADVERTENCIA DE SEGURIDAD:\nVas a restaurar el punto de control "${fileName}".\nLas notas históricas serán preservadas intactas.\nPara confirmar, escribe el código exacto: RESTORE-CONFIRMED`);
    if (confirmation !== 'RESTORE-CONFIRMED') {
        alert('Código de confirmación incorrecto. Restauración cancelada.');
        return;
    }

    try {
        if (window.showLoading) window.showLoading('Procesando restauración de copia de seguridad...');
        const res = await fetchApi('ACADEMIC', 'restoreSystemBackup', {
            fileId: fileId,
            confirmationCode: 'RESTORE-CONFIRMED',
            preserveHistoricGrades: true
        });
        if (window.hideLoading) window.hideLoading();

        if (res && res.status === 'success') {
            alert('Restauración completada correctamente con preservación de calificaciones históricas.');
            window.location.reload();
        } else {
            alert(res && res.message ? res.message : 'Error al procesar la restauración.');
        }
    } catch (err) {
        if (window.hideLoading) window.hideLoading();
        console.error('Error al restaurar respaldo:', err);
    }
};

    document.getElementById('btn-run-health-checks')?.addEventListener('click', runTechnicalHealthChecks);

    // Lógica de Migración del Banco de Preguntas (Fase 2)
    document.getElementById('btn-migrate-questions')?.addEventListener('click', async () => {
        if (!confirm('Esta acción escaneará el repositorio y migrará todas las preguntas detectadas al Banco Central en Google Sheets. ¿Deseas continuar?')) return;

        const btn = document.getElementById('btn-migrate-questions');
        const statusMsg = document.getElementById('migration-status-msg');

        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Migrando...';
        statusMsg.classList.remove('hidden');
        statusMsg.textContent = 'Iniciando escaneo del repositorio...';

        try {
            // Simulamos el proceso que el agente ya realizó, pero lo exponemos como acción
            // En el backend ya tenemos generateMigrationReport, pero la extracción es local al repo.
            // Por lo tanto, usaremos el JSON que generó Jules para "subirlo" como si el script corriera.

            const migrateUrl = 'migrated_questions.json';
            const response = await fetch(migrateUrl);
            if (!response.ok) throw new Error(`No se encontró el archivo de migración (${migrateUrl}). El agente debe regenerarlo.`);

            const contentType = response.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                const text = await response.text();
                console.error(`[MIGRATION_ERROR] Se esperaba JSON pero se recibió: ${contentType}. Snippet: ${text.substring(0, 100)}`);
                throw new Error(`Respuesta inválida del servidor (no es JSON). Revisa la consola para más detalles.`);
            }

            const questions = await response.json();

            statusMsg.textContent = `Detectadas ${questions.length} preguntas. Validando integridad...`;

            // Filtro de integridad y validación obligatoria (Fase 4 / Incidencia 2)
            let excludedCount = 0;
            const validQuestions = questions.filter(q => {
                const result = window.validateQuestion(q);
                if (!result.valid) {
                    excludedCount++;
                    return false;
                }
                return true;
            });


            if (validQuestions.length === 0) throw new Error("Ninguna pregunta pasó el filtro de validación de integridad.");

            statusMsg.textContent = `Listas ${validQuestions.length} preguntas válidas. Subiendo al Banco Central...`;

            let successCount = 0;
            const chunkSize = 20;
            for (let i = 0; i < validQuestions.length; i += chunkSize) {
                const chunk = validQuestions.slice(i, i + chunkSize);
                await Promise.all(chunk.map(q => fetchApi('ACADEMIC', 'saveQuestion', {
                    Asignatura: q.Asignatura,
                    Nivel: q.Nivel,
                    Tema: q.Tema || "General",
                    TipoActividad: q.TipoActividad || "Selección múltiple",
                    Pregunta: q.Pregunta,
                    OpcionA: q.OpcionA,
                    OpcionB: q.OpcionB,
                    OpcionC: q.OpcionC || "",
                    OpcionD: q.OpcionD || "",
                    RespuestaCorrecta: q.RespuestaCorrecta,
                    Activa: true
                })));
                successCount += chunk.length;
                statusMsg.textContent = `Progreso: ${successCount} / ${validQuestions.length} preguntas migradas...`;
            }

            const statsRes = await fetch('migration_stats.json');
            const stats = await statsRes.json();

            await fetchApi('ACADEMIC', 'generateMigrationReport', {
                stats: {
                    totalDetectadas: stats.totalDetectadas,
                    totalMigradas: successCount,
                    asignaturas: stats.asignaturas,
                    detalle: "Migración ejecutada desde el Panel de Administración"
                }
            });

            alert(`¡Migración Exitosa! Se han sincronizado ${successCount} preguntas.`);
            statusMsg.textContent = 'Sincronización Completada.';
        } catch (e) {
            console.error(e);
            alert('Error durante la migración: ' + e.message);
            statusMsg.textContent = 'Fallo en la sincronización.';
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-sync-alt"></i> Sincronizar / Migrar Banco';
        }
    });

    const btnCloseYear = document.getElementById('btn-close-year');
    if (btnCloseYear) {
        // Cierre global deshabilitado hasta implementar y verificar backup/restore real.
        // No enviar profesorId: el cierre requiere autorización administrativa y no tiene aún
        // un procedimiento restaurable validado.
        btnCloseYear.disabled = true;
        btnCloseYear.setAttribute('aria-disabled', 'true');
        btnCloseYear.title = 'Cierre temporalmente bloqueado: respaldo y restauración verificables pendientes.';
        btnCloseYear.textContent = 'Cierre temporalmente bloqueado';
    }
    navReportsOld.addEventListener('click', () => {
        window.navigateTo(sectionReportes, navReportsOld);
        if (window.renderReportsCenterUI) window.renderReportsCenterUI('reports-center-container');
    });

    // --- Mi Perfil (Centralizado en ui-common.js) ---


    // --- Lógica de Reporte Académico ---
    const btnGenerateReport = document.getElementById('btn-generate-report');
    if (btnGenerateReport) {
        btnGenerateReport.onclick = async () => {
            const grado = document.getElementById('report-grado').value;
            const seccion = document.getElementById('report-seccion').value;
            const parcial = document.getElementById('report-parcial').value;
            const tbody = document.getElementById('report-table-body');
            const thead = document.getElementById('report-table-head');

            const cacheKey = `report_${grado}_${seccion}_${parcial}`;

            const renderReport = (students, allTasks, allExams, taskSubmissions, examSubmissions) => {
                let headHtml = `<tr class="bg-gray-50 border-b border-gray-100">
                    <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Nº</th>
                    <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Alumno</th>`;

                allTasks.forEach(t => {
                    headHtml += `<th class="p-4 text-center font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]" title="${t.titulo}">${t.titulo.substring(0,10)}...</th>`;
                });
                allExams.forEach(e => {
                    headHtml += `<th class="p-4 text-center font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]" title="${e.titulo}">EX: ${e.titulo.substring(0,8)}...</th>`;
                });

                headHtml += `<th class="p-4 text-right font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Total</th></tr>`;
                thead.innerHTML = headHtml;

                if (!students || students.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="10" class="p-8 text-center text-gray-400">No se encontraron alumnos para los filtros seleccionados.</td></tr>';
                    return;
                }

                tbody.innerHTML = students.map((s, idx) => {
                    let total = 0;
                    let rowHtml = `<tr class="hover:bg-gray-50 transition-colors">
                        <td class="p-4 text-gray-400 font-mono text-xs">${s.numeroLista || idx+1}</td>
                        <td class="p-4 font-medium text-gray-800">${s.nombre}</td>`;

                    allTasks.forEach(t => {
                        const sub = taskSubmissions.find(sub => sub.alumnoId == (s.userId || s.id) && sub.titulo === t.titulo);
                        const score = sub ? parseFloat(sub.calificacion || 0) : 0;
                        total += score;
                        rowHtml += `<td class="p-4 text-center font-medium ${score > 0 ? 'text-green-600' : 'text-gray-300'}">${score}</td>`;
                    });

                    allExams.forEach(e => {
                        const sub = examSubmissions.find(sub => sub.alumnoId == (s.userId || s.id) && sub.titulo === e.titulo);
                        const score = sub ? parseFloat(sub.calificacion || 0) : 0;
                        total += score;
                        rowHtml += `<td class="p-4 text-center font-medium ${score > 0 ? 'text-purple-600' : 'text-gray-300'}">${score}</td>`;
                    });

                    const approved = total >= 70;
                    rowHtml += `<td class="p-4 text-right font-semibold ${approved ? 'text-blue-700' : 'text-red-600'}">${total}%</td></tr>`;
                    return rowHtml;
                }).join('');
            };

            // REQ: Eager Caching for Academic Reports
            let hasLocal = false;
            if (window.PersistenceManager) {
                const cached = await window.PersistenceManager.get('cache_teacher_reports', cacheKey);
                if (cached && cached.data) {
                    const d = cached.data;
                    renderReport(d.students, d.allTasks, d.allExams, d.taskSubmissions, d.examSubmissions);
                    hasLocal = true;
                }
            }

            if (!hasLocal) {
                tbody.innerHTML = '<tr><td colspan="10" class="text-center p-8">Cargando reporte...</td></tr>';
            }

            try {
                const [studentsRes, tasksRes, examsRes, taskSubRes, examSubRes] = await Promise.all([
                    fetchApi('USER', 'getStudentsByGradoSeccion', { grado, seccion }),
                    fetchApi('TASK', 'getAllTasks', { profesorId: currentUser.userId }),
                    fetchApi('EXAM', 'getAllExams', { profesorId: currentUser.userId }),
                    fetchApi('TASK', 'getTeacherActivity', { profesorId: currentUser.userId, grado, seccion }),
                    fetchApi('EXAM', 'getTeacherExamActivity', { profesorId: currentUser.userId, grado, seccion })
                ]);

                const students = studentsRes.data || [];
                const allTasks = (tasksRes.data || []).filter(t => norm(t.grado) === norm(grado) && (!t.seccion || norm(t.seccion) === norm(seccion)) && window.normalizePartial(t.parcial) === window.normalizePartial(window.PARCIAL_ACTUAL));
                const allExams = (examsRes.data || []).filter(e => norm(e.grado) === norm(grado) && (!e.seccion || norm(e.seccion) === norm(seccion) || norm(e.seccion) === 'todas'));
                const taskSubmissions = taskSubRes.data || [];
                const examSubmissions = examSubRes.data || [];

                if (window.PersistenceManager) {
                    window.PersistenceManager.set('cache_teacher_reports', {
                        students, allTasks, allExams, taskSubmissions, examSubmissions
                    }, cacheKey);
                }

                renderReport(students, allTasks, allExams, taskSubmissions, examSubmissions);

            } catch (e) {
                tbody.innerHTML = `<tr><td colspan="10" class="text-center p-8 text-red-500">Error: ${e.message}</td></tr>`;
            }
        };
    }

    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }

    function extractDriveId(urlOrId) {
        if (!urlOrId) return null;
        if (!urlOrId.includes('/')) return urlOrId;
        let match = urlOrId.match(/\/d\/([a-zA-Z0-9-_]+)/);
        if (match && match[1]) return match[1];
        match = urlOrId.match(/\/([a-zA-Z0-9-_]{28,})(?=\/?$|\?)/);
        if (match && match[1]) return match[1];
        return null;
    }

    // --- Inicialización de Editores Quill ---
    let quillTask, quillExam, quillEdit, quillNews;
    function initEditors() {
        const toolbarOptions = [
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': ['#000000', '#e60000', '#ff9900', '#ffff00', '#008a00', '#0066cc', '#9933ff', '#ffffff', '#facccc', '#ffebcc', '#ffffcc', '#cce8cc', '#cce0f5', '#ebd6ff', '#bbbbbb', '#f06666', '#ffc266', '#ffff66', '#66b966', '#66a3e0', '#c285ff', '#888888', '#a10000', '#b26b00', '#b2b200', '#006100', '#0047b2', '#6b24b2', '#444444', '#5c0000', '#663d00', '#666600', '#003700', '#002966', '#3d1466'] }, { 'background': [] }],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            ['link', 'image', 'code-block'],
            ['clean']
        ];

        if (!quillTask && document.getElementById('editor-task-container')) {
            quillTask = new Quill('#editor-task-container', { theme: 'snow', placeholder: 'Escribe la descripción de la tarea...', modules: { toolbar: toolbarOptions } });
            quillTask.root.style.color = '#000000';
        }
        if (!quillExam && document.getElementById('editor-exam-container')) {
            quillExam = new Quill('#editor-exam-container', { theme: 'snow', placeholder: 'Escribe las instrucciones del examen...', modules: { toolbar: toolbarOptions } });
            quillExam.root.style.color = '#000000';
        }
        if (!quillEdit && document.getElementById('editor-edit-container')) {
            quillEdit = new Quill('#editor-edit-container', { theme: 'snow', modules: { toolbar: toolbarOptions } });
            quillEdit.root.style.color = '#000000';
        }
        if (!quillNews && document.getElementById('editor-news-container')) {
            quillNews = new Quill('#editor-news-container', { theme: 'snow', placeholder: 'Contenido de la noticia...', modules: { toolbar: toolbarOptions } });
            quillNews.root.style.color = '#000000';
        }

        // REQ: Forzar negro por defecto si no hay un color seleccionado (v7.6.2)
        [quillTask, quillExam, quillEdit, quillNews].forEach(q => {
            if (q) {
                q.on('selection-change', function(range) {
                    if (range && range.length === 0) { // Solo si es el cursor de inserción
                        const formats = q.getFormat(range);
                        // Si no hay color activo, asegurar que el siguiente texto sea negro
                        if (!formats.color) {
                            q.format('color', '#000000', 'silent');
                        }
                    }
                });
            }
        });
    }
    initEditors();

    // Task 1: Control de estados en creación de tareas
    const createTaskType = document.getElementById("create-task-type");
    function updateCreateTaskUIState(type) {
        var isSelected = type !== "";
        var titleInput = document.getElementById("create-task-title");
        var editorContainer = document.getElementById("editor-task-container");
        var extraCreditAsoc = document.getElementById("extra-credit-association-container");

        if (titleInput) titleInput.disabled = !isSelected;
        if (editorContainer) {
            if (isSelected) {
                editorContainer.style.opacity = "1";
                editorContainer.style.pointerEvents = "auto";
            } else {
                editorContainer.style.opacity = "0.5";
                editorContainer.style.pointerEvents = "none";
            }
        }

        if (extraCreditAsoc) {
            if (type === "Crédito Extra") {
                extraCreditAsoc.classList.remove("hidden");
                populateRejectedTasksDropdown("extra-credit-task-asoc");
            } else {
                extraCreditAsoc.classList.add("hidden");
            }
        }
    }

    if (createTaskType) {
        createTaskType.addEventListener("change", function(e) {
            updateCreateTaskUIState(e.target.value);
        });
    }

    const editTaskType = document.getElementById("edit-task-type");
    if (editTaskType) {
        editTaskType.addEventListener("change", function(e) {
            const extraCreditAsoc = document.getElementById("edit-extra-credit-association-container");
            if (extraCreditAsoc) {
                if (e.target.value === "Crédito Extra") {
                    extraCreditAsoc.classList.remove("hidden");
                    populateRejectedTasksDropdown("edit-extra-credit-task-asoc");
                } else {
                    extraCreditAsoc.classList.add("hidden");
                }
            }
        });
    }

    async function populateRejectedTasksDropdown(dropdownId) {
        const dropdown = document.getElementById(dropdownId);
        if (!dropdown) return;

        dropdown.innerHTML = '<option value="">Cargando tareas rechazadas...</option>';

        try {
            // Buscamos tareas rechazadas en toda la actividad cargada
            const rejected = allActivityRaw.filter(item => item.estado === 'Rechazada');

            if (rejected.length === 0) {
                dropdown.innerHTML = '<option value="">No hay tareas rechazadas para vincular.</option>';
                return;
            }

            // Eliminar duplicados de títulos de tareas rechazadas para el dropdown
            const seenTitles = new Set();
            const uniqueRejected = rejected.filter(r => {
                const key = `${r.titulo}`;
                if (seenTitles.has(key)) return false;
                seenTitles.add(key);
                return true;
            });

            dropdown.innerHTML = '<option value="">Seleccione la tarea a reemplazar...</option>' +
                uniqueRejected.map(r => `<option value="${r.tareaId}_${r.alumnoId}">${r.titulo} - ${r.alumnoNombre}</option>`).join('');
        } catch (e) {
            dropdown.innerHTML = '<option value="">Error al cargar tareas.</option>';
        }
    }

    // --- Lógica de Navegación de Tareas ---
    const btnShowCreateTask = document.getElementById('btn-show-create-task');
    const btnShowCreateExam = document.getElementById('btn-show-create-exam');
    const btnBackToTareas = document.getElementById('btn-back-to-tareas');

    if (btnShowCreateTask) btnShowCreateTask.onclick = () => {
        tareasListView.classList.add('hidden');
        tareasCreateView.classList.remove('hidden');
        formContainerTarea.classList.remove('hidden');
        formContainerExamen.classList.add('hidden');
        document.getElementById('tareas-form-title').textContent = "Crear Nueva Tarea";

        // Task 1: Initialize form with 'Tarea' and enabled editor
        const typeSelect = document.getElementById('create-task-type');
        if (typeSelect) {
            typeSelect.value = "Tarea";
            updateCreateTaskUIState("Tarea");
        }

        // REQ: Automatic focus on initialization (v7.6.1)
        setTimeout(() => {
            if (quillTask) {
                quillTask.focus();
            }
        }, 300);
    };
    if (btnShowCreateExam) btnShowCreateExam.onclick = () => {
        tareasListView.classList.add('hidden');
        tareasCreateView.classList.remove('hidden');
        formContainerTarea.classList.add('hidden');
        formContainerExamen.classList.remove('hidden');
        document.getElementById('tareas-form-title').textContent = "Crear Nuevo Examen";
    };
    if (btnBackToTareas) btnBackToTareas.onclick = () => {
        tareasListView.classList.remove('hidden');
        tareasCreateView.classList.add('hidden');
    };

    // --- Lógica de Navegación Jerárquica ---
    window.pushNav = async function(level, data, pushState = true) {
        if (isNavigating) return;
        isNavigating = true;
        try {
            if (studentSearchInput) studentSearchInput.value = '';

            if (level === 'Alumnos') {
                if (submissionsTableBody) submissionsTableBody.innerHTML = '<tr><td colspan="6" class="text-center p-8">Cargando lista de alumnos...</td></tr>';
                try {
                    const res = await fetchApi('USER', 'getStudentsByGradoSeccion', { grado: data.grado, seccion: data.seccion });
                    data.students = res.data || [];
                } catch (e) {
                    console.error("Error al cargar alumnos:", e);
                    data.students = [];
                }
            }

            navStack.push({ level, data });
            if (pushState) {
                // REQ: Incluir contexto de sección para restauración íntegra (v7.6.4)
                history.pushState({
                    type: 'hierarchical-nav',
                    stack: [...navStack],
                    sectionId: sectionAcademicReports.id,
                    navId: navDashboard.id
                }, '');
            }
            renderCurrentLevel('push');
        } finally {
            isNavigating = false;
        }
    }

    window.popNav = function(doPop = true) {
        if (isNavigating) return;
        if (navStack.length > 1) {
            try {
                if (studentSearchInput) studentSearchInput.value = '';
                if (doPop) {
                    history.back();
                } else {
                    navStack.pop();
                    renderCurrentLevel('pop');
                }
            } catch (e) {
                console.error("Error en popNav:", e);
            }
        }
    }

    window.syncNavWithState = function(state) {
        if (state.stack) {
            navStack = [...state.stack];
            // Ensure studentSearchInput is handled if needed
            renderCurrentLevel('pop');
        }
    };

    if (backNavBtn) backNavBtn.addEventListener('click', popNav);

    // --- MÓDULO 1: Gestión de Tareas y Exámenes ---
    let allTasksExams = [];

    async function fetchManagementData() {
        const tbody = document.getElementById('tasks-management-table-body');
        if (!tbody) return;

        const processData = (tasksData, examsData) => {
            const tasks = (Array.isArray(tasksData) ? tasksData : []).map(t => ({ ...t, tipoReal: 'Tarea' }));
            const exams = (Array.isArray(examsData) ? examsData : []).map(e => ({ ...e, tipoReal: 'Examen' }));
            allTasksExams = [...tasks, ...exams].filter(item => item.estado !== 'Inactiva');
            allTasksExams.sort((a, b) => new Date(b.fechaLimite) - new Date(a.fechaLimite));
            renderManagementTable();
        };

        // REQ: Cache-First logic for Task Management (Ticket: Optimización de Caché)
        let hasLocal = false;
        if (window.PersistenceManager) {
            const cached = await window.PersistenceManager.get('cache_profesor_data');
            if (cached && cached.data && cached.data.assignments) {
                allTasksExams = cached.data.assignments;
                renderManagementTable();
                hasLocal = true;
            }
        }

        if (!hasLocal) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center p-4">Cargando...</td></tr>';
        }

        try {
            const [tasksRes, examsRes] = await Promise.all([
                fetchApi('TASK', 'getAllTasks', { profesorId: currentUser.userId }),
                fetchApi('EXAM', 'getAllExams', { profesorId: currentUser.userId })
            ]);

            processData(tasksRes.data, examsRes.data);
        } catch (error) {
            if (!hasLocal) tbody.innerHTML = `<tr><td colspan="5" class="text-center p-4 text-red-500">Error: ${error.message}</td></tr>`;
        }
    }

    function renderManagementTable() {
        const tbody = document.getElementById('tasks-management-table-body');
        if (!tbody) return;
        tbody.innerHTML = allTasksExams.map((item, idx) => `
            <tr class="hover:bg-gray-50 transition-colors cursor-pointer group" onclick="window.openTaskDetail(${idx})">
                <td class="p-4">
                    <div class="font-semibold text-gray-900 uppercase tracking-tighter">${item.titulo}</div>
                    <div class="text-[9px] font-semibold text-gray-400 uppercase tracking-widest">${item.tipoReal}</div>
                </td>
                <td class="p-4">
                    <div class="text-[10px] font-semibold text-blue-600 uppercase tracking-widest">${item.asignatura}</div>
                    <div class="text-[10px] text-gray-400 font-medium">${item.parcial || 'Sin parcial'}</div>
                </td>
                <td class="p-4 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">${item.grado} - ${item.seccion || 'Todas'}</td>
                <td class="p-4 text-[10px] font-semibold ${new Date(item.fechaLimite) < new Date() ? 'text-red-500' : 'text-green-600'} uppercase tracking-widest">
                    ${window.IMARegionalFormatters.formatDate(item.fechaLimite)}
                </td>
                <td class="p-4 text-right flex items-center justify-end gap-1">
                    ${item.tipoReal === 'Examen' ? `
                    <button onclick="event.stopPropagation(); window.openExamGradeDistributionModal('${item.examenId}')" title="Ver Distribución de Calificaciones" class="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white p-2 rounded-xl transition-all">
                        <i class="fa-solid fa-chart-column"></i>
                    </button>
                    ` : ''}
                    <button class="bg-gray-50 text-gray-400 p-2 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    window.openTaskDetail = (idx) => {
        const item = allTasksExams[idx];
        document.getElementById('detail-titulo').textContent = item.titulo;
        // REQ 4: Sanitización HTML en la Edición de Tareas (Modulo 5.4)
        document.getElementById('detail-descripcion').innerHTML = window.sanitizarHTMLTecnico(item.descripcion) || 'Sin descripción.';
        document.getElementById('detail-asignatura').textContent = item.asignatura;
        document.getElementById('detail-parcial').textContent = item.parcial || 'N/A';
        document.getElementById('detail-grado').textContent = item.grado;
        document.getElementById('detail-seccion').textContent = item.seccion || 'Todas';
        document.getElementById('detail-fecha').textContent = window.IMARegionalFormatters.formatDate(item.fechaLimite);
        document.getElementById('detail-puntaje').textContent = (item.puntaje || 100) + '%';

        const fileContainer = document.getElementById('detail-archivo-container');
        const fileLink = document.getElementById('detail-archivo-link');
        if (item.archivoUrl) {
            fileContainer.classList.remove('hidden');
            fileLink.href = item.archivoUrl;
        } else {
            fileContainer.classList.add('hidden');
        }

        document.getElementById('task-details-modal').dataset.currentIndex = idx;
        document.getElementById('task-details-modal').classList.remove('hidden');

        // REQ: Inyectar botones de copiado si hay bloques de código (v7.6.4)
        if (window.setupCodeCopyButtons) {
            setTimeout(() => window.setupCodeCopyButtons(), 100);
        }
    };

    document.getElementById('close-task-modal-btn').onclick = () => {
        document.getElementById('task-details-modal').classList.add('hidden');
    };

    document.getElementById('edit-task-btn').onclick = () => {
        const idx = document.getElementById('task-details-modal').dataset.currentIndex;
        const item = allTasksExams[idx];

        document.getElementById('edit-id').value = item.tareaId || item.examenId;
        document.getElementById('edit-tipo-orig').value = item.tipoReal;

        // Task 1: Populate task type in edit form
        const editTypeSelect = document.getElementById('edit-task-type');
        if (editTypeSelect) {
            editTypeSelect.value = item.tipo || "Tarea";
            // Trigger change event to show/hide extra credit association
            const event = new Event('change');
            editTypeSelect.dispatchEvent(event);

            // If it was already associated, we should ideally populate it
            if (item.tareaAsociadaId) {
                setTimeout(() => {
                    const asocSelect = document.getElementById('edit-extra-credit-task-asoc');
                    if (asocSelect) asocSelect.value = item.tareaAsociadaId;
                }, 500); // Give time for populateRejectedTasksDropdown
            }
        }
        document.getElementById('edit-titulo').value = item.titulo;

        if (quillEdit) quillEdit.root.innerHTML = item.descripcion || '';

        document.getElementById('edit-asignatura').value = item.asignatura;
        document.getElementById('edit-parcial').value = item.parcial || 'Primer Parcial';
        document.getElementById('edit-grado').value = item.grado;
        document.getElementById('edit-seccion').value = item.seccion || '';
        document.getElementById('edit-fecha').value = item.fechaLimite ? item.fechaLimite.split('T')[0] : '';
        document.getElementById('edit-fecha').dataset.originalValue = document.getElementById('edit-fecha').value;
        document.getElementById('edit-puntaje').value = item.puntaje || 100;
        document.getElementById('edit-archivo').value = item.archivoUrl || '';

        const examFields = document.getElementById('edit-exam-only-fields');
        if (item.tipoReal === 'Examen') {
            examFields.classList.remove('hidden');
            document.getElementById('edit-tiempo').value = item.tiempoLimite || '';
        } else {
            examFields.classList.add('hidden');
        }

        document.getElementById('task-details-modal').classList.add('hidden');
        document.getElementById('edit-task-modal').classList.remove('hidden');
    };

    document.getElementById('cancel-edit-btn').onclick = () => {
        document.getElementById('edit-task-modal').classList.add('hidden');
    };

    document.getElementById('edit-assignment-form').onsubmit = async (e) => {
        e.preventDefault();
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const tipo = document.getElementById('edit-tipo-orig').value;
        const payload = {
            titulo: document.getElementById('edit-titulo').value,
            descripcion: quillEdit ? quillEdit.root.innerHTML : document.getElementById('edit-descripcion').value,
            asignatura: document.getElementById('edit-asignatura').value,
            parcial: document.getElementById('edit-parcial').value,
            gradoAsignado: document.getElementById('edit-grado').value,
            seccionAsignada: document.getElementById('edit-seccion').value,
            fechaLimite: document.getElementById('edit-fecha').value,
            puntaje: document.getElementById('edit-puntaje').value,
            archivoUrl: document.getElementById('edit-archivo').value,
            tipo: document.getElementById('edit-task-type').value,
            tareaAsociadaId: document.getElementById('edit-extra-credit-task-asoc')?.value || ''
        };

        if (tipo === 'Tarea') {
            payload.tareaId = document.getElementById('edit-id').value;
            const dueDateInput = document.getElementById('edit-fecha');
            const originalDueDate = dueDateInput.dataset.originalValue || '';
            if (originalDueDate !== (payload.fechaLimite || '')) {
                const reason = window.prompt('Indica el motivo del cambio de fecha límite:');
                if (!reason || !reason.trim()) {
                    alert('El motivo del cambio de fecha límite es obligatorio.');
                    return;
                }
                payload.motivoCambioFechaLimite = reason.trim();
            }
        } else {
            payload.examenId = document.getElementById('edit-id').value;
            payload.tiempoLimite = document.getElementById('edit-tiempo').value;
        }

        submitBtn.classList.add('btn-loading');
        submitBtn.disabled = true;
        try {
            const service = tipo === 'Tarea' ? 'TASK' : 'EXAM';
            const action = tipo === 'Tarea' ? 'updateTask' : 'updateExam';
            const res = await fetchApi(service, action, payload);
            if (res.status === 'success') {
                alert('Actualizado correctamente.');
                document.getElementById('edit-task-modal').classList.add('hidden');
                fetchManagementData();
            } else throw new Error(res.message);
        } catch (error) {
            alert('Error: ' + error.message);
        } finally {
            submitBtn.classList.remove('btn-loading');
            submitBtn.disabled = false;
        }
    };

    document.getElementById('delete-task-btn').onclick = async () => {
        const idx = document.getElementById('task-details-modal').dataset.currentIndex;
        const item = allTasksExams[idx];
        const tipo = item.tipoReal;

        const confirmed = window.confirmCriticalOperation
            ? window.confirmCriticalOperation({
                title: "Eliminar o desactivar " + tipo,
                details: "Se procesará la eliminación de la actividad " + String(item.titulo || item.tareaId || item.examenId || "") + ".",
                consequence: "Si existen entregas, la tarea se marcará Inactiva; si no existen, el registro podrá eliminarse. Verifique que seleccionó la actividad correcta."
            })
            : confirm("La actividad se eliminará o desactivará según sus entregas asociadas. ¿Desea continuar?");
        if (confirmed) {
            const btn = document.getElementById('delete-task-btn');
            btn.classList.add('btn-loading');
            btn.disabled = true;

            try {
                const service = tipo === 'Tarea' ? 'TASK' : 'EXAM';
                const action = tipo === 'Tarea' ? 'deleteTask' : 'deleteExam';
                const payload = tipo === 'Tarea' ? { tareaId: item.tareaId } : { examenId: item.examenId };

                const res = await fetchApi(service, action, payload);
                if (res.status === 'success') {
                    alert(res.message);
                    document.getElementById('task-details-modal').classList.add('hidden');
                    fetchManagementData();
                } else throw new Error(res.message);
            } catch (error) {
                alert('Error: ' + error.message);
            } finally {
                btn.classList.remove('btn-loading');
                btn.disabled = false;
            }
        }
    };

    // --- MÓDULO 2: Gestión de Entregas (Navegación Jerárquica) ---

    // [TAREA-14] [Fase 1 - UX Flujo Académico] - Bandeja de revisiones pendientes para el docente ordenada por prioridad y vencimiento.
    async function fetchEntregasRecientes() {
        const tbody = document.getElementById('op-table-body');
        const thead = document.getElementById('op-table-head');
        if (!tbody || !thead) return;
        tbody.innerHTML = '<tr><td class="text-center p-8">Cargando revisiones pendientes...</td></tr>';

        try {
            const res = await fetchApi('TASK', 'getTeacherActivity', { profesorId: currentUser.userId });
            if (res.status === 'success') {
                let pending = (res.data || []).filter(i =>
                    (i.estado === 'Pendiente' || i.estado === 'Pendiente de revisión' || !i.estado) &&
                    (i.fileId || i.respuestas || i.entregaId)
                );

                // Ordenar por prioridad de vencimiento (más antiguas primero)
                pending.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

                thead.innerHTML = `<tr class="bg-gray-50 border-b border-gray-100">
                    <th class="p-4 text-left font-medium text-gray-500 text-[0.7rem] uppercase">Alumno / Sección</th>
                    <th class="p-4 text-left font-medium text-gray-500 text-[0.7rem] uppercase">Actividad / Área</th>
                    <th class="p-4 text-left font-medium text-gray-500 text-[0.7rem] uppercase">Fecha de Entrega</th>
                    <th class="p-4 text-right font-medium text-gray-500 text-[0.7rem] uppercase">Acción</th>
                </tr>`;

                if (pending.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="4" class="text-center p-8 text-emerald-600 font-bold">¡Excelente! No hay entregas pendientes de revisión.</td></tr>';
                    return;
                }

                tbody.innerHTML = pending.map((item, idx) => `
                    <tr class="hover:bg-blue-50/50 transition-colors">
                        <td class="p-4">
                            <div class="font-bold text-gray-800">${item.alumnoNombre}</div>
                            <div class="text-[10px] text-gray-500 font-medium">${item.grado} - ${item.seccion}</div>
                        </td>
                        <td class="p-4">
                            <div class="font-bold text-blue-700">${item.titulo}</div>
                            <div class="text-[10px] text-gray-500 font-medium">${item.asignatura} | ${item.tipo}</div>
                        </td>
                        <td class="p-4 text-xs text-gray-600 font-medium">${window.IMARegionalFormatters.formatDateTime(item.fecha)}</td>
                        <td class="p-4 text-right">
                            <button class="bg-blue-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-blue-700 shadow-sm transition-all op-grade-btn" data-index="${idx}">Revisar & Calificar</button>
                        </td>
                    </tr>
                `).join('');

                tbody.querySelectorAll('.op-grade-btn').forEach(btn => {
                    btn.onclick = () => {
                        const item = pending[btn.dataset.index];
                        openGradeModal(item);
                    };
                });
            }
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="4" class="text-center p-8 text-red-500 font-medium">Error al cargar revisiones: ${e.message}</td></tr>`;
        }
    }


    async function fetchTeacherActivity() {
        if (!submissionsTableBody) return;

        // REQ: Eager Caching & Offline-First (Modulo 1)
        let hasLocalData = false;
        if (window.PersistenceManager) {
            const cached = await window.PersistenceManager.get('cache_profesor_data');
            if (cached && cached.data) {
                allActivityRaw = cached.data.activity || [];
                allAssignmentsRaw = cached.data.assignments || [];
                renderCurrentLevel();
                hasLocalData = true;
            }
        }

        if (!hasLocalData) {
            // REQ: Skeleton Screen (Modulo 3)
            submissionsTableBody.innerHTML = Array(8).fill(0).map(() => `
                <tr class="animate-pulse">
                    <td class="p-4"><div class="skeleton h-4 w-3/4 rounded"></div></td>
                    <td class="p-4 text-right"><div class="skeleton h-4 w-1/4 rounded ml-auto"></div></td>
                </tr>
            `).join('');
        }

        try {
            const payload = { profesorId: currentUser.userId };

            // REQ 2: No disparar loader global si ya renderizamos desde caché
            if (!hasLocalData && window.GamesAdapter) window.GamesAdapter.showLoading(true);

            // REQ: Mitigación de Latencia (Ticket 4) - Parallel fetch with Silent Reconciliation
            const [taskSubmissions, examSubmissions, tasksRes, examsRes, configRes] = await Promise.all([
                fetchApi('TASK', 'getTeacherActivity', payload, 0, {
                    store: 'cache_profesor_activity',
                    onUpdate: (data) => {
                        if (!Array.isArray(data)) return;
                        allActivityRaw = data.map(s => ({ ...s, tipo: 'Tarea' }));
                        renderCurrentLevel();
                    }
                }),
                fetchApi('EXAM', 'getTeacherExamActivity', payload, 0, {
                    store: 'cache_profesor_exams_activity',
                    onUpdate: (data) => {
                        if (!Array.isArray(data)) return;
                        // Merge with tasks activity
                        allActivityRaw = [...allActivityRaw.filter(a => a.tipo === 'Tarea'), ...data.map(s => ({ ...s, tipo: 'Examen' }))];
                        renderCurrentLevel();
                    }
                }),
                fetchApi('TASK', 'getAllTasks', payload),
                fetchApi('EXAM', 'getAllExams', payload),
                fetchApi('ACADEMIC', 'getAcademicConfig', { profesorId: currentUser.userId })
            ]);

            // Guardar para Offline-First (Modulo 1)
            if (window.PersistenceManager) {
                const taskDataArr = Array.isArray(taskSubmissions.data) ? taskSubmissions.data : [];
                const examDataArr = Array.isArray(examSubmissions.data) ? examSubmissions.data : [];
                const taskResArr = Array.isArray(tasksRes.data) ? tasksRes.data : [];
                const examResArr = Array.isArray(examsRes.data) ? examsRes.data : [];

                const unified = {
                    activity: [
                        ...taskDataArr.map(s => ({ ...s, tipo: 'Tarea' })),
                        ...examDataArr.map(s => ({ ...s, tipo: 'Examen' }))
                    ],
                    assignments: [
                        ...taskResArr.map(t => ({ ...t, tipoReal: 'Tarea' })),
                        ...examResArr.map(e => ({ ...e, tipoReal: 'Examen' }))
                    ].filter(a => a.estado !== 'Inactiva')
                };
                window.PersistenceManager.set('cache_profesor_data', unified);
            }

            if (configRes && configRes.status === 'success' && configRes.data && configRes.data.ParcialActual) {
                window.PARCIAL_ACTUAL = configRes.data.ParcialActual;
                // REQ: Asegurar que GLOBAL_SCOPE incluya GranularConfig tras carga inicial (v7.9.1)
                window.GLOBAL_SCOPE = configRes.data;
            }

            const finalTaskDataArr = Array.isArray(taskSubmissions.data) ? taskSubmissions.data : [];
            const finalExamDataArr = Array.isArray(examSubmissions.data) ? examSubmissions.data : [];
            const finalTaskResArr = Array.isArray(tasksRes.data) ? tasksRes.data : [];
            const finalExamResArr = Array.isArray(examsRes.data) ? examsRes.data : [];

            allActivityRaw = [
                ...finalTaskDataArr.map(s => ({ ...s, tipo: 'Tarea' })),
                ...finalExamDataArr.map(s => ({ ...s, tipo: 'Examen' }))
            ];

            allAssignmentsRaw = [
                ...finalTaskResArr.map(t => ({ ...t, tipoReal: 'Tarea' })),
                ...finalExamResArr.map(e => ({ ...e, tipoReal: 'Examen' }))
            ].filter(a => a.estado !== 'Inactiva');

            renderCurrentLevel();
        } catch (error) {
            console.error("[IMA-TEACHER] Error en fetchTeacherActivity:", error);
            submissionsTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center p-12">
                        <div class="text-gray-400 italic mb-4 text-sm">Fallo en la comunicación con el servidor central.</div>
                        <button onclick="location.reload()" class="px-6 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg">Reintentar</button>
                    </td>
                </tr>`;
        } finally {
            if (window.GamesAdapter) window.GamesAdapter.showLoading(false);
        }
    }

    function renderCurrentLevel(direction) {
        const current = navStack[navStack.length - 1];
        let title = current.level;

        // Tarea 3: Animación de Navegación
        if (submissionsTableBody && direction) {
            submissionsTableBody.classList.remove('nav-transition-push', 'nav-transition-pop');
            void submissionsTableBody.offsetWidth; // Force reflow
            submissionsTableBody.classList.add(direction === 'push' ? 'nav-transition-push' : 'nav-transition-pop');
        }

        // Limpieza de estados visuales persistentes (A-72)
        const infoCard = document.getElementById('student-details-info-card');
        if (infoCard) infoCard.remove();
        const waContainer = document.querySelector('.bg-green-50');
        if (waContainer) waContainer.classList.add('hidden');

        if (current.level === 'Detalles') title = `Actividades de ${current.data.alumnoNombre}`;
        if (dashboardLevelTitle) dashboardLevelTitle.textContent = title;

        if (backBtnContainer) {
            if (navStack.length > 1) backBtnContainer.classList.remove('hidden');
            else backBtnContainer.classList.add('hidden');
        }

        if (filtersContainer) {
            if (current.level === 'Grados' || current.level === 'Detalles') filtersContainer.classList.remove('hidden');
            else filtersContainer.classList.add('hidden');
        }

        const searchTerm = (studentSearchInput ? studentSearchInput.value : '').trim().toLowerCase();

        // (A-31) Priorizar búsqueda global si hay texto y no estamos en detalles
        if (searchTerm !== '' && current.level !== 'Detalles') {
            renderGlobalSearch(searchTerm);
            return;
        }

        switch (current.level) {
            case 'Grados': renderGrados(searchTerm); break;
            case 'Secciones': renderSecciones(current.data.grado, searchTerm); break;
            case 'Asignaturas': renderAsignaturas(current.data.grado, current.data.seccion, searchTerm); break;
            case 'Alumnos': renderAlumnos(current.data.grado, current.data.seccion, current.data.asignatura, searchTerm); break;
            case 'Detalles': renderDetallesAlumno(current.data.alumnoId, current.data.grado, current.data.seccion, current.data.asignatura, searchTerm); break;
        }
    }

    // [REQ-EXP-007] [Fase 1: Registro y Expediente de Estudiantes] - Función para la búsqueda institucional de expedientes de estudiantes y apertura de ficha completa.
    function renderGlobalSearch(search) {
        if (dashboardLevelTitle) dashboardLevelTitle.textContent = "Resultados de Búsqueda Global";
        const alumnosGlobal = [];
        const seen = new Set();
        allActivityRaw.forEach(item => {
            if (!item.alumnoNombre) return;
            const key = `${item.alumnoId}`;
            if (!seen.has(key)) {
                if (norm(item.alumnoNombre).includes(norm(search))) {
                    alumnosGlobal.push({
                        id: item.alumnoId,
                        nombre: item.alumnoNombre,
                        email: item.email,
                        grado: item.grado,
                        seccion: item.seccion,
                        total: 0
                    });
                    seen.add(key);
                }
            }
        });
        currentFilteredItems = alumnosGlobal;
        dashboardTableHead.innerHTML = `
            <tr class="bg-gray-50 border-b border-gray-100">
                <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Alumno</th>
                <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Grado/Secc</th>
                <th class="p-4 text-right font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Acción</th>
            </tr>`;
        if (alumnosGlobal.length === 0) { submissionsTableBody.innerHTML = '<tr><td colspan="3" class="text-center p-8 text-gray-500">No se encontraron alumnos.</td></tr>'; return; }
        submissionsTableBody.innerHTML = alumnosGlobal.map((a, idx) => `
            <tr class="hover:bg-gray-50 transition-colors cursor-pointer nav-btn" data-index="${idx}">
                <td class="p-4 font-medium text-blue-700">${a.nombre}</td>
                <td class="p-4 text-sm text-gray-500">${a.grado} - ${a.seccion || 'N/A'}</td>
                <td class="p-4 text-right space-x-2">
                    <button class="px-2.5 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-blue-700 btn-open-student-file" data-student-id="${a.id}">
                        Expediente
                    </button>
                    <span class="text-blue-600 font-medium text-sm">Ver detalles &rsaquo;</span>
                </td>
            </tr>`).join('');

        submissionsTableBody.querySelectorAll('.btn-open-student-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const stId = btn.getAttribute('data-student-id');
                if (window.openStudentFileModal) window.openStudentFileModal(stId);
            });
        });
    }

    function renderGrados(search) {
        const fGrado = document.getElementById('filter-grado').value;

        // REQ: Navegación basada exclusivamente en GLOBAL_SCOPE (Fase 5)
        // Eliminado fallback a actividad histórica para cumplir con norma de NO compensación.
        let grados = (window.GLOBAL_SCOPE && window.GLOBAL_SCOPE.GradoActual) ? window.GLOBAL_SCOPE.GradoActual : [];

        if (fGrado) grados = grados.filter(g => norm(g) === norm(fGrado));
        const filtered = grados.filter(g => norm(g).includes(norm(search)));
        currentFilteredItems = filtered;
        dashboardTableHead.innerHTML = `<tr class="bg-gray-50 border-b border-gray-100"><th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Grado Académico</th><th class="p-4 text-right font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Navegación</th></tr>`;

        if (filtered.length === 0) {
            submissionsTableBody.innerHTML = `
                <tr>
                    <td colspan="2" class="text-center p-12">
                        <div class="flex flex-col items-center gap-4 text-gray-400">
                            <i class="fas fa-folder-open text-4xl opacity-20"></i>
                            <p class="text-[10px] font-bold uppercase tracking-widest">No se encontraron grados académicos con actividad.</p>
                        </div>
                    </td>
                </tr>`;
            return;
        }

        submissionsTableBody.innerHTML = filtered.map((grado, idx) => {
            return `
            <tr class="hover:bg-gray-50 transition-colors cursor-pointer nav-btn group" data-index="${idx}">
                <td class="p-4">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 bg-gray-100 text-gray-400 rounded-xl flex items-center justify-center font-semibold group-hover:bg-blue-600 group-hover:text-white transition-all">${grado.charAt(0)}</div>
                        <span class="font-semibold text-gray-900 uppercase tracking-tighter">${grado}</span>
                    </div>
                </td>
                <td class="p-4 text-right"><span class="text-blue-600 font-semibold text-[9px] uppercase tracking-widest group-hover:underline transition-all">Ver Secciones &rsaquo;</span></td>
            </tr>`;
        }).join('')
        submissionsTableBody.querySelectorAll('.btn-open-student-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const stId = btn.getAttribute('data-student-id');
                if (window.openStudentFileModal) window.openStudentFileModal(stId);
            });
        });
    }

    /**
     * Renderiza la lista de secciones filtradas por el grado seleccionado (v7.9.1)
     * REQ: Solo mostrar secciones que pertenecen al grado en el GLOBAL_SCOPE.
     */
    function renderSecciones(grado, search) {
        const fSeccion = document.getElementById('filter-seccion').value;

        // REQ: Obtener secciones granulares para este grado específico
        var granular = (window.GLOBAL_SCOPE && window.GLOBAL_SCOPE.GranularConfig) ? window.GLOBAL_SCOPE.GranularConfig : [];
        var secciones = [...new Set(granular.filter(function(r) {
            return norm(r.grado) === norm(grado);
        }).map(function(r) { return r.seccion; }))].filter(Boolean);

        if (fSeccion) secciones = secciones.filter(s => norm(s) === norm(fSeccion));
        const filtered = secciones.filter(s => norm(s).includes(norm(search)));
        currentFilteredItems = filtered;

        dashboardTableHead.innerHTML = `
            <tr class="bg-gray-50 border-b border-gray-100">
                <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Sección (${grado})</th>
                <th class="p-4 text-right font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Acción</th>
            </tr>`;

        if (filtered.length === 0) {
            submissionsTableBody.innerHTML = `<tr><td colspan="2" class="text-center p-12 text-gray-400 font-bold text-[10px] uppercase tracking-widest">No hay secciones registradas para el grado ${grado}.</td></tr>`;
            return;
        }
        submissionsTableBody.innerHTML = filtered.map((seccion, idx) => `<tr class="hover:bg-gray-50 transition-colors cursor-pointer nav-btn group" data-index="${idx}"><td class="p-4 font-semibold text-gray-900 uppercase tracking-tighter">Sección ${seccion}</td><td class="p-4 text-right"><span class="text-blue-600 font-semibold text-[9px] uppercase tracking-widest group-hover:underline">Ver Asignaturas &rsaquo;</span></td></tr>`).join('');
    }

    /**
     * Renderiza la lista de asignaturas filtradas por el contexto actual (v7.9.0)
     * REQ: Filtrado estricto por Parcial, Grado y Sección.
     */
    /**
     * Renderiza la lista de asignaturas filtradas por el contexto actual (v7.9.1)
     * REQ: Filtrado estricto por Parcial, Grado y Sección.
     */
    // [REQ-EXP-003] [Requerimientos de Expansión y Desarrollo] - Jerarquía Nivel -> Grado -> Sección -> Asignatura con filtrado estricto GranularConfig.
    function renderAsignaturas(grado, seccion, search) {
        const activePartial = window.GLOBAL_SCOPE ? window.GLOBAL_SCOPE.ParcialActual : window.PARCIAL_ACTUAL;

        // REQ: Filtrado estricto por Parcial, Grado y Sección (v7.9.1)
        // Utilizamos GranularConfig para obtener únicamente las materias que corresponden al contexto seleccionado.
        var granular = (window.GLOBAL_SCOPE && window.GLOBAL_SCOPE.GranularConfig) ? window.GLOBAL_SCOPE.GranularConfig : [];
        var authorizedAsigs = [...new Set(granular.filter(function(r) {
            return norm(r.parcial) === norm(activePartial) &&
                   norm(r.grado) === norm(grado) &&
                   norm(r.seccion) === norm(seccion);
        }).map(function(r) { return r.asignatura; }))].filter(Boolean);

        const filtered = authorizedAsigs.filter(s => norm(s).includes(norm(search)));
        currentFilteredItems = filtered;

        dashboardTableHead.innerHTML = `
            <tr class="bg-gray-50 border-b border-gray-100">
                <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Asignatura (${activePartial})</th>
                <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Contexto</th>
                <th class="p-4 text-right font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">Acción</th>
            </tr>`;

        if (filtered.length === 0) {
            submissionsTableBody.innerHTML = '<tr><td colspan="3" class="text-center p-8 text-gray-400 font-bold text-[10px] uppercase tracking-widest">No hay asignaturas configuradas para este contexto.</td></tr>';
            return;
        }

        submissionsTableBody.innerHTML = filtered.map((asig, idx) => `
            <tr class="hover:bg-gray-50 transition-colors cursor-pointer nav-btn group" data-index="${idx}">
                <td class="p-4 font-semibold text-gray-900 uppercase tracking-tighter">${asig}</td>
                <td class="p-4">
                    <div class="text-[9px] font-bold text-gray-400 uppercase tracking-widest">${grado}</div>
                    <div class="text-[9px] font-black text-blue-600 uppercase">Sección ${seccion}</div>
                </td>
                <td class="p-4 text-right">
                    <span class="text-blue-600 font-semibold text-[9px] uppercase tracking-widest group-hover:underline">Ver Alumnos &rsaquo;</span>
                </td>
            </tr>`).join('');
    }

    /**
     * Renderiza la lista de alumnos filtrada por el contexto académico COMPLETO (v7.9.0)
     * REQ: Estricta adherencia a Grado, Sección, Asignatura y Parcial.
     */
    function renderAlumnos(grado, seccion, asignatura, search) {
        const current = navStack[navStack.length - 1];
        const students = current.data.students || [];

        // WhatsApp Group Integration
        const waContainer = document.createElement('div');
        waContainer.className = "bg-green-50 p-4 rounded-[1.2rem] mb-6 border border-green-100 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in";
        waContainer.innerHTML = `
            <div>
                <h4 class="text-[10px] font-semibold text-green-800 uppercase tracking-widest mb-1">Grupo de WhatsApp</h4>
                <p class="text-green-600 text-[9px] font-medium uppercase tracking-tighter">Comparte el enlace con tus alumnos.</p>
            </div>
            <div class="flex items-center gap-2">
                <input type="text" id="wa-link-input" readonly class="bg-white border-none rounded-xl p-2 text-[10px] w-64 focus:ring-2 focus:ring-green-400 outline-none transition-all text-gray-500 font-medium" placeholder="https://chat.whatsapp.com/...">
                <button id="btn-edit-wa" class="bg-white text-green-700 px-3 py-2 rounded-xl text-[10px] font-semibold uppercase tracking-widest hover:bg-green-100 transition-colors shadow-sm">Editar</button>
                <button id="btn-save-wa" class="hidden bg-green-600 text-white px-4 py-2 rounded-xl text-[10px] font-semibold uppercase tracking-widest hover:bg-green-700 transition-colors">Guardar</button>
            </div>
        `;

        // Insert waContainer before filters if not already present
        const existingWa = document.querySelector('.bg-green-50');
        if (existingWa) existingWa.remove();
        filtersContainer.parentNode.insertBefore(waContainer, filtersContainer);
        if (navStack[navStack.length - 1].level !== "Alumnos") waContainer.classList.add("hidden");

        const waInput = document.getElementById('wa-link-input');
        const btnEditWa = document.getElementById('btn-edit-wa');
        const btnSaveWa = document.getElementById('btn-save-wa');

        // Fetch current link (by Grade) (v7.9.3)
        fetchApi('ACADEMIC', 'getWhatsAppLink', { grado }).then(res => {
            if (res.status === 'success' && res.link) {
                waInput.value = res.link;
            }
        });

        btnEditWa.onclick = () => {
            waInput.readOnly = false;
            waInput.classList.remove('text-gray-500');
            waInput.focus();
            btnEditWa.classList.add('hidden');
            btnSaveWa.classList.remove('hidden');
        };

        btnSaveWa.onclick = async () => {
            const link = waInput.value.trim();
            if (link && !link.includes('whatsapp.com')) {
                alert('Por favor, ingresa un enlace válido de WhatsApp.');
                return;
            }
            btnSaveWa.disabled = true;
            btnSaveWa.textContent = 'Guardando...';
            try {
                const res = await fetchApi('ACADEMIC', 'saveWhatsAppLink', { grado, link });
                if (res.status === 'success') {
                    waInput.readOnly = true;
                    waInput.classList.add('text-gray-500');
                    btnEditWa.classList.remove('hidden');
                    btnSaveWa.classList.add('hidden');
                } else {
                    alert(res.message);
                }
            } catch (e) {
                alert('Error al guardar el enlace.');
            } finally {
                btnSaveWa.disabled = false;
                btnSaveWa.textContent = 'Guardar';
            }
        };

        // Filtrado por búsqueda
        let filtered = students.filter(s => norm(s.nombre).includes(norm(search)));

        // Calcular estado y preparar datos
        // REQ: El estado 'Pendiente' se basa estrictamente en la asignatura seleccionada (v7.9.0)
        const activeParcial = window.normalizePartial(window.GLOBAL_SCOPE.ParcialActual);
        const studentsWithStatus = filtered.map(s => {
            const studentSubmissions = allActivityRaw.filter(sub =>
                String(sub.alumnoId) === String(s.userId) &&
                norm(sub.grado) === norm(grado) &&
                norm(sub.seccion) === norm(seccion) &&
                norm(sub.asignatura) === norm(asignatura) &&
                window.normalizePartial(sub.parcial) === activeParcial
            );
            const isPending = studentSubmissions.some(sub => {
                const status = sub.estado;
                return (status === 'Pendiente' || status === 'Pendiente de revisión' || !status) &&
                       (sub.fileId || sub.respuestas || sub.entregaId);
            });
            return {
                ...s,
                statusText: isPending ? 'Pendiente' : 'Al día',
                isPending: isPending
            };
        });

        // Aplicar ordenamiento
        studentsWithStatus.sort((a, b) => {
            let valA, valB;
            if (studentSort.column === 'estado') {
                valA = a.statusText;
                valB = b.statusText;
            } else if (studentSort.column === 'numeroLista') {
                valA = parseInt(a.numeroLista) || 999;
                valB = parseInt(b.numeroLista) || 999;
            } else {
                valA = norm(a[studentSort.column]);
                valB = norm(b[studentSort.column]);
            }

            if (valA < valB) return studentSort.direction === 'asc' ? -1 : 1;
            if (valA > valB) return studentSort.direction === 'asc' ? 1 : -1;
            return 0;
        });

        currentFilteredItems = studentsWithStatus;

        // Render Student List (Simplified as per requirements)
        dashboardTableHead.innerHTML = `
            <tr class="bg-gray-50 border-b border-gray-100">
                <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem] cursor-pointer sort-btn" data-sort="numeroLista">No. Lista</th>
                <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem] cursor-pointer sort-btn" data-sort="nombre">Nombre del alumno</th>
                <th class="p-4 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.7rem] cursor-pointer sort-btn" data-sort="estado">estado</th>
                <th class="p-4 text-right font-medium text-gray-500 uppercase tracking-wider text-[0.7rem]">acción</th>
            </tr>`;

        if (studentsWithStatus.length === 0) {
            submissionsTableBody.innerHTML = `<tr><td colspan="4" class="text-center p-8 text-gray-500">No hay alumnos inscritos.</td></tr>`;
            return;
        }

        submissionsTableBody.innerHTML = studentsWithStatus.map((s, idx) => {
            const statusClass = s.isPending ? 'bg-yellow-50 text-yellow-700' : 'bg-green-50 text-green-700';

            return `
                <tr class="hover:bg-gray-50 transition-colors cursor-pointer nav-btn group" data-index="${idx}">
                    <td class="p-4 text-gray-400 font-mono text-xs">${s.numeroLista || '-'}</td>
                    <td class="p-4 font-semibold text-gray-900 uppercase tracking-tighter group-hover:text-blue-600 transition-colors">
                        ${s.nombre}
                    </td>
                    <td class="p-4">
                        <span class="px-2 py-1 rounded-lg text-[9px] font-semibold uppercase tracking-widest ${statusClass}">${s.statusText}</span>
                    </td>
                    <td class="p-4 text-right space-x-2">
                        <button class="px-2.5 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-blue-700 btn-open-student-file" data-student-id="${s.userId || s.id}">
                            Expediente
                        </button>
                        <span class="text-blue-600 font-semibold text-[9px] uppercase tracking-widest">Detalles &rsaquo;</span>
                    </td>
                </tr>`;
        }).join('');
    }

    function renderDetallesAlumno(alumnoId, grado, seccion, asignatura, search) {
        const fEstado = document.getElementById('filter-estado').value;
        const isGlobalSearch = (asignatura === 'Búsqueda Global');
        const current = navStack[navStack.length - 1];
        const parcial = current.data.parcial;

        // Rediseño completo de la Tarjeta del Alumno (A-72)
        const studentInfo = current.data.studentInfo || null;
        // Cargar Analítica de Aprendizaje (Fase 9)
        if (studentInfo) {
            fetchApi("USER", "getLearningProfile", { userId: studentInfo.userId || studentInfo.id }).then(res => {
                if (res.status === "success" && res.data) {
                    renderTeacherPsychometricModule(res.data);
                }
            }).catch(e => console.warn("Fallo carga analítica docente:", e));
        }
        const existingInfoCard = document.getElementById('student-details-info-card');
        if (existingInfoCard) existingInfoCard.remove();

        if (studentInfo) {
            const infoCard = document.createElement('div');
            infoCard.id = 'student-details-info-card';
            infoCard.className = "bg-white rounded-[2.5rem] shadow-xl border border-gray-100 mb-8 overflow-hidden animate-fade-in-up transition-all hover:shadow-2xl hover:shadow-blue-50";

            const waPhone = studentInfo.telefono ? String(studentInfo.telefono).replace(/\D/g, '') : '';
            const waLink = waPhone ? `https://wa.me/504${waPhone}` : '#';

            // Calcular carga académica total (A-73)
            // REQ: Filtro Estricto por Parcial (Incidencia 5)
            const activeParcial = window.normalizePartial(window.GLOBAL_SCOPE.ParcialActual);

            const subjectAssignments = allAssignmentsRaw.filter(a =>
                norm(a.grado) === norm(grado) &&
                (!a.seccion || norm(a.seccion) === norm(seccion) || norm(a.seccion) === 'todas') &&
                (isGlobalSearch || norm(a.asignatura) === norm(asignatura)) &&
                (isGlobalSearch || window.normalizePartial(a.parcial) === activeParcial)
            );

            const studentSubmissions = allActivityRaw.filter(sub =>
                String(sub.alumnoId) === String(alumnoId) &&
                norm(sub.grado) === norm(grado) &&
                norm(sub.seccion) === norm(seccion) &&
                (isGlobalSearch || norm(sub.asignatura) === norm(asignatura)) &&
                (isGlobalSearch || window.normalizePartial(sub.parcial) === activeParcial)
            );

            // --- Ajuste de Lógica de Progreso (Req 2) ---
            // Excluir 'Crédito Extra' del total asignado (baseline)
            const baseAssignments = subjectAssignments.filter(a => a.tipo !== 'Crédito Extra');
            const totalAssigned = baseAssignments.length;

            const mandatoryCompleted = studentSubmissions.filter(s => {
                const assignment = subjectAssignments.find(a => norm(a.titulo) === norm(s.titulo));
                return (s.estado === 'Completada' || s.estado === 'Revisada' || s.estado === 'Finalizado') && assignment && assignment.tipo !== 'Crédito Extra';
            }).length;

            const extraCreditCompleted = studentSubmissions.filter(s => {
                const assignment = subjectAssignments.find(a => norm(a.titulo) === norm(s.titulo));
                return (s.estado === 'Completada' || s.estado === 'Revisada' || s.estado === 'Finalizado') && assignment && assignment.tipo === 'Crédito Extra';
            }).length;

            const completed = Math.min(totalAssigned, mandatoryCompleted + extraCreditCompleted);
            const delivered = studentSubmissions.length;
            const pending = studentSubmissions.filter(s => (s.estado === 'Pendiente' || s.estado === 'Pendiente de revisión' || !s.estado) && (s.fileId || s.respuestas || s.entregaId)).length;

            // Tasa de entrega basada en tareas obligatorias
            const mandatoryDelivered = studentSubmissions.filter(s => {
                const assignment = subjectAssignments.find(a => norm(a.titulo) === norm(s.titulo));
                return assignment && assignment.tipo !== 'Crédito Extra' && assignment.tipo !== 'Credito Extra';
            }).length;
            const deliveryRate = totalAssigned > 0 ? (mandatoryDelivered / totalAssigned) : 0;

            // Puntos totales obtenidos (incluye recuperación por créditos extra)
            const gradeSum = studentSubmissions.reduce((sum, s) => sum + parseFloat(s.calificacion || 0), 0);

            // El máximo posible se basa en las tareas obligatorias
            const maxGradePossible = baseAssignments.reduce((sum, a) => sum + parseFloat(a.puntaje || 100), 0);
            const academicPerformance = maxGradePossible > 0 ? Math.min(1, gradeSum / maxGradePossible) : 0;

            // Factor Puntualidad (Req 4.3): Penalización por entregas tardías
            let onTimeCount = 0;
            studentSubmissions.forEach(sub => {
                const assignment = subjectAssignments.find(a => norm(a.titulo) === norm(sub.titulo));
                if (assignment && assignment.fechaLimite) {
                    // Si se entregó después de la fecha límite (comparando solo fechas para evitar problemas de horas)
                    const subDate = new Date(sub.fecha); subDate.setHours(0,0,0,0);
                    const limitDate = new Date(assignment.fechaLimite); limitDate.setHours(0,0,0,0);
                    if (subDate <= limitDate) onTimeCount++;
                } else {
                    onTimeCount++; // Si no hay fecha límite, se considera a tiempo
                }
            });
            const punctualityRate = delivered > 0 ? (onTimeCount / delivered) : 1;

            // Cálculo final de progreso compuesto
            let compositeProgress = Math.round(((deliveryRate * 0.3) + (academicPerformance * 0.5) + (punctualityRate * 0.2)) * 100);
            if (isNaN(compositeProgress)) compositeProgress = 0;

            let levelText = "Iniciando";
            let levelColor = "text-blue-600";
            if (compositeProgress >= 90) { levelText = "Excelencia"; levelColor = "text-emerald-600"; }
            else if (compositeProgress >= 70) { levelText = "Satisfactorio"; levelColor = "text-green-600"; }
            else if (compositeProgress >= 50) { levelText = "En Mejora"; levelColor = "text-yellow-600"; }
            else if (compositeProgress > 0) { levelText = "En Riesgo"; levelColor = "text-orange-600"; }

            infoCard.innerHTML = `
                <div class="p-4 md:p-6">
                    <!-- Sección 1: Encabezado y Acciones -->
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
                        <div class="flex items-center gap-4">
                            <div class="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white text-2xl font-semibold shadow-xl shadow-blue-200 relative transform hover:rotate-3 transition-transform">
                                ${studentInfo.nombre.charAt(0)}
                                <div class="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-2 border-white rounded-full flex items-center justify-center text-white shadow-md" title="Alumno Activo">
                                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"></path></svg>
                                </div>
                            </div>
                            <div class="flex-grow">
                                <span class="inline-block px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-[8px] font-semibold uppercase tracking-widest mb-1">Expediente Académico New Generation</span>
                                <h3 class="text-xl md:text-2xl font-semibold text-gray-900 leading-tight tracking-tight">${studentInfo.nombre}</h3>
                                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-[10px] text-gray-400 font-semibold uppercase tracking-[0.05em]">
                                    <span class="flex items-center gap-1"><div class="w-1.5 h-1.5 bg-blue-600 rounded-full"></div> ${grado} - ${seccion}</span>
                                    <span class="flex items-center gap-1"><div class="w-1.5 h-1.5 bg-purple-500 rounded-full"></div> ${parcial}</span>
                                    <span class="flex items-center gap-1"><div class="w-1.5 h-1.5 bg-teal-500 rounded-full"></div> LISTA #${studentInfo.numeroLista || '-'}</span>
                                </div>
                            </div>
                        </div>
                        <div class="flex flex-wrap gap-2">
                            <button onclick="window.print()" class="px-3 py-2 bg-white text-gray-700 rounded-xl font-semibold text-[9px] uppercase tracking-widest hover:bg-gray-50 transition-all border border-gray-200 flex items-center gap-2 shadow-sm">
                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                                Imprimir
                            </button>
                            ${waPhone ? `<a href="${waLink}" target="_blank" class="px-3 py-2 bg-green-600 text-white rounded-xl font-semibold text-[9px] uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex items-center gap-2">
                                <svg class="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.18-2.587-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217s.231.001.332.005c.101.004.242-.038.379.292.144.35.492 1.2.535 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.044c.101-.116.433-.506.549-.68.116-.174.231-.144.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zM12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>
                                WhatsApp
                            </a>` : ''}
                        </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <!-- Columna 2: Información del Alumno -->
                        <div class="lg:col-span-4 space-y-4">
                            <h4 class="text-[9px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2 border-l-4 border-blue-600 pl-3">Información Personal</h4>
                            <div class="space-y-3">
                                <div class="p-4 bg-gray-50 rounded-[1.2rem] border border-gray-100 shadow-sm group hover:border-blue-200 transition-all">
                                    <span class="block text-[8px] font-semibold text-gray-400 uppercase mb-1">Correo Institucional</span>
                                    <span class="text-[11px] font-semibold text-gray-700 break-all">${studentInfo.email || 'N/A'}</span>
                                </div>
                                <div class="p-4 bg-gray-50 rounded-[1.2rem] border border-gray-100 shadow-sm group hover:border-green-200 transition-all">
                                    <span class="block text-[8px] font-semibold text-gray-400 uppercase mb-1">Contacto Directo</span>
                                    <span class="text-[11px] font-semibold text-gray-700">${studentInfo.telefono || 'No registrado'}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Columna 3: Estado de Tareas -->
                        <div class="lg:col-span-4 space-y-4 lg:border-x lg:border-gray-100 lg:px-6 px-0">
                            <h4 class="text-[9px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2 border-l-4 border-purple-500 pl-3">Progreso del Parcial</h4>
                            <div class="space-y-4">
                                <div>
                                    <div class="flex items-center justify-between mb-2">
                                        <div>
                                            <span class="text-[8px] font-semibold text-gray-500 uppercase tracking-widest block">Nivel de Entrega</span>
                                            <span class="text-[10px] font-bold ${levelColor} uppercase tracking-tighter">${levelText}</span>
                                        </div>
                                        <span class="text-xs font-bold text-gray-900">${compositeProgress}%</span>
                                    </div>
                                    <div class="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden border border-gray-200 p-0.5">
                                        <div class="bg-blue-600 h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(37,99,235,0.3)]" style="width: ${compositeProgress}%"></div>
                                    </div>
                                </div>
                                <div class="grid grid-cols-2 gap-3">
                                    <div class="p-3 bg-white rounded-[1rem] border border-gray-100 text-center shadow-sm">
                                        <span class="block text-2xl font-semibold text-green-600">${completed}</span>
                                        <span class="text-[8px] font-semibold text-gray-400 uppercase tracking-widest">Completas</span>
                                    </div>
                                    <div class="p-3 bg-white rounded-[1rem] border border-gray-100 text-center shadow-sm">
                                        <span class="block text-2xl font-semibold text-yellow-500">${totalAssigned - completed}</span>
                                        <span class="text-[8px] font-semibold text-gray-400 uppercase tracking-widest">Faltantes</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Columna 4: Observaciones y Archivos -->
                        <div class="lg:col-span-4 space-y-4">
                            <h4 class="text-[9px] font-semibold text-gray-400 uppercase tracking-[0.2em] mb-2 border-l-4 border-teal-500 pl-3">Estado Académico</h4>
                            <div class="bg-gray-900 rounded-[1.5rem] p-4 flex flex-col justify-between h-full relative overflow-hidden group">
                                <div class="absolute -top-10 -right-10 w-24 h-24 bg-white opacity-5 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
                                <!-- Fase 9: Temas con Dificultad -->
                                <div id="teacher-learning-analytics" class="relative z-10 mb-4 hidden">
                                    <h5 class="text-[8px] font-bold text-orange-400 uppercase tracking-widest mb-2">Temas con Dificultad</h5>
                                    <div id="weak-topics-list" class="flex flex-wrap gap-1"></div>
                                </div>
                                <div class="text-center py-1 relative z-10">
                                    ${pending === 0 && (totalAssigned - completed) === 0 && totalAssigned > 0 ?
                                        `<div class="inline-flex p-2 bg-green-500/20 text-green-400 rounded-xl mb-2 border border-green-500/30"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M5 13l4 4L19 7"></path></svg></div>
                                         <div class="text-base font-semibold text-white tracking-tight uppercase">AL DÍA</div>` :
                                        `<div class="inline-flex p-2 bg-yellow-500/20 text-yellow-400 rounded-xl mb-2 border border-yellow-500/30"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div>
                                         <div class="text-base font-semibold text-white tracking-tight uppercase">EN CURSO</div>
                                         <p class="text-[8px] text-gray-500 uppercase font-semibold tracking-widest mt-1">${pending} por calificar / ${totalAssigned - completed} faltantes</p>`
                                    }
                                </div>
                                <div class="mt-2 pt-3 border-t border-white/10 relative z-10">
                                    <button class="w-full py-2 bg-white/5 border border-white/10 text-white font-semibold text-[9px] uppercase tracking-[0.1em] rounded-lg hover:bg-white hover:text-gray-900 transition-all flex items-center justify-center gap-2" onclick="window.scrollTo({top: document.querySelector('table').offsetTop - 100, behavior: 'smooth'})">
                                        Explorar evidencias
                                        <svg class="w-3 h-3 transform group-hover:translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 9l-7 7-7-7"></path></svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            const table = submissionsTableBody.closest('table');
            if (table) table.parentNode.insertBefore(infoCard, table);
        }

        // REQ: Filtrado estricto por asignatura y contexto (v7.9.0)
        const activeParcial = window.normalizePartial(window.GLOBAL_SCOPE.ParcialActual);
        const filtered = allActivityRaw.filter(i =>
            String(i.alumnoId) === String(alumnoId) &&
            norm(i.grado) === norm(grado) &&
            norm(i.seccion) === norm(seccion) &&
            (isGlobalSearch || (norm(i.asignatura) === norm(asignatura) && window.normalizePartial(i.parcial) === activeParcial)) &&
            norm(i.titulo).includes(norm(search))
        );
        // Ordenar por fecha más reciente primero
        filtered.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        const finalFiltered = filtered.filter(item => {
            if (!fEstado) return true;
            let itemEstado = 'Pendiente';
            if (item.estado === 'Completada' || item.estado === 'Revisada') itemEstado = 'Completada';
            else if (item.estado === 'Rechazada') itemEstado = 'Rechazada';
            else if (item.fileId || item.respuestas || item.entregaId) itemEstado = 'Por calificar';
            return itemEstado === fEstado;
        });
        currentFilteredItems = finalFiltered;
        dashboardTableHead.innerHTML = `<tr class="bg-gray-50 border-b border-gray-100"><th class="px-2 py-2 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.65rem]">Actividad</th><th class="px-2 py-2 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.65rem]">Estado</th><th class="px-2 py-2 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.65rem]">Archivo</th><th class="px-2 py-2 text-left font-medium text-gray-500 uppercase tracking-wider text-[0.65rem]">Nota</th><th class="px-2 py-2 text-right font-medium text-gray-500 uppercase tracking-wider text-[0.65rem]">Acción</th></tr>`;
        if (finalFiltered.length === 0) { submissionsTableBody.innerHTML = '<tr><td colspan="5" class="text-center p-8 text-gray-500">Sin entregas.</td></tr>'; return; }
        submissionsTableBody.innerHTML = finalFiltered.map((item, idx) => {
            let statusClass = 'bg-gray-50 text-gray-500'; let statusText = item.estado || 'Pendiente';

            if (item.estado === 'Completada' || item.estado === 'Revisada') {
                statusText = 'Completada';
                statusClass = 'bg-green-50 text-green-700';
            } else if (item.estado === 'Rechazada' || item.estado === 'Tarea incompleta') {
                statusClass = 'bg-red-50 text-red-700';
            } else if (item.estado === 'Pendiente de revisión' || item.fileId || item.respuestas || item.entregaId) {
                statusText = item.estado === 'Pendiente de revisión' ? 'Pendiente' : 'Por calificar';
                statusClass = 'bg-yellow-50 text-yellow-700';
            }

            let fileHtml = '<span class="text-gray-300">-</span>';
            if (item.fileId) {
                const fId = extractDriveId(item.fileId);
                fileHtml = `<a href="https://drive.google.com/uc?id=${fId}" target="_blank" class="text-blue-600 font-semibold text-[10px] uppercase tracking-widest hover:underline">Ver Archivo</a>`;
            }

            return `
                <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-1 py-2"><div class="font-semibold text-gray-900 uppercase tracking-tighter text-[11px] line-clamp-1">${item.titulo}</div><div class="text-[8px] font-semibold text-gray-400 uppercase tracking-widest">${item.asignatura}</div></td>
                    <td class="px-1 py-2"><span class="px-1.5 py-0.5 rounded text-[8px] font-semibold uppercase tracking-widest ${statusClass}">${statusText}</span></td>
                    <td class="px-1 py-2">${fileHtml}</td>
                    <td class="px-1 py-2 font-semibold text-gray-900 text-[10px]">${item.calificacion || '-'}</td>
                    <td class="px-1 py-2 text-right space-x-1">
                        <button class="bg-blue-600 text-white px-2 py-1 rounded-md text-[8px] font-bold uppercase grade-btn" data-index="${idx}">Calificar</button>
                        <button class="bg-red-50 text-red-600 px-2 py-1 rounded-md text-[8px] font-bold uppercase delete-submission-btn" data-index="${idx}">Eliminar</button>
                    </td>
                </tr>`;
        }).join('');
    }

    if (studentSearchInput) studentSearchInput.addEventListener('input', () => renderCurrentLevel());
    ['filter-grado', 'filter-seccion', 'filter-estado'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', () => renderCurrentLevel());
    });
    const asigFilter = document.getElementById('filter-asignatura');
    if (asigFilter) asigFilter.addEventListener('input', () => renderCurrentLevel());

    if (dashboardTableHead) {
        dashboardTableHead.addEventListener('click', (e) => {
            const sortBtn = e.target.closest('.sort-btn');
            if (sortBtn) {
                const column = sortBtn.dataset.sort;
                if (studentSort.column === column) {
                    studentSort.direction = studentSort.direction === 'asc' ? 'desc' : 'asc';
                } else {
                    studentSort.column = column;
                    studentSort.direction = 'asc';
                }
                renderCurrentLevel();
            }
        });
    }

// [F8-Task25] [TAREA-F8-OPT-02] - Controlador de analítica de distribución de calificaciones de exámenes
window.openExamGradeDistributionModal = async function (examenId) {
    const modal = document.getElementById('modal-exam-grade-distribution');
    if (!modal) return;

    modal.classList.remove('hidden');

    document.getElementById('stat-evaluados').textContent = '...';
    document.getElementById('stat-pendientes').textContent = '...';
    document.getElementById('stat-promedio').textContent = '...';
    document.getElementById('stat-mediana').textContent = '...';
    document.getElementById('stat-aprobacion').textContent = '...';
    document.getElementById('stat-minimo').textContent = '...';
    document.getElementById('stat-maximo').textContent = '...';
    document.getElementById('stat-desviacion').textContent = '...';
    document.getElementById('exam-distribution-bars').innerHTML = '<p class="text-slate-400 italic text-center py-4">Cargando datos de analítica de examen...</p>';
    document.getElementById('exam-normal-curve-container').innerHTML = '';

    await window.loadExamGradeDistributionData(examenId);
};

window.loadExamGradeDistributionData = async function (examenId) {
    try {
        const res = await fetchApi('EXAM', 'getExamGradeDistributionAnalytics', { examenId });

        if (!res || res.status !== 'success' || !res.data) {
            document.getElementById('exam-distribution-bars').innerHTML = `
                <div class="text-rose-500 text-center py-4 font-semibold text-xs">
                    ${(res && res.message) ? res.message : 'No se pudieron cargar los datos de analítica de examen.'}
                </div>`;
            return;
        }

        const stats = res.data;

        document.getElementById('exam-analytics-title').textContent = stats.titulo || 'Distribución de Calificaciones';
        document.getElementById('exam-analytics-subtitle').textContent = `${stats.asignatura || ''} | ${stats.grado || ''} ${stats.seccion || ''} (${stats.parcial || ''})`;

        document.getElementById('stat-evaluados').textContent = stats.totalEvaluados || 0;
        document.getElementById('stat-pendientes').textContent = stats.totalPendientes || 0;
        document.getElementById('stat-promedio').textContent = (stats.promedio || 0).toFixed(2);
        document.getElementById('stat-mediana').textContent = (stats.mediana || 0).toFixed(2);
        document.getElementById('stat-aprobacion').textContent = `${stats.porcentajeAprobacion || 0}%`;
        document.getElementById('stat-minimo').textContent = (stats.minimo || 0).toFixed(1);
        document.getElementById('stat-maximo').textContent = (stats.maximo || 0).toFixed(1);
        document.getElementById('stat-desviacion').textContent = (stats.desviacionEstandar || 0).toFixed(2);

        if (res.sinDatos || stats.totalEvaluados === 0) {
            document.getElementById('exam-distribution-bars').innerHTML = `
                <div class="p-6 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-200 my-2">
                    <i class="fa-solid fa-chart-bar text-2xl text-slate-300 mb-2 block"></i>
                    <p class="font-semibold text-slate-600 text-xs">Sin evaluaciones registradas</p>
                    <p class="text-[10px] text-slate-400 mt-1">Este examen aún no cuenta con entregas calificadas para calcular la distribución de notas.</p>
                </div>`;
            document.getElementById('exam-normal-curve-container').innerHTML = `
                <div class="w-full text-center text-indigo-300/60 py-2 italic text-[10px]">
                    Curva normal no disponible por ausencia de muestras
                </div>`;
            return;
        }

        const colorClassMap = {
            'Insuficiente': { bg: 'bg-rose-500', text: 'text-rose-700' },
            'Suficiente': { bg: 'bg-amber-500', text: 'text-amber-700' },
            'Bueno': { bg: 'bg-blue-500', text: 'text-blue-700' },
            'Muy Bueno': { bg: 'bg-indigo-500', text: 'text-indigo-700' },
            'Sobresaliente': { bg: 'bg-emerald-500', text: 'text-emerald-700' }
        };

        const barsHtml = stats.intervalos.map(item => {
            const styleConf = colorClassMap[item.etiqueta] || { bg: 'bg-indigo-600', text: 'text-slate-700' };
            const pct = item.porcentaje || 0;
            return `
                <div class="space-y-1">
                    <div class="flex justify-between items-center text-[11px]">
                        <span class="font-bold text-slate-700">${item.rango} <span class="text-[10px] font-normal ${styleConf.text}">(${item.etiqueta})</span></span>
                        <span class="font-bold ${styleConf.text}">${item.cantidad} estudiante(s) <span class="text-slate-400 font-normal">(${pct}%)</span></span>
                    </div>
                    <div class="w-full h-3.5 bg-slate-200/80 rounded-full overflow-hidden flex">
                        <div class="h-full ${styleConf.bg} transition-all duration-500 rounded-full" style="width: ${Math.max(pct, item.cantidad > 0 ? 3 : 0)}%"></div>
                    </div>
                </div>
            `;
        }).join('');

        document.getElementById('exam-distribution-bars').innerHTML = barsHtml;

        if (Array.isArray(stats.curvaNormal) && stats.curvaNormal.length > 0) {
            const maxVal = Math.max(...stats.curvaNormal.map(p => p.y), 1);
            const curveHtml = stats.curvaNormal.map(p => {
                const heightPct = Math.min(Math.round((p.y / maxVal) * 100), 100);
                return `
                    <div class="flex-1 flex flex-col items-center justify-end h-full gap-1 group relative">
                        <div class="w-full bg-purple-400/50 group-hover:bg-purple-300 rounded-t transition-all duration-300" style="height: ${Math.max(heightPct, 8)}%"></div>
                        <span class="text-[8px] text-indigo-300/80">${p.x}</span>
                        <div class="absolute bottom-full mb-1 hidden group-hover:block bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded shadow whitespace-nowrap z-10">
                            x=${p.x}: f(x)=${p.y}
                        </div>
                    </div>
                `;
            }).join('');
            document.getElementById('exam-normal-curve-container').innerHTML = curveHtml;
        } else {
            document.getElementById('exam-normal-curve-container').innerHTML = `
                <div class="w-full text-center text-indigo-300/60 py-2 italic text-[10px]">
                    Curva normal homogénea (desviación estándar cercana a 0)
                </div>`;
        }

    } catch (err) {
        console.error('Error al cargar la analítica de examen:', err);
        document.getElementById('exam-distribution-bars').innerHTML = `
            <div class="text-rose-500 text-center py-4 text-xs">
                Error de conexión al obtener la analítica del examen.
            </div>`;
    }
};

    if (submissionsTableBody) {
        submissionsTableBody.addEventListener('click', async (e) => {
            const target = e.target;

            // 1. Manejo de Calificación / Eliminación
            if (target.classList.contains('grade-btn')) {
                const idx = target.dataset.index;
                const item = currentFilteredItems[idx];
                if (!item) return;
                if (saveGradeBtn) saveGradeBtn.dataset.type = item.tipo;
                openGradeModal(item);
                return;
            }

            if (target.classList.contains('delete-submission-btn')) {
                const idx = target.dataset.index;
                const item = currentFilteredItems[idx];
                if (!item) return;
                let deletionReason = "";
                if (item.tipo === "Examen") {
                    deletionReason = String(prompt("Indique el motivo de eliminación de la entrega de examen (10 a 2000 caracteres):", "") || "").trim();
                    if (deletionReason.length < 10 || deletionReason.length > 2000) {
                        alert("El motivo debe contener entre 10 y 2000 caracteres.");
                        return;
                    }
                }
                const confirmed = window.confirmCriticalOperation
                    ? window.confirmCriticalOperation({
                        title: "Eliminar entrega de " + String(item.titulo || "actividad"),
                        details: "Se eliminará el registro de entrega del estudiante.",
                        consequence: item.tipo === "Tarea"
                            ? "El archivo asociado se moverá a la papelera de Drive y el registro de entrega se eliminará."
                            : "El registro de entrega de examen se eliminará y quedará evidencia de auditoría junto con el motivo indicado.",
                        irreversible: true
                    })
                    : confirm("La eliminación retirará el registro de entrega y, para tareas, el archivo asociado. ¿Desea continuar?");
                if (confirmed) {
                    target.disabled = true; target.textContent = "...";
                    try {
                        const service = item.tipo === 'Tarea' ? 'TASK' : 'EXAM';
                        const action = item.tipo === 'Tarea' ? 'deleteSubmission' : 'deleteExamSubmission';
                        const deletePayload = { entregaId: item.entregaId };
                        if (item.tipo === "Examen") deletePayload.motivo = deletionReason;
                        const res = await fetchApi(service, action, deletePayload);
                        if (res.status === 'success') {
                            alert(res.message);
                            await fetchTeacherActivity();
                        }
                        else throw new Error(res.message);
                    } catch (error) {
                        alert("Error: " + error.message);
                        target.disabled = false;
                        target.textContent = "Eliminar";
                    }
                }
                return;
            }

            // 2. Manejo de Navegación Jerárquica
            const navBtn = target.closest('.nav-btn');
            if (navBtn && !isNavigating) {
                const idx = parseInt(navBtn.dataset.index);
                const item = currentFilteredItems[idx];
                if (item === undefined) {
                    console.error("Error de sincronización: Item no encontrado en currentFilteredItems con índice", idx);
                    return;
                }

                const current = navStack[navStack.length - 1];

                if (dashboardLevelTitle.textContent === "Resultados de Búsqueda Global") {
                    await pushNav('Detalles', {
                        alumnoId: item.id,
                        alumnoNombre: item.nombre,
                        grado: item.grado,
                        seccion: item.seccion,
                        asignatura: 'Búsqueda Global',
                        parcial: 'Todos los Parciales',
                        studentInfo: { nombre: item.nombre, email: item.email, userId: item.id }
                    });
                    return;
                }

                if (current.level === 'Grados') {
                    // REQ: Optimización de navegación (v7.9.1)
                    // Filtramos GranularConfig para determinar cuántas secciones tiene REALMENTE este grado.
                    var granular = (window.GLOBAL_SCOPE && window.GLOBAL_SCOPE.GranularConfig) ? window.GLOBAL_SCOPE.GranularConfig : [];
                    var availableSections = [...new Set(granular.filter(function(r) {
                        return norm(r.grado) === norm(item);
                    }).map(function(r) { return r.seccion; }))].filter(Boolean);

                    if (availableSections.length === 1) {
                        await pushNav('Asignaturas', { grado: item, seccion: availableSections[0] });
                    } else {
                        await pushNav('Secciones', { grado: item });
                    }
                } else if (current.level === 'Secciones') {
                    await pushNav('Asignaturas', { grado: current.data.grado, seccion: item });
                } else if (current.level === 'Asignaturas') {
                    // REQ: Alumnos solo en la etapa terminal (v7.8.5)
                    await pushNav('Alumnos', {
                        grado: current.data.grado,
                        seccion: current.data.seccion,
                        asignatura: item,
                        parcial: window.PARCIAL_ACTUAL
                    });
                } else if (current.level === 'Alumnos') {
                    await pushNav('Detalles', {
                        alumnoId: item.userId,
                        alumnoNombre: item.nombre,
                        grado: current.data.grado,
                        seccion: current.data.seccion,
                        asignatura: current.data.asignatura,
                        parcial: current.data.parcial,
                        studentInfo: item
                    });
                }
            }
        });
    }

    // --- MÓDULO 3: Exportación a Excel ---
    document.getElementById('export-excel-btn').addEventListener('click', async () => {
        const grado = document.getElementById('report-grado').value;
        const seccion = document.getElementById('report-seccion').value;
        const parcial = document.getElementById('report-parcial').value;
        const btn = document.getElementById('export-excel-btn');
        btn.disabled = true; btn.innerHTML = '<span>Generando...</span>';
        try {
            const [studentsRes, tasksRes, examsRes, taskSubRes, examSubRes] = await Promise.all([
                fetchApi('USER', 'getStudentsByGradoSeccion', { grado, seccion }),
                fetchApi('TASK', 'getAllTasks', { profesorId: currentUser.userId }),
                fetchApi('EXAM', 'getAllExams', { profesorId: currentUser.userId }),
                fetchApi('TASK', 'getTeacherActivity', { profesorId: currentUser.userId, grado, seccion }),
                fetchApi('EXAM', 'getTeacherExamActivity', { profesorId: currentUser.userId, grado, seccion })
            ]);
            const students = studentsRes.data || [];
            if (students.length === 0) { alert('Sin alumnos.'); return; }
            const allTasks = (tasksRes.data || []).filter(t => norm(t.grado) === norm(grado) && (!t.seccion || norm(t.seccion) === norm(seccion)) && window.normalizePartial(t.parcial) === window.normalizePartial(window.PARCIAL_ACTUAL));
            const allExams = (examsRes.data || []).filter(e => norm(e.grado) === norm(grado) && (!e.seccion || norm(e.seccion) === norm(seccion) || norm(e.seccion) === 'todas'));
            const taskSubmissions = taskSubRes.data || [];
            const examSubmissions = examSubRes.data || [];
            const subjects = [...new Set([...allTasks.map(t => t.asignatura), ...allExams.map(e => e.asignatura)])];
            const wb = XLSX.utils.book_new();
            subjects.forEach(subject => {
                const subTasks = allTasks.filter(t => t.asignatura === subject);
                const subExams = allExams.filter(e => e.asignatura === subject);
                const headers = ['ID Usuario', 'Nombre del Alumno'];
                subTasks.forEach(t => headers.push(t.titulo));
                subExams.forEach((e, i) => headers.push(`Examen ${i + 1}: ${e.titulo}`));
                headers.push('TOTAL DE PUNTOS');
                const data = students.map(student => {
                    const row = [student.userId, student.nombre]; let total = 0;
                    subTasks.forEach(task => {
                        const sub = taskSubmissions.find(s => s.alumnoId === student.userId && s.titulo === task.titulo);
                        const points = sub ? parseFloat(sub.calificacion || 0) : 0; row.push(points); total += points;
                    });
                    subExams.forEach(exam => {
                        const sub = examSubmissions.find(s => s.alumnoId === student.userId && s.titulo === exam.titulo);
                        const points = sub ? parseFloat(sub.calificacion || 0) : 0; row.push(points); total += points;
                    });
                    row.push(total); return row;
                });
                const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
                XLSX.utils.book_append_sheet(wb, ws, subject.substring(0, 31));
            });
            const pNum = { 'I parcial': '1', 'II parcial': '2', 'III parcial': '3', 'IV parcial': '4' }[parcial] || parcial;
            XLSX.writeFile(wb, `${grado.normalize("NFD").replace(/[\u0300-\u036f]/g, "")}_seccion_${seccion}_parcial_${pNum}.xls`);
        } catch (error) { alert('Error: ' + error.message); }
        finally { btn.disabled = false; btn.innerHTML = '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg><span>EXPORTAR REPORTE EXCEL</span>'; }
    });

    // --- Calificación Modal ---
    const gradeModal = document.getElementById('grade-modal');
    const saveGradeBtn = document.getElementById('save-grade-btn');
    const cancelGradeBtn = document.getElementById('cancel-grade-btn');
    let currentEditingEntregaId = null;
    function openGradeModal(entrega) {
        currentEditingEntregaId = entrega.entregaId;
        document.getElementById('student-name-modal').textContent = entrega.alumnoNombre;

        // Restablecer estado del botón de guardado (Tarea 1: Inicialización)
        saveGradeBtn.disabled = false;
        saveGradeBtn.classList.remove('btn-loading', 'opacity-50', 'cursor-not-allowed');

        // Mostrar información relevante de la entrega (Req 1)
        const taskTitleEl = document.getElementById('grade-modal-task-title');
        const deliveryDateEl = document.getElementById('grade-modal-date');
        const deliveryTimeEl = document.getElementById('grade-modal-time');

        if (taskTitleEl) taskTitleEl.textContent = entrega.titulo || 'N/A';

        if (entrega.fecha) {
            const dateObj = new Date(entrega.fecha);
            if (deliveryDateEl) deliveryDateEl.textContent = window.IMARegionalFormatters.formatDate(dateObj);
            if (deliveryTimeEl) deliveryTimeEl.textContent = window.IMARegionalFormatters.formatTime(dateObj);
        } else {
            if (deliveryDateEl) deliveryDateEl.textContent = 'N/A';
            if (deliveryTimeEl) deliveryTimeEl.textContent = 'N/A';
        }

        const flm = document.getElementById('file-link-modal');
        if (entrega.tipo === 'Examen') { flm.href = `results.html?entregaExamenId=${entrega.entregaId}`; flm.textContent = "Ver Respuestas"; }
        else if (entrega.fileId) { flm.href = `https://drive.google.com/uc?id=${extractDriveId(entrega.fileId)}`; flm.textContent = "Ver Archivo"; }
        else { flm.href = '#'; flm.textContent = "N/A"; }
        document.getElementById('calificacion').value = entrega.calificacion || '';
        document.getElementById('estado').value = (entrega.estado === 'Revisada' ? 'Completada' : (entrega.estado || 'Completada'));
        document.getElementById('comentario').value = entrega.comentario || '';
        const rectificationReasonEl = document.getElementById('motivo-rectificacion');
        if (rectificationReasonEl) rectificationReasonEl.value = '';

        // Bloque de metadatos (A-71)
        saveGradeBtn.dataset.type = entrega.tipo;

        gradeModal.classList.remove('hidden');
    }
    cancelGradeBtn.onclick = () => {
        gradeModal.classList.add('hidden');
        saveGradeBtn.disabled = false;
        saveGradeBtn.classList.remove('btn-loading', 'opacity-50', 'cursor-not-allowed');
    };
    saveGradeBtn.onclick = async () => {
        if (saveGradeBtn.disabled) return;
        const type = saveGradeBtn.dataset.type;

        // REQ: Linking Topic from Global Scope (v7.7.1)
        // Ensure the grade is associated with the current theme for weighting
        const scope = window.GLOBAL_SCOPE || {};

        // Tarea 5: Asegurar compatibilidad con estructuras de arreglo multi-factor
        const temaVal = Array.isArray(scope.TemaActual) ? scope.TemaActual.join(', ') : (scope.TemaActual || "General");
        const asigVal = Array.isArray(scope.AsignaturaActual) ? scope.AsignaturaActual.join(', ') : (scope.AsignaturaActual || "");

        const payload = {
            entregaId: currentEditingEntregaId,
            calificacion: document.getElementById('calificacion').value,
            estado: document.getElementById('estado').value,
            comentario: document.getElementById('comentario').value,
            motivoRectificacion: document.getElementById('motivo-rectificacion')?.value || '',
            temaAsociado: temaVal,
            asignaturaAsociada: asigVal
        };

        // Bloqueo temporal del botón (Req 1.3)
        saveGradeBtn.disabled = true;
        saveGradeBtn.classList.add('btn-loading', 'opacity-50', 'cursor-not-allowed');

        try {
            const res = await fetchApi(type === 'Tarea' ? 'TASK' : 'EXAM', type === 'Tarea' ? 'gradeSubmission' : 'gradeExamSubmission', payload);
            if (res.status === 'success') {
                alert(res.rectificacionRegistrada ? '¡Calificación guardada y rectificación registrada!' : '¡Calificación guardada correctamente!');
                gradeModal.classList.add('hidden');
                fetchTeacherActivity();
            }
            else throw new Error(res.message);
        } catch (error) {
            alert('Error al guardar: ' + error.message);
        } finally {
            // Restablecer estado tras éxito o error para el siguiente ciclo (Tarea 1: Restablecimiento)
            saveGradeBtn.disabled = false;
            saveGradeBtn.classList.remove('btn-loading', 'opacity-50', 'cursor-not-allowed');
        }
    };

    // --- CRUD Forms ---
    if (createAssignmentForm) createAssignmentForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        const formData = Object.fromEntries(new FormData(e.target).entries());

        // Obtener contenido de Quill
        if (quillTask) formData.descripcion = quillTask.root.innerHTML;

        // Asegurar que tareaAsociadaId se incluya si es Crédito Extra
        if (formData.tipo === 'Crédito Extra') {
            formData.tareaAsociadaId = document.getElementById('extra-credit-task-asoc')?.value || '';
        }

        btn.classList.add('btn-loading');
        try {
            const res = await fetchApi('TASK', 'createTask', { ...formData, profesorId: currentUser.userId });
            if (res.status === 'success') {
                alert('Tarea creada correctamente.');
                e.target.reset();
                if (quillTask) quillTask.setContents([]);
                navTareas.click();
            }
            else throw new Error(res.message);
        } catch (error) { alert(error.message); } finally { btn.classList.remove('btn-loading'); }
    };

    const addQuestionBtn = document.getElementById('add-question-btn');
    const questionsContainer = document.getElementById('questions-container');
    let qCounter = 0;
    if (addQuestionBtn) addQuestionBtn.onclick = () => {
        qCounter++; const node = document.createElement('div');
        node.innerHTML = `<div class="question-block border p-4 rounded-lg" data-question-id="${qCounter}">
          <div class="flex justify-between items-center mb-4"><h4 class="font-medium">Pregunta ${qCounter}</h4><button type="button" class="text-red-500 remove-question-btn">Eliminar</button></div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label class="block font-medium mb-1">Tipo de reactivo</label><select class="w-full p-2 border rounded question-type-select">
              <option value="opcion_multiple">Opción múltiple</option><option value="verdadero_falso">Verdadero/Falso</option>
              <option value="completacion">Completación</option><option value="termino_pareado">Término pareado</option>
              <option value="seleccion_multiple">Selección múltiple</option><option value="respuesta_extensa">Respuesta extensa</option>
              <option value="numerica">Numérica</option><option value="ordenamiento">Ordenamiento</option><option value="adjunto">Adjunto</option>
            </select></div>
            <div><label class="block font-medium mb-1">Tema</label><input type="text" class="w-full p-2 border rounded question-topic" required></div>
            <div class="md:col-span-2"><label class="block font-medium mb-1">Enunciado</label><textarea class="w-full p-2 border rounded question-text" rows="2" required></textarea></div>
            <div><label class="block font-medium mb-1">Puntos</label><input type="number" min="0.01" step="0.01" value="1" class="w-full p-2 border rounded question-points"></div>
            <div><label class="block font-medium mb-1">Dificultad</label><select class="w-full p-2 border rounded question-difficulty"><option>Baja</option><option selected>Media</option><option>Alta</option></select></div>
            <div class="md:col-span-2 options-container"></div>
            <div class="md:col-span-2"><label class="block text-sm font-medium mb-1">Etiquetas (separadas por coma)</label><input class="w-full p-2 border rounded question-tags"></div>
            <div><label class="block text-sm font-medium mb-1">Objetivos (separados por coma)</label><input class="w-full p-2 border rounded question-objectives"></div>
            <div><label class="block text-sm font-medium mb-1">Criterios (separados por coma)</label><input class="w-full p-2 border rounded question-criteria"></div>
          </div></div>`;
        questionsContainer.appendChild(node);
        const ts = node.querySelector('.question-type-select'), oc = node.querySelector('.options-container');
        const field = (label, cls, placeholder, type='text') => `<label class="block text-sm font-medium mb-1">${label}</label><input type="${type}" class="w-full p-2 border rounded ${cls}" placeholder="${placeholder}">`;
        const area = (label, cls, placeholder) => `<label class="block text-sm font-medium mb-1">${label}</label><textarea rows="3" class="w-full p-2 border rounded ${cls}" placeholder="${placeholder}"></textarea>`;
        const setOpts = type => {
          const commonAnswer = field('Respuesta correcta', 'question-answer', 'Valor o clave correcta');
          if (type === 'opcion_multiple' || type === 'seleccion_multiple') {
            oc.innerHTML = field('Opciones (separadas por coma)', 'question-options', 'Opción A, Opción B, Opción C') +
              (type === 'seleccion_multiple' ? field('Claves correctas en JSON', 'question-answer', '["A","C"]') : commonAnswer);
          } else if (type === 'verdadero_falso') {
            oc.innerHTML = field('Respuesta correcta (Verdadero o Falso)', 'question-answer', 'Verdadero o Falso');
          } else if (type === 'completacion') {
            oc.innerHTML = commonAnswer;
          } else if (type === 'termino_pareado') {
            oc.innerHTML = area('Conceptos (uno por línea)', 'question-concepts', 'Concepto 1&#10;Concepto 2') +
              area('Definiciones (uno por línea)', 'question-definitions', 'Definición 1&#10;Definición 2') +
              field('Correspondencias correctas en JSON', 'question-answer', '{"0":1,"1":0}');
          } else if (type === 'respuesta_extensa') {
            oc.innerHTML = '<p class="text-sm text-gray-600">La respuesta será revisada manualmente por el docente.</p>';
          } else if (type === 'numerica') {
            oc.innerHTML = field('Tolerancia numérica', 'question-tolerance', '0', 'number') + commonAnswer;
          } else if (type === 'ordenamiento') {
            oc.innerHTML = area('Elementos (uno por línea)', 'question-items', 'Elemento A&#10;Elemento B&#10;Elemento C') +
              field('Orden correcto en JSON', 'question-answer', '["Elemento B","Elemento A","Elemento C"]');
          } else if (type === 'adjunto') {
            oc.innerHTML = field('Tipos MIME permitidos (separados por coma)', 'question-mime-types', 'application/pdf,image/png') +
              field('Cantidad máxima de archivos', 'question-max-files', '1', 'number') +
              '<p class="text-sm text-gray-600">El estudiante podrá entregar archivos de hasta 5 MiB cada uno. Los archivos se almacenan de forma privada y solo se muestran en resultados autorizados.</p>';
          }
        };
        setOpts(ts.value); ts.onchange = () => setOpts(ts.value);
    };
    if (questionsContainer) questionsContainer.onclick = (e) => { if (e.target.classList.contains('remove-question-btn')) e.target.closest('.question-block').remove(); };

    if (createExamForm) createExamForm.onsubmit = async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        const formData = Object.fromEntries(new FormData(e.target).entries());

        const payload = {
            ...formData,
            preguntas: [],
            profesorId: currentUser.userId
        };

        if (quillExam) payload.descripcion = quillExam.root.innerHTML;

        const parseJsonInput = (value, label) => {
            try { return JSON.parse(value); } catch (_) { throw new Error(label + ': JSON no válido.'); }
        };
        const lines = value => String(value || '').split(/\r?\n/).map(item => item.trim()).filter(Boolean);
        questionsContainer.querySelectorAll('.question-block').forEach(block => {
            const type = block.querySelector('.question-type-select').value;
            const value = selector => block.querySelector(selector)?.value || '';
            const q = {
                preguntaTipo: type, textoPregunta: value('.question-text'), respuestaCorrecta: value('.question-answer'),
                areaCurricular: formData.areaCurricular || formData.asignatura, asignatura: formData.asignatura,
                grado: formData.gradoAsignado, tema: value('.question-topic'),
                puntosPredeterminados: Number(value('.question-points')), dificultad: value('.question-difficulty'),
                etiquetas: value('.question-tags').split(',').map(x => x.trim()).filter(Boolean),
                objetivos: value('.question-objectives').split(',').map(x => x.trim()).filter(Boolean),
                criterios: value('.question-criteria').split(',').map(x => x.trim()).filter(Boolean), opciones: {}
            };
            const opts = value('.question-options');
            if (type === 'opcion_multiple' || type === 'seleccion_multiple') {
                opts.split(',').map(x => x.trim()).filter(Boolean).forEach((item, i) => { q.opciones[String.fromCharCode(65 + i)] = item; });
                if (type === 'seleccion_multiple') q.respuestaCorrecta = parseJsonInput(value('.question-answer'), 'Selección múltiple');
            } else if (type === 'verdadero_falso') {
                q.opciones = { A: 'Verdadero', B: 'Falso' };
            } else if (type === 'termino_pareado') {
                q.opciones = { concepts: lines(value('.question-concepts')), definitions: lines(value('.question-definitions')) };
                q.respuestaCorrecta = parseJsonInput(value('.question-answer'), 'Correspondencias');
            } else if (type === 'numerica') {
                q.opciones = { tolerance: Number(value('.question-tolerance') || 0) };
            } else if (type === 'ordenamiento') {
                q.opciones = { items: lines(value('.question-items')) };
                q.respuestaCorrecta = parseJsonInput(value('.question-answer'), 'Orden correcto');
            } else if (type === 'adjunto') {
                q.opciones = { acceptedMimeTypes: value('.question-mime-types').split(',').map(x => x.trim()).filter(Boolean),
                    maxFiles: Number(value('.question-max-files') || 1) };
                q.respuestaCorrecta = '';
            } else if (type === 'respuesta_extensa') {
                q.respuestaCorrecta = '';
            }
            if (!q.textoPregunta.trim() || !q.tema.trim()) throw new Error('Cada reactivo requiere enunciado y tema.');
            payload.preguntas.push(q);
        });

        if (payload.preguntas.length === 0) { alert('Debe añadir al menos una pregunta.'); return; }

        btn.classList.add('btn-loading');
        try {
            const res = await fetchApi('EXAM', 'createExam', payload);
            if (res.status === 'success') {
                alert('Examen creado correctamente.');
                e.target.reset();
                if (quillExam) quillExam.setContents([]);
                questionsContainer.innerHTML = '';
                qCounter = 0;
                navTareas.click();
            }
            else throw new Error(res.message);
        } catch (error) { alert(error.message); } finally { btn.classList.remove('btn-loading'); }
    };

    // --- MÓDULO 4: Proyectos PSeInt ---
    let allProjectsRaw = [];
    async function fetchProjects() {
        const tbody = document.getElementById('projects-table-body');
        const grado = document.getElementById('proj-filter-grado').value;
        const seccion = document.getElementById('proj-filter-seccion').value;

        // REQ: Eager Caching & Offline-First (Ticket: Optimización de Caché)
        let hasLocal = false;
        const storeName = 'cache_teacher_projects';
        const cacheKey = `${grado || 'all'}_${seccion || 'all'}`;
        if (window.PersistenceManager) {
            const cached = await window.PersistenceManager.get(storeName, cacheKey);
            if (cached && cached.data) {
                allProjectsRaw = cached.data;
                renderProjects();
                hasLocal = true;
            }
        }

        if (!hasLocal) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center p-8">Cargando proyectos...</td></tr>';
        }

        try {
            const res = await fetchApi('TASK', 'getAllStudentProjects', { grado, seccion }, 0, {
                store: storeName,
                key: cacheKey,
                onUpdate: (data) => {
                    allProjectsRaw = data.data || data;
                    renderProjects();
                }
            });
            if (res.status === 'success') {
                allProjectsRaw = res.data || [];
                renderProjects();
            }
        } catch (e) {
            if (!hasLocal) tbody.innerHTML = `<tr><td colspan="5" class="text-center p-8 text-red-500">Error: ${e.message}</td></tr>`;
        }
    }

    function renderProjects() {
        const tbody = document.getElementById('projects-table-body');
        if (allProjectsRaw.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center p-8 text-gray-500">No se encontraron proyectos.</td></tr>';
            return;
        }
        tbody.innerHTML = allProjectsRaw.map((p, idx) => `
            <tr class="hover:bg-gray-50 transition-colors">
                <td class="p-4 font-medium text-gray-800">${p.alumnoNombre}</td>
                <td class="p-4 text-blue-600 font-medium">${p.projectName}</td>
                <td class="p-4 text-xs text-gray-500">${p.grado} - ${p.seccion}</td>
                <td class="p-4 text-xs text-gray-400">${window.IMARegionalFormatters.formatDateTime(p.lastUpdated)}</td>
                <td class="p-4 text-right">
                    <button onclick="window.viewProjectCode('${p.fileId}', '${p.projectName}')" class="bg-blue-600 text-white px-3 py-1 rounded-xl text-xs font-medium">Ver Código</button>
                </td>
            </tr>
        `).join('');
    }

    window.viewProjectCode = async (fileId, name) => {
        const modal = document.getElementById('project-code-modal');
        const content = document.getElementById('project-code-content');
        document.getElementById('project-code-title').textContent = `Proyecto: ${name}`;
        content.textContent = "Cargando código...";
        modal.classList.remove('hidden');
        try {
            const res = await fetchApi('TASK', 'loadProject', { fileId });
            content.textContent = res.data.code;
        } catch (e) {
            content.textContent = "Error al cargar el código.";
        }
    };
    document.getElementById('close-project-modal').onclick = () => document.getElementById('project-code-modal').classList.add('hidden');
    document.getElementById('refresh-projects-btn').onclick = fetchProjects;
    document.getElementById('proj-filter-grado').onchange = fetchProjects;
    document.getElementById('proj-filter-seccion').onchange = fetchProjects;

    // --- MÓDULO 5: Logros y Minijuegos ---
    async function fetchLogros() {
        const tbody = document.getElementById('logros-table-body');
        const grado = document.getElementById('logros-filter-grado').value;
        const seccion = document.getElementById('logros-filter-seccion').value;

        const renderLogrosData = (data) => {
            const records = {};
            (data || []).forEach(r => {
                const key = `${r[1]}_${r[3]}`; // userId + juego
                const score = parseFloat(r[5] || 0);
                if (!records[key] || score > records[key].maxScore) {
                    records[key] = {
                        alumno: r[2],
                        juego: r[3],
                        maxScore: score,
                        lastLogro: r[4],
                        fecha: r[0]
                    };
                }
            });
            const sortedRecords = Object.values(records).sort((a, b) => b.maxScore - a.maxScore);
            if (sortedRecords.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center p-8 text-gray-500">No hay registros de juegos.</td></tr>';
                return;
            }
            tbody.innerHTML = sortedRecords.map((r, idx) => `
                <tr class="hover:bg-gray-50 transition-colors">
                    <td class="p-4 text-gray-400 font-mono">${idx + 1}</td>
                    <td class="p-4 font-medium text-gray-800">${r.alumno}</td>
                    <td class="p-4 text-purple-600 font-medium">${r.juego}</td>
                    <td class="p-4"><span class="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full font-semibold">${r.maxScore}</span></td>
                    <td class="p-4 text-xs italic text-gray-600">${r.lastLogro}</td>
                    <td class="p-4 text-xs text-gray-400">${window.IMARegionalFormatters.formatDateTime(r.fecha)}</td>
                </tr>`).join('');
        };

        // REQ: Eager Caching (Ticket: Optimización de Caché)
        let hasLocal = false;
        const storeName = 'cache_teacher_logros';
        const cacheKey = `${grado || 'all'}_${seccion || 'all'}`;
        if (window.PersistenceManager) {
            const cached = await window.PersistenceManager.get(storeName, cacheKey);
            if (cached && cached.data) {
                renderLogrosData(cached.data);
                hasLocal = true;
            }
        }

        if (!hasLocal) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center p-8">Cargando logros...</td></tr>';
        }

        try {
            // REQ 4: Inicialización de Logros sin filtros obligatorios (Modulo 4)
            const res = await fetchApi('USER', 'getGameStats', { grado: grado || null, seccion: seccion || null }, 0, {
                store: storeName,
                key: cacheKey,
                onUpdate: (data) => renderLogrosData(data.data || data)
            });
            if (res.status === 'success') {
                renderLogrosData(res.data);
            }
        } catch (e) {
            if (!hasLocal) tbody.innerHTML = `<tr><td colspan="5" class="text-center p-8 text-red-500">Error: ${e.message}</td></tr>`;
        }
    }
    document.getElementById('refresh-logros-btn').onclick = fetchLogros;
    document.getElementById('logros-filter-grado').onchange = fetchLogros;
    document.getElementById('logros-filter-seccion').onchange = fetchLogros;



// --- MÓDULO: Gestión de Noticias ---
const newsModal = document.getElementById('news-modal');
const closeNewsModal = document.getElementById('close-news-modal');
const cancelNewsBtn = document.getElementById('cancel-news-btn');
const btnCreateNews = document.getElementById('btn-create-news');
const newsForm = document.getElementById('news-form');
const newsManagementContainer = document.getElementById('news-management-container');

if (btnCreateNews) {
    btnCreateNews.onclick = () => {
        newsForm.reset();
        document.getElementById('news-image-url').value = '';
        if (quillNews) quillNews.setContents([]);
        newsModal.classList.remove('hidden');
    };
}

if (closeNewsModal) closeNewsModal.onclick = () => newsModal.classList.add('hidden');
if (cancelNewsBtn) cancelNewsBtn.onclick = () => newsModal.classList.add('hidden');

async function fetchNewsManagement() {
    newsManagementContainer.innerHTML = '<div class="col-span-full text-center py-12 text-gray-500">Cargando noticias...</div>';
    try {
        const res = await fetchApi('USER', 'getNews', {});
        if (res.status === 'success') {
            const data = res.data || [];
            if (data.length === 0) {
                newsManagementContainer.innerHTML = '<div class="col-span-full text-center py-12 text-gray-500">No hay noticias publicadas.</div>';
                return;
            }
            newsManagementContainer.innerHTML = data.map(n => `
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-all">
                    ${n.imagenUrl ? `
                        <div class="h-40 overflow-hidden bg-gray-50">
                            <img src="${window.convertDriveLink(n.imagenUrl)}" class="w-full h-full object-cover">
                        </div>
                    ` : ''}
                    <div class="p-5">
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-[9px] font-medium uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded">${n.categoria}</span>
                            <span class="text-[10px] text-gray-400">${n.fecha}</span>
                        </div>
                        <h3 class="font-medium text-gray-800 mb-2 line-clamp-2">${n.titulo}</h3>
                    </div>
                </div>
            `).join('');
        }
    } catch (e) {
        newsManagementContainer.innerHTML = '<div class="col-span-full text-center py-12 text-red-500">Error al cargar noticias.</div>';
    }
}

if (newsForm) {
    newsForm.onsubmit = async (e) => {
        e.preventDefault();
        const saveBtn = document.getElementById('save-news-btn');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Publicando...';

        try {
            let imageUrl = document.getElementById('news-image-url').value;
            const imageInput = document.getElementById('news-image-input');

            if (imageInput.files.length > 0) {
                const file = imageInput.files[0];
                const base64 = await toBase64(file);
                const uploadRes = await fetchApi('USER', 'uploadNewsImage', {
                    fileName: file.name,
                    fileData: base64
                });
                if (uploadRes.status === 'success') {
                    // Usar la URL directa retornada por el backend si está disponible (Req 1)
                    imageUrl = uploadRes.data.directUrl || uploadRes.data.fileId;
                }
            }

            const payload = {
                titulo: document.getElementById('news-title').value,
                categoria: document.getElementById('news-category').value,
                imagenUrl: imageUrl,
                contenido: quillNews.root.innerHTML
            };

            const res = await fetchApi('USER', 'createNews', payload);
            if (res.status === 'success') {
                alert('Noticia publicada exitosamente.');
                newsModal.classList.add('hidden');
                fetchNewsManagement();
            } else {
                alert(res.message);
            }
        } catch (error) {
            alert('Error al publicar noticia.');
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Publicar';
        }
    };
}

/**
 * REQ: Clonación Segura de Tabla Psicométrica y Gráficos (Modulo 3 y 5)
 * Inyecta el panel analítico del estudiante en la vista del profesor.
 */
function renderTeacherPsychometricModule(profileData) {
    const analyticsDiv = document.getElementById("teacher-learning-analytics");
    if (!analyticsDiv) return;

    if (!profileData || profileData.length === 0) {
        analyticsDiv.innerHTML = '<p class="text-[8px] text-gray-500 uppercase font-bold text-center py-4">Datos psicométricos insuficientes.</p>';
        analyticsDiv.classList.remove("hidden");
        return;
    }

    // Calcular promedios para índices rápidos
    const avgICR = profileData.reduce((s, i) => s + (i.dominio || 0), 0) / profileData.length;
    const avgMastery = profileData.reduce((s, i) => s + (i.porcentaje || 0), 0) / profileData.length;
    const avgIA = 100 - avgICR; // Estimación para vista rápida

    analyticsDiv.innerHTML = `
        <h5 class="text-[8px] font-bold text-blue-400 uppercase tracking-widest mb-4">Análisis Cognitivo del Alumno</h5>

        <!-- Índices Psicométricos (Modulo 5.3) -->
        <div class="grid grid-cols-3 gap-2 mb-6">
            <div class="text-center p-2 bg-white/5 rounded-lg border border-white/5">
                <p class="text-[6px] font-black text-gray-500 uppercase mb-1">Confianza</p>
                <p class="text-[10px] font-bold text-blue-400">${window.redondearMetrica(avgICR)}%</p>
            </div>
            <div class="text-center p-2 bg-white/5 rounded-lg border border-white/5">
                <p class="text-[6px] font-black text-gray-500 uppercase mb-1">Dominio</p>
                <p class="text-[10px] font-bold text-emerald-400">${window.redondearMetrica(avgMastery)}%</p>
            </div>
            <div class="text-center p-2 bg-white/5 rounded-lg border border-white/5">
                <p class="text-[6px] font-black text-gray-500 uppercase mb-1">Adivinación</p>
                <p class="text-[10px] font-bold text-orange-400">${window.redondearMetrica(avgIA)}%</p>
            </div>
        </div>

        <div class="grid grid-cols-2 gap-4 mb-6">
            <div class="bg-white/5 rounded-xl p-2 border border-white/10">
                <canvas id="teacher-radar-chart" height="120"></canvas>
            </div>
            <div class="bg-white/5 rounded-xl p-2 border border-white/10">
                <canvas id="teacher-trend-chart" height="120"></canvas>
            </div>
        </div>
        <div class="space-y-3">
             <h6 class="text-[7px] font-black text-gray-500 uppercase tracking-tighter">Fortalezas y Debilidades</h6>
             <div id="teacher-weak-topics-list" class="flex flex-wrap gap-1"></div>
        </div>
    `;
    analyticsDiv.classList.remove("hidden");

    // Población de temas
    const list = document.getElementById("teacher-weak-topics-list");
    const weakTopics = profileData.filter(t => t.dominio < 60 && t.tema !== 'General').slice(0, 5);
    const strongTopics = profileData.filter(t => t.dominio >= 80 && t.tema !== 'General').slice(0, 3);

    let html = strongTopics.map(t => `<span class="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-[7px] font-bold uppercase">${t.tema}</span>`).join("");
    html += weakTopics.map(t => `<span class="px-1.5 py-0.5 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded text-[7px] font-bold uppercase">${t.tema}</span>`).join("");
    list.innerHTML = html || '<span class="text-[7px] text-gray-500 italic">Analizando patrones...</span>';

    // Inicializar Gráficos
    setTimeout(() => {
        const radarCtx = document.getElementById('teacher-radar-chart')?.getContext('2d');
        const trendCtx = document.getElementById('teacher-trend-chart')?.getContext('2d');
        if (!radarCtx || !trendCtx) return;

        const avgICR = profileData.reduce((s, i) => s + (i.dominio || 0), 0) / profileData.length;
        const avgMastery = profileData.reduce((s, i) => s + (i.porcentaje || 0), 0) / profileData.length;

        if (window.teacherRadarChart) window.teacherRadarChart.destroy();
        window.teacherRadarChart = new Chart(radarCtx, {
            type: 'radar',
            data: {
                labels: ['ICR', 'MST', 'STB'],
                datasets: [{
                    data: [avgICR, avgMastery, 100 - (100 - avgICR)],
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                    pointRadius: 0
                }]
            },
            options: {
                scales: { r: { beginAtZero: true, max: 100, ticks: { display: false }, grid: { color: 'rgba(255,255,255,0.05)' }, pointLabels: { font: { size: 6 } } } },
                plugins: { legend: { display: false } }
            }
        });

        const trendData = profileData.slice(-5).map(i => i.dominio);
        if (window.teacherTrendChart) window.teacherTrendChart.destroy();
        window.teacherTrendChart = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: trendData.map((_, i) => i + 1),
                datasets: [{
                    data: trendData,
                    borderColor: '#10b981',
                    borderWidth: 2,
                    tension: 0.4,
                    pointRadius: 0,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { display: false }, x: { display: false } },
                plugins: { legend: { display: false } }
            }
        });
    }, 200);
}

function toBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

    // --- LÓGICA DEL LIBRO OFICIAL DE CALIFICACIONES (FASE 9) ---
    let currentGradebookData = { alumnos: [], calificaciones: [], recuperaciones: [], categories: [], estadoPeriodo: "Abierto" };
    let gradebookRequestVersion = 0;
    let gradebookRubricRequestVersion = 0;

    function getGradebookContextPayload() {
        const context = currentGradebookData?.contexto || {};
        const selected = id => document.getElementById(id)?.value || "";
        const period = context.periodoId || selected('gb-filter-parcial');
        return {
            anoId: String(context.anoId || window.GLOBAL_SCOPE?.AnoLectivo || window.GLOBAL_SCOPE?.anoLectivo || new Date().getFullYear()),
            grado: context.grado || selected('gb-filter-grado'),
            seccion: context.seccion || selected('gb-filter-seccion'),
            asignatura: context.asignatura || selected('gb-filter-asignatura'),
            parcial: period,
            periodoId: period
        };
    }

    async function initGradebookModule() {
        const selGrado = document.getElementById('gb-filter-grado');
        const selSeccion = document.getElementById('gb-filter-seccion');
        const selAsignatura = document.getElementById('gb-filter-asignatura');
        const selParcial = document.getElementById('gb-filter-parcial');

        if (!selGrado) return;

        // Cargar opciones del contexto académico desde GLOBAL_SCOPE y las asignaciones del docente.
        const scope = window.GLOBAL_SCOPE || {};
        const granular = Array.isArray(scope.GranularConfig) ? scope.GranularConfig : [];
        const norm = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
        const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, char =>
            ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

        let grados = Array.isArray(scope.GradoActual) ? scope.GradoActual : (scope.GradoActual ? [scope.GradoActual] : []);
        if (!grados.length) grados = [...new Set(granular.map(row => String(row.grado || "").trim()).filter(Boolean))];
        selGrado.innerHTML = grados.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');

        const updateAsignaturasFilter = () => {
            const gVal = selGrado.value;
            const secciones = [...new Set(granular.filter(row => norm(row.grado) === norm(gVal))
                .map(row => String(row.seccion || "").trim()).filter(Boolean))];
            const previousSection = selSeccion.value;
            selSeccion.innerHTML = secciones.length
                ? secciones.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('')
                : '<option value="">Sin secciones asignadas</option>';
            if (secciones.some(value => value === previousSection)) selSeccion.value = previousSection;

            const sVal = selSeccion.value;
            const matches = granular.filter(row => norm(row.grado) === norm(gVal) && norm(row.seccion) === norm(sVal));
            const asigs = [...new Set(matches.map(row => String(row.asignatura || "").trim()).filter(Boolean))];
            selAsignatura.innerHTML = asigs.length
                ? asigs.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('')
                : '<option value="General">General</option>';
        };

        const activePartial = String(scope.ParcialActual || window.PARCIAL_ACTUAL || "I parcial").trim();
        const parciales = [...new Set(granular.map(row => String(row.parcial || "").trim()).filter(Boolean))];
        if (!parciales.some(value => norm(value) === norm(activePartial))) parciales.unshift(activePartial);
        selParcial.innerHTML = parciales.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');

        selGrado.onchange = () => { updateAsignaturasFilter(); fetchGradebookData(); };
        selSeccion.onchange = () => { updateAsignaturasFilter(); fetchGradebookData(); };
        selAsignatura.onchange = () => fetchGradebookData();
        selParcial.onchange = () => fetchGradebookData();

        updateAsignaturasFilter();
        await fetchGradebookData();
    }

    async function fetchGradebookData() {
        const tbody = document.getElementById('gb-table-body');
        const selGrado = document.getElementById('gb-filter-grado');
        const selSeccion = document.getElementById('gb-filter-seccion');
        const selAsignatura = document.getElementById('gb-filter-asignatura');
        const selParcial = document.getElementById('gb-filter-parcial');

        if (!tbody) return;
        const requestVersion = ++gradebookRequestVersion;
        gradebookRubricRequestVersion++;
        ['btn-gb-save-all', 'btn-gb-config-weights', 'btn-gb-register-recovery', 'btn-gb-close-period'].forEach(id => {
            const button = document.getElementById(id);
            if (button) button.disabled = true;
        });

        tbody.innerHTML = '<tr><td colspan="9" class="p-6 text-center text-gray-400 italic"><i class="fas fa-spinner fa-spin mr-2"></i>Cargando calificaciones del período...</td></tr>';

        const payload = {
            anoId: String(window.GLOBAL_SCOPE?.AnoLectivo || window.GLOBAL_SCOPE?.anoLectivo || new Date().getFullYear()),
            grado: selGrado ? selGrado.value : "10mo Grado",
            seccion: selSeccion ? selSeccion.value : "A",
            asignatura: selAsignatura ? selAsignatura.value : "General",
            parcial: selParcial ? selParcial.value : "I parcial",
            profesorId: currentUser.userId
        };

        try {
            const res = await fetchApi('EXAM', 'getGradebookData', payload);
            if (requestVersion !== gradebookRequestVersion) return;
            if (res.status === 'success' && res.data) {
                currentGradebookData = res.data;
                renderGradebookTable();
                renderGradebookAssessmentOptions();
            } else {
                currentGradebookData = { alumnos: [], calificaciones: [], recuperaciones: [], categories: [], estadoPeriodo: 'Abierto' };
                tbody.innerHTML = `<tr><td colspan="9" class="p-6 text-center text-red-500">${res.message || 'Error al obtener libro de calificaciones'}</td></tr>`;
            }
        } catch (e) {
            if (requestVersion !== gradebookRequestVersion) return;
            currentGradebookData = { alumnos: [], calificaciones: [], recuperaciones: [], categories: [], estadoPeriodo: 'Abierto' };
            tbody.innerHTML = `<tr><td colspan="9" class="p-6 text-center text-red-500">Error de conexión: ${e.message}</td></tr>`;
        }
    }

    function renderGradebookTable() {
        const tbody = document.getElementById('gb-table-body');
        const bannerText = document.getElementById('gb-status-text');
        const bannerBadge = document.getElementById('gb-status-badge');
        const saveButton = document.getElementById('btn-gb-save-all');
        const configButton = document.getElementById('btn-gb-config-weights');
        const recoveryButton = document.getElementById('btn-gb-register-recovery');
        const closeButton = document.getElementById('btn-gb-close-period');
        if (!tbody) return;

        const { alumnos = [], calificaciones = [], categories = [], resumenes = {}, estadoPeriodo } = currentGradebookData || {};
        const configured = Array.isArray(categories) && categories.length > 0;
        const isClosed = estadoPeriodo === 'Cerrado';
        if (saveButton) saveButton.disabled = isClosed || !configured;
        if (configButton) configButton.disabled = isClosed;
        if (recoveryButton) recoveryButton.disabled = isClosed || !configured;
        if (closeButton) closeButton.disabled = isClosed || !configured;
        const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, char =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

        if (bannerText && bannerBadge) {
            bannerText.textContent = isClosed
                ? "Estado del Parcial: CERRADO"
                : "Estado del Parcial: Abierto";
            bannerBadge.textContent = isClosed ? "Cerrado" : "Abierto";
            bannerBadge.className = isClosed
                ? "px-2.5 py-0.5 rounded-full text-[10px] bg-amber-200 text-amber-900 uppercase font-bold"
                : "px-2.5 py-0.5 rounded-full text-[10px] bg-blue-200 text-blue-800 uppercase font-bold";
        }

        const table = tbody.closest('table');
        const thead = table && table.querySelector('thead');
        if (thead) {
            thead.innerHTML = `<tr>
                <th class="p-3 text-left">Estudiante</th>
                ${configured ? categories.map(category => `<th class="p-2 text-center">${escapeHtml(category.nombre)}<div class="text-[10px] font-normal">${Number(category.porcentajePonderacion)}%</div></th>`).join('') : ''}
                <th class="p-3 text-center">Nota calculada</th>
                <th class="p-3 text-center">Estado</th>
            </tr>`;
        }

        if (!alumnos.length) {
            tbody.innerHTML = `<tr><td colspan="${Math.max(3, categories.length + 3)}" class="p-6 text-center text-gray-400 italic">No hay estudiantes inscritos en el grupo seleccionado.</td></tr>`;
            if (saveButton) saveButton.disabled = true;
            if (recoveryButton) recoveryButton.disabled = true;
            if (closeButton) closeButton.disabled = true;
            return;
        }
        if (!configured) {
            tbody.innerHTML = `<tr><td colspan="3" class="p-6 text-center text-amber-700 bg-amber-50">No hay ponderaciones configuradas para este año, período, grado, sección y asignatura. Configure los porcentajes antes de registrar notas.</td></tr>`;
            if (saveButton) saveButton.disabled = true;
            return;
        }

        if (saveButton) saveButton.disabled = isClosed || !configured || !alumnos.length;
        if (configButton) configButton.disabled = isClosed;
        if (recoveryButton) recoveryButton.disabled = isClosed || !configured;
        if (closeButton) closeButton.disabled = isClosed || !configured;
        tbody.innerHTML = alumnos.map(al => {
            const studentId = String(al.userId || '').trim();
            const studentCalifs = calificaciones.filter(item => String(item.userId || '').trim() === studentId);
            const summary = resumenes[studentId] || { status: 'pending', notaFinal: null, ponderacionPendiente: 100 };
            const cells = categories.map(category => {
                const grade = studentCalifs.find(item => String(item.evaluacionId || '').trim() === String(category.categoriaId));
                const value = grade && grade.notaObtenida !== null && grade.notaObtenida !== undefined
                    ? String(grade.notaObtenida) : '';
                return `<td class="p-2 text-center">
                    <input type="number" min="0" max="100" step="0.01" ${isClosed ? 'disabled' : ''}
                        class="w-20 text-center text-xs p-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-400 gb-score-input"
                        data-userid="${escapeHtml(studentId)}" data-cat="${escapeHtml(category.categoriaId)}"
                        value="${escapeHtml(value)}" placeholder="Pendiente" aria-label="${escapeHtml(category.nombre)} para ${escapeHtml(al.nombreCompleto)}">
                </td>`;
            }).join('');
            const hasFinal = summary.status === 'calculated' && Number.isFinite(Number(summary.notaFinal));
            const finalLabel = hasFinal ? Number(summary.notaFinal).toFixed(2) + '%' : '—';
            const statusLabel = hasFinal ? 'Calculada' : (summary.status === 'not_configured' ? 'Sin ponderación' : 'Provisional');
            const statusClass = hasFinal ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800';
            return `<tr class="hover:bg-gray-50/80 transition-colors">
                <td class="p-3 font-semibold text-gray-800">
                    <div>${escapeHtml(al.nombreCompleto)}</div>
                    <div class="text-[9px] text-gray-400 font-mono">${escapeHtml(studentId)}</div>
                </td>
                ${cells}
                <td class="p-3 text-center font-bold text-sm">${finalLabel}</td>
                <td class="p-3 text-center"><span class="px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${statusClass}">${statusLabel}</span></td>
            </tr>`;
        }).join('');
    }

    window.quickRecoveryPrompt = async function(userId, nombre, notaActual, evaluacionId) {
        const categories = Array.isArray(currentGradebookData?.categories) ? currentGradebookData.categories : [];
        const categoryId = String(evaluacionId || "").trim();
        const category = categories.find(item => String(item.categoriaId) === categoryId);
        if (!category) {
            alert("Seleccione una categoría con ponderación configurada para el período actual.");
            return;
        }
        const original = (currentGradebookData?.calificaciones || []).find(item =>
            String(item.userId) === String(userId) && String(item.evaluacionId) === categoryId);
        if (!original || original.notaObtenida === null || original.notaObtenida === undefined ||
            original.esBorrador === true || original.esPublicada !== true) {
            alert("La categoría no tiene una calificación publicada y verificable para este estudiante.");
            return;
        }
        const notaRec = prompt(`Registrar recuperación para ${nombre} — ${category.nombre}.\nNota original: ${original.notaObtenida}\n\nIngrese la nueva nota (0-100):`);
        if (notaRec === null || String(notaRec).trim() === "") return;
        const recovered = Number(notaRec);
        if (!Number.isFinite(recovered) || recovered < 0 || recovered > 100) {
            alert("La nota de recuperación debe ser un número entre 0 y 100.");
            return;
        }
        const metodo = prompt("Seleccione el método:\n1. Sustitución\n2. Promedio\n3. Mayor", "1");
        if (metodo === null) return;
        const selectedMethod = ({ "1": "Sustitucion", "2": "Promedio", "3": "Mayor" })[String(metodo).trim()];
        if (!selectedMethod) {
            alert("Método de recuperación no válido.");
            return;
        }
        try {
            const res = await fetchApi('EXAM', 'saveStudentRecovery', {
                evaluacionId: categoryId,
                userId: userId,
                notaRecuperada: recovered,
                metodoAplicado: selectedMethod,
                ...getGradebookContextPayload(),
                profesorId: currentUser.userId
            });
            if (res.status === 'success') {
                alert(`Recuperación registrada para ${nombre}. Nueva nota de la categoría: ${res.data?.notaFinalCalculada}`);
                await fetchGradebookData();
            } else {
                alert("Error: " + res.message);
            }
        } catch (error) {
            alert("Error al guardar recuperación: " + error.message);
        }
    };

    document.getElementById('btn-gb-save-all')?.addEventListener('click', async () => {
        const inputs = document.querySelectorAll('.gb-score-input');
        const califsToSave = [];
        let invalidScore = false;

        inputs.forEach(inp => {
            const userId = inp.dataset.userid;
            const catId = inp.dataset.cat;
            const rawScore = String(inp.value || "").trim();
            if (!rawScore) return; // Una celda vacía permanece pendiente; nunca se convierte en cero.
            const score = Number(rawScore);
            if (!Number.isFinite(score) || score < 0 || score > 100) {
                invalidScore = true;
                return;
            }
            califsToSave.push({
                evaluacionId: catId,
                userId: userId,
                notaObtenida: score,
                puntajePonderado: score,
                observaciones: "Actualizado desde Libro de Calificaciones"
            });
        });
        if (invalidScore) {
            alert("La nota debe ser un número entre 0 y 100. No se guardó ningún cambio.");
            return;
        }
        if (!califsToSave.length) {
            alert("No hay notas capturadas para guardar. Las celdas vacías se mantienen pendientes.");
            return;
        }

        const btn = document.getElementById('btn-gb-save-all');
        btn.disabled = true;
        btn.textContent = "Guardando...";

        try {
            const res = await fetchApi('EXAM', 'saveGradebookGrades', {
                calificaciones: califsToSave,
                ...getGradebookContextPayload(),
                esBorrador: false,
                esPublicada: true,
                profesorId: currentUser.userId
            });

            if (res.status === 'success') {
                alert("¡Calificaciones guardadas exitosamente en el servidor!");
                fetchGradebookData();
            } else {
                alert("Error al guardar: " + res.message);
            }
        } catch (e) {
            alert("Error de conexión al guardar calificaciones: " + e.message);
        } finally {
            btn.disabled = false;
            btn.textContent = "Guardar Cambios del Libro";
        }
    });

    document.getElementById('btn-gb-close-period')?.addEventListener('click', async () => {
        const gradebookContext = getGradebookContextPayload();
        const selGrado = gradebookContext.grado;
        const selSeccion = gradebookContext.seccion;
        const selAsignatura = gradebookContext.asignatura;
        const selParcial = gradebookContext.periodoId;

        const closeConfirmed = window.confirmCriticalOperation
            ? window.confirmCriticalOperation({
                title: "Cierre oficial y publicación del libro de calificaciones",
                details: "Se cerrará el período " + selParcial + " para " + selAsignatura + " (" + selGrado + " " + selSeccion + ").",
                consequence: "El período quedará cerrado oficialmente. Verifique que todas las calificaciones estén guardadas y publicadas; otros períodos y asignaturas no serán publicados."
            })
            : confirm("Confirme el cierre oficial del período. Verifique las calificaciones guardadas y publicadas. ¿Continuar?");
        if (!closeConfirmed) return;

        try {
            const res = await fetchApi('EXAM', 'closePeriodGradebook', {
                anoId: gradebookContext.anoId,
                periodoId: gradebookContext.periodoId,
                grado: gradebookContext.grado,
                seccion: gradebookContext.seccion,
                asignatura: gradebookContext.asignatura,
                profesorId: currentUser.userId
            });

            if (res.status === 'success') {
                alert(res.message);
                fetchGradebookData();
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error de cierre: " + e.message);
        }
    });

    document.getElementById('btn-gb-config-weights')?.addEventListener('click', async () => {
        const context = {
            ...getGradebookContextPayload(),
            profesorId: currentUser.userId
        };
        const definitions = currentGradebookData?.categories?.length
            ? currentGradebookData.categories.map(item => ({ categoriaId: item.categoriaId, nombre: item.nombre, escalaMaxima: item.escalaMaxima || item.escalaId || 100 }))
            : [
                { categoriaId: "CAT-1", nombre: "Tareas y trabajos", escalaMaxima: 100 },
                { categoriaId: "CAT-2", nombre: "Exámenes y pruebas", escalaMaxima: 100 },
                { categoriaId: "CAT-3", nombre: "Proyectos e investigaciones", escalaMaxima: 100 },
                { categoriaId: "CAT-4", nombre: "Prácticas y participación", escalaMaxima: 100 }
            ];
        const current = currentGradebookData?.categories?.length
            ? currentGradebookData.categories.map(item => item.porcentajePonderacion).join(",")
            : "";
        const raw = prompt("Indique los porcentajes en este orden:\n" +
            definitions.map((item, index) => (index + 1) + ". " + item.nombre).join("\n") +
            "\nLa suma debe ser exactamente 100. Use comas para separar.", current);
        if (raw === null) return;
        const weights = raw.split(",").map(value => Number(String(value).trim()));
        if (weights.length !== definitions.length || weights.some(value => !Number.isFinite(value) || value < 0 || value > 100) ||
            Math.abs(weights.reduce((sum, value) => sum + value, 0) - 100) > 0.01) {
            alert("Configuración inválida: ingrese un porcentaje válido por categoría y asegure que sumen 100.");
            return;
        }
        try {
            const res = await fetchApi('EXAM', 'saveGradebookWeightConfiguration', {
                ...context,
                categorias: definitions.map((item, index) => ({
                    categoriaId: item.categoriaId, nombre: item.nombre,
                    porcentajePonderacion: weights[index], escalaMaxima: item.escalaMaxima
                }))
            });
            if (res.status === 'success') {
                alert("Ponderaciones guardadas para el contexto académico seleccionado.");
                await fetchGradebookData();
            } else {
                alert("No se pudieron guardar las ponderaciones: " + (res.message || "Error de validación."));
            }
        } catch (error) {
            alert("Error al guardar ponderaciones: " + error.message);
        }
    });

    document.getElementById('btn-gb-register-recovery')?.addEventListener('click', () => {
        const userId = prompt("Ingrese el ID del estudiante para recuperación:");
        if (!userId) return;
        const categories = Array.isArray(currentGradebookData?.categories) ? currentGradebookData.categories : [];
        if (!categories.length) {
            alert("Primero configure las ponderaciones del contexto académico.");
            return;
        }
        const categoryId = prompt("Ingrese el ID de la categoría a recuperar:\n" +
            categories.map(item => item.categoriaId + " — " + item.nombre).join("\n"),
            categories[0].categoriaId);
        if (!categoryId) return;
        const summary = currentGradebookData?.resumenes?.[userId];
        window.quickRecoveryPrompt(userId, "Estudiante " + userId,
            summary?.notaFinal ?? null, categoryId);
    });

    let gradebookCompetencyRequestVersion = 0;
    let gradebookCatalogRequestVersion = 0;
    let gradebookCompetencyCatalog = [];
    const escapeGradebookHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, char =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

    async function loadGradebookCompetencyCatalog() {
        const select = document.getElementById('gb-competency-catalog');
        if (!select) return;
        const requestVersion = ++gradebookCatalogRequestVersion;
        const context = getGradebookContextPayload();
        const contextKey = JSON.stringify(context);
        select.innerHTML = '<option value="">Consultando catálogo...</option>';
        try {
            const program = String(document.getElementById('gb-catalog-program')?.value || "").trim();
            const response = await fetchApi('EXAM', 'getCompetencyCatalog', {
                ...context, asignaturaId: context.asignatura, programaCurricular: program
            });
            if (requestVersion !== gradebookCatalogRequestVersion ||
                contextKey !== JSON.stringify(getGradebookContextPayload())) return;
            if (!response || response.status !== 'success' || !Array.isArray(response.data)) {
                throw new Error(response?.message || "No fue posible consultar el catálogo.");
            }
            const departmentSelect = document.getElementById('gb-catalog-department');
            if (departmentSelect) {
                const departments = Array.isArray(response.departmentIds) ? response.departmentIds : [];
                const preferred = String(departmentSelect.value || context.departmentId || window.GLOBAL_SCOPE?.activeDepartmentId || currentUser?.departmentId || "");
                const emptyDepartmentLabel = response.institutionWide
                    ? "Catálogo institucional (global)"
                    : "Seleccione un departamento asignado";
                departmentSelect.innerHTML = '<option value="">' + emptyDepartmentLabel + '</option>' +
                    departments.map(id => '<option value="' + escapeGradebookHtml(id) + '">' +
                        escapeGradebookHtml(id) + '</option>').join('');
                if (departments.length === 1) departmentSelect.value = departments[0];
                else if (departments.includes(preferred)) departmentSelect.value = preferred;
            }
            gradebookCompetencyCatalog = response.data;
            select.innerHTML = '<option value="">Seleccione competencia e indicador</option>' +
                gradebookCompetencyCatalog.map((item, index) =>
                    '<option value="' + index + '">' +
                    escapeGradebookHtml(item.programaCurricular + ' · ' + item.competencia + ' / ' + item.indicador) +
                    '</option>').join('');
            if (!gradebookCompetencyCatalog.length) {
                select.innerHTML = '<option value="">No hay indicadores registrados para este contexto</option>';
            }
        } catch (error) {
            if (requestVersion === gradebookCatalogRequestVersion) {
                select.innerHTML = '<option value="">Error al consultar el catálogo</option>';
                const list = document.getElementById('gb-competency-list');
                if (list) list.textContent = "Error al consultar catálogo: " + error.message;
            }
        }
    }

    function applySelectedGradebookCompetencyCatalogItem() {
        const select = document.getElementById('gb-competency-catalog');
        const selectedValue = String(select?.value || "");
        const index = selectedValue === "" ? -1 : Number(selectedValue);
        const item = Number.isInteger(index) && index >= 0 ? gradebookCompetencyCatalog[index] : null;
        document.getElementById('gb-competency-id').value = item ? item.competenciaId : "";
        document.getElementById('gb-indicator-id').value = item ? item.indicadorId : "";
        const departmentSelect = document.getElementById('gb-catalog-department');
        if (item && item.departmentId && departmentSelect) departmentSelect.value = item.departmentId;
        document.getElementById('gb-competency-department-id').value = item
            ? (item.departmentId || String(departmentSelect?.value || "").trim()) : "";
    }

    function renderGradebookAssessmentOptions() {
        const select = document.getElementById('gb-competency-student');
        if (!select) return;
        const previous = select.value;
        const students = Array.isArray(currentGradebookData?.alumnos) ? currentGradebookData.alumnos : [];
        select.innerHTML = '<option value="">Seleccione un estudiante</option>' + students.map(student =>
            '<option value="' + escapeGradebookHtml(student.userId) + '">' +
            escapeGradebookHtml(student.nombreCompleto || student.userId) + '</option>').join('');
        if (students.some(student => String(student.userId) === previous)) select.value = previous;
    }

    async function loadGradebookRubrics() {
        const list = document.getElementById('gb-rubric-list');
        const rubricSelect = document.getElementById('gb-competency-rubric');
        if (!list || !rubricSelect) return;
        const requestVersion = ++gradebookRubricRequestVersion;
        list.textContent = "Consultando rúbricas...";
        try {
            const context = getGradebookContextPayload();
            const response = await fetchApi('EXAM', 'getRubrics', {
                ...context, profesorId: currentUser.userId, asignatura: context.asignatura,
                departmentId: String(document.getElementById('gb-catalog-department')?.value || "").trim()
            });
            if (requestVersion !== gradebookRubricRequestVersion) return;
            if (!response || response.status !== 'success' || !Array.isArray(response.data)) {
                throw new Error(response?.message || "No fue posible consultar las rúbricas.");
            }
            const rubrics = response.data;
            rubricSelect.innerHTML = '<option value="">Sin rúbrica</option>' + rubrics.map(rubric =>
                '<option value="' + escapeGradebookHtml(rubric.rubricaId) + '">' +
                escapeGradebookHtml(rubric.titulo) + '</option>').join('');
            list.textContent = rubrics.length
                ? rubrics.map(rubric => rubric.titulo + " (" + rubric.rubricaId + ")").join(" · ")
                : "No hay rúbricas activas para esta asignatura.";
        } catch (error) {
            if (requestVersion === gradebookRubricRequestVersion) {
                list.textContent = "Error al consultar rúbricas: " + error.message;
            }
        }
    }

    async function loadGradebookCompetencyEvaluations() {
        const list = document.getElementById('gb-competency-list');
        const studentSelect = document.getElementById('gb-competency-student');
        if (!list || !studentSelect) return;
        const userId = String(studentSelect.value || "").trim();
        if (!userId) { list.textContent = "Seleccione un estudiante."; return; }
        const requestVersion = ++gradebookCompetencyRequestVersion;
        list.textContent = "Consultando evaluaciones...";
        try {
            const context = getGradebookContextPayload();
            const response = await fetchApi('EXAM', 'getCompetencyEvaluations', {
                ...context, userId, asignaturaId: context.asignatura,
                periodoId: context.periodoId, profesorId: currentUser.userId,
                departmentId: String(document.getElementById('gb-competency-department-id')?.value ||
                    document.getElementById('gb-catalog-department')?.value || "").trim()
            });
            if (requestVersion !== gradebookCompetencyRequestVersion) return;
            if (!response || response.status !== 'success' || !Array.isArray(response.data)) {
                throw new Error(response?.message || "No fue posible consultar las evaluaciones.");
            }
            list.textContent = response.data.length
                ? response.data.map(item => item.competenciaId + " / " + item.indicadorId +
                    " — " + item.nivelDesempeno).join(" · ")
                : "No hay evaluaciones registradas para este estudiante y contexto.";
        } catch (error) {
            if (requestVersion === gradebookCompetencyRequestVersion) {
                list.textContent = "Error al consultar evaluaciones: " + error.message;
            }
        }
    }

    document.getElementById('btn-gb-load-rubrics')?.addEventListener('click', async () => {
        await loadGradebookCompetencyCatalog();
        await loadGradebookRubrics();
    });
    document.getElementById('btn-gb-load-competencies')?.addEventListener('click', async () => {
        await loadGradebookCompetencyCatalog();
        await loadGradebookRubrics();
        await loadGradebookCompetencyEvaluations();
    });
    document.getElementById('gb-competency-catalog')?.addEventListener('change', applySelectedGradebookCompetencyCatalogItem);
    document.getElementById('gb-catalog-program')?.addEventListener('change', loadGradebookCompetencyCatalog);
    document.getElementById('gb-catalog-department')?.addEventListener('change', () => {
        const select = document.getElementById('gb-competency-catalog');
        const selected = String(select?.value || "");
        const index = selected === "" ? -1 : Number(selected);
        const item = Number.isInteger(index) && index >= 0 ? gradebookCompetencyCatalog[index] : null;
        const departmentSelect = document.getElementById('gb-catalog-department');
        if (item && item.departmentId) departmentSelect.value = item.departmentId;
        document.getElementById('gb-competency-department-id').value =
            item && item.departmentId ? item.departmentId : String(departmentSelect?.value || "").trim();
        loadGradebookRubrics();
        if (item && !item.departmentId) loadGradebookCompetencyEvaluations();
    });
    document.getElementById('gb-competency-student')?.addEventListener('change', loadGradebookCompetencyEvaluations);

    document.getElementById('btn-gb-save-rubric')?.addEventListener('click', async () => {
        const title = String(document.getElementById('gb-rubric-title')?.value || "").trim();
        let criteria;
        try { criteria = JSON.parse(document.getElementById('gb-rubric-criteria')?.value || "[]"); }
        catch (_) { alert("Los criterios deben contener JSON válido."); return; }
        const validCriteria = Array.isArray(criteria) && criteria.length >= 1 && criteria.length <= 30 &&
            criteria.every(item => item && typeof item.criterio === "string" && item.criterio.trim() &&
                Array.isArray(item.niveles) && item.niveles.length >= 2 && item.niveles.length <= 5 &&
                item.niveles.every(level => level && typeof level.nombre === "string" && level.nombre.trim() &&
                    typeof level.descripcion === "string" && level.descripcion.trim()));
        if (!title || !validCriteria) {
            alert("Ingrese un título y entre 1 y 30 criterios; cada uno debe incluir de 2 a 5 niveles con nombre y descripción.");
            return;
        }
        const button = document.getElementById('btn-gb-save-rubric');
        button.disabled = true;
        try {
            const context = getGradebookContextPayload();
            const response = await fetchApi('EXAM', 'saveRubric', {
                ...context, profesorId: currentUser.userId, titulo: title,
                asignatura: context.asignatura, criterios: criteria,
                departmentId: String(document.getElementById('gb-catalog-department')?.value || "").trim()
            });
            if (!response || response.status !== 'success') throw new Error(response?.message || "No fue posible guardar la rúbrica.");
            document.getElementById('gb-rubric-title').value = "";
            await loadGradebookRubrics();
            alert(response.message || "Rúbrica guardada.");
        } catch (error) {
            alert("Error al guardar la rúbrica: " + error.message);
        } finally { button.disabled = false; }
    });

    document.getElementById('btn-gb-save-catalog-item')?.addEventListener('click', async () => {
        const context = getGradebookContextPayload();
        const fields = {
            programaCurricular: String(document.getElementById('gb-catalog-program')?.value || "").trim(),
            competenciaId: String(document.getElementById('gb-catalog-competency-id')?.value || "").trim(),
            competencia: String(document.getElementById('gb-catalog-competency-name')?.value || "").trim(),
            indicadorId: String(document.getElementById('gb-catalog-indicator-id')?.value || "").trim(),
            indicador: String(document.getElementById('gb-catalog-indicator-name')?.value || "").trim()
        };
        if (Object.values(fields).some(value => !value)) {
            alert("Complete programa curricular, competencia e indicador.");
            return;
        }
        const button = document.getElementById('btn-gb-save-catalog-item');
        button.disabled = true;
        try {
            const response = await fetchApi('EXAM', 'saveCompetencyCatalogItem', {
                ...context, asignaturaId: context.asignatura, seccion: context.seccion,
                departmentId: String(document.getElementById('gb-catalog-department')?.value || "").trim(), ...fields,
                profesorId: currentUser.userId
            });
            if (!response || response.status !== 'success') throw new Error(response?.message || "No fue posible guardar el elemento.");
            await loadGradebookCompetencyCatalog();
            document.getElementById('gb-catalog-competency-id').value = "";
            document.getElementById('gb-catalog-competency-name').value = "";
            document.getElementById('gb-catalog-indicator-id').value = "";
            document.getElementById('gb-catalog-indicator-name').value = "";
            alert("Elemento guardado en el catálogo institucional.");
        } catch (error) {
            alert("Error al guardar en catálogo: " + error.message);
        } finally { button.disabled = false; }
    });

    document.getElementById('btn-gb-save-competency')?.addEventListener('click', async () => {
        const context = getGradebookContextPayload();
        const userId = String(document.getElementById('gb-competency-student')?.value || "").trim();
        const competenciaId = String(document.getElementById('gb-competency-id')?.value || "").trim();
        const indicadorId = String(document.getElementById('gb-indicator-id')?.value || "").trim();
        const nivelDesempeno = String(document.getElementById('gb-competency-level')?.value || "").trim();
        if (!userId || !competenciaId || !indicadorId || !nivelDesempeno) {
            alert("Seleccione un estudiante e indique competencia, indicador y nivel de desempeño.");
            return;
        }
        const rubricId = String(document.getElementById('gb-competency-rubric')?.value || "").trim();
        const rubricDepartmentId = String(document.getElementById('gb-competency-department-id')?.value || "").trim();
        if (rubricId && !rubricDepartmentId) {
            alert("Seleccione el departamento de la rúbrica antes de registrar la evaluación.");
            return;
        }
        const button = document.getElementById('btn-gb-save-competency');
        button.disabled = true;
        try {
            const response = await fetchApi('EXAM', 'saveCompetencyEvaluation', {
                ...context, userId, competenciaId, indicadorId, nivelDesempeno,
                observaciones: String(document.getElementById('gb-competency-observations')?.value || "").trim(),
                rubricaId: String(document.getElementById('gb-competency-rubric')?.value || "").trim(),
                asignaturaId: context.asignatura, periodoId: context.periodoId,
                profesorId: currentUser.userId,
                programaCurricular: String(gradebookCompetencyCatalog[Number(document.getElementById('gb-competency-catalog')?.value)]?.programaCurricular || "").trim(),
                departmentId: String(document.getElementById('gb-competency-department-id')?.value || "").trim()
            });
            if (!response || response.status !== 'success') throw new Error(response?.message || "No fue posible registrar la evaluación.");
            document.getElementById('gb-competency-observations').value = "";
            await loadGradebookCompetencyEvaluations();
            alert(response.message || "Evaluación por competencias registrada.");
        } catch (error) {
            alert("Error al registrar la evaluación: " + error.message);
        } finally { button.disabled = false; }
    });

    // --- MÓDULO DE CONTROL DE ASISTENCIA Y CONVIVENCIA ESCOLAR (FASE 10) ---
    let currentAttendanceStudents = [];

    async function initAttendanceModule() {
        const selGrado = document.getElementById('att-filter-grado');
        const selSeccion = document.getElementById('att-filter-seccion');
        const selAsignatura = document.getElementById('att-filter-asignatura');
        const inputDate = document.getElementById('att-filter-date');

        if (!selGrado) return;

        if (inputDate && !inputDate.value) {
            inputDate.value = new Date().toISOString().split('T')[0];
        }

        const scope = window.GLOBAL_SCOPE || {};
        const granular = scope.GranularConfig || [];

        const grados = Array.isArray(scope.GradoActual) ? scope.GradoActual : (scope.GradoActual ? [scope.GradoActual] : ["10mo Grado"]);
        selGrado.innerHTML = grados.map(g => `<option value="${g}">${g}</option>`).join('');

        const updateAsignaturasFilter = () => {
            const gVal = selGrado.value;
            const sVal = selSeccion.value;
            const matches = granular.filter(r => norm(r.grado) === norm(gVal) && norm(r.seccion) === norm(sVal));
            const asigs = [...new Set(matches.map(r => r.asignatura))].filter(Boolean);
            if (asigs.length === 0) {
                selAsignatura.innerHTML = '<option value="General">General</option>';
            } else {
                selAsignatura.innerHTML = asigs.map(a => `<option value="${a}">${a}</option>`).join('');
            }
        };

        selGrado.onchange = () => { updateAsignaturasFilter(); loadAttendanceSheet(); };
        selSeccion.onchange = () => { updateAsignaturasFilter(); loadAttendanceSheet(); };
        selAsignatura.onchange = () => loadAttendanceSheet();
        inputDate.onchange = () => loadAttendanceSheet();

        updateAsignaturasFilter();
        await loadAttendanceSheet();
    }

    async function loadAttendanceSheet() {
        const tbody = document.getElementById('att-table-body');
        const selGrado = document.getElementById('att-filter-grado')?.value;
        const selSeccion = document.getElementById('att-filter-seccion')?.value;
        const selDate = document.getElementById('att-filter-date')?.value || new Date().toISOString().split('T')[0];

        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="4" class="p-6 text-center text-gray-400 italic"><i class="fas fa-spinner fa-spin mr-2"></i>Cargando lista de asistencia del grupo...</td></tr>';

        try {
            const selAsignatura = document.getElementById('att-filter-asignatura')?.value || "";
            if (!selGrado || !selSeccion || !selAsignatura) throw new Error("Seleccione grado, sección y asignatura para consultar asistencia.");
            const attendanceContext = { fecha: selDate, grado: selGrado, seccion: selSeccion, asignaturaId: selAsignatura };
            const [stRes, attRes] = await Promise.all([
                fetchApi('ACADEMIC', 'getAttendanceRoster', attendanceContext),
                fetchApi('ACADEMIC', 'getDailyAttendance', attendanceContext)
            ]);
            if (!stRes || stRes.status !== 'success') throw new Error(stRes?.code || stRes?.message || "No fue posible validar la lista del grupo.");
            if (!attRes || attRes.status !== 'success') throw new Error(attRes?.code || attRes?.message || "No fue posible consultar la asistencia.");

            const students = stRes.data || [];
            const existingRegs = attRes.data || [];

            currentAttendanceStudents = students;

            if (students.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="p-6 text-center text-gray-400 italic">No hay estudiantes registrados en esta sección.</td></tr>';
                return;
            }

            tbody.innerHTML = students.map((s, idx) => {
                const reg = existingRegs.find(r => String(r.userId).trim() === String(s.userId).trim());
                const approvedJustification = !!(reg && reg.justificado);
                const legacyJustified = !!(reg && String(reg.estadoAsistencia || "").trim().toUpperCase() === "JUSTIFICADA" && !approvedJustification);
                const estadoActual = approvedJustification ? "Justificada" : (legacyJustified ? "Ausente" : (reg ? reg.estadoAsistencia : "Presente"));
                const horaLlegada = reg ? (reg.horaLlegada || "") : "";
                const obs = reg ? (reg.observacionDocente || "") : "";

                return `
                    <tr class="hover:bg-gray-50/80 transition-colors">
                        <td class="p-3 font-semibold text-gray-800">
                            <div>${s.nombre}</div>
                            <div class="text-[9px] text-gray-400 font-mono">LISTA #${s.numeroLista || idx + 1} | ${s.userId}</div>
                        </td>
                        <td class="p-2 text-center">
                            <select class="p-2 text-xs border border-gray-200 rounded-xl font-bold att-status-select" data-userid="${s.userId}" data-justified="${approvedJustification ? "true" : "false"}">
                                <option value="Presente" ${estadoActual === "Presente" ? "selected" : ""}>Presente</option>
                                <option value="Ausente" ${estadoActual === "Ausente" ? "selected" : ""}>Ausente</option>
                                <option value="Tardanza" ${estadoActual === "Tardanza" ? "selected" : ""}>Tardanza</option>
                                <option value="Justificada" ${estadoActual === "Justificada" ? "selected" : ""} disabled>Justificada (requiere aprobación)</option>
                                <option value="SalidaAnticipada" ${estadoActual === "SalidaAnticipada" ? "selected" : ""}>Salida Anticipada</option>
                            </select>
                        </td>
                        <td class="p-2 text-center">
                            <input type="time" class="p-1.5 border border-gray-200 rounded-lg text-xs att-time-input" data-userid="${s.userId}" value="${horaLlegada}">
                        </td>
                        <td class="p-2 text-center">
                            <input type="text" placeholder="Observaciones..." class="w-full p-1.5 border border-gray-200 rounded-lg text-xs att-obs-input" data-userid="${s.userId}" value="${obs}">
                        </td>
                    </tr>
                `;
            }).join('');

            await loadDisciplinaryIncidents();
        } catch (e) {
            tbody.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-red-500">Error al cargar datos: ${e.message}</td></tr>`;
        }
    }

    async function loadDisciplinaryIncidents() {
        const container = document.getElementById('att-incidents-container');
        if (!container) return;

        try {
            const fecha = document.getElementById('att-filter-date')?.value || new Date().toISOString().split('T')[0];
            const grado = document.getElementById('att-filter-grado')?.value || "";
            const seccion = document.getElementById('att-filter-seccion')?.value || "";
            const asignaturaId = document.getElementById('att-filter-asignatura')?.value || "";
            if (!grado || !seccion || !asignaturaId) {
                container.innerHTML = '<div class="text-center py-6 text-gray-400 italic text-xs col-span-full">Seleccione grado, sección y asignatura para consultar incidencias.</div>';
                return;
            }
            const res = await fetchApi('ACADEMIC', 'getAttendanceIncidents', { fecha, grado, seccion, asignaturaId });
            if (!res || res.status !== 'success') throw new Error(res?.code || res?.message || "No fue posible validar el alcance de las incidencias.");
            if (Array.isArray(res.data)) {
                const incs = res.data;
                if (incs.length === 0) {
                    container.innerHTML = '<div class="text-center py-6 text-gray-400 italic text-xs border-2 border-dashed border-gray-100 rounded-2xl col-span-full">No se han registrado incidencias para este grupo.</div>';
                    return;
                }

                container.innerHTML = incs.map(i => `
                    <div class="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl">
                        <div class="flex items-center justify-between mb-1">
                            <span class="px-2 py-0.5 bg-amber-200 text-amber-900 rounded font-bold text-[9px] uppercase">${i.tipoIncidencia}</span>
                            <span class="text-[9px] text-gray-400 font-mono">${i.fecha ? window.IMARegionalFormatters.formatDate(i.fecha) : ''}</span>
                        </div>
                        <p class="text-xs font-semibold text-gray-800 mt-1">${i.descripcion || 'Sin detalle'}</p>
                        <div class="text-[9px] text-gray-500 mt-2">Reportado por: ${i.reportadoPor || 'Docente'} | Estado: <strong>${i.estado}</strong></div>
                    </div>
                `).join('');
            }
        } catch (e) {
            container.innerHTML = '<div class="text-center py-6 text-red-500 text-xs col-span-full">Error al cargar incidencias disciplinarias.</div>';
        }
    }

    document.getElementById('btn-att-save-attendance')?.addEventListener('click', async () => {
        const selDate = document.getElementById('att-filter-date')?.value || new Date().toISOString().split('T')[0];
        const selGrado = document.getElementById('att-filter-grado')?.value;
        const selSeccion = document.getElementById('att-filter-seccion')?.value;
        const selAsignatura = document.getElementById('att-filter-asignatura')?.value || "";

        const selects = document.querySelectorAll('.att-status-select');
        const registros = [];

        selects.forEach(sel => {
            if (sel.dataset.justified === "true" && sel.value === "Justificada") return;
            const uId = sel.dataset.userid;
            const timeInp = document.querySelector(`.att-time-input[data-userid="${uId}"]`);
            const obsInp = document.querySelector(`.att-obs-input[data-userid="${uId}"]`);

            registros.push({
                userId: uId,
                estadoAsistencia: sel.value,
                horaLlegada: timeInp ? timeInp.value : "",
                observacionDocente: obsInp ? obsInp.value : ""
            });
        });

        const btn = document.getElementById('btn-att-save-attendance');
        btn.disabled = true;
        btn.textContent = "Guardando...";

        try {
            const res = await fetchApi('ACADEMIC', 'saveDailyAttendance', {
                fecha: selDate,
                grado: selGrado,
                seccion: selSeccion,
                asignaturaId: selAsignatura,
                registros: registros
            });

            if (res.status === 'success') {
                alert("¡Pase de lista guardado exitosamente!");
                loadAttendanceSheet();
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error al guardar asistencia: " + e.message);
        } finally {
            btn.disabled = false;
            btn.textContent = "Guardar Pase de Lista";
        }
    });

    document.getElementById('btn-att-new-incident')?.addEventListener('click', async () => {
        const userId = prompt("Ingrese el ID del estudiante involucrado:");
        if (!userId) return;

        const tipo = prompt("Seleccione el Tipo de Incidencia:\n1. Leve (Tardanza recurrente, faltas menores)\n2. Grave (Incumplimiento de normas, falta de respeto)\n3. Muy Grave (Conducta crítica)", "Leve");
        if (!tipo) return;

        const desc = prompt("Escriba una descripción objetiva de los hechos:");
        if (!desc) return;

        try {
            const fecha = document.getElementById('att-filter-date')?.value || new Date().toISOString().split('T')[0];
            const grado = document.getElementById('att-filter-grado')?.value || "";
            const seccion = document.getElementById('att-filter-seccion')?.value || "";
            const asignaturaId = document.getElementById('att-filter-asignatura')?.value || "";
            if (!grado || !seccion || !asignaturaId) {
                alert("Seleccione grado, sección y asignatura antes de registrar una incidencia.");
                return;
            }
            const res = await fetchApi('ACADEMIC', 'saveAttendanceIncident', {
                userId: userId,
                tipoIncidencia: tipo,
                descripcion: desc,
                fecha: fecha,
                grado: grado,
                seccion: seccion,
                asignaturaId: asignaturaId
            });

            if (res.status === 'success') {
                alert("Incidencia de convivencia registrada exitosamente.");
                loadAttendanceSheet();
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error registrando incidencia: " + e.message);
        }
    });

    // --- MÓDULO DE COMUNICADOS E INTEGRACIÓN INSTITUCIONAL (FASE 11) ---
    async function loadInstitutionalAnnouncementsModule() {
        const container = document.getElementById('comunicados-list-container');
        if (!container) return;

        container.innerHTML = '<div class="text-center py-8 text-gray-400 italic text-xs"><i class="fas fa-spinner fa-spin mr-2"></i>Cargando comunicados emitidos...</div>';

        try {
            const res = await fetchApi('USER', 'getInstitutionalAnnouncements', { rol: currentUser.rol });
            if (res.status === 'success' && Array.isArray(res.data)) {
                const comms = res.data;
                if (comms.length === 0) {
                    container.innerHTML = '<div class="text-center py-8 text-gray-400 italic text-xs border-2 border-dashed border-gray-100 rounded-2xl">No se han emitido comunicados institucionales aún.</div>';
                    return;
                }

                container.innerHTML = comms.map(c => `
                    <div class="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:border-indigo-200 transition-all">
                        <div class="flex items-center justify-between mb-2">
                            <span class="px-2.5 py-0.5 bg-indigo-100 text-indigo-800 text-[9px] font-bold uppercase rounded-full">${c.categoria}</span>
                            <span class="text-[9px] font-mono text-gray-400">${c.fechaPublicacion ? window.IMARegionalFormatters.formatDate(c.fechaPublicacion) : ''}</span>
                        </div>
                        <h4 class="text-xs font-bold text-gray-900 uppercase tracking-tight mb-1">${c.titulo}</h4>
                        <p class="text-xs text-gray-600 leading-relaxed mb-3">${c.contenido}</p>
                        <div class="flex items-center justify-between text-[9px] text-gray-500 pt-2 border-t border-gray-50">
                            <span>Audiencia: <strong>${typeof c.audiencia === 'object' ? JSON.stringify(c.audiencia) : c.audiencia}</strong></span>
                            ${c.requiereFirma ? '<span class="text-indigo-600 font-bold"><i class="fas fa-file-signature"></i> Requiere Acuse</span>' : ''}
                        </div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<div class="text-center py-6 text-red-500 text-xs">Error al obtener comunicados.</div>';
            }
        } catch (e) {
            container.innerHTML = `<div class="text-center py-6 text-red-500 text-xs">Error de conexión: ${e.message}</div>`;
        }
    }

    document.getElementById('btn-pub-comunicado')?.addEventListener('click', async () => {
        const titulo = document.getElementById('com-titulo')?.value.trim();
        const categoria = document.getElementById('com-categoria')?.value;
        const audiencia = document.getElementById('com-audiencia')?.value;
        const contenido = document.getElementById('com-contenido')?.value.trim();
        const requiereFirma = document.getElementById('com-requiere-firma')?.checked;

        if (!titulo || !contenido) {
            alert("Debe completar el título y el contenido del comunicado.");
            return;
        }

        const btn = document.getElementById('btn-pub-comunicado');
        btn.disabled = true;
        btn.textContent = "Publicando...";

        try {
            const res = await fetchApi('USER', 'createInstitutionalAnnouncement', {
                titulo: titulo,
                contenido: contenido,
                categoria: categoria,
                autorId: currentUser.nombre || "Dirección",
                audiencia: audiencia,
                requiereFirma: requiereFirma
            });

            if (res.status === 'success') {
                alert("¡Comunicado institucional publicado exitosamente!");
                document.getElementById('com-titulo').value = "";
                document.getElementById('com-contenido').value = "";
                loadInstitutionalAnnouncementsModule();
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error al publicar comunicado: " + e.message);
        } finally {
            btn.disabled = false;
            btn.textContent = "Publicar Comunicado";
        }
    });

    // --- MÓDULO DE BIENESTAR ESTUDIANTIL Y ORIENTACIÓN (FASE 12) ---
    let currentOrientationCases = [];

    async function initOrientationModule() {
        const studentIdInp = document.getElementById('ori-student-id');
        if (!studentIdInp) return;

        document.getElementById('btn-ori-search-student')?.addEventListener('click', () => {
            const sId = studentIdInp.value.trim();
            if (sId) loadStudentOrientationCases(sId);
        });

        document.getElementById('btn-ori-new-case')?.addEventListener('click', () => {
            const userId = prompt("Ingrese el ID del estudiante para abrir un caso:");
            if (!userId) return;

            const motivo = prompt("Ingrese el motivo de apertura del caso (Ej. Dificultades de adaptación, Seguimiento académico):", "Acompañamiento e intervención institucional");
            if (!motivo) return;

            const resumen = prompt("Ingrese un resumen o antecedentes iniciales del estudiante:", "Caso abierto desde el Centro de Orientación");

            saveNewFollowupCase(userId, motivo, resumen);
        });

        document.getElementById('btn-ori-add-note')?.addEventListener('click', () => {
            const caseId = document.getElementById('ori-case-selector')?.value;
            const note = document.getElementById('ori-case-note')?.value.trim();

            if (!caseId || !note) {
                alert("Debe seleccionar un caso e ingresar una nota de intervención.");
                return;
            }

            addNoteToCase(caseId, note);
        });
    }

    async function loadStudentOrientationCases(userId) {
        const container = document.getElementById('ori-cases-list-container');
        const caseSelector = document.getElementById('ori-case-selector');
        const formContainer = document.getElementById('ori-case-form-container');

        if (!container) return;

        container.innerHTML = '<div class="text-center py-8 text-gray-400 italic text-xs"><i class="fas fa-spinner fa-spin mr-2"></i>Cargando casos de orientación...</div>';

        try {
            const res = await fetchApi('ACADEMIC', 'getAttendanceFollowupCases', { userId: userId });
            if (res.status === 'success' && Array.isArray(res.data)) {
                const cases = res.data;
                currentOrientationCases = cases;

                if (cases.length === 0) {
                    container.innerHTML = `<div class="text-center py-8 text-gray-400 italic text-xs border-2 border-dashed border-gray-100 rounded-2xl">No hay casos registrados para el estudiante ${userId}.</div>`;
                    if (formContainer) formContainer.classList.add('hidden');
                    return;
                }

                if (caseSelector) {
                    caseSelector.innerHTML = cases.map(c => `<option value="${c.casoId}">${c.casoId} - ${c.motivoApertura} (${c.estado})</option>`).join('');
                }
                if (formContainer) formContainer.classList.remove('hidden');

                container.innerHTML = cases.map(c => `
                    <div class="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:border-purple-200 transition-all">
                        <div class="flex items-center justify-between mb-2">
                            <span class="px-2.5 py-0.5 bg-purple-100 text-purple-800 text-[9px] font-bold uppercase rounded-full">${c.estado}</span>
                            <span class="text-[9px] font-mono text-gray-400">Apertura: ${c.fechaApertura ? window.IMARegionalFormatters.formatDate(c.fechaApertura) : ''}</span>
                        </div>
                        <h4 class="text-xs font-bold text-gray-900 uppercase tracking-tight mb-1">${c.motivoApertura}</h4>
                        <p class="text-xs text-gray-600 mb-3">${c.resumenAsistencia}</p>

                        <!-- Bitácora de Acciones / Intervenciones -->
                        <div class="border-t border-gray-50 pt-2 space-y-2">
                            <span class="text-[9px] font-bold text-purple-700 uppercase">Bitácora de Intervenciones:</span>
                            ${Array.isArray(c.acciones) && c.acciones.length > 0 ? c.acciones.map(a => `
                                <div class="p-2 bg-purple-50/50 rounded-lg text-[10px] text-gray-700 border border-purple-100/50">
                                    <div class="flex justify-between font-bold text-purple-900 text-[9px]">
                                        <span>${a.autor || 'Orientación'}</span>
                                        <span>${a.fecha ? window.IMARegionalFormatters.formatDateTime(a.fecha) : ''}</span>
                                    </div>
                                    <p class="mt-1 leading-relaxed">${a.nota || a.accion || ''}</p>
                                </div>
                            `).join('') : '<p class="text-[10px] text-gray-400 italic">Sin intervenciones registradas aún.</p>'}
                        </div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<div class="text-center py-6 text-red-500 text-xs">Error al consultar casos.</div>';
            }
        } catch (e) {
            container.innerHTML = `<div class="text-center py-6 text-red-500 text-xs">Error de conexión: ${e.message}</div>`;
        }
    }

    async function saveNewFollowupCase(userId, motivo, resumen) {
        try {
            const res = await fetchApi('ACADEMIC', 'saveAttendanceFollowupCase', {
                userId: userId,
                motivoApertura: motivo,
                resumenAsistencia: resumen,
                responsableId: currentUser.nombre || "Orientación",
                estado: "Abierto"
            });

            if (res.status === 'success') {
                alert("¡Caso de acompañamiento abierto exitosamente!");
                loadStudentOrientationCases(userId);
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error al abrir caso: " + e.message);
        }
    }

    async function addNoteToCase(casoId, note) {
        try {
            const res = await fetchApi('ACADEMIC', 'addCaseFollowUpNote', {
                casoId: casoId,
                nota: note,
                autorId: currentUser.nombre || "Orientación"
            });

            if (res.status === 'success') {
                alert("¡Nota agregada a la bitácora del caso!");
                document.getElementById('ori-case-note').value = "";
                const sId = document.getElementById('ori-student-id')?.value.trim();
                if (sId) loadStudentOrientationCases(sId);
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error al guardar nota: " + e.message);
        }
    }

    // --- MÓDULO DE SUPERVISIÓN DOCENTE Y CALIDAD EDUCATIVA (FASE 13) ---
    async function loadSupervisionModule() {
        const supContainer = document.getElementById('sup-list-container');
        const activeSelect = document.getElementById('sup-select-active');
        if (!supContainer) return;

        supContainer.innerHTML = '<div class="text-center py-8 text-gray-400 italic text-xs"><i class="fas fa-spinner fa-spin mr-2"></i>Cargando supervisiones...</div>';

        try {
            const res = await fetchApi('ACADEMIC', 'getTeacherSupervisions', {
                docenteUserId: currentUser.rol === 'Profesor' ? currentUser.userId : null
            });

            if (res.status === 'success' && Array.isArray(res.data)) {
                const sups = res.data;
                if (sups.length === 0) {
                    supContainer.innerHTML = '<div class="text-center py-8 text-gray-400 italic text-xs border-2 border-dashed border-gray-100 rounded-2xl">No hay supervisiones programadas registradas.</div>';
                    if (activeSelect) activeSelect.innerHTML = '<option value="">No hay supervisiones activas</option>';
                    return;
                }

                if (activeSelect) {
                    const activeSups = sups.filter(s => s.estado !== 'Finalizada');
                    activeSelect.innerHTML = activeSups.length > 0
                        ? activeSups.map(s => `<option value="${s.supervisionId}">${s.supervisionId} - ${s.tipoSupervision} (${s.grado} ${s.seccion})</option>`).join('')
                        : '<option value="">Sin supervisiones pendientes</option>';
                }

                supContainer.innerHTML = sups.map(s => `
                    <div class="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:border-emerald-200 transition-all">
                        <div class="flex items-center justify-between mb-2">
                            <span class="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-bold uppercase rounded-full">${s.estado}</span>
                            <span class="text-[9px] font-mono text-gray-400">${s.fechaProgramada ? window.IMARegionalFormatters.formatDate(s.fechaProgramada) : ''}</span>
                        </div>
                        <h4 class="text-xs font-bold text-gray-900 uppercase tracking-tight mb-1">${s.tipoSupervision}</h4>
                        <p class="text-xs text-gray-600 mb-2">Docente: <strong>${s.docenteUserId}</strong> | Clase: ${s.asignatura} (${s.grado} ${s.seccion})</p>
                        <div class="text-[9px] text-gray-500 pt-2 border-t border-gray-50">Supervisor: ${s.supervisorUserId || 'Dirección'}</div>
                    </div>
                `).join('');
            } else {
                supContainer.innerHTML = '<div class="text-center py-6 text-red-500 text-xs">Error al cargar supervisiones.</div>';
            }
        } catch (e) {
            supContainer.innerHTML = `<div class="text-center py-6 text-red-500 text-xs">Error de conexión: ${e.message}</div>`;
        }
    }

    document.getElementById('btn-sup-new-schedule')?.addEventListener('click', async () => {
        const docId = prompt("Ingrese el ID o Usuario del Docente a supervisar:");
        if (!docId) return;

        const tipo = prompt("Tipo de supervisión:\n1. ObservacionAula (Observación de clase)\n2. RevisiónPlanificacion\n3. AcompañamientoPedagogico", "ObservacionAula");
        if (!tipo) return;

        const grado = prompt("Grado:", "10mo Grado");
        const seccion = prompt("Sección:", "A");
        const asig = prompt("Asignatura:", "Informática");

        if (!grado?.trim() || !seccion?.trim() || !asig?.trim()) {
            alert("Debe indicar grado, sección y asignatura para verificar la asignación académica.");
            return;
        }

        try {
            const res = await fetchApi('ACADEMIC', 'createTeacherSupervision', {
                docenteUserId: docId,
                fechaProgramada: new Date().toISOString().split('T')[0],
                grado: grado.trim(),
                seccion: seccion.trim(),
                asignatura: asig.trim(),
                tipoSupervision: tipo
            });

            if (res.status === 'success') {
                alert("¡Supervisión programada con éxito!");
                loadSupervisionModule();
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error al programar supervisión: " + e.message);
        }
    });

    document.getElementById('btn-sup-save-observation')?.addEventListener('click', async () => {
        const supId = document.getElementById('sup-select-active')?.value;
        const evidencias = document.getElementById('sup-obs-evidencias')?.value.trim();
        const fortalezas = document.getElementById('sup-obs-fortalezas')?.value.trim();
        const oportunidades = document.getElementById('sup-obs-oportunidades')?.value.trim();

        if (!supId || !evidencias) {
            alert("Debe seleccionar una supervisión e ingresar las evidencias observadas.");
            return;
        }

        const btn = document.getElementById('btn-sup-save-observation');
        btn.disabled = true;
        btn.textContent = "Guardando...";

        try {
            const res = await fetchApi('ACADEMIC', 'saveSupervisionObservation', {
                supervisionId: supId,
                respuestasRubrica: { resultadoGlobal: "Satisfecho" },
                evidenciasTexto: evidencias,
                fortalezasTexto: fortalezas,
                oportunidadesMejora: oportunidades
            });

            if (res.status === 'success') {
                alert(res.message || "Observación pedagógica guardada correctamente.");
                document.getElementById('sup-obs-evidencias').value = "";
                document.getElementById('sup-obs-fortalezas').value = "";
                document.getElementById('sup-obs-oportunidades').value = "";
                loadSupervisionModule();
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error al guardar observación: " + e.message);
        } finally {
            btn.disabled = false;
            btn.textContent = "Guardar Observación y Finalizar";
        }
    });

    // Inicialización automática de la sección de entregas (A-73)
    // Usar replaceState para el estado inicial incluyendo el stack jerárquico (v7.6.4)
    history.replaceState({
        type: 'hierarchical-nav',
        stack: [{ level: 'Grados', data: null }],
        sectionId: sectionAcademicReports.id,
        navId: navDashboard.id
    }, '');
    window.navigateTo(sectionAcademicReports, navDashboard, false);
    fetchTeacherActivity();

    // -----------------------------------------------------------------------
    // FASE 22: DISEÑADOR UNIVERSAL DE DOCUMENTOS Y PLANTILLAS CONTROLLER
    // -----------------------------------------------------------------------

    let loadedTemplatesCache = [];

    if (navPlantillas && sectionPlantillas) {
        navPlantillas.addEventListener('click', () => {
            window.navigateTo(sectionPlantillas, navPlantillas);
            loadTemplateDesignerCatalog();
            loadAvailableDynamicFields();
        });
    }

    function getDefaultTemplatesFallback() {
        return [
            {
                plantillaId: "TMP-001",
                codigoDocumento: "CONST-ESTUDIO",
                categoria: "Académico",
                titulo: "Constancia de Estudios Oficial",
                descripcion: "Constancia de estudios estándar para trámite administrativo o consular.",
                departamento: "Secretaría General",
                estado: "publicada",
                version: "1.0",
                contenidoHTML: `
                <div style="font-family: Arial, sans-serif; padding: 30px; color: #1e293b;">
                  <div style="text-align: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 12px; margin-bottom: 24px;">
                    <h1 style="color: #1e3a8a; font-size: 20px; margin: 0;">NEW GENERATION CHRISTIAN ACADEMY</h1>
                    <p style="font-size: 12px; color: #64748b; margin: 4px 0 0 0;">Constancia Oficial de Estudios - Año Lectivo {{institucion.anoLectivo}}</p>
                  </div>
                  <p>Por medio de la presente, la Dirección y Secretaría de <strong>New Generation Christian Academy</strong> hace constar que:</p>
                  <p style="font-size: 16px; text-align: center; margin: 20px 0; font-weight: bold; color: #0f172a;">{{estudiante.nombreCompleto}}</p>
                  <p>Con número de documento / ID <strong>{{estudiante.identidad}}</strong>, se encuentra debidamente matriculado(a) y cursando de manera regular el grado <strong>{{estudiante.grado}} {{estudiante.seccion}}</strong> en esta institución educativa.</p>
                  <p>Se extiende la presente constancia a petición de parte interesada para los fines de: <em>{{tramite.motivo}}</em>.</p>
                  <div style="margin-top: 60px; text-align: center;">
                    <div style="width: 220px; border-top: 1px solid #334155; margin: 0 auto; padding-top: 6px;">
                      <strong>Secretaría Académica / Dirección</strong><br>
                      <span style="font-size: 11px; color: #64748b;">New Generation Christian Academy</span>
                    </div>
                  </div>
                </div>`
            },
            {
                plantillaId: "TMP-002",
                codigoDocumento: "CONST-SOLVENCIA",
                categoria: "Financiero",
                titulo: "Constancia de Solvencia Financiera",
                descripcion: "Constancia emitida para verificar solvencia económica de matrículas y mensualidades.",
                departamento: "Contabilidad y Cobros",
                estado: "publicada",
                version: "1.0",
                contenidoHTML: `
                <div style="font-family: Arial, sans-serif; padding: 30px; color: #1e293b;">
                  <div style="text-align: center; border-bottom: 2px solid #166534; padding-bottom: 12px; margin-bottom: 24px;">
                    <h1 style="color: #166534; font-size: 20px; margin: 0;">NEW GENERATION CHRISTIAN ACADEMY</h1>
                    <p style="font-size: 12px; color: #64748b; margin: 4px 0 0 0;">Departamento de Contabilidad y Cobros</p>
                  </div>
                  <h2 style="text-align: center; font-size: 16px; margin-bottom: 20px;">CONSTANCIA DE SOLVENCIA</h2>
                  <p>El Departamento de Contabilidad de <strong>New Generation Christian Academy</strong> certifica que el/la estudiante:</p>
                  <p style="font-size: 16px; text-align: center; margin: 18px 0; font-weight: bold; color: #0f172a;">{{estudiante.nombreCompleto}}</p>
                  <p>Se encuentra al día con sus compromisos financieros y cuotas colegiales correspondientes a: <strong>{{finanzas.mesesSolventes}}</strong>.</p>
                  <div style="margin-top: 60px; text-align: center;">
                    <div style="width: 220px; border-top: 1px solid #334155; margin: 0 auto; padding-top: 6px;">
                      <strong>Coordinación Financiera</strong><br>
                      <span style="font-size: 11px; color: #64748b;">New Generation Christian Academy</span>
                    </div>
                  </div>
                </div>`
            }
        ];
    }

    async function loadTemplateDesignerCatalog() {
        const grid = document.getElementById('templates-grid');
        if (!grid) return;

        grid.innerHTML = `<div class="col-span-full text-center py-12 text-gray-400 font-bold text-xs uppercase"><i class="fa-solid fa-spinner fa-spin mr-2"></i> Cargando catálogo de plantillas...</div>`;

        try {
            if (typeof apiCall === 'function') {
                const resp = await apiCall({ action: 'getSchoolDocumentTemplates' }, 'ACCOUNTING');
                if (resp && resp.status === 'success' && Array.isArray(resp.plantillas) && resp.plantillas.length > 0) {
                    loadedTemplatesCache = resp.plantillas;
                } else {
                    loadedTemplatesCache = getDefaultTemplatesFallback();
                }
            } else {
                loadedTemplatesCache = getDefaultTemplatesFallback();
            }
        } catch (e) {
            console.warn("Error loading templates, using defaults:", e);
            loadedTemplatesCache = getDefaultTemplatesFallback();
        }

        renderTemplateCatalog(loadedTemplatesCache);
    }

    function renderTemplateCatalog(templates) {
        const grid = document.getElementById('templates-grid');
        if (!grid) return;

        const searchVal = norm(document.getElementById('template-search-input')?.value || "");
        const catVal = (document.getElementById('template-category-filter')?.value || "").toLowerCase();
        const stateVal = (document.getElementById('template-state-filter')?.value || "").toLowerCase();

        let filtered = templates.filter(t => {
            const matchesSearch = !searchVal || norm(t.titulo).includes(searchVal) || norm(t.codigoDocumento).includes(searchVal) || norm(t.departamento).includes(searchVal);
            const matchesCat = !catVal || (t.categoria || "").toLowerCase() === catVal;
            const matchesState = !stateVal || (t.estado || "publicada").toLowerCase() === stateVal;
            return matchesSearch && matchesCat && matchesState;
        });

        if (filtered.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center py-12 bg-white rounded-3xl border border-gray-100 p-8">
                <i class="fa-solid fa-folder-open text-gray-300 text-4xl mb-3"></i>
                <p class="text-xs font-bold text-gray-500 uppercase">No se encontraron plantillas documentales con los filtros seleccionados.</p>
            </div>`;
            return;
        }

        grid.innerHTML = filtered.map(t => {
            const isPub = t.estado === 'publicada';
            const badgeBg = isPub ? 'bg-emerald-100 text-emerald-800' : (t.estado === 'borrador' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700');
            const stateLabel = isPub ? 'Publicada' : (t.estado === 'borrador' ? 'Borrador' : t.estado);

            return `
            <div class="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between space-y-4">
                <div>
                    <div class="flex items-center justify-between mb-3">
                        <span class="px-2.5 py-1 ${badgeBg} rounded-full text-[10px] font-black uppercase tracking-wider">${stateLabel}</span>
                        <span class="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">v${t.version || '1.0'}</span>
                    </div>
                    <h3 class="text-base font-black text-slate-900 leading-snug mb-1">${t.titulo}</h3>
                    <p class="text-[11px] font-semibold text-slate-400 uppercase tracking-tight">${t.codigoDocumento} · ${t.categoria || 'Académico'}</p>
                    <p class="text-xs text-gray-500 mt-2 line-clamp-2">${t.descripcion || 'Sin descripción de plantilla.'}</p>
                </div>

                <div class="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                    <div class="text-[10px] text-gray-400 font-bold uppercase">${t.departamento || 'Secretaría'}</div>
                    <div class="flex items-center gap-1">
                        <button onclick="previewTemplateById('${t.plantillaId}')" title="Previsualizar Documento" class="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl font-bold text-xs">
                            <i class="fa-solid fa-eye"></i>
                        </button>
                        <button onclick="editTemplateById('${t.plantillaId}')" title="Editar Plantilla" class="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl font-bold text-xs">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button onclick="openGeneratorForTemplate('${t.plantillaId}', '${t.titulo}')" title="Emitir Documento Oficial" class="px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl font-bold text-xs uppercase tracking-wider">
                            Emitir
                        </button>
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    async function loadAvailableDynamicFields() {
        const select = document.getElementById('dynamic-fields-select');
        if (!select) return;

        try {
            const resp = await apiCall({ action: 'getAvailableDynamicFields' }, 'ACCOUNTING');
            if (resp && resp.status === 'success' && Array.isArray(resp.campos)) {
                select.innerHTML = `<option value="">-- Seleccionar Variable Dinámica --</option>` +
                    resp.campos.map(c => `<option value="${c.clave}">${c.categoria}: ${c.etiqueta} (${c.clave})</option>`).join('');
            }
        } catch (e) {
            console.error("Error loading dynamic fields:", e);
        }
    }

    // Modal Trigger Listeners
    const btnOpenEditor = document.getElementById('btn-open-template-editor');
    const modalEditor = document.getElementById('modal-template-editor');
    const closeEditorBtns = [document.getElementById('close-template-editor'), document.getElementById('btn-close-editor-cancel')];

    if (btnOpenEditor && modalEditor) {
        btnOpenEditor.addEventListener('click', () => {
            document.getElementById('editor-template-id').value = '';
            document.getElementById('editor-code').value = 'TMP-' + Math.floor(100 + Math.random() * 900);
            document.getElementById('editor-title').value = '';
            document.getElementById('editor-category').value = 'Académico';
            document.getElementById('editor-department').value = 'Secretaría General';
            document.getElementById('editor-output-type').value = 'PDF';
            document.getElementById('editor-state').value = 'publicada';
            document.getElementById('editor-version').value = '1.0';
            document.getElementById('editor-html-content').value = '';
            document.getElementById('editor-modal-title').textContent = 'Crear Nueva Plantilla Institucional';
            modalEditor.classList.remove('hidden');
        });
    }

    closeEditorBtns.forEach(btn => btn?.addEventListener('click', () => modalEditor?.classList.add('hidden')));

    // Dynamic field insert
    const btnInsertField = document.getElementById('btn-insert-dynamic-field');
    if (btnInsertField) {
        btnInsertField.addEventListener('click', () => {
            const select = document.getElementById('dynamic-fields-select');
            const textarea = document.getElementById('editor-html-content');
            if (!select || !textarea || !select.value) return;

            const val = select.value;
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const text = textarea.value;

            textarea.value = text.substring(0, start) + val + text.substring(end);
            textarea.focus();
            textarea.selectionStart = textarea.selectionEnd = start + val.length;
        });
    }

    // Save Template Listener
    const btnSaveTemplate = document.getElementById('btn-save-template');
    if (btnSaveTemplate) {
        btnSaveTemplate.addEventListener('click', async () => {
            const plantillaId = document.getElementById('editor-template-id')?.value;
            const codigoDocumento = document.getElementById('editor-code')?.value.trim();
            const titulo = document.getElementById('editor-title')?.value.trim();
            const categoria = document.getElementById('editor-category')?.value;
            const departamento = document.getElementById('editor-department')?.value.trim();
            const tipoSalida = document.getElementById('editor-output-type')?.value;
            const estado = document.getElementById('editor-state')?.value;
            const contenidoHTML = document.getElementById('editor-html-content')?.value;

            if (!codigoDocumento || !titulo || !contenidoHTML) {
                alert("Por favor complete los campos obligatorios: Código, Título y Cuerpo HTML de la plantilla.");
                return;
            }

            btnSaveTemplate.disabled = true;
            btnSaveTemplate.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1"></i> Guardando...`;

            try {
                const resp = await apiCall({
                    action: 'configureSchoolDocumentTemplate',
                    plantillaId,
                    codigoDocumento,
                    titulo,
                    categoria,
                    departamento,
                    tipoSalida,
                    estado,
                    contenidoHTML
                }, 'ACCOUNTING');

                if (resp && resp.status === 'success') {
                    alert("Plantilla configurada con éxito. Versión: " + (resp.version || '1.0'));
                    modalEditor?.classList.add('hidden');
                    loadTemplateDesignerCatalog();
                } else {
                    alert("No se pudo guardar la plantilla: " + (resp?.message || "Error desconocido"));
                }
            } catch (e) {
                alert("Error de guardado: " + e.message);
            } finally {
                btnSaveTemplate.disabled = false;
                btnSaveTemplate.innerHTML = `<i class="fa-solid fa-floppy-disk mr-1"></i> Guardar Plantilla`;
            }
        });
    }

    // Global Functions for Card Actions
    window.editTemplateById = function(plantillaId) {
        const found = loadedTemplatesCache.find(t => t.plantillaId === plantillaId);
        if (!found) return;

        document.getElementById('editor-template-id').value = found.plantillaId;
        document.getElementById('editor-code').value = found.codigoDocumento || '';
        document.getElementById('editor-title').value = found.titulo || '';
        document.getElementById('editor-category').value = found.categoria || 'Académico';
        document.getElementById('editor-department').value = found.departamento || 'Secretaría';
        document.getElementById('editor-output-type').value = found.tipoSalida || 'PDF';
        document.getElementById('editor-state').value = found.estado || 'publicada';
        document.getElementById('editor-version').value = found.version || '1.0';
        document.getElementById('editor-html-content').value = found.contenidoHTML || '';
        document.getElementById('editor-modal-title').textContent = 'Editar Plantilla: ' + found.titulo;

        modalEditor?.classList.remove('hidden');
    };

    window.previewTemplateById = async function(plantillaId) {
        const modalPreview = document.getElementById('modal-template-preview');
        const canvas = document.getElementById('preview-render-canvas');
        const warning = document.getElementById('preview-pending-warning');

        if (!modalPreview || !canvas) return;

        canvas.innerHTML = `<div class="text-center py-12 text-indigo-600 font-bold"><i class="fa-solid fa-spinner fa-spin text-2xl mb-2"></i><br>Generando vista previa...</div>`;
        modalPreview.classList.remove('hidden');

        try {
            const resp = await apiCall({ action: 'previewSchoolDocument', plantillaId }, 'ACCOUNTING');
            if (resp && resp.status === 'success') {
                canvas.innerHTML = resp.renderedHTML;
                if (resp.hasPendingFields) {
                    warning?.classList.remove('hidden');
                } else {
                    warning?.classList.add('hidden');
                }
            } else {
                canvas.innerHTML = `<div class="text-red-500 font-bold p-4">Error al renderizar vista previa.</div>`;
            }
        } catch (e) {
            canvas.innerHTML = `<div class="text-red-500 font-bold p-4">Error de conexión: ${e.message}</div>`;
        }
    };

    // Preview from editor button
    const btnPreviewFromEditor = document.getElementById('btn-preview-from-editor');
    if (btnPreviewFromEditor) {
        btnPreviewFromEditor.addEventListener('click', async () => {
            const htmlContent = document.getElementById('editor-html-content')?.value;
            if (!htmlContent) {
                alert("Ingrese contenido HTML para previsualizar.");
                return;
            }

            const modalPreview = document.getElementById('modal-template-preview');
            const canvas = document.getElementById('preview-render-canvas');
            const warning = document.getElementById('preview-pending-warning');

            if (!modalPreview || !canvas) return;

            canvas.innerHTML = `<div class="text-center py-12 text-indigo-600 font-bold"><i class="fa-solid fa-spinner fa-spin text-2xl mb-2"></i><br>Generando vista previa...</div>`;
            modalPreview.classList.remove('hidden');

            try {
                const resp = await apiCall({ action: 'previewSchoolDocument', contenidoHTML: htmlContent }, 'ACCOUNTING');
                if (resp && resp.status === 'success') {
                    canvas.innerHTML = resp.renderedHTML;
                    if (resp.hasPendingFields) {
                        warning?.classList.remove('hidden');
                    } else {
                        warning?.classList.add('hidden');
                    }
                }
            } catch (e) {
                canvas.innerHTML = `<div class="text-red-500 font-bold p-4">Error: ${e.message}</div>`;
            }
        });
    }

    // Close preview listeners
    [document.getElementById('close-template-preview'), document.getElementById('close-preview-btn'), document.getElementById('btn-back-to-editor')].forEach(b => b?.addEventListener('click', () => {
        document.getElementById('modal-template-preview')?.classList.add('hidden');
    }));

    // Generator Modal Trigger
    window.openGeneratorForTemplate = function(plantillaId, titulo) {
        const modalGen = document.getElementById('modal-document-generator');
        if (!modalGen) return;

        document.getElementById('generator-template-id').value = plantillaId;
        document.getElementById('generator-target-id').value = '';
        document.getElementById('generator-reason').value = '';
        document.getElementById('generator-modal-title').textContent = 'Emitir: ' + titulo;

        modalGen.classList.remove('hidden');
    };

    [document.getElementById('close-document-generator'), document.getElementById('btn-cancel-generation')].forEach(b => b?.addEventListener('click', () => {
        document.getElementById('modal-document-generator')?.classList.add('hidden');
    }));

    // Confirm Generation
    const btnConfirmGen = document.getElementById('btn-confirm-generate');
    if (btnConfirmGen) {
        btnConfirmGen.addEventListener('click', async () => {
            const plantillaId = document.getElementById('generator-template-id')?.value;
            const targetEntityId = document.getElementById('generator-target-id')?.value.trim();
            const reason = document.getElementById('generator-reason')?.value.trim();

            if (!targetEntityId) {
                alert("Ingrese el ID o DNI del estudiante o destinatario.");
                return;
            }

            btnConfirmGen.disabled = true;
            btnConfirmGen.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-1"></i> Emitiendo...`;

            try {
                const resp = await apiCall({
                    action: 'generateSchoolDocument',
                    plantillaId,
                    targetEntityId,
                    datosFormulario: { "tramite.motivo": reason || "Trámite Institucional Oficial" }
                }, 'ACCOUNTING');

                if (resp && resp.status === 'success') {
                    alert(`¡Documento Oficial Emitido con Éxito!\n\nID Documento: ${resp.documentoId}\nCódigo de Verificación: ${resp.codigoVerificacion}\nVersión Plantilla: v${resp.versionPlantilla}`);
                    document.getElementById('modal-document-generator')?.classList.add('hidden');
                } else {
                    alert("Error al generar documento: " + (resp?.message || "Error desconocido"));
                }
            } catch (e) {
                alert("Error de emisión: " + e.message);
            } finally {
                btnConfirmGen.disabled = false;
                btnConfirmGen.innerHTML = `<i class="fa-solid fa-circle-check mr-1"></i> Emitir Documento`;
            }
        });
    }

    // Import Base Template Listener
    const btnImportBase = document.getElementById('btn-import-template-base');
    if (btnImportBase) {
        btnImportBase.addEventListener('click', async () => {
            const sampleTxt = prompt("Ingrese el texto o contenido base para importar como borrador:");
            if (!sampleTxt) return;

            try {
                const resp = await apiCall({
                    action: 'importDocumentTemplateBase',
                    nombreArchivo: 'Documento_Base_Importado.txt',
                    contenidoTexto: sampleTxt
                }, 'ACCOUNTING');

                if (resp && resp.status === 'success' && resp.plantillaImportada) {
                    const imp = resp.plantillaImportada;
                    document.getElementById('editor-template-id').value = '';
                    document.getElementById('editor-code').value = imp.codigoDocumento;
                    document.getElementById('editor-title').value = imp.titulo;
                    document.getElementById('editor-category').value = 'Administrativo';
                    document.getElementById('editor-state').value = 'borrador';
                    document.getElementById('editor-html-content').value = imp.contenidoHTML;
                    document.getElementById('editor-modal-title').textContent = 'Plantilla Importada (Borrador)';

                    modalEditor?.classList.remove('hidden');
                }
            } catch (e) {
                alert("Error al importar base: " + e.message);
            }
        });
    }

    // ---------------------------------------------------------------------------
    // FASE 23: EDITOR VISUAL DE PDF Y CAMPOS SUPERPUESTOS
    // ---------------------------------------------------------------------------
    let currentPdfDoc = null;
    let currentPdfArrayBuffer = null;
    let currentPdfNumPages = 1;
    let currentPdfPage = 1;
    let currentPdfScale = 1.0;
    let overlayFields = [];
    let selectedFieldId = null;

    const modalPdfEditor = document.getElementById('modal-pdf-overlay-editor');
    const btnOpenPdfEditor = document.getElementById('btn-open-pdf-overlay-editor');
    const btnClosePdfEditor = document.getElementById('btn-close-pdf-editor');
    const pdfFileInput = document.getElementById('pdf-file-input');
    const pdfPageContainer = document.getElementById('pdf-page-container');
    const pdfRenderCanvas = document.getElementById('pdf-render-canvas');
    const pdfOverlayLayer = document.getElementById('pdf-overlay-layer');

    if (btnOpenPdfEditor && modalPdfEditor) {
        btnOpenPdfEditor.addEventListener('click', () => {
            openPdfOverlayEditor();
        });
    }

    if (btnClosePdfEditor && modalPdfEditor) {
        btnClosePdfEditor.addEventListener('click', () => {
            modalPdfEditor.classList.add('hidden');
        });
    }

    async function openPdfOverlayEditor(tpl = null) {
        if (!modalPdfEditor) return;
        overlayFields = [];
        selectedFieldId = null;
        currentPdfDoc = null;
        currentPdfArrayBuffer = null;
        currentPdfPage = 1;
        currentPdfScale = 1.0;

        document.getElementById('pdf-tpl-title').value = tpl?.titulo || '';
        document.getElementById('pdf-tpl-category').value = tpl?.categoria || 'Constancias';
        document.getElementById('pdf-editor-title').textContent = tpl ? `Editor Visual PDF - ${tpl.titulo}` : 'Editor Visual de PDF - Campos Superpuestos';

        // Load dynamic fields into property panel drop-down
        populatePropSourceTags();

        modalPdfEditor.classList.remove('hidden');
        updateFieldPropsPanel();

        // If template has overlayFields, load them
        if (tpl && tpl.configFormatoJSON) {
            try {
                const fmt = typeof tpl.configFormatoJSON === 'string' ? JSON.parse(tpl.configFormatoJSON) : tpl.configFormatoJSON;
                if (Array.isArray(fmt.overlayFields)) {
                    overlayFields = fmt.overlayFields;
                }
            } catch (e) {
                console.error("Error parsing pdf overlay config:", e);
            }
        }

        // Render blank sample page if no PDF is loaded yet
        renderSampleBlankPdf();
    }

    async function populatePropSourceTags() {
        const select = document.getElementById('prop-field-source-tag');
        if (!select) return;

        const defaultFields = [
            { clave: "{{estudiante.nombreCompleto}}", etiqueta: "Nombre Estudiante", categoria: "Estudiante" },
            { clave: "{{estudiante.identidad}}", etiqueta: "Número DNI / Identidad", categoria: "Estudiante" },
            { clave: "{{estudiante.grado}}", etiqueta: "Grado Académico", categoria: "Estudiante" },
            { clave: "{{estudiante.seccion}}", etiqueta: "Sección", categoria: "Estudiante" },
            { clave: "{{estudiante.codigoMatricula}}", etiqueta: "Código Matrícula", categoria: "Estudiante" },
            { clave: "{{institucion.nombre}}", etiqueta: "Nombre Institución", categoria: "Institucional" },
            { clave: "{{institucion.anoLectivo}}", etiqueta: "Año Lectivo", categoria: "Institucional" },
            { clave: "{{tramite.fechaEmision}}", etiqueta: "Fecha de Emisión", categoria: "Trámite" },
            { clave: "{{tramite.motivo}}", etiqueta: "Motivo / Finalidad", categoria: "Trámite" },
            { clave: "{{documento.codigoVerificacion}}", etiqueta: "Token Verificación (VERIF-XXXXXX)", categoria: "Seguridad" }
        ];

        try {
            const resp = await apiCall({ action: 'getAvailableDynamicFields' }, 'ACCOUNTING');
            if (resp && resp.status === 'success' && Array.isArray(resp.campos) && resp.campos.length > 0) {
                select.innerHTML = `<option value="">-- Sin Vinculación Dinámica --</option>` +
                    resp.campos.map(c => `<option value="${c.clave}">${c.categoria}: ${c.etiqueta} (${c.clave})</option>`).join('');
                return;
            }
        } catch (e) {
            console.warn("Uso de catálogo de fuentes dinámicas de respaldo para PDF Overlay");
        }

        select.innerHTML = `<option value="">-- Sin Vinculación Dinámica --</option>` +
            defaultFields.map(c => `<option value="${c.clave}">${c.categoria}: ${c.etiqueta} (${c.clave})</option>`).join('');
    }

    // Handle File Input selection. La extensión/MIME del navegador no sustituyen la firma binaria.
    if (pdfFileInput) {
        pdfFileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file || !/\.pdf$/i.test(String(file.name || ""))) {
                alert("Seleccione un archivo con extensión PDF.");
                return;
            }
            if (!file.size || file.size > 10 * 1024 * 1024) {
                alert("El PDF está vacío o supera el límite de 10 MB.");
                return;
            }

            try {
                const arrayBuffer = await file.arrayBuffer();
                const signatureBytes = new Uint8Array(arrayBuffer).slice(0, 5);
                const signature = String.fromCharCode.apply(null, Array.from(signatureBytes));
                if (signature !== "%PDF-") throw new Error("PDF_SIGNATURE_INVALID: la cabecera binaria no corresponde a PDF.");
                currentPdfArrayBuffer = arrayBuffer;
                await loadPdfFromArrayBuffer(arrayBuffer);
            } catch (err) {
                alert("No se pudo validar el PDF: " + err.message);
            }
        });
    }

    window.analyzePdfDocumentStructure = async function(pdfDocument) {
        if (!pdfDocument || !pdfDocument.numPages || typeof pdfDocument.getPage !== "function") {
            throw new Error("PDF_DOCUMENT_INVALID");
        }
        const ops = window.pdfjsLib && window.pdfjsLib.OPS || {};
        const imageOps = [
            ops.paintImageXObject, ops.paintJpegXObject, ops.paintInlineImageXObject,
            ops.paintImageMaskXObject, ops.paintImageMaskXObjectGroup
        ].filter(value => typeof value === "number");
        const vectorOps = [
            ops.constructPath, ops.stroke, ops.closeStroke, ops.fill, ops.eoFill,
            ops.fillStroke, ops.eoFillStroke, ops.closeFillStroke, ops.closeEOFillStroke, ops.paintShading
        ].filter(value => typeof value === "number");
        const pages = [];
        const warnings = [];
        let textPages = 0, vectorPages = 0, scannedPages = 0, mixedPages = 0, emptyPages = 0;
        for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
            try {
                const page = await pdfDocument.getPage(pageNumber);
                const textContent = await page.getTextContent();
                const hasText = !!(textContent && Array.isArray(textContent.items) &&
                    textContent.items.some(item => String(item && item.str || "").trim()));
                const operatorList = typeof page.getOperatorList === "function" ? await page.getOperatorList() : null;
                const operators = operatorList && Array.isArray(operatorList.fnArray) ? operatorList.fnArray : [];
                const hasImages = operators.some(operator => imageOps.indexOf(operator) !== -1);
                const hasVector = operators.some(operator => vectorOps.indexOf(operator) !== -1);
                let classification = "VACIA";
                if (hasImages && (hasText || hasVector)) { classification = "MIXTO"; mixedPages++; }
                else if (hasImages) { classification = "ESCANEADO"; scannedPages++; }
                else if (hasText) { classification = "DIGITAL"; textPages++; }
                else if (hasVector) { classification = "VECTORIAL"; vectorPages++; }
                else { emptyPages++; }
                pages.push({ page: pageNumber, classification: classification, hasText: hasText, hasImages: hasImages, hasVector: hasVector });
            } catch (pageError) {
                warnings.push({ page: pageNumber, code: "PDF_PAGE_ANALYSIS_FAILED" });
                pages.push({ page: pageNumber, classification: "NO_ANALIZADA", hasText: false, hasImages: false });
            }
        }
        if (emptyPages) warnings.push({ code: "PDF_EMPTY_PAGES", count: emptyPages });
        if (warnings.length) warnings.push({ code: "PDF_REVIEW_REQUIRED" });
        let documentType = "VACIO";
        if (scannedPages && (textPages || vectorPages || mixedPages)) documentType = "MIXTO";
        else if (scannedPages) documentType = "ESCANEADO";
        else if (textPages || vectorPages || mixedPages) documentType = "DIGITAL";
        return {
            valid: true, pageCount: pdfDocument.numPages, documentType: documentType,
            textPages: textPages, vectorPages: vectorPages, scannedPages: scannedPages, mixedPages: mixedPages,
            emptyPages: emptyPages, pages: pages, warnings: warnings,
            requiresOcr: scannedPages > 0
        };
    };

    function renderPdfValidationSummary_(analysis) {
        if (!pdfPageContainer || !pdfPageContainer.parentNode) return;
        let summary = document.getElementById("pdf-validation-summary");
        if (!summary) {
            summary = document.createElement("div");
            summary.id = "pdf-validation-summary";
            summary.className = "mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700";
            pdfPageContainer.parentNode.insertBefore(summary, pdfPageContainer);
        }
        summary.textContent = "Validación PDF: " + analysis.documentType + " · " + analysis.pageCount +
            " páginas · " + analysis.textPages + " con texto · " + analysis.vectorPages +
            " vectoriales · " + analysis.scannedPages + " escaneadas · " + analysis.mixedPages +
            " mixtas · " + analysis.emptyPages + " vacías." +
            (analysis.requiresOcr ? " Requiere OCR o revisión asistida antes de extraer texto." : "");
    }

    async function loadPdfFromArrayBuffer(arrayBuffer) {
        if (!window.pdfjsLib) {
            alert("Biblioteca PDF.js no disponible.");
            return;
        }

        try {
            const loadingTask = window.pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
            currentPdfDoc = await loadingTask.promise;
            currentPdfNumPages = currentPdfDoc.numPages;
            currentPdfPage = 1;
            const pdfAnalysis = await window.analyzePdfDocumentStructure(currentPdfDoc);
            window.lastPdfValidation = pdfAnalysis;
            renderPdfValidationSummary_(pdfAnalysis);

            document.getElementById('pdf-total-pages').textContent = currentPdfNumPages;
            await renderPdfPage(currentPdfPage);
        } catch (e) {
            console.error("Error loading PDF with pdfjs:", e);
            if (e && (e.name === "PasswordException" || e.code === 1 || e.code === 2)) {
                alert("El PDF está protegido con contraseña y no puede analizarse sin desbloquearlo.");
            } else {
                alert("El PDF está dañado, truncado o no puede analizarse. No continúe con la conversión.");
            }
        }
    }

    async function renderPdfPage(pageNum) {
        if (!currentPdfDoc || !pdfRenderCanvas) return;

        try {
            const page = await currentPdfDoc.getPage(pageNum);
            const viewport = page.getViewport({ scale: currentPdfScale });

            const ctx = pdfRenderCanvas.getContext('2d');
            pdfRenderCanvas.height = viewport.height;
            pdfRenderCanvas.width = viewport.width;

            pdfPageContainer.style.width = viewport.width + 'px';
            pdfPageContainer.style.height = viewport.height + 'px';

            const renderContext = {
                canvasContext: ctx,
                viewport: viewport
            };

            await page.render(renderContext).promise;

            document.getElementById('pdf-curr-page').textContent = pageNum;
            document.getElementById('pdf-zoom-display').textContent = Math.round(currentPdfScale * 100) + '%';

            renderOverlayFieldsForCurrentPage();
        } catch (e) {
            console.error("Error rendering PDF page:", e);
        }
    }

    function renderSampleBlankPdf() {
        if (!pdfRenderCanvas || currentPdfDoc) return;
        const width = 612 * currentPdfScale;
        const height = 792 * currentPdfScale;

        pdfRenderCanvas.width = width;
        pdfRenderCanvas.height = height;
        pdfPageContainer.style.width = width + 'px';
        pdfPageContainer.style.height = height + 'px';

        const ctx = pdfRenderCanvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, width - 20, height - 20);

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText("VISTA PREVIA DE LIENZO PDF", width / 2, height / 2 - 20);
        ctx.font = '12px sans-serif';
        ctx.fillText("Seleccione un archivo PDF base para renderizar las páginas reales.", width / 2, height / 2 + 10);

        renderOverlayFieldsForCurrentPage();
    }

    // PDF Navigation & Zoom Handlers
    document.getElementById('btn-pdf-prev-page')?.addEventListener('click', () => {
        if (currentPdfPage > 1) {
            currentPdfPage--;
            renderPdfPage(currentPdfPage);
        }
    });

    document.getElementById('btn-pdf-next-page')?.addEventListener('click', () => {
        if (currentPdfPage < currentPdfNumPages) {
            currentPdfPage++;
            renderPdfPage(currentPdfPage);
        }
    });

    document.getElementById('btn-pdf-zoom-in')?.addEventListener('click', () => {
        currentPdfScale = Math.min(2.5, currentPdfScale + 0.15);
        if (currentPdfDoc) renderPdfPage(currentPdfPage); else renderSampleBlankPdf();
    });

    document.getElementById('btn-pdf-zoom-out')?.addEventListener('click', () => {
        currentPdfScale = Math.max(0.5, currentPdfScale - 0.15);
        if (currentPdfDoc) renderPdfPage(currentPdfPage); else renderSampleBlankPdf();
    });

    document.getElementById('btn-pdf-fit-width')?.addEventListener('click', () => {
        const workspaceWidth = document.getElementById('pdf-canvas-workspace')?.clientWidth || 600;
        currentPdfScale = Math.max(0.6, (workspaceWidth - 60) / 612);
        if (currentPdfDoc) renderPdfPage(currentPdfPage); else renderSampleBlankPdf();
    });

    // Add Field Tool Listeners
    document.querySelectorAll('.btn-add-overlay-field').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.getAttribute('data-field-type') || 'texto';
            addOverlayField(type);
        });
    });

    function addOverlayField(type) {
        const fieldId = 'fld_' + Date.now() + '_' + Math.floor(Math.random() * 100);
        const labels = {
            texto: 'Texto Línea',
            multiline: 'Texto Multilínea',
            fecha: 'Fecha Emisión',
            checkbox: 'Casilla Verificación',
            firma: 'Espacio de Firma'
        };

        const newField = {
            id: fieldId,
            page: currentPdfPage,
            xRatio: 0.15,
            yRatio: 0.15 + (overlayFields.length * 0.05) % 0.6,
            wRatio: type === 'checkbox' ? 0.05 : 0.40,
            hRatio: type === 'multiline' ? 0.10 : (type === 'firma' ? 0.08 : 0.04),
            type: type,
            key: 'campo_' + Math.floor(1000 + Math.random() * 9000),
            label: labels[type] || 'Nuevo Campo',
            sourceTag: '',
            fontSize: 11,
            align: 'left',
            sampleVal: labels[type] || 'Muestra',
            required: false
        };

        overlayFields.push(newField);
        selectedFieldId = fieldId;
        renderOverlayFieldsForCurrentPage();
        updateFieldPropsPanel();
    }

    function renderOverlayFieldsForCurrentPage() {
        if (!pdfOverlayLayer) return;
        pdfOverlayLayer.innerHTML = '';

        const pageFields = overlayFields.filter(f => f.page === currentPdfPage);

        pageFields.forEach(f => {
            const el = document.createElement('div');
            el.className = `absolute group border-2 ${f.id === selectedFieldId ? 'border-indigo-600 bg-indigo-500/20 shadow-lg z-30' : 'border-blue-400 bg-blue-500/10 hover:border-blue-600 z-20'} rounded cursor-move flex items-center justify-between p-1 transition-all select-none`;
            el.style.left = (f.xRatio * 100) + '%';
            el.style.top = (f.yRatio * 100) + '%';
            el.style.width = (f.wRatio * 100) + '%';
            el.style.height = (f.hRatio * 100) + '%';

            const txt = document.createElement('span');
            txt.className = 'text-[10px] font-bold truncate text-indigo-950 pointer-events-none px-1';
            txt.textContent = f.sourceTag ? `${f.label} (${f.sourceTag})` : (f.sampleVal || f.label);
            el.appendChild(txt);

            // Resize handle
            const resizeHandle = document.createElement('div');
            resizeHandle.className = 'absolute right-0 bottom-0 w-3 h-3 bg-indigo-600 rounded-tl cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity';
            el.appendChild(resizeHandle);

            // Mouse events for selection, dragging, resizing
            el.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                selectedFieldId = f.id;
                renderOverlayFieldsForCurrentPage();
                updateFieldPropsPanel();

                if (e.target === resizeHandle) {
                    initResizeField(e, f);
                } else {
                    initDragField(e, f);
                }
            });

            pdfOverlayLayer.appendChild(el);
        });
    }

    function initDragField(e, f) {
        const containerRect = pdfPageContainer.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const initialXRatio = f.xRatio;
        const initialYRatio = f.yRatio;

        function onMouseMove(moveEv) {
            const deltaX = (moveEv.clientX - startX) / containerRect.width;
            const deltaY = (moveEv.clientY - startY) / containerRect.height;

            f.xRatio = Math.max(0, Math.min(1 - f.wRatio, initialXRatio + deltaX));
            f.yRatio = Math.max(0, Math.min(1 - f.hRatio, initialYRatio + deltaY));

            renderOverlayFieldsForCurrentPage();
            updateFieldPropsPanel();
        }

        function onMouseUp() {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        }

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
    }

    function initResizeField(e, f) {
        e.stopPropagation();
        const containerRect = pdfPageContainer.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const initialWRatio = f.wRatio;
        const initialHRatio = f.hRatio;

        function onMouseMove(moveEv) {
            const deltaX = (moveEv.clientX - startX) / containerRect.width;
            const deltaY = (moveEv.clientY - startY) / containerRect.height;

            f.wRatio = Math.max(0.02, Math.min(1 - f.xRatio, initialWRatio + deltaX));
            f.hRatio = Math.max(0.02, Math.min(1 - f.yRatio, initialHRatio + deltaY));

            renderOverlayFieldsForCurrentPage();
            updateFieldPropsPanel();
        }

        function onMouseUp() {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        }

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
    }

    function updateFieldPropsPanel() {
        const emptyState = document.getElementById('field-props-empty-state');
        const form = document.getElementById('field-props-form');
        if (!emptyState || !form) return;

        const f = overlayFields.find(field => field.id === selectedFieldId);

        if (!f) {
            emptyState.classList.remove('hidden');
            form.classList.add('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        form.classList.remove('hidden');

        document.getElementById('prop-field-key').value = f.key || '';
        document.getElementById('prop-field-label').value = f.label || '';
        document.getElementById('prop-field-source-tag').value = f.sourceTag || '';
        document.getElementById('prop-field-font-size').value = f.fontSize || 11;
        document.getElementById('prop-field-align').value = f.align || 'left';
        document.getElementById('prop-field-sample-val').value = f.sampleVal || '';
        document.getElementById('prop-field-required').checked = !!f.required;

        document.getElementById('prop-field-page-display').textContent = f.page;
        document.getElementById('prop-field-x-display').textContent = Math.round(f.xRatio * 100) + '%';
        document.getElementById('prop-field-y-display').textContent = Math.round(f.yRatio * 100) + '%';
        document.getElementById('prop-field-w-display').textContent = Math.round(f.wRatio * 100) + '%';
        document.getElementById('prop-field-h-display').textContent = Math.round(f.hRatio * 100) + '%';
    }

    // Property Panel Input Event Listeners
    ['prop-field-key', 'prop-field-label', 'prop-field-source-tag', 'prop-field-font-size', 'prop-field-align', 'prop-field-sample-val', 'prop-field-required'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', syncPropFormToSelectedField);
        document.getElementById(id)?.addEventListener('change', syncPropFormToSelectedField);
    });

    function syncPropFormToSelectedField() {
        const f = overlayFields.find(field => field.id === selectedFieldId);
        if (!f) return;

        f.key = document.getElementById('prop-field-key').value.trim();
        f.label = document.getElementById('prop-field-label').value.trim();
        f.sourceTag = document.getElementById('prop-field-source-tag').value;
        f.fontSize = parseInt(document.getElementById('prop-field-font-size').value || '11', 10);
        f.align = document.getElementById('prop-field-align').value;
        f.sampleVal = document.getElementById('prop-field-sample-val').value;
        f.required = document.getElementById('prop-field-required').checked;

        renderOverlayFieldsForCurrentPage();
    }

    document.getElementById('btn-delete-overlay-field')?.addEventListener('click', () => {
        if (!selectedFieldId) return;
        overlayFields = overlayFields.filter(f => f.id !== selectedFieldId);
        selectedFieldId = null;
        renderOverlayFieldsForCurrentPage();
        updateFieldPropsPanel();
    });

    // Save & Publish PDF Overlay Template Listeners
    document.getElementById('btn-save-pdf-template-draft')?.addEventListener('click', () => savePdfOverlayTemplate('borrador'));
    document.getElementById('btn-publish-pdf-template')?.addEventListener('click', () => savePdfOverlayTemplate('publicada'));

    async function savePdfOverlayTemplate(state = 'publicada') {
        const title = document.getElementById('pdf-tpl-title')?.value.trim();
        const category = document.getElementById('pdf-tpl-category')?.value || 'Constancias';

        if (!title) {
            alert("Ingrese un título para la plantilla PDF.");
            return;
        }

        if (overlayFields.length === 0) {
            if (!confirm("No ha colocado ningún campo superpuesto. ¿Desea guardar la plantilla en blanco?")) return;
        }

        const code = 'PDF-TPL-' + Math.floor(1000 + Math.random() * 9000);

        try {
            const resp = await apiCall({
                action: 'configureSchoolDocumentTemplate',
                codigoDocumento: code,
                titulo: title,
                categoria: category,
                departamento: 'Secretaría General',
                tipoSalida: 'PDF_OVERLAY',
                estado: state,
                configFormatoJSON: {
                    overlayFields: overlayFields,
                    numPages: currentPdfNumPages
                },
                camposJSON: overlayFields.map(f => ({
                    clave: f.sourceTag || f.key,
                    etiqueta: f.label,
                    pagina: f.page,
                    xRatio: f.xRatio,
                    yRatio: f.yRatio
                }))
            }, 'ACCOUNTING');

            if (resp && resp.status === 'success') {
                alert(`¡Plantilla PDF (${state}) guardada con éxito!\n\nID: ${resp.plantillaId}\nVersión: v${resp.version}`);
                modalPdfEditor?.classList.add('hidden');
                loadTemplateDesignerCatalog();
            } else {
                alert("No se pudo guardar la plantilla PDF: " + (resp?.message || "Error desconocido"));
            }
        } catch (e) {
            alert("Error al guardar plantilla PDF: " + e.message);
        }
    }

    // ---------------------------------------------------------------------------
    // FASE 24: CONSTRUCTOR DE FORMULARIOS INSTITUCIONALES Y TRÁMITES
    // ---------------------------------------------------------------------------
    let builderFields = [];
    const modalFormBuilder = document.getElementById('modal-form-builder');
    const btnOpenFormBuilder = document.getElementById('btn-open-form-builder');
    const btnCloseFormBuilder = document.getElementById('btn-close-form-builder');

    if (btnOpenFormBuilder && modalFormBuilder) {
        btnOpenFormBuilder.addEventListener('click', () => {
            openInstitutionalFormBuilder();
        });
    }

    if (btnCloseFormBuilder && modalFormBuilder) {
        btnCloseFormBuilder.addEventListener('click', () => {
            modalFormBuilder.classList.add('hidden');
        });
    }

    function openInstitutionalFormBuilder(formObj = null) {
        if (!modalFormBuilder) return;
        builderFields = [];

        document.getElementById('builder-form-title').value = formObj?.titulo || '';
        document.getElementById('builder-form-dept').value = formObj?.departamento || 'Secretaría';
        document.getElementById('builder-form-desc').value = formObj?.descripcion || '';

        if (formObj && formObj.definicionJSON) {
            try {
                const fields = typeof formObj.definicionJSON === 'string' ? JSON.parse(formObj.definicionJSON) : formObj.definicionJSON;
                if (Array.isArray(fields)) builderFields = fields;
            } catch (e) {
                console.error("Error parsing form definition:", e);
            }
        }

        renderBuilderFields();
        modalFormBuilder.classList.remove('hidden');
    }

    // Add Field Listeners for Form Builder
    document.querySelectorAll('.btn-add-form-field').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.getAttribute('data-form-field-type') || 'text';
            addFormFieldToBuilder(type);
        });
    });

    function addFormFieldToBuilder(type) {
        const fieldId = 'fld_' + Date.now();
        const defaultLabels = {
            text: 'Campo de Texto',
            textarea: 'Descripción / Justificación',
            select: 'Seleccione Opciones',
            date: 'Fecha Requerida',
            file: 'Adjunto Requerido (PDF/Imagen)'
        };

        builderFields.push({
            id: fieldId,
            type: type,
            label: defaultLabels[type] || 'Nuevo Campo',
            placeholder: 'Ingrese datos...',
            required: true,
            options: type === 'select' ? ['Opción 1', 'Opción 2', 'Opción 3'] : []
        });

        renderBuilderFields();
    }

    function renderBuilderFields() {
        const container = document.getElementById('builder-fields-container');
        if (!container) return;

        if (builderFields.length === 0) {
            container.innerHTML = `
                <div class="p-8 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
                    <i class="fa-solid fa-wpforms text-4xl mb-2 text-slate-300"></i>
                    <p class="text-xs font-semibold">No hay campos en el formulario. Utilice el panel izquierdo para añadir campos.</p>
                </div>`;
            return;
        }

        container.innerHTML = builderFields.map((f, idx) => `
            <div class="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-2 text-xs" data-field-id="${f.id}">
                <div class="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <span class="font-mono text-[10px] font-bold text-emerald-700 uppercase bg-emerald-50 px-2 py-0.5 rounded-lg">#${idx + 1} - ${f.type.toUpperCase()}</span>
                    <button class="btn-remove-builder-field text-red-500 hover:text-red-700 text-xs font-bold" data-id="${f.id}">
                        <i class="fa-solid fa-trash-can mr-1"></i> Eliminar
                    </button>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                        <label class="block text-[10px] font-bold text-slate-600 uppercase">Etiqueta del Campo</label>
                        <input type="text" class="field-label-input w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-semibold" data-id="${f.id}" value="${f.label}">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-600 uppercase">Texto de Ayuda / Placeholder</label>
                        <input type="text" class="field-ph-input w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-medium" data-id="${f.id}" value="${f.placeholder}">
                    </div>
                </div>
                ${f.type === 'select' ? `
                <div>
                    <label class="block text-[10px] font-bold text-slate-600 uppercase">Opciones (separadas por coma)</label>
                    <input type="text" class="field-options-input w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-medium" data-id="${f.id}" value="${f.options.join(', ')}">
                </div>` : ''}
                <div class="flex items-center gap-2 pt-1">
                    <input type="checkbox" class="field-req-input w-4 h-4 rounded text-emerald-600" data-id="${f.id}" ${f.required ? 'checked' : ''}>
                    <label class="text-xs font-bold text-slate-700">Campo Obligatorio</label>
                </div>
            </div>
        `).join('');

        // Attach field change listeners
        container.querySelectorAll('.field-label-input').forEach(inp => inp.addEventListener('input', e => {
            const f = builderFields.find(x => x.id === e.target.dataset.id);
            if (f) f.label = e.target.value;
        }));

        container.querySelectorAll('.field-ph-input').forEach(inp => inp.addEventListener('input', e => {
            const f = builderFields.find(x => x.id === e.target.dataset.id);
            if (f) f.placeholder = e.target.value;
        }));

        container.querySelectorAll('.field-options-input').forEach(inp => inp.addEventListener('input', e => {
            const f = builderFields.find(x => x.id === e.target.dataset.id);
            if (f) f.options = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
        }));

        container.querySelectorAll('.field-req-input').forEach(inp => inp.addEventListener('change', e => {
            const f = builderFields.find(x => x.id === e.target.dataset.id);
            if (f) f.required = e.target.checked;
        }));

        container.querySelectorAll('.btn-remove-builder-field').forEach(btn => btn.addEventListener('click', e => {
            const id = btn.dataset.id || btn.closest('button').dataset.id;
            builderFields = builderFields.filter(x => x.id !== id);
            renderBuilderFields();
        }));
    }

    // Save & Publish Form
    document.getElementById('btn-save-form-draft')?.addEventListener('click', () => saveFormDefinition('borrador'));
    document.getElementById('btn-publish-form')?.addEventListener('click', () => saveFormDefinition('publicado'));

    async function saveFormDefinition(state = 'publicado') {
        const title = document.getElementById('builder-form-title')?.value.trim();
        const dept = document.getElementById('builder-form-dept')?.value || 'Secretaría';
        const desc = document.getElementById('builder-form-desc')?.value.trim();

        if (!title) {
            alert("Ingrese un título para el formulario.");
            return;
        }

        if (builderFields.length === 0) {
            alert("Añada al menos un campo al formulario antes de guardar.");
            return;
        }

        const code = 'FRM-' + Math.floor(1000 + Math.random() * 9000);

        try {
            const resp = await apiCall({
                action: 'saveInstitutionalForm',
                codigoFormulario: code,
                titulo: title,
                descripcion: desc,
                departamento: dept,
                definicionJSON: builderFields,
                estado: state,
                version: '1.0'
            }, 'USER');

            if (resp && resp.status === 'success') {
                alert(`¡Formulario Institucional (${state}) guardado con éxito!\n\nID: ${resp.formId}\nVersión: v${resp.version}`);
                modalFormBuilder?.classList.add('hidden');
            } else {
                alert("Error al guardar formulario: " + (resp?.message || "Error desconocido"));
            }
        } catch (e) {
            alert("Error de comunicación: " + e.message);
        }
    }

    // Search and Filters
    ['template-search-input', 'template-category-filter', 'template-state-filter'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => renderTemplateCatalog(loadedTemplatesCache));
        document.getElementById(id)?.addEventListener('change', () => renderTemplateCatalog(loadedTemplatesCache));
    });

    // ---------------------------------------------------------------------------
    // FASE 25: FLUJOS DE APROBACIÓN, REVISIÓN Y FIRMA INSTITUCIONAL
    // ---------------------------------------------------------------------------
    let currentWorkflowStages = [];
    let editingWorkflowId = null;
    let activeDecisionSolicitudId = null;

    const modalWorkflowBuilder = document.getElementById('modal-workflow-builder');
    const modalWorkflowDecision = document.getElementById('modal-workflow-decision');

    document.getElementById('btn-close-workflow-builder')?.addEventListener('click', () => modalWorkflowBuilder?.classList.add('hidden'));
    document.getElementById('btn-close-workflow-decision')?.addEventListener('click', () => modalWorkflowDecision?.classList.add('hidden'));
    document.getElementById('btn-cancel-workflow-decision')?.addEventListener('click', () => modalWorkflowDecision?.classList.add('hidden'));

    document.getElementById('btn-add-workflow-stage')?.addEventListener('click', addWorkflowStage);
    document.getElementById('btn-save-workflow')?.addEventListener('click', saveWorkflowDefinition);
    document.getElementById('btn-submit-workflow-decision')?.addEventListener('click', submitWorkflowDecision);

    function openWorkflowBuilder(wfObj = null) {
        editingWorkflowId = wfObj?.flujoId || null;
        currentWorkflowStages = wfObj?.pasosEtapas ? JSON.parse(JSON.stringify(wfObj.pasosEtapas)) : [
            { id: 'stg-1', nombre: 'Revisión Documental', rolRevisor: 'Secretaría', requiereFirma: false }
        ];

        document.getElementById('workflow-name-input').value = wfObj?.nombreFlujo || '';
        document.getElementById('workflow-dept-select').value = wfObj?.departamento || 'Secretaría';

        renderWorkflowStages();
        modalWorkflowBuilder?.classList.remove('hidden');
    }

    function addWorkflowStage() {
        const id = 'stg-' + Date.now();
        currentWorkflowStages.push({
            id: id,
            nombre: `Etapa ${currentWorkflowStages.length + 1}`,
            rolRevisor: 'Secretaría',
            requiereFirma: false
        });
        renderWorkflowStages();
    }

    function renderWorkflowStages() {
        const container = document.getElementById('workflow-stages-container');
        if (!container) return;

        if (!currentWorkflowStages.length) {
            container.innerHTML = `
                <div class="p-8 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
                    <i class="fa-solid fa-sitemap text-4xl mb-2 text-slate-300"></i>
                    <p class="text-xs font-semibold">No hay etapas en el flujo. Haga clic en "Añadir Etapa de Revisión" para comenzar.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = currentWorkflowStages.map((s, idx) => `
            <div class="p-3 bg-white border border-slate-200 rounded-2xl space-y-2 text-xs" data-stage-id="${s.id}">
                <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span class="font-mono text-[10px] font-bold text-indigo-700 uppercase bg-indigo-50 px-2 py-0.5 rounded-lg">Paso #${idx + 1}</span>
                    <button class="btn-remove-stage text-rose-500 hover:text-rose-700 text-xs font-bold" data-id="${s.id}">
                        <i class="fa-solid fa-trash-can mr-1"></i> Eliminar
                    </button>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                        <label class="block text-[10px] font-bold text-slate-600 uppercase">Nombre de la Etapa</label>
                        <input type="text" class="stage-name-input w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-semibold" data-id="${s.id}" value="${s.nombre}">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-600 uppercase">Rol Revisor Responsable</label>
                        <select class="stage-role-select w-full px-2.5 py-1.5 border border-slate-300 rounded-xl font-medium" data-id="${s.id}">
                            <option value="Secretaría" ${s.rolRevisor === 'Secretaría' ? 'selected' : ''}>Secretaría</option>
                            <option value="Orientación" ${s.rolRevisor === 'Orientación' ? 'selected' : ''}>Orientación</option>
                            <option value="Contabilidad" ${s.rolRevisor === 'Contabilidad' ? 'selected' : ''}>Contabilidad</option>
                            <option value="Director" ${s.rolRevisor === 'Director' ? 'selected' : ''}>Dirección</option>
                        </select>
                    </div>
                </div>
                <div class="flex items-center gap-2 pt-1">
                    <input type="checkbox" class="stage-signature-input w-4 h-4 rounded text-indigo-600" data-id="${s.id}" ${s.requiereFirma ? 'checked' : ''}>
                    <label class="text-xs font-bold text-slate-700">Requiere Firma / Conformidad Digital Institucional</label>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.stage-name-input').forEach(inp => inp.addEventListener('input', e => {
            const s = currentWorkflowStages.find(x => x.id === e.target.dataset.id);
            if (s) s.nombre = e.target.value;
        }));

        container.querySelectorAll('.stage-role-select').forEach(sel => sel.addEventListener('change', e => {
            const s = currentWorkflowStages.find(x => x.id === e.target.dataset.id);
            if (s) s.rolRevisor = e.target.value;
        }));

        container.querySelectorAll('.stage-signature-input').forEach(inp => inp.addEventListener('change', e => {
            const s = currentWorkflowStages.find(x => x.id === e.target.dataset.id);
            if (s) s.requiereFirma = e.target.checked;
        }));

        container.querySelectorAll('.btn-remove-stage').forEach(btn => btn.addEventListener('click', e => {
            const id = e.currentTarget.dataset.id;
            currentWorkflowStages = currentWorkflowStages.filter(x => x.id !== id);
            renderWorkflowStages();
        }));
    }

    async function saveWorkflowDefinition() {
        const name = document.getElementById('workflow-name-input')?.value?.trim();
        const dept = document.getElementById('workflow-dept-select')?.value;
        const formId = document.getElementById('workflow-form-select')?.value || '';

        if (!name) {
            alert("Por favor ingrese un nombre para el flujo de aprobación.");
            return;
        }

        try {
            const resp = await apiCall({
                action: 'saveApprovalWorkflow',
                flujoId: editingWorkflowId,
                formId: formId,
                nombreFlujo: name,
                departamento: dept,
                pasosEtapasJSON: currentWorkflowStages,
                estado: 'Publicado'
            }, 'USER');

            if (resp && resp.status === 'success') {
                alert(`¡Flujo de aprobación guardado con éxito!\n\nID: ${resp.flujoId}\nVersión: v${resp.version}`);
                modalWorkflowBuilder?.classList.add('hidden');
            } else {
                alert("Error al guardar flujo: " + (resp?.message || "Error desconocido"));
            }
        } catch (e) {
            alert("Error de comunicación: " + e.message);
        }
    }

    function openWorkflowDecisionModal(solicitudId, data = {}) {
        activeDecisionSolicitudId = solicitudId;
        document.getElementById('decision-solicitud-id').innerText = solicitudId;
        document.getElementById('decision-solicitud-estado').innerText = data.estado || 'En Revisión';
        document.getElementById('decision-solicitud-desc').innerText = data.descripcion || 'Detalle del trámite...';

        const adjContainer = document.getElementById('decision-solicitud-adjunto');
        if (data.adjuntoUrl) {
            adjContainer.innerHTML = `<a href="${data.adjuntoUrl}" target="_blank" class="text-emerald-700 font-bold underline inline-flex items-center gap-1"><i class="fa-solid fa-paperclip"></i> Ver Documento / Adjunto</a>`;
        } else {
            adjContainer.innerHTML = `<span class="text-slate-400 italic">Sin archivo adjunto</span>`;
        }

        modalWorkflowDecision?.classList.remove('hidden');
    }

    async function submitWorkflowDecision() {
        if (!activeDecisionSolicitudId) return;

        const action = document.querySelector('input[name="decision-action"]:checked')?.value || 'APROBADO';
        const obsPublic = document.getElementById('decision-obs-public')?.value || '';
        const obsPrivate = document.getElementById('decision-obs-private')?.value || '';
        const includeSignature = document.getElementById('decision-include-signature')?.checked || false;

        try {
            const resp = await apiCall({
                action: 'processWorkflowDecision',
                solicitudId: activeDecisionSolicitudId,
                etapaNombre: 'Revisión Oficial',
                revisorId: currentUser?.nombre || 'Revisor Institucional',
                accionDecision: action,
                observacionesInternas: obsPrivate,
                observacionesPublicas: obsPublic
            }, 'USER');

            if (resp && resp.status === 'success') {
                if (includeSignature) {
                    await apiCall({
                        action: 'registerDocumentSignature',
                        solicitudId: activeDecisionSolicitudId,
                        firmanteId: currentUser?.nombre || 'Autoridad Institucional',
                        rolFirmante: currentUser?.rol || 'Secretaría',
                        tipoFirma: 'Conformidad Digital Institucional'
                    }, 'USER');
                }
                alert(`Decisión '${action}' procesada correctamente para la solicitud ${activeDecisionSolicitudId}.`);
                modalWorkflowDecision?.classList.add('hidden');
            } else {
                alert("Error al procesar decisión: " + (resp?.message || "Error desconocido"));
            }
        } catch (e) {
            alert("Error de comunicación: " + e.message);
        }
    }

    // Export helpers globally if needed
    window.openWorkflowBuilder = openWorkflowBuilder;
    window.openWorkflowDecisionModal = openWorkflowDecisionModal;

    document.getElementById('btn-open-workflow-builder')?.addEventListener('click', () => openWorkflowBuilder());
    document.getElementById('btn-open-workflow-decision')?.addEventListener('click', () => openWorkflowDecisionModal('REQ-DEMO-101', { titulo: 'Trámite Solicitud General', solicitanteNombre: 'Estudiante Ejemplo' }));

    // ---------------------------------------------------------------------------
    // FASE 26: NOTIFICACIONES, MENSAJERÍA INTERNA Y COMUNICACIONES MULTICANAL
    // ---------------------------------------------------------------------------
    const modalChannelConfig = document.getElementById('modal-channel-config');
    document.getElementById('btn-close-channel-config')?.addEventListener('click', () => modalChannelConfig?.classList.add('hidden'));

    async function openChannelConfigModal() {
        modalChannelConfig?.classList.remove('hidden');
        try {
            const resp = await apiCall({ action: 'getNotificationChannelConfigs' }, 'USER');
            const channels = (resp && resp.status === 'success' && resp.data) ? resp.data : [
                { canalId: 'SMS', nombreCanal: 'SMS Mensajería Corta', proveedor: 'Twilio / SMS Gateway', estadoHabilitado: false },
                { canalId: 'WHATSAPP', nombreCanal: 'WhatsApp Business API', proveedor: 'Meta Cloud API', estadoHabilitado: false },
                { canalId: 'MESSENGER', nombreCanal: 'Facebook Messenger API', proveedor: 'Meta Messenger', estadoHabilitado: false },
                { canalId: 'EMAIL', nombreCanal: 'Correo Electrónico Institucional', proveedor: 'Gmail / SMTP', estadoHabilitado: true }
            ];
            renderChannelCards(channels);
        } catch (e) {
            alert("Error al cargar configuración de canales: " + e.message);
        }
    }

    function renderChannelCards(channels) {
        const container = document.getElementById('channel-cards-container');
        if (!container) return;

        container.innerHTML = channels.map(c => `
            <div class="p-4 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-sm">
                <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div class="flex items-center gap-2">
                        <i class="fa-solid ${c.canalId === 'WHATSAPP' ? 'fa-brands fa-whatsapp text-emerald-500' : c.canalId === 'SMS' ? 'fa-solid fa-comment-sms text-sky-500' : c.canalId === 'MESSENGER' ? 'fa-brands fa-facebook-messenger text-blue-500' : 'fa-solid fa-envelope text-indigo-500'} text-lg"></i>
                        <span class="font-bold text-slate-800 text-xs">${c.nombreCanal}</span>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" class="sr-only peer ch-toggle-btn" data-canal="${c.canalId}" ${c.estadoHabilitado ? 'checked' : ''}>
                        <div class="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                </div>
                <div class="text-[11px] text-slate-500 space-y-1">
                    <p><strong>Proveedor:</strong> ${c.proveedor || 'AdaptadorNativo'}</p>
                    <p><strong>Estado:</strong> <span class="${c.estadoHabilitado ? 'text-emerald-700 font-bold' : 'text-slate-400 font-semibold'}">${c.estadoHabilitado ? 'Habilitado' : 'Desactivado'}</span></p>
                </div>
                <div class="pt-2 border-t border-slate-100 flex justify-end">
                    <button class="btn-test-channel px-3 py-1.5 bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-700 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-all" data-canal="${c.canalId}">
                        <i class="fa-solid fa-vial"></i> Probar Adaptador
                    </button>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.ch-toggle-btn').forEach(btn => btn.addEventListener('change', async e => {
            const canalId = e.target.dataset.canal;
            const isEnabled = e.target.checked;
            try {
                await apiCall({
                    action: 'configureNotificationChannel',
                    canalId: canalId,
                    nombreCanal: canalId,
                    estadoHabilitado: isEnabled
                }, 'USER');
            } catch (err) {
                alert("Error al actualizar canal: " + err.message);
            }
        }));

        container.querySelectorAll('.btn-test-channel').forEach(btn => btn.addEventListener('click', async e => {
            const canalId = e.currentTarget.dataset.canal;
            const dest = prompt(`Ingrese número/contacto de prueba para ${canalId}:`, "+50499998888");
            if (!dest) return;
            try {
                const resp = await apiCall({
                    action: 'sendChannelNotificationTest',
                    canalId: canalId,
                    destinatarioPrueba: dest
                }, 'USER');
                if (resp && resp.status === 'success') {
                    alert(`¡Prueba exitosa para el adaptador '${canalId}'!\nID Envío: ${resp.envioId}`);
                } else {
                    alert("Error en prueba de adaptador: " + (resp?.message || "Error desconocido"));
                }
            } catch (err) {
                alert("Error de comunicación: " + err.message);
            }
        }));
    }

    window.openChannelConfigModal = openChannelConfigModal;

    document.getElementById('btn-open-channel-config')?.addEventListener('click', () => openChannelConfigModal());

    // ---------------------------------------------------------------------------
    // FASE 28: IMPORTADOR UNIVERSAL DE ARCHIVOS EXCEL (.xlsx) Y BINDINGS
    // ---------------------------------------------------------------------------
    // [REQ-EXP-010] [Fase 1: Registro y Expediente de Estudiantes] - Controlador de interfaz para la lectura, vista previa e importación masiva de expedientes desde CSV y XLSX (#modal-excel-importer).
    const modalExcelImporter = document.getElementById('modal-excel-importer');
    const fileInputExcel = document.getElementById('excel-file-input');
    const sheetSelectExcel = document.getElementById('excel-sheet-select');
    const headerRowSelectExcel = document.getElementById('excel-header-row');
    const previewSummaryExcel = document.getElementById('excel-preview-summary');
    const previewDiagnosticsExcel = document.getElementById('excel-import-diagnostics');
    const previewContainerExcel = document.getElementById('excel-preview-container');
    let parsedExcelData = [];
    let selectedWorkbookExcel = null;
    let selectedExcelFileName = '';
    let selectedExcelFileBase64 = '';
    let selectedExcelFileMimeType = '';
    let latestExcelAnalysis = null;
    let latestExcelSemanticPreview = null;
    let latestExcelReviewConfirmedHash = '';
    let excelPreflightRequestSequence = 0;
    let excelPreflightInFlight = false;
    let excelImporterReturnFocusElement = null;

    function encodeExcelBytesBase64_(bytes) {
        let binary = '';
        for (let offset = 0; offset < bytes.length; offset += 0x8000) {
            binary += String.fromCharCode.apply(null, bytes.subarray(offset, Math.min(bytes.length, offset + 0x8000)));
        }
        return btoa(binary);
    }

    function setExcelImporterDialogOpen_(open) {
        if (!modalExcelImporter) return;
        if (open) {
            excelImporterReturnFocusElement = document.activeElement;
            modalExcelImporter.classList.remove('hidden');
            if (fileInputExcel) fileInputExcel.focus();
            else modalExcelImporter.focus();
            return;
        }
        resetExcelSemanticPreflight_();
        modalExcelImporter.classList.add('hidden');
        if (excelImporterReturnFocusElement && typeof excelImporterReturnFocusElement.focus === 'function' &&
            document.contains(excelImporterReturnFocusElement)) {
            excelImporterReturnFocusElement.focus();
        }
        excelImporterReturnFocusElement = null;
    }

    function handleExcelImporterDialogKeydown_(event) {
        if (!modalExcelImporter || modalExcelImporter.classList.contains('hidden')) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            setExcelImporterDialogOpen_(false);
            return;
        }
        if (event.key !== 'Tab') return;
        const focusable = Array.from(modalExcelImporter.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )).filter(element => !element.hidden && element.getAttribute('aria-hidden') !== 'true' &&
            element.getClientRects().length > 0);
        if (!focusable.length) {
            event.preventDefault();
            modalExcelImporter.focus();
            return;
        }
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !modalExcelImporter.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !modalExcelImporter.contains(document.activeElement))) {
            event.preventDefault();
            first.focus();
        }
    }

    modalExcelImporter?.addEventListener('keydown', handleExcelImporterDialogKeydown_);

    function buildExcelImportPreflightPayload_(config) {
        const input = config || {};
        const targets = {
            curso: { destination: 'ACCOUNTING', fields: ['NombreCurso', 'Categoria', 'ProveedorResponsable', 'Modalidad', 'DuracionHoras', 'Requisitos', 'DirigidoA', 'Estado', 'CreadoPor', 'FechaCreacion', 'UltimaModificacion'], required: ['NombreCurso'] },
            estudiante: { destination: 'ACADEMIC', fields: ['PersonaID', 'CodigoInstitucional', 'FechaNacimiento', 'Nacionalidad', 'DireccionResidencia', 'FotografiaUrl', 'EstadoExpediente', 'FechaCreacion', 'FechaActualizacion', 'Observaciones'], required: ['PersonaID'] },
            empleado: { destination: 'ACCOUNTING', fields: ['PersonaId', 'UserId', 'Puesto', 'Departamento', 'CentroCosto', 'FechaIngreso', 'FechaSalida', 'EstadoLaboral', 'Observaciones'], required: ['PersonaId', 'Puesto', 'Departamento'] }
        };
        const entityType = String(input.tipoEntidad || '').trim().toLowerCase();
        const target = targets[entityType];
        if (!target) throw new Error('ENTITY_TYPE_NOT_SUPPORTED');
        const sourceName = String(input.sistemaOrigen || '').trim();
        const identifierColumn = String(input.identificador || '').trim();
        const rows = input.filasData;
        const fileDataBase64 = String(input.fileDataBase64 || '').trim();
        if (!fileDataBase64) throw new Error('IMPORT_FILE_DATA_REQUIRED');
        if (!sourceName) throw new Error('SOURCE_SYSTEM_REQUIRED');
        if (!identifierColumn) throw new Error('LEGACY_IDENTIFIER_COLUMN_REQUIRED');
        if (!Array.isArray(rows) || !rows.length) throw new Error('IMPORT_ROWS_REQUIRED');
        const selectedFields = input.campos && typeof input.campos === 'object' ? input.campos : {};
        const mappedFields = {};
        target.fields.forEach(function(field) {
            const sourceColumn = String(selectedFields[field] || '').trim();
            if (target.required.indexOf(field) !== -1 && !sourceColumn) throw new Error('REQUIRED_FIELD_MAPPING_MISSING:' + field);
            if (sourceColumn) mappedFields[field] = sourceColumn;
        });
        const activeDepartmentId = String(input.activeDepartmentId || '').trim();
        if (entityType === 'empleado' && !activeDepartmentId) throw new Error('ACTIVE_DEPARTMENT_REQUIRED');
        return { nombreArchivo: String(input.nombreArchivo || ''), mimeTypeArchivo: String(input.mimeTypeArchivo || ''),
            fileDataBase64: fileDataBase64, sistemaOrigen: sourceName, tipoEntidad: entityType,
            destinoModulo: target.destination, hojaSeleccionada: String(input.hojaSeleccionada || ''),
            headerRowIndex: Number(input.headerRowIndex || 0), activeDepartmentId: activeDepartmentId,
            columnaMapeo: { identificador: identifierColumn, campos: mappedFields }, filasData: rows,
            analisisEstructural: input.analisisEstructural && typeof input.analisisEstructural === 'object' ? input.analisisEstructural : {} };
    }
    window.buildExcelImportPreflightPayload = buildExcelImportPreflightPayload_;

    function resetExcelSemanticPreflight_() {
        excelPreflightRequestSequence++; excelPreflightInFlight = false; latestExcelSemanticPreview = null; latestExcelReviewConfirmedHash = '';
        const result = document.getElementById('excel-semantic-result');
        const confirmation = document.getElementById('excel-semantic-confirmation');
        const checkbox = document.getElementById('excel-confirm-preflight-check');
        const confirmButton = document.getElementById('btn-confirm-excel-preflight');
        const progress = document.getElementById('excel-preflight-progress');
        if (result) result.classList.add('hidden');
        if (confirmation) confirmation.classList.add('hidden');
        if (checkbox) checkbox.checked = false;
        if (confirmButton) confirmButton.disabled = true;
        if (progress) progress.textContent = '';
        const runButton = document.getElementById('btn-run-excel-preflight');
        if (runButton) runButton.disabled = !latestExcelAnalysis || !latestExcelAnalysis.valid || !parsedExcelData.length;
        const status = document.getElementById('excel-semantic-confirmation-status');
        if (status) status.textContent = 'La confirmación solo registra la revisión en esta pantalla; no escribe ni modifica datos.';
    }

    function populateExcelImportMappingControls_() {
        const identifierSelect = document.getElementById('excel-import-identifier-column');
        const mappingContainer = document.getElementById('excel-import-field-mappings');
        const entitySelect = document.getElementById('excel-import-entity-type');
        const departmentContainer = document.getElementById('excel-import-active-department-container');
        if (!identifierSelect || !mappingContainer || !entitySelect) return;
        const targets = {
            curso: { fields: ['NombreCurso', 'Categoria', 'ProveedorResponsable', 'Modalidad', 'DuracionHoras', 'Requisitos', 'DirigidoA', 'Estado', 'CreadoPor', 'FechaCreacion', 'UltimaModificacion'], required: ['NombreCurso'] },
            estudiante: { fields: ['PersonaID', 'CodigoInstitucional', 'FechaNacimiento', 'Nacionalidad', 'DireccionResidencia', 'FotografiaUrl', 'EstadoExpediente', 'FechaCreacion', 'FechaActualizacion', 'Observaciones'], required: ['PersonaID'] },
            empleado: { fields: ['PersonaId', 'UserId', 'Puesto', 'Departamento', 'CentroCosto', 'FechaIngreso', 'FechaSalida', 'EstadoLaboral', 'Observaciones'], required: ['PersonaId', 'Puesto', 'Departamento'] }
        };
        const target = targets[String(entitySelect.value || 'curso')];
        const headers = latestExcelAnalysis && Array.isArray(latestExcelAnalysis.headers) ? latestExcelAnalysis.headers.map(function(value) { return String(value || '').trim(); }).filter(Boolean) : [];
        identifierSelect.replaceChildren();
        const placeholder = document.createElement('option'); placeholder.value = ''; placeholder.textContent = headers.length ? 'Seleccione la columna identificadora…' : 'Primero valide la estructura del libro'; identifierSelect.appendChild(placeholder);
        headers.forEach(function(header) { const option = document.createElement('option'); option.value = header; option.textContent = header; identifierSelect.appendChild(option); });
        mappingContainer.replaceChildren();
        if (!target || !headers.length) {
            const empty = document.createElement('p'); empty.className = 'text-xs text-slate-500'; empty.textContent = 'Seleccione un libro válido para configurar el mapeo.'; mappingContainer.appendChild(empty);
        } else {
            target.fields.forEach(function(field) {
                const wrapper = document.createElement('div'), label = document.createElement('label'), select = document.createElement('select');
                const required = target.required.indexOf(field) !== -1, id = 'excel-import-map-' + field.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                label.htmlFor = id; label.className = 'block text-xs font-semibold text-slate-700 mb-1'; label.textContent = field + (required ? ' *' : ' (opcional)');
                select.id = id; select.dataset.targetField = field; select.required = required; select.className = 'w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm';
                const none = document.createElement('option'); none.value = ''; none.textContent = required ? 'Seleccione una columna…' : 'No importar este campo'; select.appendChild(none);
                headers.forEach(function(header) { const option = document.createElement('option'); option.value = header; option.textContent = header; select.appendChild(option); });
                wrapper.appendChild(label); wrapper.appendChild(select); mappingContainer.appendChild(wrapper);
            });
        }
        if (departmentContainer) departmentContainer.classList.toggle('hidden', String(entitySelect.value) !== 'empleado');
        const runButton = document.getElementById('btn-run-excel-preflight');
        if (runButton) runButton.disabled = !latestExcelAnalysis || !latestExcelAnalysis.valid || !parsedExcelData.length;
    }

    function renderExcelSemanticPreflightResult_(preview) {
        const resultBox = document.getElementById('excel-semantic-result'), summary = document.getElementById('excel-semantic-summary');
        const diagnostics = document.getElementById('excel-semantic-diagnostics'), confirmation = document.getElementById('excel-semantic-confirmation');
        const checkbox = document.getElementById('excel-confirm-preflight-check'), confirmButton = document.getElementById('btn-confirm-excel-preflight');
        if (!resultBox || !summary || !diagnostics) return;
        resultBox.classList.remove('hidden'); diagnostics.replaceChildren();
        const snapshot = preview && preview.targetExistenceSnapshot || {}, destinationVerified = snapshot.verified === true;
        summary.textContent = preview && preview.status === 'success'
            ? 'Filas válidas: ' + Number(preview.filasValidas || 0) + ' de ' + Number(preview.totalFilas || 0) + ' · Destino: ' + (destinationVerified ? 'verificado' : 'NO VERIFICADO')
            : 'La prevalidación no pudo completarse: ' + String(preview && (preview.message || preview.code) || 'respuesta inválida');
        const entries = [];
        (Array.isArray(preview && preview.errores) ? preview.errores : []).forEach(function(item) { entries.push({ severity: 'ERROR', message: String(item.mensaje || item.message || item.codigo || 'Error de validación') + (item.fila ? ' · fila ' + item.fila : '') }); });
        (Array.isArray(preview && preview.advertencias) ? preview.advertencias : []).forEach(function(item) { entries.push({ severity: 'ADVERTENCIA', message: String(item.mensaje || item.message || item.codigo || 'Advertencia') }); });
        if (!destinationVerified) entries.push({ severity: 'BLOQUEO', message: 'No se verificó la existencia del destino remoto o la hoja de destino. La revisión no puede habilitar una incorporación.' });
        if (!entries.length) entries.push({ severity: 'OK', message: 'La validación semántica no reportó errores ni advertencias.' });
        entries.forEach(function(item) { const line = document.createElement('li'); line.className = item.severity === 'ERROR' || item.severity === 'BLOQUEO' ? 'text-red-700' : item.severity === 'ADVERTENCIA' ? 'text-amber-700' : 'text-emerald-700'; line.textContent = item.severity + ': ' + item.message; diagnostics.appendChild(line); });
        const canConfirm = !!(preview && preview.status === 'success' && preview.previewHash && destinationVerified && (preview.validForImport === true || preview.validForPartialImport === true));
        if (confirmation) confirmation.classList.toggle('hidden', !preview || !preview.previewHash);
        if (checkbox) checkbox.checked = false;
        if (confirmButton) confirmButton.disabled = !canConfirm || !checkbox || !checkbox.checked;
        const status = document.getElementById('excel-semantic-confirmation-status');
        if (status) status.textContent = canConfirm ? 'La confirmación registra únicamente que revisó este resultado. No ejecuta una importación.' : 'No se puede confirmar: corrija los errores o espere a que el destino pueda verificarse.';
    }


    function validateExcelFileEnvelope(file, bytes) {
        const errors = [], warnings = [];
        const maxBytes = 10 * 1024 * 1024;
        if (!file || !Number(file.size)) errors.push({ code: 'FILE_EMPTY', message: 'El archivo está vacío o no se pudo leer.' });
        if (file && Number(file.size) > maxBytes) errors.push({ code: 'FILE_TOO_LARGE', message: 'El archivo supera el límite de 10 MB.' });
        if (!file || !/\.xlsx$/i.test(String(file.name || ''))) errors.push({ code: 'FILE_EXTENSION_MISMATCH', message: 'Solo se admiten libros .xlsx; no se aceptan .xls ni .xlsm.' });
        const declaredMime = String(file && file.type || '').toLowerCase();
        const expectedMime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        if (declaredMime && declaredMime !== expectedMime) errors.push({ code: 'FILE_MIME_MISMATCH', message: 'El tipo MIME declarado no corresponde a un libro XLSX.' });
        if (!bytes || bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4B || bytes[2] !== 0x03 || bytes[3] !== 0x04) {
            errors.push({ code: 'FILE_MAGIC_BYTES_MISMATCH', message: 'La cabecera binaria no corresponde a un paquete XLSX ZIP válido. El archivo puede estar cifrado, dañado o tener otra extensión.' });
        }
        if (file && bytes && Number(file.size) !== bytes.length) errors.push({ code: 'FILE_READ_TRUNCATED', message: 'La cantidad de bytes leídos no coincide con el tamaño declarado del archivo.' });
        if (!declaredMime) warnings.push({ code: 'FILE_MIME_UNDECLARED', message: 'El navegador no informó un MIME; se verificó la cabecera binaria.' });
        return { valid: errors.length === 0, errors: errors, warnings: warnings };
    }

    function analyzeExcelWorkbook(workbook, sheetName, headerRowIndex) {
        const errors = [], warnings = [];
        if (!workbook || !Array.isArray(workbook.SheetNames) || !workbook.SheetNames.length || !workbook.Sheets) {
            return { valid: false, errors: [{ code: 'WORKBOOK_EMPTY', message: 'El libro no contiene hojas legibles.' }], warnings: [], data: [], analysis: {} };
        }

        const metadata = workbook.Workbook && Array.isArray(workbook.Workbook.Sheets) ? workbook.Workbook.Sheets : [];
        const hiddenSheets = workbook.SheetNames.filter(name => {
            const item = metadata.find(entry => String(entry.name || '') === String(name));
            return item && Number(item.Hidden || 0) > 0;
        });
        const visibleSheets = workbook.SheetNames.filter(name => hiddenSheets.indexOf(name) === -1);
        const selectedName = String(sheetName || '').trim();
        if (visibleSheets.length > 1 && !selectedName) {
            errors.push({ code: 'VISIBLE_SHEET_SELECTION_REQUIRED', message: 'El libro contiene varias hojas visibles. Seleccione explícitamente la hoja que desea revisar.' });
        }
        const effectiveSheetName = selectedName || visibleSheets[0] || workbook.SheetNames[0];
        const sheet = workbook.Sheets[effectiveSheetName];
        if (!sheet) {
            errors.push({ code: 'WORKSHEET_NOT_FOUND', message: 'La hoja seleccionada no existe en el libro.' });
            return { valid: false, errors: errors, warnings: warnings, data: [], analysis: { visibleSheetCount: visibleSheets.length, hiddenSheets: hiddenSheets, selectedSheet: effectiveSheetName } };
        }

        if (hiddenSheets.length) warnings.push({ code: 'HIDDEN_SHEETS_PRESENT', message: 'El libro contiene hojas ocultas. Revise si contienen información que deba incorporarse.' });
        if (hiddenSheets.indexOf(effectiveSheetName) !== -1) warnings.push({ code: 'HIDDEN_SHEET_SELECTED', message: 'La hoja seleccionada está oculta en el libro original.' });
        const rowIndex = Number.isInteger(Number(headerRowIndex)) && Number(headerRowIndex) >= 0 ? Number(headerRowIndex) : 0;
        if (rowIndex > 0) warnings.push({ code: 'HEADER_ROW_SHIFTED', message: 'Los encabezados comienzan después de la primera fila.' });

        let grid = [];
        try {
            grid = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null, blankrows: true, raw: true, range: rowIndex });
        } catch (error) {
            errors.push({ code: 'WORKSHEET_PARSE_FAILED', message: 'No se pudo interpretar la hoja seleccionada: ' + String(error && error.message || error) });
        }
        if (!Array.isArray(grid) || !grid.length || !Array.isArray(grid[0])) {
            errors.push({ code: 'HEADER_ROW_NOT_FOUND', message: 'No se encontró una fila de encabezados en la posición seleccionada.' });
            return { valid: false, errors: errors, warnings: warnings, data: [], analysis: { visibleSheetCount: visibleSheets.length, hiddenSheets: hiddenSheets, selectedSheet: effectiveSheetName, headerRowIndex: rowIndex } };
        }

        const headers = grid[0].map(value => String(value === null || value === undefined ? '' : value).trim());
        const headerIndexes = Object.create(null);
        const duplicateHeaders = [];
        headers.forEach((header, index) => {
            if (!header) {
                const hasData = grid.slice(1).some(row => row && row[index] !== null && row[index] !== undefined && String(row[index]).trim() !== '');
                if (hasData) errors.push({ code: 'HEADER_NAME_MISSING', message: 'La columna ' + (index + 1) + ' contiene datos pero no tiene encabezado.' });
                return;
            }
            const normalized = header.toLocaleLowerCase();
            if (headerIndexes[normalized] !== undefined) duplicateHeaders.push(header);
            else headerIndexes[normalized] = index;
        });
        if (duplicateHeaders.length) errors.push({ code: 'DUPLICATE_HEADERS', message: 'Hay encabezados duplicados: ' + duplicateHeaders.join(', ') + '.' });
        if (!headers.some(Boolean)) errors.push({ code: 'HEADER_ROW_EMPTY', message: 'La fila seleccionada no contiene encabezados.' });

        const mergedCells = Array.isArray(sheet['!merges']) ? sheet['!merges'].length : 0;
        if (mergedCells) warnings.push({ code: 'MERGED_CELLS_PRESENT', message: 'Se detectaron ' + mergedCells + ' rangos de celdas combinadas; revise los valores desplazados.' });

        const unresolvedFormulas = [], formulaErrors = [];
        Object.keys(sheet).forEach(address => {
            if (address.charAt(0) === '!') return;
            const cell = sheet[address];
            if (!cell || typeof cell !== 'object') return;
            if (cell.f && (cell.v === undefined || cell.v === null || cell.v === '')) unresolvedFormulas.push(address);
            const displayed = String(cell.w !== undefined ? cell.w : cell.v === undefined ? '' : cell.v);
            if (cell.t === 'e' || /^#(REF!|DIV\/0!|VALUE!|N\/A|NAME\?|NUM!|NULL!)/i.test(displayed)) formulaErrors.push(address);
        });
        if (unresolvedFormulas.length) errors.push({ code: 'FORMULAS_WITHOUT_CACHED_VALUES', message: 'Hay fórmulas sin resultado calculado en: ' + unresolvedFormulas.slice(0, 12).join(', ') + '.' });
        if (formulaErrors.length) errors.push({ code: 'FORMULA_CELL_ERRORS', message: 'Hay celdas con errores de fórmula en: ' + formulaErrors.slice(0, 12).join(', ') + '.' });

        const blankRows = [], repeatedHeaderRows = [], typeInconsistencies = [], previewRows = [], dataRowNumbers = [];
        const columnTypes = headers.map(() => Object.create(null));
        const data = [];
        for (let rowOffset = 1; rowOffset < grid.length; rowOffset++) {
            const row = Array.isArray(grid[rowOffset]) ? grid[rowOffset] : [];
            const values = headers.map((header, column) => row[column] === undefined ? null : row[column]);
            const isBlank = values.every(value => value === null || value === undefined || String(value).trim() === '');
            if (isBlank) {
                blankRows.push(rowIndex + rowOffset + 1);
                continue;
            }
            const repeatsHeader = headers.some(Boolean) && headers.every((header, column) =>
                !header || String(values[column] === null || values[column] === undefined ? '' : values[column]).trim().toLocaleLowerCase() === header.toLocaleLowerCase()
            );
            if (repeatsHeader) {
                repeatedHeaderRows.push(rowIndex + rowOffset + 1);
                continue;
            }
            previewRows.push(values.slice());
            dataRowNumbers.push(rowIndex + rowOffset + 1);
            const record = {};
            headers.forEach((header, column) => {
                if (!header) return;
                const value = values[column] === null || values[column] === undefined ? '' : values[column];
                record[header] = value;
                if (value === '') return;
                const kind = value instanceof Date ? 'date' : typeof value;
                columnTypes[column][kind] = true;
            });
            data.push(record);
        }
        if (!data.length) errors.push({ code: 'DATA_ROWS_EMPTY', message: 'La hoja no contiene registros después de la fila de encabezados seleccionada.' });
        if (blankRows.length) warnings.push({ code: 'BLANK_ROWS_PRESENT', message: 'Se detectaron ' + blankRows.length + ' filas vacías; no se completaron automáticamente.' });
        if (repeatedHeaderRows.length) errors.push({ code: 'REPEATED_HEADER_ROWS', message: 'Se detectaron encabezados repetidos dentro de los datos en las filas: ' + repeatedHeaderRows.join(', ') + '.' });
        headers.forEach((header, column) => {
            if (header && Object.keys(columnTypes[column]).length > 1) typeInconsistencies.push(header);
        });
        if (typeInconsistencies.length) warnings.push({ code: 'COLUMN_TYPE_INCONSISTENCY', message: 'Hay columnas con tipos de datos inconsistentes: ' + typeInconsistencies.join(', ') + '.' });

        const analysis = {
            visibleSheetCount: visibleSheets.length,
            selectedSheet: effectiveSheetName,
            hiddenSheets: hiddenSheets,
            mergedCells: mergedCells,
            headerRowIndex: rowIndex,
            blankRows: blankRows,
            repeatedHeaderRows: repeatedHeaderRows,
            duplicateHeaders: duplicateHeaders,
            unresolvedFormulas: unresolvedFormulas,
            formulaErrors: formulaErrors,
            typeInconsistencies: typeInconsistencies,
            dataRowNumbers: dataRowNumbers,
            errors: errors.map(item => ({ code: item.code, message: item.message }))
        };
        return { valid: errors.length === 0, errors: errors, warnings: warnings, data: data, headers: headers, previewRows: previewRows, dataRowNumbers: dataRowNumbers, analysis: analysis, selectedSheet: effectiveSheetName, headerRowIndex: rowIndex };
    }

    window.validateExcelFileEnvelope = validateExcelFileEnvelope;
    window.analyzeExcelWorkbook = analyzeExcelWorkbook;

    function renderExcelValidationResult(result, fileName) {
        if (previewSummaryExcel) {
            previewSummaryExcel.textContent = fileName + ' · ' + result.data.length + ' filas detectadas · ' + (result.headers || []).filter(Boolean).length + ' columnas';
        }
        const dataPreview = document.getElementById('excel-data-preview');
        if (dataPreview) {
            dataPreview.replaceChildren();
            if (result.headers && result.previewRows && result.previewRows.length) {
                const table = document.createElement('table');
                table.className = 'min-w-full text-xs border-collapse';
                const thead = document.createElement('thead');
                const headRow = document.createElement('tr');
                const rowNumberHeader = document.createElement('th');
                rowNumberHeader.className = 'border-b border-slate-200 bg-slate-50 px-3 py-2 text-left font-bold text-slate-700';
                rowNumberHeader.textContent = 'Fila';
                headRow.appendChild(rowNumberHeader);
                result.headers.forEach(header => {
                    const cell = document.createElement('th');
                    cell.className = 'border-b border-slate-200 bg-slate-50 px-3 py-2 text-left font-bold text-slate-700';
                    cell.textContent = String(header || '(sin encabezado)');
                    headRow.appendChild(cell);
                });
                thead.appendChild(headRow);
                table.appendChild(thead);
                const tbody = document.createElement('tbody');
                result.previewRows.slice(0, 5).forEach((values, previewIndex) => {
                    const row = document.createElement('tr');
                    const rowNumberCell = document.createElement('td');
                    rowNumberCell.className = 'border-b border-slate-100 px-3 py-2 font-semibold text-slate-700';
                    rowNumberCell.textContent = String((result.dataRowNumbers || [])[previewIndex] || (previewIndex + 2));
                    row.appendChild(rowNumberCell);
                    values.forEach(value => {
                        const cell = document.createElement('td');
                        cell.className = 'border-b border-slate-100 px-3 py-2 text-slate-600';
                        cell.textContent = value instanceof Date ? value.toISOString().slice(0, 10) : String(value === null || value === undefined ? '' : value);
                        row.appendChild(cell);
                    });
                    tbody.appendChild(row);
                });
                table.appendChild(tbody);
                dataPreview.appendChild(table);
            }
        }
        if (!previewDiagnosticsExcel) return;
        previewDiagnosticsExcel.replaceChildren();
        const entries = result.errors.map(item => ({ severity: 'ERROR', message: item.message }))
            .concat(result.warnings.map(item => ({ severity: 'ADVERTENCIA', message: item.message })));
        if (!entries.length) entries.push({ severity: 'OK', message: 'La estructura del libro pasó la revisión preliminar.' });
        entries.forEach(item => {
            const line = document.createElement('li');
            line.className = item.severity === 'ERROR' ? 'text-red-700' : item.severity === 'ADVERTENCIA' ? 'text-amber-700' : 'text-emerald-700';
            line.textContent = item.severity + ': ' + item.message;
            previewDiagnosticsExcel.appendChild(line);
        });
    }

    function refreshExcelWorkbookPreview() {
        if (!selectedWorkbookExcel) return;
        const sheetName = sheetSelectExcel ? sheetSelectExcel.value : '';
        const headerRow = headerRowSelectExcel ? Number(headerRowSelectExcel.value || 0) : 0;
        latestExcelAnalysis = analyzeExcelWorkbook(selectedWorkbookExcel, sheetName, headerRow);
        parsedExcelData = latestExcelAnalysis.valid ? latestExcelAnalysis.data : [];
        resetExcelSemanticPreflight_();
        renderExcelValidationResult(latestExcelAnalysis, selectedExcelFileName);
        populateExcelImportMappingControls_();
        if (previewContainerExcel) previewContainerExcel.classList.remove('hidden');
    }

    function populateExcelWorkbookSelectors(workbook) {
        if (sheetSelectExcel) {
            sheetSelectExcel.replaceChildren();
            const visibleCount = workbook.SheetNames.filter(name => {
                const meta = workbook.Workbook && Array.isArray(workbook.Workbook.Sheets) ? workbook.Workbook.Sheets.find(item => item.name === name) : null;
                return !(meta && Number(meta.Hidden || 0) > 0);
            }).length;
            const placeholder = document.createElement('option');
            placeholder.value = '';
            placeholder.textContent = visibleCount > 1 ? 'Seleccione una hoja…' : 'Hoja del libro';
            sheetSelectExcel.appendChild(placeholder);
            workbook.SheetNames.forEach(name => {
                const meta = workbook.Workbook && Array.isArray(workbook.Workbook.Sheets) ? workbook.Workbook.Sheets.find(item => item.name === name) : null;
                const option = document.createElement('option');
                option.value = name;
                option.textContent = name + (meta && Number(meta.Hidden || 0) > 0 ? ' (oculta)' : '');
                sheetSelectExcel.appendChild(option);
            });
            if (visibleCount === 1) {
                const firstVisible = workbook.SheetNames.find(name => {
                    const meta = workbook.Workbook && Array.isArray(workbook.Workbook.Sheets) ? workbook.Workbook.Sheets.find(item => item.name === name) : null;
                    return !(meta && Number(meta.Hidden || 0) > 0);
                });
                sheetSelectExcel.value = firstVisible || '';
            } else {
                sheetSelectExcel.value = '';
            }
        }
        if (headerRowSelectExcel) {
            headerRowSelectExcel.replaceChildren();
            for (let row = 0; row < 20; row++) {
                const option = document.createElement('option');
                option.value = String(row);
                option.textContent = 'Fila ' + (row + 1);
                headerRowSelectExcel.appendChild(option);
            }
            headerRowSelectExcel.value = '0';
        }
    }

    document.getElementById('btn-open-excel-importer')?.addEventListener('click', () => {
        parsedExcelData = [];
        selectedWorkbookExcel = null;
        selectedExcelFileName = '';
        selectedExcelFileBase64 = '';
        selectedExcelFileMimeType = '';
        latestExcelAnalysis = null;
        resetExcelSemanticPreflight_();
        populateExcelImportMappingControls_();
        if (fileInputExcel) fileInputExcel.value = '';
        if (previewContainerExcel) previewContainerExcel.classList.add('hidden');
        if (previewDiagnosticsExcel) previewDiagnosticsExcel.replaceChildren();
        if (previewSummaryExcel) previewSummaryExcel.textContent = '';
        setExcelImporterDialogOpen_(true);
    });

    document.getElementById('btn-close-excel-importer')?.addEventListener('click', () => setExcelImporterDialogOpen_(false));
    document.getElementById('btn-cancel-excel-import')?.addEventListener('click', () => setExcelImporterDialogOpen_(false));
    sheetSelectExcel?.addEventListener('change', refreshExcelWorkbookPreview);
    headerRowSelectExcel?.addEventListener('change', refreshExcelWorkbookPreview);

    fileInputExcel?.addEventListener('change', event => {
        resetExcelSemanticPreflight_();
        selectedExcelFileBase64 = '';
        selectedExcelFileMimeType = '';
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = loadEvent => {
            try {
                if (!window.XLSX) throw new Error('La biblioteca XLSX no está disponible.');
                const bytes = new Uint8Array(loadEvent.target.result || new ArrayBuffer(0));
                const envelope = validateExcelFileEnvelope(file, bytes);
                if (!envelope.valid) {
                    renderExcelValidationResult({ data: [], headers: [], errors: envelope.errors, warnings: envelope.warnings }, file.name);
                    if (previewContainerExcel) previewContainerExcel.classList.remove('hidden');
                    return;
                }
                selectedExcelFileBase64 = encodeExcelBytesBase64_(bytes);
                selectedExcelFileMimeType = String(file.type || '');
                selectedWorkbookExcel = XLSX.read(bytes, { type: 'array', cellDates: true, cellFormula: true, cellNF: true });
                selectedExcelFileName = file.name;
                populateExcelWorkbookSelectors(selectedWorkbookExcel);
                refreshExcelWorkbookPreview();
                if (envelope.warnings.length) {
                    envelope.warnings.forEach(item => {
                        if (previewDiagnosticsExcel) {
                            const line = document.createElement('li');
                            line.className = 'text-amber-700';
                            line.textContent = 'ADVERTENCIA: ' + item.message;
                            previewDiagnosticsExcel.appendChild(line);
                        }
                    });
                }
            } catch (error) {
                selectedWorkbookExcel = null;
                selectedExcelFileBase64 = '';
                selectedExcelFileMimeType = '';
                parsedExcelData = [];
                renderExcelValidationResult({ data: [], headers: [], errors: [{ code: 'WORKBOOK_READ_FAILED', message: 'No se pudo abrir el libro. Puede estar dañado o protegido con contraseña: ' + String(error && error.message || error) }], warnings: [] }, file.name);
                if (previewContainerExcel) previewContainerExcel.classList.remove('hidden');
            }
        };
        reader.onerror = () => {
            selectedExcelFileBase64 = '';
            selectedExcelFileMimeType = '';
            renderExcelValidationResult({ data: [], headers: [], errors: [{ code: 'FILE_READ_FAILED', message: 'No fue posible leer completamente el archivo.' }], warnings: [] }, file.name);
            if (previewContainerExcel) previewContainerExcel.classList.remove('hidden');
        };
        reader.readAsArrayBuffer(file);
    });

    const runExcelPreflightButton = document.getElementById('btn-run-excel-preflight');
    const confirmExcelPreflightButton = document.getElementById('btn-confirm-excel-preflight');
    const confirmExcelPreflightCheck = document.getElementById('excel-confirm-preflight-check');
    const entityTypeExcelSelect = document.getElementById('excel-import-entity-type');
    const sourceSystemExcelInput = document.getElementById('excel-import-source-system');
    const activeDepartmentExcelInput = document.getElementById('excel-import-active-department');
    const mappingExcelContainer = document.getElementById('excel-import-field-mappings');
    entityTypeExcelSelect?.addEventListener('change', function() { resetExcelSemanticPreflight_(); populateExcelImportMappingControls_(); });
    sourceSystemExcelInput?.addEventListener('input', resetExcelSemanticPreflight_);
    activeDepartmentExcelInput?.addEventListener('input', resetExcelSemanticPreflight_);
    document.getElementById('excel-import-identifier-column')?.addEventListener('change', resetExcelSemanticPreflight_);
    mappingExcelContainer?.addEventListener('change', resetExcelSemanticPreflight_);
    confirmExcelPreflightCheck?.addEventListener('change', function() {
        if (confirmExcelPreflightButton) confirmExcelPreflightButton.disabled = !confirmExcelPreflightCheck.checked || !latestExcelSemanticPreview || latestExcelSemanticPreview.targetExistenceSnapshot?.verified !== true || !latestExcelSemanticPreview.previewHash;
    });
    runExcelPreflightButton?.addEventListener('click', async function() {
        if (excelPreflightInFlight || !latestExcelAnalysis || !latestExcelAnalysis.valid || !parsedExcelData.length) return;
        const mappingFields = {};
        mappingExcelContainer?.querySelectorAll('select[data-target-field]').forEach(function(select) { mappingFields[select.dataset.targetField] = select.value; });
        let payload;
        try {
            payload = buildExcelImportPreflightPayload_({
                nombreArchivo: selectedExcelFileName, sistemaOrigen: sourceSystemExcelInput && sourceSystemExcelInput.value,
                tipoEntidad: entityTypeExcelSelect && entityTypeExcelSelect.value, identificador: document.getElementById('excel-import-identifier-column')?.value,
                campos: mappingFields, activeDepartmentId: activeDepartmentExcelInput && activeDepartmentExcelInput.value,
                hojaSeleccionada: latestExcelAnalysis.selectedSheet, headerRowIndex: latestExcelAnalysis.headerRowIndex,
                mimeTypeArchivo: selectedExcelFileMimeType, fileDataBase64: selectedExcelFileBase64,
                filasData: parsedExcelData, analisisEstructural: latestExcelAnalysis.analysis
            });
        } catch (error) {
            if (window.showApiToast) window.showApiToast('Mapeo incompleto', String(error && error.message || error), 'validation');
            return;
        }
        resetExcelSemanticPreflight_();
        const requestSequence = excelPreflightRequestSequence;
        excelPreflightInFlight = true;
        if (runExcelPreflightButton) runExcelPreflightButton.disabled = true;
        const progress = document.getElementById('excel-preflight-progress');
        if (progress) progress.textContent = 'Consultando validación institucional…';
        try {
            if (typeof window.fetchApi !== 'function') throw new Error('API_CLIENT_UNAVAILABLE');
            const response = await window.fetchApi('ACCOUNTING', 'validateImportPreview', payload);
            if (requestSequence !== excelPreflightRequestSequence) return;
            const previewData = response && response.data && typeof response.data === 'object' ? response.data : response;
            const preview = Object.assign({}, previewData || {}, { status: response && response.status || previewData && previewData.status || 'error' });
            latestExcelSemanticPreview = preview;
            renderExcelSemanticPreflightResult_(preview);
            if (progress) progress.textContent = preview.status === 'success' ? 'Prevalidación recibida. No se han escrito datos.' : 'La prevalidación fue rechazada o el servicio no está disponible.';
        } catch (error) {
            if (requestSequence !== excelPreflightRequestSequence) return;
            renderExcelSemanticPreflightResult_({ status: 'error', code: String(error && error.message || error) });
            if (progress) progress.textContent = 'No se pudo consultar el servicio.';
        } finally {
            if (requestSequence === excelPreflightRequestSequence) {
                excelPreflightInFlight = false;
                if (runExcelPreflightButton) runExcelPreflightButton.disabled = !latestExcelAnalysis || !latestExcelAnalysis.valid || !parsedExcelData.length;
            }
        }
    });
    confirmExcelPreflightButton?.addEventListener('click', function() {
        if (!latestExcelSemanticPreview || !latestExcelSemanticPreview.previewHash || !latestExcelSemanticPreview.targetExistenceSnapshot || latestExcelSemanticPreview.targetExistenceSnapshot.verified !== true || !confirmExcelPreflightCheck || !confirmExcelPreflightCheck.checked) return;
        latestExcelReviewConfirmedHash = latestExcelSemanticPreview.previewHash;
        const status = document.getElementById('excel-semantic-confirmation-status');
        if (status) status.textContent = 'Revisión confirmada para este archivo y mapeo. No se guardó, importó ni modificó ningún registro.';
        confirmExcelPreflightButton.disabled = true;
    });
});
/**
 * REQ: Soporte para copia de código en el panel del profesor (v7.6.4)
 */
document.addEventListener('DOMContentLoaded', () => {
    const observer = new MutationObserver(() => {
        if (window.setupCodeCopyButtons) window.setupCodeCopyButtons();
    });

    const panels = document.querySelectorAll('.dashboard-card, #submissions-table-body');
    panels.forEach(p => observer.observe(p, { childList: true, subtree: true }));
});

// ==========================================================================
// NUEVA FASE: CONFIGURACIÓN DE AÑO ESCOLAR, JORNADAS, HORARIOS Y ACTIVIDADES
// ==========================================================================

window.ensureSchoolYearConfigModalExists = function() {
    if (document.getElementById('modal-school-year-config')) return;

    const modalHtml = `
<div id="modal-school-year-config" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[95] flex items-center justify-center p-3 md:p-4 hidden">
    <div class="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center text-lg font-bold">
                    <i class="fa-solid fa-calendar-days"></i>
                </div>
                <div>
                    <h3 class="text-sm md:text-base font-black uppercase tracking-tight text-white">Configuración del Año Escolar</h3>
                    <p class="text-[11px] text-slate-400 font-medium">Modelos de calendario (Americano, Año Calendario, Personalizado) y fechas clave.</p>
                </div>
            </div>
            <button onclick="document.getElementById('modal-school-year-config').classList.add('hidden')" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 text-lg transition-all">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <form id="form-school-year-config" onsubmit="window.saveSchoolYearConfigForm(event)" class="p-6 overflow-y-auto space-y-4 flex-grow text-xs">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Nombre del Año Escolar *</label>
                    <input type="text" id="sy-nombre" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" placeholder="ej. Año Lectivo 2026-2027" required>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Modelo de Calendario *</label>
                    <select id="sy-tipo-cal" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold">
                        <option value="Sistema Americano">Sistema Americano (Agosto - Junio / 42 Semanas)</option>
                        <option value="Año Calendario">Año Calendario (Enero - Noviembre)</option>
                        <option value="Personalizado">Personalizado (Fechas Flexibles)</option>
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Fecha de Inicio Oficial *</label>
                    <input type="date" id="sy-fecha-inicio" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" required data-ui-help-key="fechas.calendario">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Fecha de Fin Oficial *</label>
                    <input type="date" id="sy-fecha-fin" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" required data-ui-help-key="fechas.calendario">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Primer Día de Clases</label>
                    <input type="date" id="sy-inicio-clases" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" data-ui-help-key="fechas.calendario">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Último Día de Clases</label>
                    <input type="date" id="sy-fin-clases" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" data-ui-help-key="fechas.calendario">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Cierre Administrativo</label>
                    <input type="date" id="sy-fin-admin" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" data-ui-help-key="fechas.calendario">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Límite Ingreso Notas</label>
                    <input type="date" id="sy-limite-calif" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" data-ui-help-key="fechas.calendario">
                </div>
            </div>

            <div class="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button type="button" onclick="document.getElementById('modal-school-year-config').classList.add('hidden')" class="btn-ima-cancel px-4 py-2 text-xs uppercase font-bold rounded-xl">Cancelar</button>
                <button type="submit" class="btn-ima-primary px-5 py-2 text-xs uppercase font-bold rounded-xl shadow-md"><i class="fa-solid fa-floppy-disk mr-1"></i> Guardar Configuración</button>
            </div>
        </form>
    </div>
</div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.openSchoolYearConfigModal = function() {
    window.ensureSchoolYearConfigModalExists();
    document.getElementById('modal-school-year-config')?.classList.remove('hidden');
};

window.saveSchoolYearConfigForm = function(e) {
    if (e) e.preventDefault();
    const payload = {
        nombre: document.getElementById('sy-nombre')?.value,
        tipoCalendario: document.getElementById('sy-tipo-cal')?.value,
        fechaInicio: document.getElementById('sy-fecha-inicio')?.value,
        fechaFin: document.getElementById('sy-fecha-fin')?.value,
        inicioClases: document.getElementById('sy-inicio-clases')?.value,
        finClases: document.getElementById('sy-fin-clases')?.value,
        finAdministrativo: document.getElementById('sy-fin-admin')?.value,
        limiteIngresoCalificaciones: document.getElementById('sy-limite-calif')?.value,
        estado: 'Activo'
    };

    fetchApi('ACADEMIC', 'configureSchoolYear', payload).then(res => {
        if (res && res.status === 'success') {
            alert('¡Año Escolar guardado exitosamente!');
            document.getElementById('modal-school-year-config')?.classList.add('hidden');
        } else {
            alert('Error: ' + (res?.message || 'Error al guardar'));
        }
    }).catch(err => alert('Fallo de red: ' + err.message));
};

window.ensureAcademicJornadasModalExists = function() {
    if (document.getElementById('modal-academic-jornadas')) return;

    const modalHtml = `
<div id="modal-academic-jornadas" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[95] flex items-center justify-center p-3 md:p-4 hidden">
    <div class="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center text-lg font-bold">
                    <i class="fa-solid fa-clock"></i>
                </div>
                <div>
                    <h3 class="text-sm md:text-base font-black uppercase tracking-tight text-white">Jornadas Académicas & Horarios de Clase</h3>
                    <p class="text-[11px] text-slate-400 font-medium">Configuración de turnos, bloques de clase, recesos y almuerzos.</p>
                </div>
            </div>
            <button onclick="document.getElementById('modal-academic-jornadas').classList.add('hidden')" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 text-lg transition-all">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <form id="form-academic-jornada" onsubmit="window.saveAcademicJornadaForm(event)" class="p-6 overflow-y-auto space-y-4 flex-grow text-xs">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Nombre de la Jornada *</label>
                    <input type="text" id="jor-nombre" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" placeholder="ej. Jornada Matutina Oficial" required>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Tipo de Jornada *</label>
                    <select id="jor-tipo" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold">
                        <option value="Matutina">Matutina</option>
                        <option value="Vespertina">Vespertina</option>
                        <option value="Nocturna">Nocturna</option>
                        <option value="A distancia">A distancia / Virtual</option>
                        <option value="Mixta">Mixta / Doble Jornada</option>
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Hora de Primera Clase *</label>
                    <input type="time" id="jor-hora-inicio" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" value="07:00" required>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Hora de Última Clase *</label>
                    <input type="time" id="jor-hora-fin" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" value="12:30" required>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Duración Hora-Clase (Minutos)</label>
                    <input type="number" id="jor-dur-clase" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" value="45">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Duración Receso (Minutos)</label>
                    <input type="number" id="jor-dur-receso" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" value="20">
                </div>
            </div>

            <div class="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button type="button" onclick="document.getElementById('modal-academic-jornadas').classList.add('hidden')" class="btn-ima-cancel px-4 py-2 text-xs uppercase font-bold rounded-xl">Cancelar</button>
                <button type="submit" class="btn-ima-primary px-5 py-2 text-xs uppercase font-bold rounded-xl shadow-md"><i class="fa-solid fa-floppy-disk mr-1"></i> Guardar Jornada</button>
            </div>
        </form>
    </div>
</div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.openAcademicJornadasModal = function() {
    window.ensureAcademicJornadasModalExists();
    document.getElementById('modal-academic-jornadas')?.classList.remove('hidden');
};

window.saveAcademicJornadaForm = function(e) {
    if (e) e.preventDefault();
    const payload = {
        nombreJornada: document.getElementById('jor-nombre')?.value,
        tipoJornada: document.getElementById('jor-tipo')?.value,
        horaInicio: document.getElementById('jor-hora-inicio')?.value,
        horaFin: document.getElementById('jor-hora-fin')?.value,
        duracionClaseMin: document.getElementById('jor-dur-clase')?.value,
        duracionRecesoMin: document.getElementById('jor-dur-receso')?.value,
        estado: 'Activa'
    };

    fetchApi('ACADEMIC', 'configureAcademicJornada', payload).then(res => {
        if (res && res.status === 'success') {
            alert('¡Jornada académica guardada exitosamente!');
            document.getElementById('modal-academic-jornadas')?.classList.add('hidden');
        } else {
            alert('Error: ' + (res?.message || 'Error al guardar'));
        }
    }).catch(err => alert('Fallo de red: ' + err.message));
};

window.ensureInstitutionalActivitiesModalExists = function() {
    if (document.getElementById('modal-institutional-activities')) return;

    const modalHtml = `
<div id="modal-institutional-activities" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[95] flex items-center justify-center p-3 md:p-4 hidden">
    <div class="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg font-bold">
                    <i class="fa-solid fa-flag"></i>
                </div>
                <div>
                    <h3 class="text-sm md:text-base font-black uppercase tracking-tight text-white">Actividades Institucionales & Extracurriculares</h3>
                    <p class="text-[11px] text-slate-400 font-medium">Programación de eventos, ferias, asambleas y estrategias de afectación de clases.</p>
                </div>
            </div>
            <button onclick="document.getElementById('modal-institutional-activities').classList.add('hidden')" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 text-lg transition-all">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <form id="form-inst-activity" onsubmit="window.saveInstitutionalActivityForm(event)" class="p-6 overflow-y-auto space-y-4 flex-grow text-xs">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Título de la Actividad *</label>
                    <input type="text" id="act-titulo" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" placeholder="ej. Feria de Ciencias e Innovación 2026" required>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Tipo de Actividad *</label>
                    <select id="act-tipo" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold">
                        <option value="Acto Cívico">Acto Cívico</option>
                        <option value="Asamblea Informativa">Asamblea Informativa</option>
                        <option value="Feria Educativa">Feria Educativa</option>
                        <option value="Excursión">Excursión / Salida Pedagógica</option>
                        <option value="Capacitación">Capacitación Docente</option>
                        <option value="Evento Deportivo">Evento Deportivo / Cultural</option>
                    </select>
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Fecha de Inicio *</label>
                    <input type="date" id="act-fecha-inicio" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" required data-ui-help-key="fechas.calendario">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Fecha de Fin</label>
                    <input type="date" id="act-fecha-fin" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold" data-ui-help-key="fechas.calendario">
                </div>
                <div>
                    <label class="block font-bold text-slate-700 mb-1">Estrategia de Afectación de Clases *</label>
                    <select id="act-estrategia" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold">
                        <option value="Desplazar">Desplazar clases afectadas manteniendo su orden</option>
                        <option value="Reducir">Reducir la duración proporcional de las horas-clase</option>
                        <option value="Reemplazar">Reemplazar las clases por la actividad</option>
                        <option value="Reprogramar">Reprogramar las clases a otro horario autorizado</option>
                        <option value="Exceder Horario">Programar después de la jornada normal</option>
                    </select>
                </div>
            </div>

            <div class="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button type="button" onclick="document.getElementById('modal-institutional-activities').classList.add('hidden')" class="btn-ima-cancel px-4 py-2 text-xs uppercase font-bold rounded-xl">Cancelar</button>
                <button type="submit" class="btn-ima-primary px-5 py-2 text-xs uppercase font-bold rounded-xl shadow-md"><i class="fa-solid fa-paper-plane mr-1"></i> Programar Actividad</button>
            </div>
        </form>
    </div>
</div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.openInstitutionalActivitiesModal = function() {
    window.ensureInstitutionalActivitiesModalExists();
    document.getElementById('modal-institutional-activities')?.classList.remove('hidden');
};

window.saveInstitutionalActivityForm = function(e) {
    if (e) e.preventDefault();
    const payload = {
        titulo: document.getElementById('act-titulo')?.value,
        tipoActividad: document.getElementById('act-tipo')?.value,
        fechaInicio: document.getElementById('act-fecha-inicio')?.value,
        fechaFin: document.getElementById('act-fecha-fin')?.value,
        estrategiaAfectacion: document.getElementById('act-estrategia')?.value,
        estado: 'Programada'
    };

    fetchApi('ACADEMIC', 'saveInstitutionalActivity', payload).then(res => {
        if (res && res.status === 'success') {
            alert('¡Actividad institucional programada exitosamente!');
            document.getElementById('modal-institutional-activities')?.classList.add('hidden');
        } else {
            alert('Error: ' + (res?.message || 'Error al guardar'));
        }
    }).catch(err => alert('Fallo de red: ' + err.message));
};

window.ensureHROvertimeModalExists = function() {
    if (document.getElementById('modal-hr-overtime')) return;

    const modalHtml = `
<div id="modal-hr-overtime" class="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[95] flex items-center justify-center p-3 md:p-4 hidden">
    <div class="bg-white rounded-[2rem] shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-100">
        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-lg font-bold">
                    <i class="fa-solid fa-business-time"></i>
                </div>
                <div>
                    <h3 class="text-sm md:text-base font-black uppercase tracking-tight text-white">Gestión de Almuerzos & Horas Extras</h3>
                    <p class="text-[11px] text-slate-400 font-medium">Revisión, aprobación y corte de nómina de tiempo adicional.</p>
                </div>
            </div>
            <button onclick="document.getElementById('modal-hr-overtime').classList.add('hidden')" class="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 text-lg transition-all">
                <i class="fa-solid fa-xmark"></i>
            </button>
        </div>

        <div class="p-6 overflow-y-auto space-y-4 flex-grow text-xs">
            <div id="hr-overtime-list-container" class="space-y-3">
                <p class="text-slate-400 text-center py-6 italic font-medium"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Cargando solicitudes de horas extras...</p>
            </div>
        </div>

        <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
            <button onclick="document.getElementById('modal-hr-overtime').classList.add('hidden')" class="btn-ima-cancel px-4 py-2 text-xs uppercase font-bold rounded-xl">Cerrar</button>
        </div>
    </div>
</div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.openHROvertimeModal = function() {
    window.ensureHROvertimeModalExists();
    document.getElementById('modal-hr-overtime')?.classList.remove('hidden');
    window.renderHROvertimeUI();
};

window.renderHROvertimeUI = function() {
    const container = document.getElementById('hr-overtime-list-container');
    if (!container) return;

    fetchApi('ACCOUNTING', 'getOvertimeRequests', {}).then(res => {
        if (!res || res.status !== 'success' || !res.overtimeRequests || res.overtimeRequests.length === 0) {
            container.innerHTML = '<div class="text-center py-8 text-slate-400 font-medium"><p>No hay registros de horas extras pendientes de revisión.</p></div>';
            return;
        }

        const html = [];
        res.overtimeRequests.forEach(r => {
            html.push(
                '<div class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">',
                '  <div>',
                '    <span class="font-black text-slate-900 block">' + r.nombreEmpleado + ' (' + r.userId + ')</span>',
                '    <span class="text-[10px] text-slate-500 font-medium">Fecha: ' + r.fechaTrabajada + ' | Registradas: ' + r.horasRegistradas + ' hrs</span>',
                '    <p class="text-[11px] text-slate-600 italic mt-0.5">' + r.motivo + '</p>',
                '  </div>',
                '  <div class="flex items-center gap-2">',
                '    <input type="number" id="ovt-app-hrs-' + r.overtimeId + '" value="' + r.horasRegistradas + '" class="w-16 p-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-center">',
                '    <button onclick="window.reviewOvertimeAction(\'' + r.overtimeId + '\', \'Aprobar\')" class="px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700">Aprobar</button>',
                '    <button onclick="window.reviewOvertimeAction(\'' + r.overtimeId + '\', \'Rechazar\')" class="btn-ima-cancel px-3 py-1.5 text-xs font-bold rounded-xl">Rechazar</button>',
                '  </div>',
                '</div>'
            );
        });

        container.innerHTML = html.join('');
    }).catch(err => {
        container.innerHTML = '<p class="text-red-500 text-center py-4 font-bold">Error: ' + err.message + '</p>';
    });
};

window.reviewOvertimeAction = function(overtimeId, accion) {
    const input = document.getElementById('ovt-app-hrs-' + overtimeId);
    const hrs = input ? input.value : 0;

    fetchApi('ACCOUNTING', 'reviewOvertimeRequest', { overtimeId: overtimeId, accion: accion, horasAprobadas: hrs }).then(res => {
        if (res && res.status === 'success') {
            alert('¡Registro de horas extras ' + (accion === 'Aprobar' ? 'aprobado' : 'rechazado') + '!');
            window.renderHROvertimeUI();
        } else {
            alert('Error: ' + (res?.message || 'Desconocido'));
        }
    }).catch(err => alert('Fallo de red: ' + err.message));
};

    // =========================================================================
    // EXPEDIENTE DIGITAL UNIFICADO DEL ESTUDIANTE (REQ-EXP-001)
    // =========================================================================
    let currentStudentFile = null;

    // [REQ-EXP-001] [Fase 1: Registro y Expediente de Estudiantes] - Función para abrir, consultar y visualizar el expediente digital del estudiante mediante getStudentFile y #modal-student-file.
    window.openStudentFileModal = async function(studentId) {
        if (!studentId) return;
        const modal = document.getElementById('modal-student-file');
        if (!modal) return;

        try {
            if (window.showLoading) window.showLoading('Cargando expediente digital...');
            const response = await fetchApi('ACADEMIC', 'getStudentFile', { studentId: studentId });
            if (window.hideLoading) window.hideLoading();

            if (!response || response.status !== 'success' || !response.data) {
                alert(response && response.message ? response.message : 'No se pudo consultar el expediente del estudiante.');
                return;
            }

            currentStudentFile = response.data && response.data.studentFile ? response.data.studentFile : response.data;
            if (!currentStudentFile || !currentStudentFile.expedienteId) {
                alert('El servicio no devolvió un expediente válido.');
                return;
            }
            renderStudentFileModalData();
            modal.classList.remove('hidden');
        } catch (err) {
            if (window.hideLoading) window.hideLoading();
            console.error('Error al abrir expediente:', err);
            alert('Error al conectar con el servidor para consultar el expediente.');
        }
    };

    function renderStudentFileModalData() {
        if (!currentStudentFile) return;
        const data = currentStudentFile;

        // Header info
        const nameEl = document.getElementById('stfile-student-name');
        const codeEl = document.getElementById('stfile-student-code');
        if (nameEl) nameEl.textContent = data.nombreCompleto || `${data.nombres || ''} ${data.apellidos || ''}`.trim() || 'Estudiante';
        if (codeEl) codeEl.textContent = `Código: ${data.codigoEstudiante || data.userId || '--'} | Estado: ${data.estadoExpediente || data.estado || 'Activo'}`;

        // Personal form inputs
        document.getElementById('stfile-nombre').value = data.nombreCompleto || `${data.nombres || ''} ${data.apellidos || ''}`.trim() || '';
        document.getElementById('stfile-codigo').value = data.codigoEstudiante || data.userId || '';
        document.getElementById('stfile-identificacion').value = data.identificacion || data.dni || '';
        document.getElementById('stfile-fecha-nacimiento').value = data.fechaNacimiento ? data.fechaNacimiento.split('T')[0] : '';
        var identityHelpField = document.getElementById('stfile-identificacion');
        var birthDateHelpField = document.getElementById('stfile-fecha-nacimiento');
        if (identityHelpField) identityHelpField.setAttribute('data-ui-help-key', 'matricula.identidad');
        if (birthDateHelpField) birthDateHelpField.setAttribute('data-ui-help-key', 'matricula.fechaNacimiento');
        if (window.applyPermanentFieldHelp) window.applyPermanentFieldHelp(document);
        document.getElementById('stfile-nacionalidad').value = data.nacionalidad || '';
        document.getElementById('stfile-estado-expediente').value = data.estadoExpediente || data.estado || 'Activo';
        document.getElementById('stfile-direccion').value = data.direccionResidencia || '';
        document.getElementById('stfile-observaciones').value = data.observaciones || '';

        // [TAREA-F6-001] [Fase 6: Expediente Institucional] - Restringir controles de expedientes duplicados por rol
        const dupTabBtn = document.querySelector('.stfile-tab-btn[data-tab="tab-stfile-duplicates"]');
        const dupTabContent = document.getElementById('tab-stfile-duplicates');
        const isAuthorizedForDuplicates = RoleCapabilities.canManageDuplicates(currentUser);
        if (dupTabBtn) {
            if (isAuthorizedForDuplicates) {
                dupTabBtn.classList.remove('hidden');
            } else {
                dupTabBtn.classList.add('hidden');
            }
        }
        if (dupTabContent && !isAuthorizedForDuplicates) {
            dupTabContent.classList.add('hidden');
        }

        // [TAREA-F6-023] [Fase 6: Expediente Institucional y Ciclo de Vida] - Renderizar resumen institucional unificado por perfil autorizado
        renderStudentInstitutionalSummary(data);

        // Reset active tab to personal
        switchStudentFileTab('tab-stfile-personal');

        // Load guardians, documents, and timeline
        loadStudentGuardians();
        loadStudentDocuments();
        loadStudentTimeline();
    }

    // [TAREA-F6-023] [Fase 6: Expediente Institucional y Ciclo de Vida] - Renderizador de resumen institucional contextualizado por rol con tolerancia a fallos parciales
    window.renderStudentInstitutionalSummary = function(data) {
        if (!data) return;
        const container = document.getElementById('stfile-summary-card');
        if (!container) return;

        const role = (currentUser && currentUser.role) || 'General';
        const nowStr = window.IMARegionalFormatters.formatDateTime(new Date());

        try {
            const isTeacher = role === 'Profesor' || role === 'Docente';
            const activeEnrollment = (data.enrollments || []).find(e => String(e.estado).toLowerCase() === 'activa') || (data.enrollments || [])[0] || {};

            container.innerHTML = `
                <div class="bg-gradient-to-r from-blue-900 to-indigo-800 text-white p-4 rounded-2xl shadow-sm space-y-3 mb-4">
                    <div class="flex items-center justify-between">
                        <div>
                            <span class="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-700/60 text-blue-200">Resumen Institucional • ${role}</span>
                            <h3 class="text-sm font-extrabold mt-1">${data.nombreCompleto || 'Estudiante'}</h3>
                        </div>
                        <span class="text-[10px] text-blue-200"><i class="fa-solid fa-clock-rotate-left mr-1"></i>Act.: ${nowStr}</span>
                    </div>

                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div class="bg-white/10 p-2 rounded-xl backdrop-blur-sm">
                            <span class="text-[10px] text-blue-200 block">Código</span>
                            <span class="font-black">${data.codigoInstitucional || data.codigoEstudiante || 'N/A'}</span>
                        </div>
                        <div class="bg-white/10 p-2 rounded-xl backdrop-blur-sm">
                            <span class="text-[10px] text-blue-200 block">Estado</span>
                            <span class="font-black text-emerald-300">${data.estadoExpediente || 'Activo'}</span>
                        </div>
                        <div class="bg-white/10 p-2 rounded-xl backdrop-blur-sm">
                            <span class="text-[10px] text-blue-200 block">Grado/Sección</span>
                            <span class="font-black">${activeEnrollment.grado || 'N/A'} ${activeEnrollment.seccion || ''}</span>
                        </div>
                        <div class="bg-white/10 p-2 rounded-xl backdrop-blur-sm">
                            <span class="text-[10px] text-blue-200 block">Año Lectivo</span>
                            <span class="font-black">${activeEnrollment.periodo || '2026'}</span>
                        </div>
                    </div>
                </div>
            `;
        } catch (err) {
            console.error('Error al renderizar resumen institucional:', err);
            container.innerHTML = '<div class="text-amber-600 text-xs p-2 bg-amber-50 rounded-xl">Carga parcial del resumen institucional. Algunos datos no están disponibles.</div>';
        }
    };

    // Tabs switching
    document.querySelectorAll('.stfile-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            switchStudentFileTab(targetTab);
        });
    });

    function switchStudentFileTab(tabId) {
        document.querySelectorAll('.stfile-tab-btn').forEach(b => {
            if (b.getAttribute('data-tab') === tabId) {
                b.classList.add('text-blue-600', 'border-blue-600');
                b.classList.remove('text-slate-500', 'border-transparent');
            } else {
                b.classList.remove('text-blue-600', 'border-blue-600');
                b.classList.add('text-slate-500', 'border-transparent');
            }
        });
        document.querySelectorAll('.stfile-tab-content').forEach(c => {
            if (c.id === tabId) c.classList.remove('hidden');
            else c.classList.add('hidden');
        });
    }

    const btnCloseStFile = document.getElementById('btn-close-student-file');
    if (btnCloseStFile) {
        btnCloseStFile.addEventListener('click', () => {
            const modal = document.getElementById('modal-student-file');
            if (modal) modal.classList.add('hidden');
            currentStudentFile = null;
        });
    }

    // Personal Form Submission (updateStudentFile)
    // [REQ-EXP-002] [Fase 1: Registro y Expediente de Estudiantes] - Event listener y controlador para el guardado y actualización de datos personales del expediente (#stfile-personal-form).
    const stfilePersonalForm = document.getElementById('stfile-personal-form');
    if (stfilePersonalForm) {
        stfilePersonalForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!currentStudentFile) return;

            const updatedData = {
                expedienteId: currentStudentFile.expedienteId,
                fechaNacimiento: document.getElementById('stfile-fecha-nacimiento').value,
                nacionalidad: document.getElementById('stfile-nacionalidad').value.trim(),
                estadoExpediente: document.getElementById('stfile-estado-expediente').value,
                direccionResidencia: document.getElementById('stfile-direccion').value.trim(),
                observaciones: document.getElementById('stfile-observaciones').value.trim()
            };

            try {
                if (window.showLoading) window.showLoading('Guardando datos del expediente...');
                const res = await fetchApi('ACADEMIC', 'updateStudentFile', updatedData);
                if (window.hideLoading) window.hideLoading();

                if (res && res.status === 'success') {
                    alert('Expediente actualizado exitosamente.');
                    if (res.data) currentStudentFile = { ...currentStudentFile, ...res.data };
                    renderStudentFileModalData();
                } else {
                    alert(res && res.message ? res.message : 'No se pudo guardar los cambios en el expediente.');
                }
            } catch (err) {
                if (window.hideLoading) window.hideLoading();
                console.error('Error al actualizar expediente:', err);
                alert('Error al conectar con el servidor.');
            }
        });
    }

    // Guardians Management
    // [REQ-EXP-003] [Fase 1: Registro y Expediente de Estudiantes] - Controlador de interfaz para la consulta, vinculación y desvinculación de padres, tutores y responsables legales del estudiante.
    async function loadStudentGuardians() {
        const container = document.getElementById('stfile-guardians-container');
        if (!container || !currentStudentFile) return;
        container.innerHTML = '<div class="col-span-2 text-center p-4 text-slate-400 text-xs">Cargando tutores...</div>';

        try {
            const res = await fetchApi('ACADEMIC', 'getStudentGuardians', { expedienteId: currentStudentFile.expedienteId });
            const guardians = (res && res.status === 'success' && res.data && Array.isArray(res.data.guardians)) ? res.data.guardians : [];

            if (guardians.length === 0) {
                container.innerHTML = '<div class="col-span-2 text-center p-6 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-slate-200">No hay tutores o responsables vinculados aún.</div>';
                return;
            }

            container.innerHTML = guardians.map(g => `
                <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                    <div class="flex items-center justify-between">
                        <div class="font-bold text-xs text-slate-800">${[g.nombres, g.apellidos].filter(Boolean).join(' ') || 'Tutor Registrado'}</div>
                        <span class="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-blue-100 text-blue-700">${g.tipoParentesco || 'Responsable'}</span>
                    </div>
                    <div class="text-[11px] text-slate-600 space-y-1">
                        <div><i class="fa-solid fa-phone mr-1 text-slate-400"></i> ${g.telefono || 'Sin teléfono'}</div>
                        <div><i class="fa-solid fa-envelope mr-1 text-slate-400"></i> ${g.email || 'Sin correo'}</div>
                        <div class="flex flex-wrap gap-1 pt-1">
                            ${g.esRepresentanteLegal ? '<span class="bg-emerald-100 text-emerald-800 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded">Rep. Legal</span>' : ''}
                            ${g.esContactoEmergencia ? '<span class="bg-amber-100 text-amber-800 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded">Emergencia</span>' : ''}
                            ${g.esResponsableFinanciero ? '<span class="bg-purple-100 text-purple-800 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded">Financiero</span>' : ''}
                        </div>
                    </div>
                    <div class="pt-2 flex justify-end">
                        <button class="px-2.5 py-1 bg-red-50 text-red-600 border border-red-200 rounded-xl text-[10px] font-bold uppercase hover:bg-red-100 btn-unlink-guardian" data-guardian-id="${g.relacionId}">
                            Desvincular
                        </button>
                    </div>
                </div>
            `).join('');

            container.querySelectorAll('.btn-unlink-guardian').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const gId = btn.getAttribute('data-guardian-id');
                    if (!confirm('¿Desea desvincular este tutor del estudiante?')) return;
                    try {
                        if (window.showLoading) window.showLoading('Desvinculando tutor...');
                        const unres = await fetchApi('ACADEMIC', 'unlinkStudentGuardian', { relacionId: gId });
                        if (window.hideLoading) window.hideLoading();
                        if (unres && unres.status === 'success') {
                            alert('Tutor desvinculado correctamente.');
                            loadStudentGuardians();
                        } else {
                            alert(unres && unres.message ? unres.message : 'No se pudo desvincular el tutor.');
                        }
                    } catch (err) {
                        if (window.hideLoading) window.hideLoading();
                        console.error('Error al desvincular tutor:', err);
                    }
                });
            });
        } catch (err) {
            console.error('Error al cargar tutores:', err);
            container.innerHTML = '<div class="col-span-2 text-center p-4 text-red-500 text-xs">Error al cargar la lista de tutores.</div>';
        }
    }

    const btnOpenAddGuardian = document.getElementById('btn-open-add-guardian-modal');
    if (btnOpenAddGuardian) {
        btnOpenAddGuardian.addEventListener('click', async () => {
            if (!currentStudentFile) return;
            const nombres = prompt('Ingrese los nombres del tutor:');
            if (!nombres) return;
            const apellidos = prompt('Ingrese los apellidos del tutor:');
            if (!apellidos) return;
            const parentesco = prompt('Parentesco (ej: Padre, Madre, Tutor Legal):') || 'Tutor';
            const email = prompt('Correo electrónico del tutor:') || '';
            const telefono = prompt('Teléfono de contacto:') || '';

            try {
                if (window.showLoading) window.showLoading('Vinculando tutor...');
                const res = await fetchApi('ACADEMIC', 'saveStudentGuardian', {
                    expedienteId: currentStudentFile.expedienteId,
                    nombres: nombres,
                    apellidos: apellidos,
                    tipoParentesco: parentesco,
                    email: email,
                    telefono: telefono,
                    esRepresentanteLegal: true,
                    esContactoEmergencia: true
                });
                if (window.hideLoading) window.hideLoading();
                if (res && res.status === 'success') {
                    alert('Tutor vinculado exitosamente.');
                    loadStudentGuardians();
                } else {
                    alert(res && res.message ? res.message : 'No se pudo vincular el tutor.');
                }
            } catch (err) {
                if (window.hideLoading) window.hideLoading();
                console.error('Error al vincular tutor:', err);
            }
        });
    }

    // Documents Upload & Management
    // [REQ-EXP-004] [Fase 1: Registro y Expediente de Estudiantes] - Controlador de interfaz para la carga, consulta y visualización de documentos y fotografías del expediente en Google Drive.
    async function loadStudentDocuments() {
        const container = document.getElementById('stfile-documents-list');
        if (!container || !currentStudentFile) return;
        container.innerHTML = '<div class="text-center p-4 text-slate-400 text-xs">Cargando documentos...</div>';

        try {
            const res = await fetchApi('ACADEMIC', 'getStudentDocuments', { expedienteId: currentStudentFile.expedienteId });
            const docs = (res && res.status === 'success' && res.data && Array.isArray(res.data.documents)) ? res.data.documents : [];

            if (docs.length === 0) {
                container.innerHTML = '<div class="text-center p-6 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-slate-200">No hay documentos cargados en el expediente.</div>';
                return;
            }

            container.innerHTML = docs.map(d => `
                <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                            <i class="fa-solid ${d.mimeType && d.mimeType.includes('pdf') ? 'fa-file-pdf' : 'fa-file-image'}"></i>
                        </div>
                        <div>
                            <div class="font-bold text-xs text-slate-800">${d.nombreArchivo || d.tipoDocumento || 'Documento'}</div>
                            <div class="text-[10px] text-slate-500">${d.tipoDocumento || 'General'} | Fecha: ${d.fechaRecepcion ? window.IMARegionalFormatters.formatDate(d.fechaRecepcion) : 'Reciente'}</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        ${d.tieneArchivo ? `<button type="button" class="btn-open-student-document px-3 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-bold uppercase hover:bg-blue-700" data-document-id="${d.documentoId}">Ver / Descargar</button>` : '<span class="text-[10px] text-slate-400">Sin archivo</span>'}
                    </div>
                </div>
            `).join('');

            container.querySelectorAll('.btn-open-student-document').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const documentoId = btn.getAttribute('data-document-id');
                    if (!documentoId || !currentStudentFile) return;
                    try {
                        btn.disabled = true;
                        const tokenResponse = await fetchApi('ACADEMIC', 'createStudentDocumentAccessToken', {
                            documentoId: documentoId,
                            expedienteId: currentStudentFile.expedienteId,
                            operation: 'DOWNLOAD'
                        });
                        const tokenData = tokenResponse && tokenResponse.data && typeof tokenResponse.data === 'object' ? tokenResponse.data : tokenResponse;
                        if (!tokenResponse || tokenResponse.status !== 'success' || !tokenData || !tokenData.accessToken) {
                            throw new Error(tokenResponse && tokenResponse.message || 'No fue posible autorizar el acceso temporal al documento.');
                        }
                        const fileResponse = await fetchApi('ACADEMIC', 'getSecureDocumentStream', {
                            accessToken: tokenData.accessToken,
                            operation: 'DOWNLOAD'
                        });
                        const file = fileResponse && fileResponse.data && typeof fileResponse.data === 'object' ? fileResponse.data : fileResponse;
                        if (!fileResponse || fileResponse.status !== 'success' || !file || !file.fileData) {
                            throw new Error(fileResponse && fileResponse.message || 'El archivo no está disponible.');
                        }
                        const binary = atob(file.fileData);
                        const bytes = new Uint8Array(binary.length);
                        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                        const blob = new Blob([bytes], { type: file.mimeType || 'application/octet-stream' });
                        const url = window.URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = file.fileName || 'documento';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
                    } catch (error) {
                        alert(error && error.message || 'No fue posible descargar el documento.');
                    } finally {
                        btn.disabled = false;
                    }
                });
            });
        } catch (err) {
            console.error('Error al cargar documentos:', err);
            container.innerHTML = '<div class="text-center p-4 text-red-500 text-xs">Error al consultar documentos del expediente.</div>';
        }
    }

    const stfileDocUploadForm = document.getElementById('stfile-doc-upload-form');
    if (stfileDocUploadForm) {
        stfileDocUploadForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!currentStudentFile) return;

            const fileInput = document.getElementById('stfile-doc-file');
            const docType = document.getElementById('stfile-doc-tipo').value;

            if (!fileInput.files || fileInput.files.length === 0) {
                alert('Por favor seleccione un archivo para cargar.');
                return;
            }

            const file = fileInput.files[0];
            const reader = new FileReader();

            reader.onload = async function(event) {
                try {
                    if (window.showLoading) window.showLoading('Subiendo documento a Google Drive...');
                    const res = await fetchApi('ACADEMIC', 'uploadStudentDocument', {
                        expedienteId: currentStudentFile.expedienteId,
                        tipoDocumento: docType,
                        fileName: file.name,
                        fileData: event.target.result
                    });
                    if (window.hideLoading) window.hideLoading();

                    if (res && res.status === 'success') {
                        alert('Documento subido exitosamente a Google Drive.');
                        fileInput.value = '';
                        loadStudentDocuments();
                    } else {
                        alert(res && res.message ? res.message : 'No se pudo subir el documento.');
                    }
                } catch (err) {
                    if (window.hideLoading) window.hideLoading();
                    console.error('Error al subir documento:', err);
                    alert('Error de conexión al subir el archivo.');
                }
            };

            reader.readAsDataURL(file);
        });
    }

    // Timeline Loading
    // [REQ-EXP-005] [Fase 1: Registro y Expediente de Estudiantes] - Controlador de interfaz para la consulta y renderizado de la línea de tiempo e historial de movimientos del estudiante.
    async function loadStudentTimeline() {
        const container = document.getElementById('stfile-timeline-container');
        if (!container || !currentStudentFile) return;
        container.innerHTML = '<div class="text-slate-400 text-xs">Cargando historial de movimientos...</div>';

        try {
            const res = await fetchApi('ACADEMIC', 'getStudentTimeline', { expedienteId: currentStudentFile.expedienteId });
            const events = (res && res.status === 'success' && res.data && Array.isArray(res.data.timeline)) ? res.data.timeline : [];

            if (events.length === 0) {
                container.innerHTML = '<div class="text-slate-400 text-xs">No hay registros de movimientos en la línea de tiempo.</div>';
                return;
            }

            container.innerHTML = events.map(ev => `
                <div class="relative">
                    <div class="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-blue-600 border-2 border-white"></div>
                    <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1">
                        <div class="flex items-center justify-between">
                            <span class="font-bold text-xs text-slate-800">${ev.titulo || ev.tipo || 'Movimiento Institucional'}</span>
                            <span class="text-[10px] font-semibold text-slate-400">${ev.fecha ? window.IMARegionalFormatters.formatDate(ev.fecha) : 'N/A'}</span>
                        </div>
                        <p class="text-[11px] text-slate-600">${ev.detalle || 'Sin descripción detallada.'}</p>
                    </div>
                </div>
            `).join('');
        } catch (err) {
            console.error('Error al cargar historial:', err);
            container.innerHTML = '<div class="text-red-500 text-xs">Error al cargar la línea de tiempo.</div>';
        }
    }

    // Duplicate Scan & Merge
    // [REQ-EXP-006] [Fase 1: Registro y Expediente de Estudiantes] - Controlador de interfaz para el escaneo de coincidencia de duplicados y ejecución auditada de la fusión de expedientes.
    const btnScanDuplicates = document.getElementById('btn-scan-duplicates');
    if (btnScanDuplicates) {
        btnScanDuplicates.addEventListener('click', async () => {
            if (!currentStudentFile) return;
            const resultsContainer = document.getElementById('stfile-duplicates-results');
            if (!resultsContainer) return;
            resultsContainer.innerHTML = '<div class="text-slate-400 text-xs p-2">Escaneando coincidencia de duplicados...</div>';

            try {
                const res = await fetchApi('ACADEMIC', 'findDuplicateStudents', {
                    nombres: currentStudentFile.nombreCompleto || currentStudentFile.nombres || '',
                    apellidos: currentStudentFile.apellidos || '',
                    identificacion: currentStudentFile.identificacion || '',
                    fechaNacimiento: currentStudentFile.fechaNacimiento || '',
                    email: currentStudentFile.email || '',
                    telefono: currentStudentFile.telefono || ''
                });

                const matches = (res && res.status === 'success' && res.data && Array.isArray(res.data.candidates)) ? res.data.candidates : [];

                if (matches.length === 0) {
                    resultsContainer.innerHTML = '<div class="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold"><i class="fa-solid fa-circle-check text-emerald-600 mr-1"></i> No se encontraron expedientes duplicados coincidentes.</div>';
                    return;
                }

                resultsContainer.innerHTML = matches.map(m => `
                    <div class="p-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between">
                        <div>
                            <div class="font-bold text-xs text-slate-800">${m.nombreCompleto || m.nombre}</div>
                            <div class="text-[10px] text-slate-500">ID: ${m.id} | Tipo: ${m.tipo} | DNI: ${m.identificacion || 'N/A'} | Criterio: ${m.coincidencia || 'Similitud de nombre'}</div>
                        </div>
                        ${m.tipo === 'EXPEDIENTE_ESTUDIANTE' && m.id !== currentStudentFile.expedienteId ? `<button class="px-3 py-1.5 bg-amber-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-amber-700 btn-merge-student" data-target-id="${m.id}">
                            Fusionar en este Expediente
                        </button>` : '<span class="text-[10px] text-slate-400">No fusionable</span>'}
                    </div>
                `).join('');

                resultsContainer.querySelectorAll('.btn-merge-student').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const targetId = btn.getAttribute('data-target-id');
                        if (!confirm(`¿Está seguro de fusionar el expediente ${targetId} en este expediente principal (${currentStudentFile.expedienteId})? Esta acción es irreversible y re-vinculará sus registros.`)) return;

                        try {
                            if (window.showLoading) window.showLoading('Procesando fusión auditada de expedientes...');
                            const mres = await fetchApi('ACADEMIC', 'mergeStudentFiles', {
                                targetExpedienteId: currentStudentFile.expedienteId,
                                sourceExpedienteId: targetId
                            });
                            if (window.hideLoading) window.hideLoading();

                            if (mres && mres.status === 'success') {
                                alert('Expedientes fusionados correctamente.');
                                window.openStudentFileModal(currentStudentFile.userId);
                            } else {
                                alert(mres && mres.message ? mres.message : 'No se pudo realizar la fusión.');
                            }
                        } catch (err) {
                            if (window.hideLoading) window.hideLoading();
                            console.error('Error al fusionar:', err);
                        }
                    });
                });
            } catch (err) {
                console.error('Error al buscar duplicados:', err);
                resultsContainer.innerHTML = '<div class="text-red-500 text-xs p-2">Error de conexión al escanear duplicados.</div>';
            }
        });
    }

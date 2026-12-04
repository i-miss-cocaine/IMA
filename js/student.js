// ---------------------------------------------------------------------------
// [T-UX-12] [Fase 3: Experiencia de Usuario y Navegación Unificada] - CONSOLIDACIÓN DE PANELES DE CONTROL POR ROL Y DEPARTAMENTO
// Consolida la visualización de indicadores clave, métricas resumidas y accesos prioritarios para el panel del estudiante, distinguiendo datos nulos de ceros.
// ---------------------------------------------------------------------------
window.consolidateStudentDashboardSummary = function(studentData) {
    if (!studentData) {
        return { totalTasks: 0, pendingTasks: 0, completedTasks: 0, gpaFormatted: "N/A" };
    }
    var total = Array.isArray(studentData.activities) ? studentData.activities.length : 0;
    var pending = Array.isArray(studentData.activities) ? studentData.activities.filter(function(a) { return !a.entregado; }).length : 0;
    var completed = total - pending;
    var gpa = typeof studentData.promedioGeneral === 'number' ? studentData.promedioGeneral.toFixed(1) + '%' : "N/A";

    return {
        totalTasks: total,
        pendingTasks: pending,
        completedTasks: completed,
        gpaFormatted: gpa
    };
};

document.addEventListener('DOMContentLoaded', function() {
    var isStudentDashboard = window.location.pathname.indexOf('student-dashboard') !== -1;
    var currentUser = JSON.parse(localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser'));
    if (isStudentDashboard && (!currentUser || (currentUser.rol !== 'Estudiante' && currentUser.rol !== 'Alumno'))) {
        window.location.href = 'login.html';
        return;
    }
    if (!isStudentDashboard && !currentUser) {
        // En páginas públicas no redirigir automáticamente si no hay sesión iniciada
        return;
    }

    var firstName = currentUser.nombre.split(' ')[0];
    var studentNameEl = document.getElementById('student-name');
    if (studentNameEl) studentNameEl.textContent = firstName;
    var tasksList = document.getElementById('tasks-list');
    var logoutButton = document.getElementById('logout-button');

    // --- Mi Perfil (Centralizado en ui-common.js) ---

    var PARCIAL_ORDER = {
        "IV parcial": 4,
        "III parcial": 3,
        "II parcial": 2,
        "I parcial": 1
    };
    var allActivitiesData = [];
    var academicHistory = []; // Tarea 4: Persistencia Histórica (v7.8.2)
    var isFetchingActivities = false; // Flag para evitar bucles infinitos (Revisión CORS/Red)

    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        });
    }

    // --- Elementos del Modal ---
    var submissionModal = document.getElementById('submission-modal');
    var modalTaskTitle = document.getElementById('modal-task-title');
    var submissionForm = document.getElementById('submission-form');
    var fileInput = document.getElementById('file-input');
    var cancelSubmissionBtn = document.getElementById('cancel-submission-btn');
    var filePreviewContainer = document.getElementById('file-preview-container');
    var fileInfoPreview = document.getElementById('file-info-preview');
    var uploadedFilesContainer = document.getElementById('uploaded-files-container');
    var uploadedFilesList = document.getElementById('uploaded-files-list');
    var confirmSubmissionBtn = document.getElementById('confirm-submission-btn');

    var currentTaskId = null;
    var currentTaskParcial = null;
    var currentTaskAsignatura = null;
    var uploadedFiles = []; // [{fileId, fileName, mimeType}]
    var currentFolderId = null;
    var activeUploads = 0;
    var isSubmitting = false; // Flag para evitar avisos tras entrega exitosa (Tarea 3)

    // Tarea 3 (Fase Diagnóstico): Renderizar encabezado de perfil inmediatamente
    function renderStudentHeader() {
        var profileHeader = document.getElementById('student-profile-header');
        if (!profileHeader || !currentUser) return;

        var waPhone = currentUser.telefono ? String(currentUser.telefono).replace(/\D/g, '') : '';
        var waLink = waPhone ? 'https://wa.me/504' + waPhone : '#';

        profileHeader.innerHTML = `
            <div class="card-ima bg-white border border-gray-100 p-6 rounded-[2.5rem] shadow-sm animate-fade-in-up">
                <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    <div class="flex items-center gap-6">
                        <div class="w-20 h-20 bg-blue-600 rounded-[1.8rem] flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-blue-200 relative transform hover:rotate-3 transition-transform">
                            ${currentUser.nombre.charAt(0)}
                            <div class="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 border-4 border-white rounded-full flex items-center justify-center text-white shadow-lg">
                                <i class="fas fa-check text-[10px]"></i>
                            </div>
                        </div>
                        <div>
                            <span class="inline-block px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[9px] font-black uppercase tracking-[0.2em] mb-2">Expediente Estudiantil</span>
                            <h2 class="text-2xl md:text-3xl font-black text-gray-900 leading-none tracking-tighter mb-2">${currentUser.nombre}</h2>
                            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                                <span class="flex items-center gap-2"><div class="w-1.5 h-1.5 bg-blue-600 rounded-full"></div> ${currentUser.grado} - ${currentUser.seccion}</span>
                                <span class="flex items-center gap-2"><div class="w-1.5 h-1.5 bg-purple-500 rounded-full"></div> LISTA #${currentUser.numeroLista || 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    <div class="flex flex-col sm:flex-row gap-4 lg:items-center">
                        <div class="space-y-2">
                            <div class="flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-2xl border border-gray-100">
                                <i class="fas fa-envelope text-blue-400 text-xs"></i>
                                <span class="text-[11px] font-bold text-gray-600 lowercase">${currentUser.email || 'N/A'}</span>
                            </div>
                            <div class="flex items-center justify-between gap-4 px-4 py-2 bg-gray-50 rounded-2xl border border-gray-100">
                                <div class="flex items-center gap-3">
                                    <i class="fas fa-phone text-green-500 text-xs"></i>
                                    <span class="text-[11px] font-bold text-gray-600">${currentUser.telefono || 'N/A'}</span>
                                </div>
                                ${waPhone ? `
                                    <a href="${waLink}" target="_blank" class="w-7 h-7 bg-green-500 text-white rounded-full flex items-center justify-center hover:bg-green-600 transition-all shadow-md shadow-green-100">
                                        <i class="fab fa-whatsapp text-sm"></i>
                                    </a>
                                ` : ''}
                            </div>
                        </div>
                        <div id="header-mini-stats" class="flex gap-4 pl-4 border-l border-gray-100 hidden lg:flex">
                            <!-- Mini-métricas -->
                        </div>
                    </div>
                    <div id="student-enrollment-badge" class="flex flex-col lg:items-end justify-center gap-2">
                        <!-- Estado de Matrícula y Control Financiero -->
                    </div>
                </div>
            </div>
        `;
        fetchAndRenderStudentEnrollment();
    }

    function fetchAndRenderStudentEnrollment() {
        if (!currentUser || !currentUser.userId) return;
        var badgeContainer = document.getElementById('student-enrollment-badge');
        if (!badgeContainer) return;

        fetchApi('ACADEMIC', 'getStudentEnrollmentHistory', { userId: currentUser.userId })
            .then(function(res) {
                if (res && res.status === 'success' && res.data) {
                    var matriculas = res.data.matriculas || [];
                    var cargos = res.data.cargos || [];
                    var activeMat = matriculas.find(function(m) { return m.estado === 'Activa'; }) || matriculas[0];

                    var estadoText = activeMat ? activeMat.estado : 'Matriculado';
                    var periodoText = activeMat ? activeMat.periodo : (new Date().getFullYear() + ' Lectivo');

                    var pendientes = cargos.filter(function(c) { return c.estado === 'Pendiente'; });
                    var totalPendiente = pendientes.reduce(function(sum, c) { return sum + (parseFloat(c.montoFinal) || 0); }, 0);

                    badgeContainer.innerHTML = `
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="px-3 py-1 text-xs font-bold rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                                <i class="fas fa-user-check mr-1"></i> Matrícula ${estadoText} (${periodoText})
                            </span>
                            ${totalPendiente > 0 ? `
                                <span class="px-3 py-1 text-xs font-bold rounded-full bg-amber-50 text-amber-600 border border-amber-100">
                                    <i class="fas fa-file-invoice-dollar mr-1"></i> Saldo: ${window.IMARegionalFormatters.formatCurrency(totalPendiente)}
                                </span>
                            ` : `
                                <span class="px-3 py-1 text-xs font-bold rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                                    <i class="fas fa-shield-alt mr-1"></i> Estado Financiero: Al día
                                </span>
                            `}
                        </div>
                    `;
                }
            })
            .catch(function(err) {
                console.warn("Información de matrícula diferida:", err);
            });
    }

    // Portal Familiar: Cargar estudiantes vinculados y aspirantes en admisión para tutores/padres
    window.familyLinkedStudents = [];
    window.familyApplicants = [];

    // [TAREA-F5-018] [Fase 5: Portal de Familias] - Extensión del selector multiestudiante con aislamiento total de contexto por estudiante
    function initFamilyStudentSwitcher() {
        var switcherContainer = document.getElementById('family-student-switcher-container');
        var switcherSelect = document.getElementById('family-student-switcher');
        if (!switcherContainer || !switcherSelect || !currentUser) return;

        Promise.all([
            fetchApi('USER', 'getGuardianStudents', { userId: currentUser.userId }).catch(function() { return { data: [] }; }),
            fetchApi('USER', 'getGuardianApplicants', { userId: currentUser.userId }).catch(function() { return { data: [] }; })
        ]).then(function(results) {
            var studRes = results[0];
            var appRes = results[1];

            var students = (studRes && studRes.status === 'success' && Array.isArray(studRes.data)) ? studRes.data : [];
            var applicants = (appRes && appRes.status === 'success' && Array.isArray(appRes.data)) ? appRes.data : [];

            window.familyLinkedStudents = students;
            window.familyApplicants = applicants;

            if (students.length > 0 || applicants.length > 0) {
                switcherContainer.classList.remove('hidden');

                var optionsHtml = '';
                if (students.length > 0) {
                    optionsHtml += '<optgroup label="🎓 Estudiantes Matriculados">';
                    students.forEach(function(st) {
                        var selected = (st.userId === currentUser.userId) ? 'selected' : '';
                        optionsHtml += '<option value="STU_' + st.userId + '" ' + selected + '>👦 ' + st.nombre + ' — ' + (st.grado || '') + ' ' + (st.seccion || '') + '</option>';
                    });
                    optionsHtml += '</optgroup>';
                }

                if (applicants.length > 0) {
                    optionsHtml += '<optgroup label="📝 Aspirantes en Admisión">';
                    applicants.forEach(function(ap) {
                        optionsHtml += '<option value="APP_' + ap.solicitudId + '">📝 ' + ap.nombresAspirante + ' ' + ap.apellidosAspirante + ' (' + ap.gradoSolicitado + ' - ' + ap.estadoSolicitud + ')</option>';
                    });
                    optionsHtml += '</optgroup>';
                }

                switcherSelect.innerHTML = optionsHtml;

                switcherSelect.onchange = function() {
                    var val = switcherSelect.value;
                    var summaryCont = document.getElementById('family-consolidated-summary-container');
                    var trackingCont = document.getElementById('family-applicant-tracking-container');
                    if (summaryCont) summaryCont.classList.add('hidden');

                    if (val.indexOf('APP_') === 0) {
                        var solId = val.replace('APP_', '');
                        if (trackingCont) {
                            trackingCont.classList.remove('hidden');
                            window.renderApplicantTrackingPanel(solId);
                        }
                    } else {
                        if (trackingCont) trackingCont.classList.add('hidden');
                        var selectedId = val.replace('STU_', '');
                        var selectedStudent = students.find(function(s) { return s.userId === selectedId; });
                        if (selectedStudent) {
                            currentUser = selectedStudent;
                            localStorage.setItem('currentUser', JSON.stringify(selectedStudent));

                            // Refresco integral de contexto sin filtración de datos entre estudiantes
                            renderStudentHeader();
                            fetchAllActivities();
                            fetchAndRenderFormativeEvaluations();
                            fetchAndRenderStudentAttendanceSummary();
                            fetchAndRenderStudentAdministrativeRequests();
                            fetchAndRenderStudentSchedule();
                            fetchAndRenderVirtualClassroom();
                            fetchAndRenderLearningProfile();
                            if (typeof loadStudentAcademicResults === 'function') loadStudentAcademicResults();
                        }
                    }
                };
            }
        }).catch(function(err) {
            console.warn("Familiar student switcher deferred:", err);
        });
    }

    // [TAREA-F5-012] Renderizado del panel de seguimiento de admisión para aspirantes en el Portal Familiar
    window.renderApplicantTrackingPanel = function(solicitudId) {
        var cont = document.getElementById('family-applicant-tracking-container');
        if (!cont) return;

        cont.innerHTML = '<div class="text-center py-6 text-slate-500 text-xs font-semibold"><i class="fas fa-circle-notch fa-spin mr-2"></i> Cargando seguimiento de solicitud ' + solicitudId + '...</div>';

        fetchApi('USER', 'getGuardianApplicants', {})
            .then(function(res) {
                var applicants = (res && res.status === 'success' && Array.isArray(res.data)) ? res.data : [];
                var req = applicants.find(function(a) { return String(a.solicitudId).trim() === String(solicitudId).trim(); });

                if (!req) {
                    // Fallback solo si este navegador conserva la capacidad privada emitida al crear la solicitud.
                    return window.getPublicAdmissionStatus(solicitudId).then(function(pubRes) {
                        if (pubRes && pubRes.status === 'success' && pubRes.found && pubRes.request) {
                            pubRes.request._publicCapabilityAccess = true;
                            return pubRes.request;
                        }
                        return null;
                    });
                }
                return req;
            })
            .then(function(req) {
                if (req) {
                    var applicantDisplayName = [req.nombresAspirante, req.apellidosAspirante].filter(Boolean).join(' ') || 'Aspirante';
                    var statusColors = {
                        "Recibida": "bg-blue-100 text-blue-800",
                        "En_Revision": "bg-yellow-100 text-yellow-800",
                        "Evaluacion": "bg-purple-100 text-purple-800",
                        "En_Espera": "bg-amber-100 text-amber-800",
                        "Admitida": "bg-green-100 text-green-800",
                        "Rechazada": "bg-red-100 text-red-800",
                        "Convertida": "bg-teal-100 text-teal-800"
                    };

                    var html = '' +
                        '<div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-indigo-100 pb-4">' +
                            '<div>' +
                                '<span class="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-1">Trámite de Admisión</span>' +
                                '<h3 class="text-xl font-black text-slate-900 uppercase tracking-tight">' + window.escapeHtml(applicantDisplayName) + '</h3>' +
                                '<p class="text-xs font-bold text-slate-400 uppercase tracking-widest">Código: ' + req.solicitudId + ' | Grado: ' + req.gradoSolicitado + ' (' + req.anolectivo + ')</p>' +
                            '</div>' +
                            '<div>' +
                                '<span class="px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ' + (statusColors[req.estadoSolicitud] || 'bg-gray-100 text-gray-800') + '">' +
                                    req.estadoSolicitud +
                                '</span>' +
                            '</div>' +
                        '</div>' +

                        '<!-- Línea de tiempo visual -->' +
                        '<div class="py-4">' +
                            '<h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Línea de Tiempo del Proceso</h4>' +
                            '<div class="grid grid-cols-2 md:grid-cols-5 gap-2 text-center text-[10px] font-bold">' +
                                '<div class="p-2 rounded-xl border ' + (['Recibida','En_Revision','Evaluacion','En_Espera','Admitida','Convertida'].indexOf(req.estadoSolicitud) !== -1 ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-400') + '">1. Recibida</div>' +
                                '<div class="p-2 rounded-xl border ' + (['En_Revision','Evaluacion','En_Espera','Admitida','Convertida'].indexOf(req.estadoSolicitud) !== -1 ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-400') + '">2. En Revisión</div>' +
                                '<div class="p-2 rounded-xl border ' + (['Evaluacion','En_Espera','Admitida','Convertida'].indexOf(req.estadoSolicitud) !== -1 ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-400') + '">3. Evaluación</div>' +
                                '<div class="p-2 rounded-xl border ' + (['Admitida','Convertida'].indexOf(req.estadoSolicitud) !== -1 ? 'bg-green-600 text-white border-green-600' : (req.estadoSolicitud === 'En_Espera' ? 'bg-amber-500 text-white' : 'bg-slate-50 text-slate-400')) + '">4. Decisión</div>' +
                                '<div class="p-2 rounded-xl border ' + (req.estadoSolicitud === 'Convertida' ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 text-slate-400') + '">5. Matrícula</div>' +
                            '</div>' +
                        '</div>' +

                        (req.observaciones ? '<div class="p-3 bg-indigo-50/50 rounded-xl text-xs text-indigo-900 border border-indigo-100 mb-4"><strong>Observaciones de Admisión:</strong> ' + window.escapeHtml(req.observaciones) + '</div>' : '') +

                        (req._publicCapabilityAccess ? '' :
                        '<!-- [TAREA-F5-013] Estado Financiero y Cobros de Admisión -->' +
                        '<div id="family-applicant-financial-container" class="mt-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">' +
                            '<h4 class="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-2">' +
                                '<i class="fas fa-file-invoice-dollar text-emerald-600"></i> Estado Financiero del Trámite de Admisión' +
                            '</h4>' +
                            '<div id="applicant-financial-status-content" class="text-xs text-slate-600">' +
                                '<p class="text-slate-400"><i class="fas fa-circle-notch fa-spin mr-1"></i> Consultando estado de cobros de admisión...</p>' +
                            '</div>' +
                        '</div>');

                    cont.innerHTML = html;
                    if (!req._publicCapabilityAccess) window.loadApplicantFinancialStatus(solicitudId);
                } else {
                    cont.innerHTML = '<p class="text-red-500 text-xs">No se encontró la solicitud de admisión especificada.</p>';
                }
            })
            .catch(function(err) {
                cont.innerHTML = '<p class="text-red-500 text-xs">Error de carga: ' + err.message + '</p>';
            });
    };

    // [TAREA-F5-013] [Fase 5: Portal de Familias] - Carga y despliegue del estado financiero del aspirante en admisión
    window.loadApplicantFinancialStatus = function(solicitudId) {
        var finCont = document.getElementById('applicant-financial-status-content');
        if (!finCont) return;

        fetchApi('ACCOUNTING', 'getAdmissionFinancialStatus', { solicitudId: solicitudId })
            .then(function(res) {
                if (res && res.status === 'success') {
                    var statusBadge = res.esSolvente ?
                        '<span class="px-2.5 py-1 bg-green-100 text-green-800 rounded-full font-bold text-[10px]">SOLVENTE / PAGADO</span>' :
                        '<span class="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-[10px]">PENDIENTE (' + window.IMARegionalFormatters.formatCurrency(res.montoPendiente) + ')</span>';

                    var html = '' +
                        '<div class="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">' +
                            '<span>Saldo Pendiente de Admisión:</span>' +
                            statusBadge +
                        '</div>';

                    if (Array.isArray(res.cargos) && res.cargos.length > 0) {
                        html += '<div class="space-y-2">';
                        res.cargos.forEach(function(c) {
                            html += '' +
                                '<div class="p-2 bg-white rounded-xl border border-slate-100 flex justify-between items-center">' +
                                    '<div>' +
                                        '<p class="font-bold text-slate-800 text-[11px]">' + window.escapeHtml(c.concepto) + '</p>' +
                                        '<p class="text-[10px] text-slate-400">Cargo ID: ' + c.cargoId + '</p>' +
                                    '</div>' +
                                    '<div class="text-right">' +
                                        '<p class="font-bold text-slate-900 text-xs">' + window.IMARegionalFormatters.formatCurrency(c.montoFinal) + '</p>' +
                                        '<span class="text-[9px] font-bold uppercase ' + (c.estado === 'Pagado' ? 'text-green-600' : 'text-amber-600') + '">' + c.estado + '</span>' +
                                    '</div>' +
                                '</div>';
                        });
                        html += '</div>';
                    } else {
                        html += '<p class="text-slate-400 italic text-[11px]">No hay cargos configurados aún para esta solicitud de admisión.</p>';
                    }

                    finCont.innerHTML = html;
                } else {
                    finCont.innerHTML = '<p class="text-red-500 text-xs">No fue posible consultar el estado financiero de la admisión.</p>';
                }
            })
            .catch(function(err) {
                finCont.innerHTML = '<p class="text-red-500 text-xs">Error de consulta financiera: ' + err.message + '</p>';
            });
    };

    window.toggleFamilyConsolidatedSummary = function() {
        var cont = document.getElementById('family-consolidated-summary-container');
        if (!cont) return;
        if (cont.classList.contains('hidden')) {
            cont.classList.remove('hidden');
            window.renderFamilyConsolidatedSummary();
        } else {
            cont.classList.add('hidden');
        }
    };

    // [TAREA-F5-018] [Fase 5: Portal de Familias] - Resumen Consolidado Familiar con distinción visual de Permiso Financiero y Solvencia L 0.00
    window.renderFamilyConsolidatedSummary = function() {
        var cont = document.getElementById('family-consolidated-summary-container');
        if (!cont || !currentUser) return;

        cont.innerHTML = '<div class="text-center py-6 text-slate-500 text-xs font-semibold"><i class="fas fa-circle-notch fa-spin mr-2"></i> Cargando Resumen Consolidado Familiar...</div>';

        fetchApi('USER', 'getFamilyConsolidatedSummary', { userIdResponsable: currentUser.userId || currentUser.id })
            .then(function(res) {
                if (res && res.status === 'success' && res.data) {
                    var d = res.data;
                    var html = '' +
                        '<div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-4">' +
                            '<div>' +
                                '<span class="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-1">Vista Consolidada</span>' +
                                '<h3 class="text-xl font-black text-slate-900 uppercase tracking-tight">Resumen General de la Familia</h3>' +
                                '<p class="text-xs font-bold text-slate-400 uppercase tracking-widest">Información agregada de sus ' + d.totalEstudiantes + ' estudiante(s) vinculado(s)</p>' +
                            '</div>' +
                            '<div class="flex items-center gap-2">' +
                                '<button onclick="window.openJointPaymentModal()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center gap-1.5">' +
                                    '<i class="fas fa-file-invoice-dollar"></i> Pago Conjunto Multihijo' +
                                '</button>' +
                                '<button onclick="window.openFamilyScholarshipModal()" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center gap-1.5">' +
                                    '<i class="fas fa-award"></i> Solicitud de Becas' +
                                '</button>' +
                            '</div>' +
                        '</div>' +

                        '<!-- Tarjetas de Métricas Familiares -->' +
                        '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' +
                            '<div class="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">' +
                                '<p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hijos Vinculados</p>' +
                                '<p class="text-2xl font-black text-slate-900 tracking-tight">' + d.totalEstudiantes + ' <span class="text-xs text-slate-500 font-bold">Estudiantes</span></p>' +
                            '</div>' +
                            '<div class="p-5 bg-amber-50 rounded-2xl border border-amber-100 space-y-1">' +
                                '<p class="text-[10px] font-black text-amber-600 uppercase tracking-widest">Saldo Familiar Consolidado</p>' +
                                '<p class="text-2xl font-black text-amber-900 tracking-tight">' + window.IMARegionalFormatters.formatCurrency(d.totalCargosPendientes) + '</p>' +
                            '</div>' +
                            '<div class="p-5 bg-blue-50 rounded-2xl border border-blue-100 space-y-1">' +
                                '<p class="text-[10px] font-black text-blue-600 uppercase tracking-widest">Pagos en Revisión</p>' +
                                '<p class="text-2xl font-black text-blue-900 tracking-tight">' + window.IMARegionalFormatters.formatCurrency(d.totalPagosRevision) + '</p>' +
                            '</div>' +
                        '</div>' +

                        '<!-- Tarjetas Individuales por Estudiante -->' +
                        '<div class="space-y-3">' +
                            '<h4 class="text-xs font-black text-slate-700 uppercase tracking-wider">Desglose Individual de Hijos</h4>' +
                            '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
                                (d.estudiantes || []).map(function(st) {
                                    var saldoBadge = '';
                                    if (st.tienePermisoFinanciero === false) {
                                        saldoBadge = '<span class="text-amber-600 font-bold text-[10px]"><i class="fas fa-lock mr-1"></i>Restringido (Sin Permiso Financiero)</span>';
                                    } else if (st.esSolvente) {
                                        saldoBadge = '<span class="text-emerald-600 font-black text-[11px]"><i class="fas fa-check-circle mr-1"></i>' + window.IMARegionalFormatters.formatCurrency(0) + ' (Solvente)</span>';
                                    } else {
                                        saldoBadge = '<strong class="text-amber-700 font-black text-xs">' + window.IMARegionalFormatters.formatCurrency(st.saldoPendiente) + '</strong>';
                                    }

                                    var pagosRevBadge = (st.tienePermisoFinanciero === false) ?
                                        '<span class="text-slate-400 text-[10px]">Restringido</span>' :
                                        '<strong class="text-blue-600 font-black">' + window.IMARegionalFormatters.formatCurrency(st.pagosEnRevision) + '</strong>';

                                    return '' +
                                        '<div class="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3 relative hover:border-indigo-300 transition-all">' +
                                            '<div class="flex items-center justify-between gap-3">' +
                                                '<div class="flex items-center gap-3">' +
                                                    '<div class="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-black text-sm">' +
                                                        (st.nombre ? st.nombre.charAt(0) : 'E') +
                                                    '</div>' +
                                                    '<div>' +
                                                        '<h5 class="text-xs font-black text-slate-900 uppercase tracking-tight">' + st.nombre + '</h5>' +
                                                        '<p class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">' + (st.grado || '') + ' ' + (st.seccion || '') + ' • Matrícula: <span class="text-emerald-600 font-black">' + st.estadoMatricula + '</span></p>' +
                                                    '</div>' +
                                                '</div>' +
                                                '<button onclick="window.selectStudentFromSummary(\'' + st.userId + '\')" class="px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 text-indigo-700 font-bold text-[10px] rounded-lg uppercase tracking-wider transition-all">' +
                                                    'Ver Expediente' +
                                                '</button>' +
                                            '</div>' +
                                            '<div class="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 font-semibold">' +
                                                '<span class="text-slate-600">Saldo Pendiente: ' + saldoBadge + '</span>' +
                                                '<span class="text-slate-600">En revisión: ' + pagosRevBadge + '</span>' +
                                            '</div>' +
                                        '</div>';
                                }).join('') +
                            '</div>' +
                        '</div>';

                    cont.innerHTML = html;
                } else {
                    cont.innerHTML = '<div class="text-center py-6 text-slate-400 text-xs font-semibold">No se encontraron estudiantes vinculados para generar el resumen consolidado.</div>';
                }
            })
            .catch(function(err) {
                cont.innerHTML = '<div class="text-center py-6 text-rose-500 text-xs font-semibold"><i class="fas fa-exclamation-triangle text-rose-500 mr-1"></i> Error al cargar el resumen familiar: ' + window.escapeHtml(err.message) + '</div>';
            });
    };

    window.selectStudentFromSummary = function(studentId) {
        var switcherSelect = document.getElementById('family-student-switcher');
        if (switcherSelect) {
            switcherSelect.value = studentId;
            switcherSelect.dispatchEvent(new Event('change'));
        }
    };

    window.openJointPaymentModal = function() {
        var modalId = 'modal-joint-payment';
        var modal = document.getElementById(modalId);
        if (!modal) {
            modal = document.createElement('div');
            modal.id = modalId;
            modal.className = 'fixed inset-0 z-[9995] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto';

            var studentsList = window.familyLinkedStudents || [];
            var studentsInputsHtml = studentsList.map(function(s, idx) {
                return '' +
                    '<div class="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">' +
                        '<div class="flex items-center justify-between">' +
                            '<span class="text-xs font-black text-slate-800 uppercase tracking-tight">👦 ' + s.nombre + ' (' + (s.grado || '') + ' ' + (s.seccion || '') + ')</span>' +
                            '<span class="text-[10px] font-bold text-slate-400 uppercase">Monto a aplicar</span>' +
                        '</div>' +
                        '<input type="number" step="0.01" id="joint-amount-' + s.userId + '" data-student-id="' + s.userId + '" data-student-name="' + s.nombre + '" class="joint-distribution-input w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="0.00" oninput="window.calcJointPaymentTotal()">' +
                    '</div>';
            }).join('');

            modal.innerHTML = '' +
                '<div class="bg-white rounded-[2rem] border border-slate-100 shadow-2xl max-w-xl w-full p-6 md:p-8 space-y-6 relative animate-fade-in">' +
                    '<div class="flex items-center justify-between border-b border-slate-100 pb-4">' +
                        '<div>' +
                            '<span class="inline-block px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-1">Pago Conjunto Multihijo</span>' +
                            '<h3 class="text-lg font-black text-slate-900 uppercase tracking-tight">Registrar Pago para Varios Estudiantes</h3>' +
                        '</div>' +
                        '<button onclick="document.getElementById(\'' + modalId + '\').classList.add(\'hidden\')" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold text-sm transition-all">' +
                            '<i class="fas fa-times"></i>' +
                        '</button>' +
                    '</div>' +
                    '<div class="space-y-4 text-xs">' +
                        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
                            '<div>' +
                                '<label class="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Monto Total del Depósito (${window.IMARegionalFormatters.getSettings().currency})</label>' +
                                '<input type="number" step="0.01" id="joint-total-amount" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:bg-white" placeholder="0.00" oninput="window.calcJointPaymentTotal()">' +
                            '</div>' +
                            '<div>' +
                                '<label class="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Número de Referencia / Comprobante</label>' +
                                '<input type="text" id="joint-ref-number" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:bg-white" placeholder="Ej. REF-8899221">' +
                            '</div>' +
                        '</div>' +
                        '<div>' +
                            '<label class="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Archivo del Comprobante (PDF / JPG / PNG / WEBP)</label>' +
                            '<input type="file" id="joint-doc-file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:bg-white">' +
                            '<p class="text-[10px] text-slate-400 mt-1">Máximo 10 MB. El archivo se almacenará de forma privada.</p>' +
                        '</div>' +
                        '<div>' +
                            '<label class="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Distribución del Pago entre Estudiantes</label>' +
                            '<div class="space-y-2 max-h-48 overflow-y-auto p-1">' +
                                (studentsInputsHtml || '<p class="text-slate-400 italic">No hay estudiantes vinculados.</p>') +
                            '</div>' +
                        '</div>' +
                        '<div class="p-3 bg-indigo-50 rounded-xl border border-indigo-100 flex items-center justify-between text-indigo-900 font-bold">' +
                            '<span>Total Distribuido:</span>' +
                            '<span id="joint-sum-display">${window.IMARegionalFormatters.formatCurrency(0)}</span>' +
                        '</div>' +
                    '</div>' +
                    '<div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">' +
                        '<button onclick="document.getElementById(\'' + modalId + '\').classList.add(\'hidden\')" class="px-4 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider hover:bg-slate-100 rounded-xl transition-all">' +
                            'Cancelar' +
                        '</button>' +
                        '<button onclick="window.submitJointFamilyPaymentForm()" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-1.5">' +
                            '<i class="fas fa-paper-plane"></i> Enviar Pago a Revisión' +
                        '</button>' +
                    '</div>' +
                '</div>';
            document.body.appendChild(modal);
        } else {
            modal.classList.remove('hidden');
        }
    };

    window.calcJointPaymentTotal = function() {
        var inputs = document.querySelectorAll('.joint-distribution-input');
        var sum = 0;
        inputs.forEach(function(inp) {
            sum += parseFloat(inp.value) || 0;
        });
        var display = document.getElementById('joint-sum-display');
        if (display) display.textContent = window.IMARegionalFormatters.formatCurrency(sum);
    };

    window.submitJointFamilyPaymentForm = function() {
        var totalInp=document.getElementById('joint-total-amount');
        var refInp=document.getElementById('joint-ref-number');
        var fileInp=document.getElementById('joint-doc-file');
        var selectedFile=fileInp&&fileInp.files&&fileInp.files[0]?fileInp.files[0]:null;
        var montoTotal=parseFloat(totalInp?totalInp.value:0)||0;
        var refNum=refInp?refInp.value.trim():'';
        if(montoTotal<=0){alert('Ingrese un monto total válido para el pago.');return;}
        if(selectedFile&&selectedFile.size>10*1024*1024){alert('El comprobante supera el límite de 10 MB.');return;}
        var inputs=document.querySelectorAll('.joint-distribution-input'),distribuciones=[],suma=0;
        inputs.forEach(function(inp){
          var val=parseFloat(inp.value)||0;
          if(val>0){distribuciones.push({estudianteId:inp.getAttribute('data-student-id'),
            concepto:'Colegiatura / Servicios - '+inp.getAttribute('data-student-name'),montoAplicado:val});suma+=val;}
        });
        if(!distribuciones.length){alert('Debe asignar el monto distribuido al menos a un estudiante.');return;}
        if(Math.abs(suma-montoTotal)>0.01){alert('La suma de las distribuciones ('+window.IMARegionalFormatters.formatCurrency(suma)+') debe coincidir exactamente con el monto total declarado ('+window.IMARegionalFormatters.formatCurrency(montoTotal)+').');return;}
        var attachmentPromise=selectedFile?new Promise(function(resolve,reject){
          var reader=new FileReader();
          reader.onload=function(){if(!reader.result)return reject(new Error('No se pudo leer el comprobante.'));
            resolve({fileData:String(reader.result),fileName:selectedFile.name});};
          reader.onerror=function(){reject(new Error('Error de lectura del comprobante.'));};
          reader.readAsDataURL(selectedFile);
        }):Promise.resolve({fileData:'',fileName:''});
        attachmentPromise.then(function(attachment){
          return fetchApi('USER','submitJointFamilyPayment',{
            userIdResponsable:currentUser.userId||currentUser.id,montoTotal:montoTotal,numeroReferencia:refNum,
            fileData:attachment.fileData,fileName:attachment.fileName,distribuciones:distribuciones
          });
        }).then(function(res){
          if(res&&res.status==='success'){
            alert('¡Pago conjunto multihijo enviado exitosamente!\\n\\nID: '+res.pagoId);
            var modal=document.getElementById('modal-joint-payment');if(modal)modal.classList.add('hidden');
            window.renderFamilyConsolidatedSummary();
          }else{alert('Error al registrar pago conjunto: '+(res?res.message:'Error desconocido'));}
        }).catch(function(err){alert('Fallo de red: '+err.message);});
    };window.openFamilyScholarshipModal = function() {
        var modalId = 'modal-family-scholarship';
        var modal = document.getElementById(modalId);
        if (!modal) {
            modal = document.createElement('div');
            modal.id = modalId;
            modal.className = 'fixed inset-0 z-[9995] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto';

            modal.innerHTML = '' +
                '<div class="bg-white rounded-[2rem] border border-slate-100 shadow-2xl max-w-lg w-full p-6 md:p-8 space-y-6 relative animate-fade-in">' +
                    '<div class="flex items-center justify-between border-b border-slate-100 pb-4">' +
                        '<div>' +
                            '<span class="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest mb-1">Becas y Descuentos</span>' +
                            '<h3 class="text-lg font-black text-slate-900 uppercase tracking-tight">Solicitar Beneficio Familiar</h3>' +
                        '</div>' +
                        '<button onclick="document.getElementById(\'' + modalId + '\').classList.add(\'hidden\')" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center font-bold text-sm transition-all">' +
                            '<i class="fas fa-times"></i>' +
                        '</button>' +
                    '</div>' +
                    '<div class="space-y-4 text-xs">' +
                        '<div>' +
                            '<label class="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Tipo de Beneficio</label>' +
                            '<select id="scholarship-type" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:bg-white">' +
                                '<option value="Descuento Familiar (2+ Hijos)">Descuento Familiar (2+ Hijos)</option>' +
                                '<option value="Beca Académica por Excelencia">Beca Académica por Excelencia</option>' +
                                '<option value="Beca Social / Estudio Socioeconómico">Beca Social / Estudio Socioeconómico</option>' +
                                '<option value="Descuento por Pago Anticipado">Descuento por Pago Anticipado</option>' +
                            '</select>' +
                        '</div>' +
                        '<div>' +
                            '<label class="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Alcance del Beneficio</label>' +
                            '<select id="scholarship-scope" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:bg-white">' +
                                '<option value="Familiar">Familiar (Aplica a todos los estudiantes vinculados)</option>' +
                                '<option value="Individual">Individual (Estudiante específico)</option>' +
                            '</select>' +
                        '</div>' +
                        '<div>' +
                            '<label class="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Explicación / Justificación de la Solicitud</label>' +
                            '<textarea id="scholarship-reason" rows="3" class="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:bg-white" placeholder="Describa los motivos de la solicitud..."></textarea>' +
                        '</div>' +
                    '</div>' +
                    '<div class="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">' +
                        '<button onclick="document.getElementById(\'' + modalId + '\').classList.add(\'hidden\')" class="px-4 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider hover:bg-slate-100 rounded-xl transition-all">' +
                            'Cancelar' +
                        '</button>' +
                        '<button onclick="window.submitFamilyScholarshipForm()" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center gap-1.5">' +
                            '<i class="fas fa-paper-plane"></i> Enviar Solicitud' +
                        '</button>' +
                    '</div>' +
                '</div>';
            document.body.appendChild(modal);
        } else {
            modal.classList.remove('hidden');
        }
    };

    window.submitFamilyScholarshipForm = function() {
        var typeSel = document.getElementById('scholarship-type');
        var scopeSel = document.getElementById('scholarship-scope');
        var reasonArea = document.getElementById('scholarship-reason');

        var tipo = typeSel ? typeSel.value : '';
        var alcance = scopeSel ? scopeSel.value : 'Familiar';
        var motivo = reasonArea ? reasonArea.value.trim() : '';

        if (!motivo || motivo.length < 15) {
            alert('Por favor ingrese una explicación detallada (mínimo 15 caracteres).');
            return;
        }

        fetchApi('USER', 'submitFamilyScholarshipApplication', {
            userIdResponsable: currentUser.userId || currentUser.id,
            tipoBeneficio: tipo,
            alcance: alcance,
            motivo: motivo
        }).then(function(res) {
            if (res && res.status === 'success') {
                alert('¡Solicitud de beneficio familiar enviada exitosamente!\n\nID Solicitud: ' + res.solicitudId);
                var modal = document.getElementById('modal-family-scholarship');
                if (modal) modal.classList.add('hidden');
                if (reasonArea) reasonArea.value = '';
            } else {
                alert('Error enviando solicitud: ' + (res ? res.message : 'Error desconocido'));
            }
        }).catch(function(err) {
            alert('Fallo de red: ' + err.message);
        });
    };

    renderStudentHeader();
    initFamilyStudentSwitcher();
    fetchAndRenderFormativeEvaluations();
    fetchAndRenderStudentAttendanceSummary();
    fetchAndRenderStudentAdministrativeRequests();
    fetchAndRenderStudentSchedule();
    fetchAndRenderVirtualClassroom();

    document.getElementById('btn-refresh-student-schedule')?.addEventListener('click', function() {
        fetchAndRenderStudentSchedule();
    });

    document.getElementById('btn-refresh-virtual-classroom')?.addEventListener('click', function() {
        fetchAndRenderVirtualClassroom();
    });

    function fetchAndRenderVirtualClassroom(subjectFilter) {
        var postsContainer = document.getElementById('classroom-posts-container');
        var materialsContainer = document.getElementById('classroom-materials-container');
        if (!postsContainer || !materialsContainer || !currentUser) return;

        postsContainer.innerHTML = '<div class="text-center py-6 text-gray-400 italic text-xs"><i class="fas fa-spinner fa-spin mr-1"></i>Cargando anuncios...</div>';
        materialsContainer.innerHTML = '<div class="text-center py-6 text-gray-400 italic text-xs"><i class="fas fa-spinner fa-spin mr-1"></i>Cargando materiales...</div>';

        // 1. Cargar Anuncios
        fetchApi('TASK', 'getPosts', {
            grado: currentUser.grado,
            seccion: currentUser.seccion,
            asignatura: subjectFilter || null
        }).then(function(res) {
            if (res && res.status === 'success' && Array.isArray(res.data)) {
                var posts = res.data;
                if (posts.length === 0) {
                    postsContainer.innerHTML = '<div class="p-4 rounded-2xl bg-gray-50 text-center text-gray-400 text-xs italic">No hay anuncios publicados en esta clase.</div>';
                    return;
                }
                postsContainer.innerHTML = posts.map(function(p) {
                    return `
                        <div class="p-4 rounded-2xl bg-indigo-50/40 border border-indigo-100/60 shadow-sm hover:border-indigo-200 transition-all">
                            <div class="flex items-center justify-between mb-2">
                                <span class="px-2.5 py-0.5 bg-indigo-100 text-indigo-700 text-[9px] font-bold uppercase rounded-full">${p.categoria}</span>
                                <span class="text-[9px] text-gray-400 font-bold">${p.fechaPublicacion ? window.IMARegionalFormatters.formatDate(p.fechaPublicacion) : 'Reciente'}</span>
                            </div>
                            <h5 class="text-xs font-bold text-gray-900 mb-1 uppercase tracking-tight">${p.titulo}</h5>
                            <p class="text-xs text-gray-600 leading-relaxed mb-2">${p.contenido}</p>
                            ${Array.isArray(p.adjuntos) && p.adjuntos.length > 0 ? `
                                <div class="mt-2 pt-2 border-t border-indigo-100/50 flex flex-wrap gap-2">
                                    ${p.adjuntos.map(function(att) {
                                        return `<a href="${att.url || '#'}" target="_blank" class="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-1"><i class="fas fa-paperclip"></i> ${att.nombre || 'Adjunto'}</a>`;
                                    }).join('')}
                                </div>
                            ` : ''}
                        </div>
                    `;
                }).join('');
            } else {
                postsContainer.innerHTML = '<div class="p-4 text-center text-gray-400 text-xs italic">No hay publicaciones disponibles.</div>';
            }
        }).catch(function() {
            postsContainer.innerHTML = '<div class="p-4 text-center text-gray-400 text-xs italic">No hay publicaciones disponibles.</div>';
        });

        // 2. Cargar Materiales Educativos y Guías
        fetchApi('TASK', 'getStudyMaterials', {
            grado: currentUser.grado,
            parcial: window.GLOBAL_SCOPE ? window.GLOBAL_SCOPE.ParcialActual : null,
            asignatura: subjectFilter || null
        }).then(function(res) {
            if (res && res.status === 'success' && Array.isArray(res.data)) {
                var materials = res.data;
                if (materials.length === 0) {
                    materialsContainer.innerHTML = '<div class="p-4 rounded-2xl bg-gray-50 text-center text-gray-400 text-xs italic">No hay materiales educativos publicados.</div>';
                    return;
                }
                materialsContainer.innerHTML = materials.map(function(m) {
                    return `
                        <div class="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100/60 shadow-sm flex items-center justify-between gap-4 hover:border-emerald-200 transition-all">
                            <div class="truncate">
                                <div class="flex items-center gap-2 mb-1">
                                    <span class="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[8px] font-black uppercase rounded">${m.tipoRecurso}</span>
                                    <span class="text-[9px] font-bold text-gray-400 uppercase">${m.parcial || 'General'}</span>
                                </div>
                                <h5 class="text-xs font-bold text-gray-900 truncate uppercase tracking-tight">${m.titulo}</h5>
                                <p class="text-[10px] text-gray-500 truncate">${m.descripcion || 'Recurso educativo oficial'}</p>
                            </div>
                            <a href="${m.archivoUrl}" target="_blank" class="px-3 py-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 shadow-sm flex-shrink-0">
                                <i class="fas fa-download"></i> Abrir
                            </a>
                        </div>
                    `;
                }).join('');
            } else {
                materialsContainer.innerHTML = '<div class="p-4 text-center text-gray-400 text-xs italic">Sin materiales en esta sección.</div>';
            }
        }).catch(function() {
            materialsContainer.innerHTML = '<div class="p-4 text-center text-gray-400 text-xs italic">Sin materiales en esta sección.</div>';
        });
    }

    // [TAREA-F7-IMP-24] [Fase 7: Planificación Académica, Horarios y Recursos] - Personalización de vista de calendario estudiantil, filtros por categoría de evento y leyenda cromática
    window.filterStudentCalendarByCategory = function(categoria, isChecked) {
        let prefs = {};
        try {
            prefs = JSON.parse(localStorage.getItem('student_cal_view_prefs') || '{}');
        } catch (e) {
            prefs = {};
        }

        prefs[categoria] = Boolean(isChecked);
        localStorage.setItem('student_cal_view_prefs', JSON.stringify(prefs));

        const elements = document.querySelectorAll(`[data-category="${categoria}"]`);
        elements.forEach(el => {
            if (isChecked) {
                el.classList.remove('hidden');
            } else {
                el.classList.add('hidden');
            }
        });
    };

    window.resetStudentCalendarPreferences = function() {
        localStorage.removeItem('student_cal_view_prefs');
        const checkboxes = document.querySelectorAll('.student-cal-cat-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = true;
            window.filterStudentCalendarByCategory(cb.value, true);
        });
    };

    // [TAREA-F7-IMP-23] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador de impresión e exportación de horario del estudiante
    window.openStudentPrintScheduleModal = function() {
        const modal = document.getElementById('modal-student-print-schedule');
        if (modal) modal.classList.remove('hidden');
    };

    window.executeStudentPrintSchedule = function() {
        window.print();
    };

    // [TAREA-F7-IMP-11] [Fase 7: Planificación Académica, Horarios y Recursos] - Sincronización coherente de horarios en el Portal Familiar con frescura de datos y actualización bajo demanda.
    window.fetchAndRenderStudentSchedule = function fetchAndRenderStudentSchedule() {
        var container = document.getElementById('student-schedule-container');
        if (!container || !currentUser || !currentUser.userId) return;

        container.innerHTML = '<div class="col-span-5 text-center py-8 text-gray-400 font-bold text-xs uppercase tracking-widest animate-pulse"><i class="fas fa-spinner fa-spin mr-2"></i>Cargando horario semanal...</div>';

        fetchApi('ACADEMIC', 'getStudentSchedule', {
            userId: currentUser.userId,
            grado: currentUser.grado,
            seccion: currentUser.seccion,
            bypassCache: Boolean(window.forceStudentScheduleBypass)
        }).then(function(res) {
            if (res && res.status === 'success' && Array.isArray(res.schedules)) {
                var schedules = res.schedules;
                var meta = res.meta || {};
                var days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

                if (schedules.length === 0) {
                    container.innerHTML = `
                        <div class="col-span-5 text-center py-8 text-gray-400 italic text-xs border-2 border-dashed border-gray-100 rounded-2xl">
                            No hay bloques de horario oficial publicados para ${currentUser.grado || 'Estudiante'} Sección ${currentUser.seccion || ''}.
                        </div>
                    `;
                    return;
                }

                var syncTimeStr = meta.lastSyncTime ? window.IMARegionalFormatters.formatTime(meta.lastSyncTime) : 'Ahora';
                var html = `
                    <div class="col-span-5 flex justify-between items-center mb-2 px-2 py-1 bg-indigo-50/60 rounded-xl border border-indigo-100 text-[10px] font-bold text-indigo-700">
                        <span><i class="fa-solid fa-rotate mr-1"></i>Sincronizado: ${syncTimeStr} (${schedules.length} clases activas)</span>
                        <button onclick="window.fetchAndRenderStudentSchedule()" class="hover:text-indigo-900 transition"><i class="fa-solid fa-arrows-rotate mr-1"></i> Actualizar Horario</button>
                    </div>
                `;

                days.forEach(function(day) {
                    var daySchedules = schedules.filter(function(s) {
                        return s.diaSemana.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === day.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                    });

                    html += `
                        <div class="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col h-full">
                            <div class="flex justify-between items-center mb-3 pb-2 border-b border-gray-200">
                                <span class="text-xs font-black text-indigo-700 uppercase tracking-widest">${day}</span>
                                <span class="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[9px] font-bold rounded-full">${daySchedules.length} clases</span>
                            </div>
                            <div class="space-y-3 flex-grow">
                                ${daySchedules.length > 0 ? daySchedules.map(function(b) {
                                    return `
                                        <div class="p-3 bg-white rounded-xl border border-gray-100 shadow-sm hover:border-indigo-200 transition-all">
                                            <p class="text-[9px] font-black text-indigo-500 uppercase tracking-widest">${b.horaInicio} - ${b.horaFin}</p>
                                            <p class="text-xs font-bold text-gray-900 leading-tight mt-0.5">${b.asignaturaNombre}</p>
                                            <div class="mt-2 pt-2 border-t border-gray-50 flex flex-col gap-0.5 text-[9px] font-semibold text-gray-500">
                                                <span class="truncate"><i class="fas fa-chalkboard-teacher text-indigo-400 mr-1"></i>${b.docenteNombre} ${b.esSustituto ? '<span class="text-purple-600 font-bold">(Sustituto)</span>' : ''}</span>
                                                <span><i class="fas fa-door-open text-teal-400 mr-1"></i>Aula: ${b.aulaCodigo || 'General'}</span>
                                            </div>
                                        </div>
                                    `;
                                }).join('') : '<p class="text-[10px] text-gray-400 italic py-4 text-center">Sin clases</p>'}
                            </div>
                        </div>
                    `;
                });
                container.innerHTML = html;
            } else {
                container.innerHTML = '<div class="col-span-5 text-center py-6 text-red-500 text-xs font-bold uppercase">No se pudo obtener el horario.</div>';
            }
        }).catch(function(err) {
            container.innerHTML = '<div class="col-span-5 text-center py-6 text-red-500 text-xs font-bold uppercase">Error al cargar horario: ' + err.message + '</div>';
        });
    }

    document.getElementById('btn-open-justification-modal')?.addEventListener('click', function() {
        var fechaInicio = prompt('Ingrese la fecha inicial de la ausencia (AAAA-MM-DD):', new Date().toISOString().split('T')[0]);
        if (!fechaInicio) return;
        var fechaFin = prompt('Ingrese la fecha final (use la misma fecha si fue un solo día):', fechaInicio);
        if (!fechaFin) return;
        var inicio = new Date(fechaInicio + 'T00:00:00Z');
        var fin = new Date(fechaFin + 'T00:00:00Z');
        if (isNaN(inicio.getTime()) || isNaN(fin.getTime()) ||
            inicio.toISOString().slice(0,10) !== fechaInicio || fin.toISOString().slice(0,10) !== fechaFin || inicio > fin) {
            alert('El rango de fechas no es válido.');
            return;
        }
        var fechasAusencia = [];
        for (var cursor = new Date(inicio); cursor <= fin; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
            fechasAusencia.push(cursor.toISOString().slice(0,10));
        }
        var motivo = prompt('Ingrese el motivo de la ausencia (Médico, Familiar, Personal):', 'Motivo Médico');
        if (!motivo) return;
        var obs = prompt('Observaciones o detalles adicionales:', 'Justificante presentado desde el Portal Familiar');
        var periodo = prompt('Ingrese el período académico (ID o nombre, por ejemplo: I parcial):', '');
        if (!periodo) return;

        fetchApi('USER', 'submitStudentAbsenceJustification', {
            userId: currentUser.userId,
            estudianteId: currentUser.userId,
            fechaAusencia: fechaInicio,
            fechasAusencia: fechasAusencia,
            periodo: periodo,
            motivo: motivo,
            observaciones: obs
        }).then(function(res) {
            if (res && res.status === 'success') {
                alert('Justificación de ausencia enviada a Orientación y Secretaría.');
                fetchAndRenderStudentAdministrativeRequests();
            } else {
                alert('Error al enviar justificación: ' + (res.message || 'Error desconocido'));
            }
        }).catch(function(err) {
            alert('Error al enviar justificación: ' + err.message);
        });
    });

    document.getElementById('btn-open-request-modal')?.addEventListener('click', function() {
        var tipo = prompt('Ingrese el tipo de trámite o solicitud (Ej: Constancia de Estudios, Solicitud de Justificante, Revisión de Nota):', 'Constancia de Estudios');
        if (!tipo) return;
        var desc = prompt('Ingrese los detalles o la descripción de su solicitud:', 'Solicitud presentada desde el Portal Familiar');
        if (!desc) return;

        fetchApi('USER', 'submitAdministrativeRequest', {
            userId: currentUser.userId,
            tipoTramite: tipo,
            descripcion: desc
        }).then(function(res) {
            if (res && res.status === 'success') {
                alert('Solicitud enviada exitosamente a Secretaría.');
                fetchAndRenderStudentAdministrativeRequests();
            } else {
                alert('Error al enviar solicitud: ' + (res.message || 'Error desconocido'));
            }
        }).catch(function(err) {
            alert('Error al enviar solicitud: ' + err.message);
        });
    });

    function escapeStudentCorrectionHtml(value) {
        return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, function(character) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character];
        });
    }

    function readStudentCorrectionFile(file) {
        return new Promise(function(resolve, reject) {
            var reader = new FileReader();
            reader.onload = function() { resolve(String(reader.result || '')); };
            reader.onerror = function() { reject(new Error('No se pudo leer el archivo seleccionado.')); };
            reader.readAsDataURL(file);
        });
    }

    async function openStudentFormCorrectionModal(solicitudId) {
        var response = await fetchApi('USER', 'getFormCorrectionContext', { solicitudId: solicitudId });
        var context = response && response.data ? response.data : response;
        if (!context || context.status !== 'success') throw new Error(context && (context.code || context.message) || 'No se pudo recuperar la subsanación.');
        var observations = Array.isArray(context.observacionesCampos) ? context.observacionesCampos : [];
        var editableFields = Object.create(null), editableDocuments = Object.create(null);
        observations.forEach(function(item) {
            if (['Pendiente', 'No_Subsanada'].indexOf(String(item.estado || '')) === -1) return;
            (item.campoIds || []).forEach(function(id) { editableFields[String(id)] = true; });
            if (item.campoId) editableFields[String(item.campoId)] = true;
            if (item.tipo === 'DOCUMENTO' && item.documentoId) editableDocuments[String(item.documentoId)] = true;
        });
        var definition;
        try { definition = typeof context.definicionJSON === 'string' ? JSON.parse(context.definicionJSON || '{}') : context.definicionJSON || {}; }
        catch (_) { throw new Error('La definición del formulario no es válida.'); }
        var sections = Array.isArray(definition.secciones) ? definition.secciones : (Array.isArray(definition.sections) ? definition.sections : []);
        var fields = [];
        sections.forEach(function(section) {
            (Array.isArray(section.campos) ? section.campos : (Array.isArray(section.fields) ? section.fields : [])).forEach(function(field) {
                fields.push({ field: field, section: section });
            });
        });
        (Array.isArray(definition.campos) ? definition.campos : []).forEach(function(field) { fields.push({ field: field, section: null }); });
        var modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-[250] flex items-center justify-center bg-slate-950/70 p-3';
        modal.innerHTML = '<div class="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl p-5 space-y-4">' +
            '<div class="flex items-start justify-between gap-3"><div><h3 class="text-lg font-black text-slate-900">Subsanar solicitud ' + escapeStudentCorrectionHtml(solicitudId) + '</h3>' +
            '<p class="text-xs text-slate-500">Versión de respuestas ' + escapeStudentCorrectionHtml(context.versionRespuestas) + ' · Fecha límite: ' + escapeStudentCorrectionHtml(context.fechaLimiteSubsanacion || 'No indicada') + '</p></div>' +
            '<button type="button" data-correction-close class="rounded-lg px-3 py-2 bg-slate-100 text-slate-700 font-bold">Cerrar</button></div>' +
            '<div data-correction-observations class="space-y-2"></div><div data-correction-fields class="space-y-3"></div>' +
            '<div data-correction-documents class="space-y-3"></div><div class="space-y-1"><label class="text-xs font-bold text-slate-700">Respuesta general (si la observación es general)</label>' +
            '<textarea data-correction-general rows="3" class="w-full rounded-xl border border-slate-300 p-3 text-sm" placeholder="Explique la subsanación general solicitada"></textarea></div>' +
            '<div class="flex justify-end gap-2 pt-2 border-t"><button type="button" data-correction-close class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm">Cancelar</button>' +
            '<button type="button" data-correction-submit class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm">Enviar subsanación</button></div>' +
            '<p data-correction-status class="text-xs text-slate-500" aria-live="polite"></p></div>';
        document.body.appendChild(modal);
        var observationNode = modal.querySelector('[data-correction-observations]');
        observations.forEach(function(item) {
            var card = document.createElement('div');
            card.className = 'rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs';
            var title = item.tipo === 'CAMPO' ? ('Campo: ' + item.campoId) : item.tipo === 'SECCION' ? ('Sección: ' + item.seccionId) : item.tipo === 'DOCUMENTO' ? ('Documento: ' + item.documentoId) : 'Observación general';
            card.textContent = title + ' · ' + String(item.estado || '') + ' — ' + String(item.instruccion || item.motivo || '');
            observationNode.appendChild(card);
        });
        var fieldsNode = modal.querySelector('[data-correction-fields]');
        fields.forEach(function(entry) {
            var field = entry.field || {}, id = String(field.id || field.campoId || '');
            if (!id) return;
            var editable = editableFields[id] === true;
            var wrapper = document.createElement('div');
            wrapper.className = 'rounded-xl border border-slate-200 p-3 space-y-1';
            var label = document.createElement('label');
            label.className = 'block text-xs font-bold text-slate-700';
            label.textContent = String(field.label || field.etiqueta || field.nombre || id) + (editable ? ' · Campo observado' : ' · Solo lectura');
            wrapper.appendChild(label);
            var type = String(field.type || field.tipo || 'text').toLowerCase();
            var value = (context.respuestasFormularioJSON || {})[id];
            var control;
            if (type === 'textarea' || type === 'longtext') {
                control = document.createElement('textarea'); control.rows = 3; control.value = value === undefined || value === null ? '' : String(value);
            } else if (type === 'select' || type === 'dropdown') {
                control = document.createElement('select');
                var options = Array.isArray(field.options) ? field.options : (Array.isArray(field.opciones) ? field.opciones : []);
                options.forEach(function(option) {
                    var optionValue = typeof option === 'object' ? String(option.value || option.id || option.label || '') : String(option);
                    var optionLabel = typeof option === 'object' ? String(option.label || option.nombre || optionValue) : String(option);
                    var node = document.createElement('option'); node.value = optionValue; node.textContent = optionLabel; control.appendChild(node);
                });
                control.value = value === undefined || value === null ? '' : String(value);
            } else if (type === 'checkbox' || type === 'boolean') {
                control = document.createElement('input'); control.type = 'checkbox'; control.checked = value === true || String(value).toLowerCase() === 'true';
            } else {
                control = document.createElement('input');
                control.type = ['email', 'number', 'date', 'tel', 'url'].indexOf(type) !== -1 ? type : 'text';
                control.value = value === undefined || value === null ? '' : String(value);
            }
            control.className = 'w-full rounded-lg border border-slate-300 p-2 text-sm disabled:bg-slate-100 disabled:text-slate-500';
            control.disabled = !editable;
            if (editable) control.setAttribute('data-correction-field-id', id);
            wrapper.appendChild(control);
            fieldsNode.appendChild(wrapper);
        });
        var documentsNode = modal.querySelector('[data-correction-documents]');
        var requirements = [];
        try { requirements = JSON.parse(context.requisitosDocumentalesJSON || '[]'); } catch (_) {}
        observations.filter(function(item) { return item.tipo === 'DOCUMENTO'; }).forEach(function(item) {
            var documentId = String(item.documentoId || '');
            var requirement = requirements.find(function(req) { return String(req.documentoId || req.id || req.codigo || '') === documentId; }) || {};
            var wrapper = document.createElement('div'); wrapper.className = 'rounded-xl border border-slate-200 p-3 space-y-2';
            var label = document.createElement('label'); label.className = 'block text-xs font-bold text-slate-700';
            label.textContent = String(requirement.nombre || requirement.label || documentId) + ' · ' + String(item.estado || '');
            wrapper.appendChild(label);
            if (editableDocuments[documentId]) {
                var file = document.createElement('input'); file.type = 'file'; file.className = 'block w-full text-xs';
                var accept = Array.isArray(requirement.mimeTypes) ? requirement.mimeTypes.join(',') : '';
                if (accept) file.accept = accept;
                file.setAttribute('data-correction-document-id', documentId); wrapper.appendChild(file);
            } else {
                var locked = document.createElement('p'); locked.className = 'text-xs text-slate-500'; locked.textContent = 'Documento bloqueado; no requiere modificación en esta revisión.'; wrapper.appendChild(locked);
            }
            documentsNode.appendChild(wrapper);
        });
        function close() { modal.remove(); }
        modal.querySelectorAll('[data-correction-close]').forEach(function(button) { button.addEventListener('click', close); });
        modal.querySelector('[data-correction-submit]').addEventListener('click', async function() {
            var button = this, status = modal.querySelector('[data-correction-status]');
            button.disabled = true; status.textContent = 'Enviando subsanación...';
            try {
                var newResponses = JSON.parse(JSON.stringify(context.respuestasFormularioJSON || {}));
                modal.querySelectorAll('[data-correction-field-id]').forEach(function(control) {
                    var id = control.getAttribute('data-correction-field-id');
                    newResponses[id] = control.type === 'checkbox' ? control.checked : control.value;
                });
                var attachments = [];
                var fileControls = Array.from(modal.querySelectorAll('[data-correction-document-id]'));
                for (var index = 0; index < fileControls.length; index++) {
                    var file = fileControls[index].files && fileControls[index].files[0];
                    if (file) attachments.push({ evidenciaGrupoId: fileControls[index].getAttribute('data-correction-document-id'),
                        data: await readStudentCorrectionFile(file), nombre: file.name });
                }
                var result = await fetchApi('USER', 'submitFormCorrectionRevision', {
                    solicitudId: solicitudId, versionRespuestas: context.versionRespuestas,
                    respuestasFormularioJSON: newResponses, adjuntos: attachments,
                    respuestaGeneral: modal.querySelector('[data-correction-general]').value,
                    idempotencyKey: 'SUB-' + Date.now() + '-' + Math.random().toString(36).slice(2)
                });
                if (!result || result.status !== 'success') throw new Error(result && (result.code || result.message) || 'No se pudo enviar la subsanación.');
                status.textContent = result.message || 'Subsanación enviada.';
                setTimeout(close, 600);
                fetchAndRenderStudentAdministrativeRequests();
            } catch (error) {
                status.textContent = String(error.message || error);
                button.disabled = false;
            }
        });
    }

    function fetchAndRenderStudentAdministrativeRequests() {
        var container = document.getElementById('family-portal-requests-container');
        if (!container || !currentUser || !currentUser.userId) return;
        if (!container.dataset.correctionListener) {
            container.dataset.correctionListener = '1';
            container.addEventListener('click', function(event) {
                var button = event.target.closest('[data-form-correction-request]');
                if (!button) return;
                openStudentFormCorrectionModal(button.getAttribute('data-form-correction-request')).catch(function(error) {
                    alert('No se pudo abrir la subsanación: ' + String(error.message || error));
                });
            });
        }
        fetchApi('USER', 'getAdministrativeRequests', { userId: currentUser.userId })
            .then(function(res) {
                if (!res || res.status !== 'success' || !Array.isArray(res.data)) return;
                var reqs = res.data.slice().sort(function(a, b) {
                    var aCorrection = String(a.estado || '').indexOf('Requiere') === 0 ? 0 : 1;
                    var bCorrection = String(b.estado || '').indexOf('Requiere') === 0 ? 0 : 1;
                    return aCorrection - bCorrection;
                });
                if (reqs.length === 0) {
                    container.innerHTML = '<div class="col-span-2 text-center py-6 text-gray-400 italic text-xs border-2 border-dashed border-gray-100 rounded-2xl">No se registran trámites ni solicitudes administrativas pendientes.</div>';
                    return;
                }
                var html = '';
                reqs.slice(0, 4).forEach(function(item) {
                    var correctionItems = Array.isArray(item.observacionesCampos) ? item.observacionesCampos : [];
                    var needsCorrection = !!item.formId && correctionItems.some(function(observation) {
                        return ['Pendiente', 'No_Subsanada'].indexOf(String(observation.estado || '')) !== -1;
                    }) && String(item.estado || '').indexOf('Requiere') === 0;
                    html += '<div class="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col justify-between"><div>' +
                        '<div class="flex items-center justify-between mb-2"><span class="text-xs font-bold text-gray-800">' + escapeStudentCorrectionHtml(item.tipoTramite) + '</span>' +
                        '<span class="px-3 py-1 text-[10px] font-bold rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase">' + escapeStudentCorrectionHtml(item.estado) + '</span></div>' +
                        '<p class="text-[11px] text-gray-600 leading-relaxed mb-2">' + escapeStudentCorrectionHtml(item.descripcion) + '</p>' +
                        (item.observacionesAdmin ? '<p class="text-[10px] text-indigo-600 font-medium italic">Nota Secretaría: ' + escapeStudentCorrectionHtml(item.observacionesAdmin) + '</p>' : '') +
                        '</div><div class="mt-3 pt-2 border-t border-gray-100 text-[9px] font-bold text-gray-400"><span>Solicitado el: ' +
                        escapeStudentCorrectionHtml(item.fechaSolicitud ? window.IMARegionalFormatters.formatDate(item.fechaSolicitud) : 'N/A') + '</span>' +
                        (needsCorrection ? '<button type="button" data-form-correction-request="' + escapeStudentCorrectionHtml(item.solicitudId) + '" class="mt-3 w-full rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white">Subsanar campos observados</button>' : '') +
                        '</div></div>';
                });
                container.innerHTML = html;
            })
            .catch(function(err) { console.log('Error al cargar trámites:', err); });
    }

    function fetchAndRenderStudentAttendanceSummary() {
        var summaryContainer = document.getElementById('attendance-summary-container');
        var badge = document.getElementById('attendance-percentage-badge');
        if (!summaryContainer || !currentUser || !currentUser.userId) return;

        fetchApi('ACADEMIC', 'getStudentAttendanceSummary', { userId: currentUser.userId })
            .then(function(res) {
                if (res && res.status === 'success' && res.data) {
                    var summary = res.data;
                    if (badge) {
                        badge.innerHTML = `<i class="fas fa-chart-pie"></i> Asistencia: ${summary.porcentajeAsistencia}%`;
                    }
                    summaryContainer.innerHTML = `
                        <div class="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 text-center">
                            <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Presencias</span>
                            <span class="text-2xl font-black text-teal-600">${summary.presentes}</span>
                        </div>
                        <div class="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 text-center">
                            <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tardanzas</span>
                            <span class="text-2xl font-black text-amber-600">${summary.tardanzas}</span>
                        </div>
                        <div class="p-4 rounded-2xl bg-red-50/50 border border-red-100 text-center">
                            <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ausencias</span>
                            <span class="text-2xl font-black text-red-600">${summary.ausentes}</span>
                        </div>
                        <div class="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 text-center">
                            <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Justificadas</span>
                            <span class="text-2xl font-black text-blue-600">${summary.justificadas}</span>
                        </div>
                    `;
                }
            })
            .catch(function(err) {
                console.log('Error al cargar resumen de asistencia:', err);
            });
    }

    function fetchAndRenderFormativeEvaluations() {
        var container = document.getElementById('formative-logs-container');
        if (!container || !currentUser || !currentUser.userId) return;

        fetchApi('USER', 'getFormativeEvaluations', { userId: currentUser.userId })
            .then(function(res) {
                if (res && res.status === 'success' && res.data) {
                    var evals = res.data;
                    if (evals.length === 0) {
                        container.innerHTML = `
                            <div class="col-span-3 text-center py-6 text-gray-400 italic text-xs border-2 border-dashed border-gray-100 rounded-2xl">
                                No se registran observaciones formativas para el período actual.
                            </div>
                        `;
                        return;
                    }

                    var html = '';
                    var dominiosMap = {
                        'Comportamiento': { icon: 'fa-user-shield', label: 'Comportamiento y Convivencia' },
                        'AseoHigiene': { icon: 'fa-soap', label: 'Aseo e Higiene Personal' },
                        'PresentacionPersonal': { icon: 'fa-user-tie', label: 'Presentación y Uniforme' }
                    };

                    evals.slice(0, 6).forEach(function(item) {
                        var info = dominiosMap[item.dominio] || { icon: 'fa-info-circle', label: item.dominio };
                        html += `
                            <div class="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col justify-between">
                                <div>
                                    <div class="flex items-center gap-2 mb-2 text-emerald-600 font-bold text-xs">
                                        <i class="fas ${info.icon}"></i>
                                        <span>${info.label}</span>
                                    </div>
                                    <p class="text-xs font-semibold text-gray-800 mb-1">Valoración: <span class="uppercase text-blue-600">${item.calificacionValor}</span></p>
                                    <p class="text-[11px] text-gray-600 leading-relaxed">${item.observacionObjetiva || 'Desempeño adecuado conforme a las normas institucionales.'}</p>
                                </div>
                                <div class="mt-3 pt-2 border-t border-gray-100 flex justify-between items-center text-[9px] font-bold text-gray-400">
                                    <span>Contexto: ${item.contexto || 'Rutinario'}</span>
                                    <span>${item.fechaRegistro ? window.IMARegionalFormatters.formatDate(item.fechaRegistro) : ''}</span>
                                </div>
                            </div>
                        `;
                    });
                    container.innerHTML = html;
                }
            })
            .catch(function(err) {
                console.log('Error al cargar evaluaciones formativas:', err);
            });
    }

    function formatDate(isoString) {
        if (!isoString) return 'N/A';
        try {
            var date = new Date(isoString);
            if (isNaN(date.getTime())) return isoString;
            var day = String(date.getUTCDate()).padStart(2, '0');
            var month = String(date.getUTCMonth() + 1).padStart(2, '0');
            var year = date.getUTCFullYear();
            return day + '/' + month + '/' + year;
        } catch (e) {
            return isoString;
        }
    }

    // Tarea 4: Recuperar historial de configuraciones académicas anteriores (v7.9.3)
    async function fetchAcademicHistory() {
        try {
            var res = await fetchApi('ACADEMIC', 'getAcademicHistory', {
                grado: currentUser.grado,
                seccion: currentUser.seccion
            });
            if (res && res.status === 'success') {
                academicHistory = res.data || [];
                console.log("[Student] Historial académico cargado:", academicHistory.length, "registros");
            }
        } catch (e) {
            console.warn("[Student] No se pudo cargar el historial académico:", e);
        }
    }

    // Función para obtener Tareas y Exámenes
    window.fetchAllActivities = async function() {
        if (!tasksList || isFetchingActivities) return;
        isFetchingActivities = true;

        // Tarea 4: Cargar historial en paralelo para optimizar (v7.8.2)
        var historyPromise = fetchAcademicHistory();

        // REQ: Eager Caching & Offline-First aislado por estudiante (Modulo 1)
        var cacheKeyDashboard = 'cache_estudiante_dashboard_' + (currentUser.userId || 'default');
        var hasLocalData = false;
        if (window.PersistenceManager) {
            var cached = await window.PersistenceManager.get(cacheKeyDashboard);
            if (cached && cached.data) {
                allActivitiesData = cached.data.allActivities || [];
                await historyPromise;
                renderStudentExpediente(allActivitiesData);
                renderSubjectNavigation(allActivitiesData);
                hasLocalData = true;
            }
        }

        if (!hasLocalData) {
            // REQ: Skeleton Screen (Modulo 3)
            tasksList.innerHTML = `
                <div class="col-span-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                    ${Array(6).fill(0).map(function() { return `
                        <div class="p-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                            <div class="skeleton h-4 w-1/3 rounded"></div>
                            <div class="skeleton h-6 w-3/4 rounded"></div>
                            <div class="skeleton h-20 w-full rounded-2xl"></div>
                            <div class="flex justify-between items-center">
                                <div class="skeleton h-8 w-1/2 rounded-xl"></div>
                                <div class="skeleton h-8 w-8 rounded-full"></div>
                            </div>
                        </div>
                    `; }).join('')}
                </div>
            `;
        }

        try {
            var payload = { userId: currentUser.userId, grado: currentUser.grado, seccion: currentUser.seccion };

            // REQ 2: No disparar loader global si ya renderizamos desde caché
            if (!hasLocalData && window.GamesAdapter) window.GamesAdapter.showLoading(true);

            // REQ: Sync Global Scope from Server (v7.7.5 - Use unified syncAcademicScope)
            if (window.syncAcademicScope) {
                // Tarea 3: Garantizar carga síncrona/esperada de la configuración global
                await window.syncAcademicScope();

                // REQ: Sincronizar el selector de historial con el parcial vigente antes de renderizar (Fase 3)
                var historySelector = document.getElementById('parcial-history-selector');
                if (historySelector && !historySelector.dataset.manuallyChanged) {
                    historySelector.value = window.normalizePartial(window.GLOBAL_SCOPE.ParcialActual);
                }
            }

            // Tarea 4: Asegurar que el historial esté listo
            await historyPromise;

            // REQ: Mitigación de Latencia mediante Paralelismo y Silent Reconciliation (Ticket 4)
            var results = await Promise.all([
                fetchApi('TASK', 'getStudentTasks', payload, 0, {
                    store: 'cache_estudiante_tasks',
                    onUpdate: function(data) {
                        if (!Array.isArray(data)) return;
                        var tasks = data.map(function(t) { return { ...t, type: t.tipo || 'Tarea' }; });
                        allActivitiesData = [
                            ...allActivitiesData.filter(function(a) { return a.type === 'Examen'; }),
                            ...tasks
                        ];
                        renderStudentExpediente(allActivitiesData);
                        renderSubjectNavigation(allActivitiesData);
                    }
                }),
                fetchApi('EXAM', 'getStudentExams', payload, 0, {
                    store: 'cache_estudiante_exams',
                    onUpdate: function(data) {
                        if (!Array.isArray(data)) return;
                        var exams = data.map(function(e) { return { ...e, type: 'Examen' }; });
                        allActivitiesData = [
                            ...allActivitiesData.filter(function(a) { return a.type !== 'Examen'; }),
                            ...exams
                        ];
                        renderStudentExpediente(allActivitiesData);
                        renderSubjectNavigation(allActivitiesData);
                    }
                }),
                fetchAndRenderLearningProfile(true) // Obtener datos de perfil sin renderizar aún
            ]);

            var tasksResult = results[0];
            var examsResult = results[1];
            var profileResult = results[2];

            var allActivities = [];
            try {
                if (tasksResult.status === 'success' && Array.isArray(tasksResult.data)) {
                    allActivities.push(...tasksResult.data.map(function(task) {
                        return {
                            ...task,
                            type: task.tipo || 'Tarea',
                            asignatura: (task.asignatura || 'General').trim(),
                            parcial: (task.parcial || 'Sin Parcial').trim()
                        };
                    }));
                }
                if (examsResult.status === 'success' && Array.isArray(examsResult.data)) {
                    allActivities.push(...examsResult.data.map(function(exam) {
                        return {
                            ...exam,
                            type: 'Examen',
                            asignatura: (exam.asignatura || 'General').trim(),
                            parcial: (exam.parcial || 'Sin Parcial').trim()
                        };
                    }));
                }

                // Persistir en cache_estudiante_dashboard aislado por estudiante (Modulo 1)
                if (window.PersistenceManager) {
                    window.PersistenceManager.set(cacheKeyDashboard, {
                        allActivities: allActivities,
                        timestamp: Date.now()
                    });
                }

                allActivities.sort(function(a, b) {
                    var isReviewed = function(act) {
                        if (!act.entrega) return false;
                        var s = act.entrega.estado;
                        return (s === 'Completada' || s === 'Revisada' || s === 'Finalizado' || s === 'Rechazada');
                    };
                    var revA = isReviewed(a);
                    var revB = isReviewed(b);
                    if (revA !== revB) return revA ? 1 : -1;
                    return new Date(b.fechaLimite) - new Date(a.fechaLimite);
                });

                allActivitiesData = allActivities;

                // Renderizado Sincronizado de Componentes
                renderStudentExpediente(allActivities);

                // Renderizar perfil si los datos fueron exitosos
                if (profileResult) renderLearningProfileData(profileResult);
            } catch (innerError) {
                console.error("[IMA-STUDENT] Fallo en procesamiento de actividades:", innerError);
            }

            if (allActivities.length > 0) {
                renderSubjectNavigation(allActivities);
            } else {
                // REQ: Manejo de respuesta vacía amigable (v3.3)
                tasksList.innerHTML = `
                    <div class="col-span-full p-12 text-center bg-white rounded-[2rem] border border-gray-100 animate-fade-in">
                        <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
                            <i class="fas fa-calendar-check"></i>
                        </div>
                        <h3 class="text-lg font-bold text-gray-800 uppercase tracking-tighter mb-2">¡Todo al día!</h3>
                        <p class="text-gray-400 text-xs font-medium uppercase tracking-widest leading-relaxed">
                            No se han encontrado tareas ni exámenes asignados en este momento.
                        </p>
                    </div>`;
            }

        } catch (error) {
            console.error("[IMA-STUDENT] Error en fetchAllActivities:", error);
            // REQ: Manejo de respuesta vacía amigable (v3.3)
            tasksList.innerHTML = `
                <div class="col-span-full p-12 text-center bg-white rounded-[2rem] border border-gray-100">
                    <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
                        <i class="fas fa-sync-alt"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800 uppercase tracking-tighter mb-2">¡Sincronizando!</h3>
                    <p class="text-gray-400 text-xs font-medium uppercase tracking-widest leading-relaxed">
                        No hemos podido obtener tus tareas en este momento. Por favor, reintenta en unos instantes.
                    </p>
                    <button onclick="location.reload()" class="mt-6 px-6 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg">Reintentar</button>
                </div>`;
        } finally {
            isFetchingActivities = false;
            if (window.GamesAdapter) window.GamesAdapter.showLoading(false);
        }
    }

    window.renderStudentExpediente = function(inputActivities) {
        var container = document.getElementById('student-expediente');
        if (!container) return;

        // REQ: Normalización de entrada para soportar Offline-First (v3.3)
        var activities = (inputActivities && inputActivities.status === 'success' && Array.isArray(inputActivities.data)) ? inputActivities.data : (Array.isArray(inputActivities) ? inputActivities : []);

        // REQ: Filtro Estricto por Parcial (Incidencia 5)
        // No mezclar históricos en el cálculo de progreso actual
        var currentParcialActivities = activities.filter(function(a) {
            var isParcialOk = window.normalizePartial(a.parcial) === window.normalizePartial(window.PARCIAL_ACTUAL);
            // REQ: Contextual authorization (v7.7.5)
            var isAuthorized = window.isContentAuthorized(a.parcial, a.asignatura, a.tema, a.grado, a.seccion);
            return isParcialOk && isAuthorized;
        });

        // --- Ajuste de Lógica de Progreso (Req 2) ---
        // Excluir 'Credito Extra' del total asignado (baseline), ya que son de recuperación
        var baseActivities = currentParcialActivities.filter(function(a) {
            return a.type !== 'Credito Extra' && a.type !== 'Crédito Extra';
        });
        var totalAssigned = baseActivities.length;

        // Las completadas suman puntos al progreso real (separando obligatorias de recuperación)
        var mandatoryCompleted = currentParcialActivities.filter(function(a) {
            return (a.type !== 'Credito Extra' && a.type !== 'Crédito Extra') && a.entrega &&
                (a.entrega.estado === 'Completada' || a.entrega.estado === 'Revisada' || a.entrega.estado === 'Finalizado');
        }).length;

        var extraCreditCompleted = currentParcialActivities.filter(function(a) {
            return (a.type === 'Credito Extra' || a.type === 'Crédito Extra') && a.entrega &&
                (a.entrega.estado === 'Completada' || a.entrega.estado === 'Revisada' || a.entrega.estado === 'Finalizado');
        }).length;

        // El progreso visual (slots llenos) se beneficia del crédito extra para cubrir faltantes (Req 2)
        var completed = Math.min(totalAssigned, mandatoryCompleted + extraCreditCompleted);
        var pending = Math.max(0, totalAssigned - completed);

        // Tasa de entrega basada en tareas obligatorias (Req 2: Crédito extra no es obligatorio)
        var mandatoryDelivered = currentParcialActivities.filter(function(a) {
            return (a.type !== 'Credito Extra' && a.type !== 'Crédito Extra') && a.entrega;
        }).length;
        var deliveryRate = totalAssigned > 0 ? (mandatoryDelivered / totalAssigned) : 0;

        // Puntos totales obtenidos (incluye recuperación por créditos extra)
        var gradeSum = currentParcialActivities.reduce(function(sum, a) {
            return sum + parseFloat(a.entrega ? a.entrega.calificacion || 0 : 0);
        }, 0);

        // El máximo posible se basa en las tareas obligatorias
        var maxPossible = baseActivities.reduce(function(sum, a) {
            return sum + parseFloat(a.puntaje || 100);
        }, 0);
        var academicPerformance = maxPossible > 0 ? Math.min(1, gradeSum / maxPossible) : 0;

        var onTimeCount = 0;
        activities.forEach(function(a) {
            if (a.entrega && a.fechaLimite) {
                var limit = new Date(a.fechaLimite);
                var deliveryDate = new Date(a.entrega.fecha || Date.now());
                if (deliveryDate <= limit) onTimeCount++;
            }
        });
        var totalDelivered = activities.filter(function(a) { return a.entrega; }).length;
        var punctualityRate = totalDelivered > 0 ? (onTimeCount / totalDelivered) : 1;

        var compositeProgress = Math.round((deliveryRate * 0.3 + academicPerformance * 0.5 + punctualityRate * 0.2) * 100);

        var level = "Iniciando";
        var levelColor = "text-blue-600";
        var barColor = "bg-blue-600";

        if (compositeProgress >= 90) { level = "Excelencia"; levelColor = "text-emerald-600"; barColor = "bg-emerald-500"; }
        else if (compositeProgress >= 70) { level = "Satisfactorio"; levelColor = "text-green-600"; barColor = "bg-green-500"; }
        else if (compositeProgress >= 50) { level = "En Mejora"; levelColor = "text-yellow-600"; barColor = "bg-yellow-500"; }
        else if (compositeProgress > 0) { level = "En Riesgo"; levelColor = "text-orange-600"; barColor = "bg-orange-500"; }

        // Desglose por asignatura (Tarea 1)
        var subjectStats = {};
        activities.forEach(function(a) {
            var subj = a.asignatura || 'General';
            if (!subjectStats[subj]) {
                subjectStats[subj] = { total: 0, completed: 0, score: 0, maxScore: 0, delivered: 0, onTime: 0 };
            }
            if (a.type !== 'Credito Extra' && a.type !== 'Crédito Extra') {
                subjectStats[subj].total++;
                subjectStats[subj].maxScore += parseFloat(a.puntaje || 100);
            }
            if (a.entrega) {
                subjectStats[subj].delivered++;
                if (a.entrega.estado === 'Completada' || a.entrega.estado === 'Revisada' || a.entrega.estado === 'Finalizado') {
                    subjectStats[subj].completed++;
                }
                subjectStats[subj].score += parseFloat(a.entrega.calificacion || 0);

                if (a.fechaLimite) {
                    var limit = new Date(a.fechaLimite);
                    var deliveryDate = new Date(a.entrega.fecha || Date.now());
                    if (deliveryDate <= limit) subjectStats[subj].onTime++;
                }
            }
        });

        var subjectBreakdownHtml = Object.keys(subjectStats).map(function(subj) {
            var s = subjectStats[subj];
            var progress = s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0;
            return `
                <div class="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <h4 class="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3">${subj}</h4>
                    <div class="flex justify-between items-end mb-2">
                        <span class="text-[10px] font-bold text-gray-400 uppercase">Puntaje: ${s.score.toFixed(1)} / ${s.maxScore}</span>
                        <span class="text-xs font-black text-gray-900">${progress}%</span>
                    </div>
                    <div class="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div class="bg-blue-500 h-full" style="width: ${progress}%"></div>
                    </div>
                </div>
            `;
        }).join('');

        // Tarea 3 (Fase Diagnóstico): Actualizar mini-stats en el encabezado
        var headerMiniStats = document.getElementById('header-mini-stats');
        if (headerMiniStats) {
            headerMiniStats.innerHTML = `
                <div class="hidden sm:flex items-center gap-4 animate-fade-in">
                    <div class="text-right">
                        <p class="text-[8px] font-black text-gray-400 uppercase tracking-widest">Progreso</p>
                        <p class="text-sm font-black text-blue-600">${compositeProgress}%</p>
                    </div>
                    <div class="w-px h-8 bg-gray-100"></div>
                    <div class="text-right">
                        <p class="text-[8px] font-black text-gray-400 uppercase tracking-widest">Completadas</p>
                        <p class="text-sm font-black text-emerald-600">${completed}</p>
                    </div>
                </div>
            `;
        }

        container.innerHTML = `
            <div class="space-y-6">
                <div class="card-ima bg-white border border-gray-100 p-6 rounded-[2rem] shadow-sm">
                    <h3 class="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Métricas de Desempeño</h3>
                    <div id="student-metrics-table-container" class="mb-8 overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="border-b border-gray-100">
                                    <th class="py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">Métrica</th>
                                    <th class="py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Valor</th>
                                    <th class="py-2 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Estado</th>
                                </tr>
                            </thead>
                            <tbody id="student-metrics-body">
                                <tr class="animate-pulse">
                                    <td colspan="3" class="py-4 text-center text-[10px] font-bold text-gray-300 uppercase">Cargando métricas...</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <!-- Fase 9: Integración de Perfil de Dominio -->
                    <div id="learning-profile-integration"></div>
                </div>

                <!-- Desglose por Asignatura (Tarea 1) -->
                <div class="card-ima bg-white border border-gray-100 p-6 rounded-[2rem] shadow-sm">
                    <h3 class="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Desglose por Asignatura</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        ${subjectBreakdownHtml}
                    </div>
                </div>
            </div>
        `;
        container.classList.remove('hidden');
    }


    async function showSubjectInfo(subject) {
        var container = document.getElementById('subject-info-container');
        if (!container) return;

        container.innerHTML = '<div class="p-5 bg-gray-50 rounded-2xl text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest animate-pulse">Sincronizando información de la asignatura...</div>';
        container.classList.remove('hidden');

        try {
            // Identificar profesorId desde las actividades cargadas para esta asignatura específica
            var activity = allActivitiesData.find(function(a) {
                return (a.asignatura || 'General') === subject && a.profesorId;
            });
            var profesorId = activity ? activity.profesorId : null;

            // Info por defecto (Área de Informática)
            var profInfo = {
                nombre: "New Generation Christian Academy",
                email: "info@newgeneration.edu.hn",
                telefono: ""
            };

            // Intentar obtener info real del docente (A-73/75)
            if (profesorId) {
                try {
                    var res = await fetchApi('USER', 'getUserInfo', { userId: profesorId });
                    if (res.status === 'success' && res.data) {
                        profInfo = res.data;
                    }
                } catch (e) {
                    console.warn("No se pudo cargar info del docente específico:", e);
                }
            }

            // Normalizar WhatsApp del Docente
            var waPhone = profInfo.telefono ? String(profInfo.telefono).replace(/\D/g, '') : '';
            var waLink = waPhone ? 'https://wa.me/504' + waPhone : null;

            // Obtener enlace del grupo de WhatsApp por Grado (v7.9.3)
            var groupLink = null;
            try {
                var groupRes = await fetchApi('ACADEMIC', 'getWhatsAppLink', { grado: currentUser.grado });
                if (groupRes.status === 'success' && groupRes.link) {
                    groupLink = groupRes.link;
                }
            } catch (e) {
                console.warn("No se pudo cargar enlace de grupo de grado.");
            }

            container.innerHTML = `
                <div class="card-ima bg-blue-50/50 border-blue-100 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in">
                    <div class="flex items-center gap-4">
                        <div class="w-10 h-10 bg-white text-blue-600 rounded-full flex items-center justify-center text-sm shadow-sm border border-blue-50">
                            <i class="fas fa-chalkboard-teacher"></i>
                        </div>
                        <div class="text-center md:text-left">
                            <h4 class="text-[9px] font-bold text-blue-400 uppercase tracking-widest">Docente Asignado</h4>
                            <p class="text-sm font-bold text-gray-900">${profInfo.nombre}</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap justify-center gap-3">
                        <a href="mailto:${profInfo.email}" class="text-[10px] font-bold text-gray-500 hover:text-blue-600 transition-colors uppercase flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-100 shadow-sm">
                            <i class="fas fa-envelope text-blue-400"></i> ${profInfo.email}
                        </a>
                        ${waLink ? `
                            <a href="${waLink}" target="_blank" class="bg-green-600 text-white px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-green-100 hover:bg-green-700 transition-all transform hover:-translate-y-0.5">
                                <i class="fab fa-whatsapp text-sm"></i> WhatsApp Docente
                            </a>
                        ` : ''}
                        ${groupLink ? `
                            <a href="${groupLink}" target="_blank" class="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all transform hover:-translate-y-0.5">
                                <i class="fas fa-users text-sm"></i> Grupo de Clase
                            </a>
                        ` : ''}
                    </div>
                </div>
            `;
        } catch (e) {
            console.error("Error showing subject info:", e);
            container.innerHTML = '<div class="p-4 bg-red-50 rounded-xl text-center text-red-400 text-[10px] font-bold uppercase border border-red-100">Fallo en la sincronización de información docente.</div>';
        }
    }

    window.renderSubjectNavigation = function(inputActivities) {
        var parcialLabel = document.getElementById('active-parcial-label');
        var historySelector = document.getElementById('parcial-history-selector');
        if (historySelector && !historySelector.dataset.listenerAdded) {
            historySelector.addEventListener('change', function() {
                historySelector.dataset.manuallyChanged = "true";
                renderSubjectNavigation(allActivitiesData);
            });
            historySelector.dataset.listenerAdded = "true";
        }

        if (!tasksList) return;

        var activities = (inputActivities && inputActivities.status === 'success' && Array.isArray(inputActivities.data)) ? inputActivities.data : (Array.isArray(inputActivities) ? inputActivities : []);

        var activePartial = window.GLOBAL_SCOPE ? window.GLOBAL_SCOPE.ParcialActual : window.PARCIAL_ACTUAL;
        if (historySelector && !historySelector.dataset.manuallyChanged) {
            historySelector.value = window.normalizePartial(activePartial);
        }

        var selectedPartial = historySelector ? historySelector.value : activePartial;
        if (parcialLabel) parcialLabel.textContent = selectedPartial;

        // REQ: Parcial Vigente desde ConfiguracionAcademica (Fase 3)
        var isViewingActive = window.normalizePartial(selectedPartial) === window.normalizePartial(activePartial);

        var currentActivities = activities.filter(function(a) {
            var isParcialOk = window.normalizePartial(a.parcial) === window.normalizePartial(selectedPartial);

            // REQ: Filtro Estricto por Parcial Vigente o Historial (Fase 7)
            // Si es el activo, validamos contra GLOBAL_SCOPE. Si es historial, permitimos si existe en academicHistory.
            var isAuthorized = false;
            if (isViewingActive) {
                isAuthorized = window.isContentAuthorized(a.parcial, a.asignatura, a.tema, a.grado, a.seccion);
            } else {
                // Validar contra HistorialAcademico (Fase 4)
                isAuthorized = academicHistory.some(function(h) {
                    return window.normalizePartial(h.parcial) === window.normalizePartial(selectedPartial) &&
                           h.asignaturas.indexOf(a.asignatura) !== -1;
                });
            }

            return isParcialOk && isAuthorized;
        });

        var subjects = [];

        if (isViewingActive) {
            // Caso 1: Parcial Vigente -> Fuente: ConfiguracionAcademica (GLOBAL_SCOPE)
            var granular = (window.GLOBAL_SCOPE && window.GLOBAL_SCOPE.GranularConfig) ? window.GLOBAL_SCOPE.GranularConfig : [];
            var authorizedAsigs = [...new Set(granular.filter(function(r) {
                var matchGrado = (window.parseGrade(r.grado) === window.parseGrade(currentUser.grado));
                var matchSeccion = window.checkSectionHelper(r.seccion, currentUser.seccion) || r.seccion === "Todas";
                // REQ: Reparar variable matchParcial no definida y asegurar filtrado estricto (v7.9.3)
                var matchParcial = window.normalizePartial(r.parcial) === window.normalizePartial(selectedPartial);
                return matchGrado && matchSeccion && matchParcial;
            }).map(function(r) { return r.asignatura; }))].filter(Boolean);

            authorizedAsigs.forEach(function(asig) {
                if (subjects.indexOf(asig) === -1) subjects.push(asig);
            });
        } else {
            // Caso 2: Parcial Histórico -> Fuente: HistorialAcademico (Fase 4)
            var historicalRecord = academicHistory.filter(function(h) {
                return window.normalizePartial(h.parcial) === window.normalizePartial(selectedPartial);
            });
            historicalRecord.forEach(function(rec) {
                if (Array.isArray(rec.asignaturas)) {
                    rec.asignaturas.forEach(function(asig) {
                        if (subjects.indexOf(asig) === -1) subjects.push(asig);
                    });
                }
            });
        }

        subjects = subjects.filter(function(s) { return s && s.trim() !== ""; }).sort();

        if (subjects.length === 0) {
            tasksList.innerHTML = '<div class="col-span-full p-12 text-center bg-white rounded-[2rem] border border-gray-100"><p class="text-gray-500 text-xs font-bold uppercase tracking-widest">Sin asignaturas para el parcial seleccionado.</p></div>';
            return;
        }

        // REQ: Tarjetas de Asignatura Basadas en GranularConfig (Fase 3)
        // Se muestran todas las asignaturas configuradas para el alumno en el parcial seleccionado.
        tasksList.innerHTML = subjects.map(function(subj) {
            var subjActivities = currentActivities.filter(function(a) { return a.asignatura === subj; });

            // REQ: Filtro y Orden de Actividades Pendientes (Fase 3)
            // Las tarjetas solo reflejan actividades NO entregadas, rechazadas o incompletas (v7.9.8)
            var pendingActivities = subjActivities.filter(function(a) {
                if (!a.entrega) return true;
                var s = a.entrega.estado;
                return s === 'Rechazada' || s === 'Tarea incompleta';
            });

            // [TAREA-14] [Fase 1 - UX Flujo Académico] - Vista unificada y ordenamiento prioritario por fecha de vencimiento de actividades estudiantiles.
            pendingActivities.sort(function(a, b) {
                var dateA = a.fechaLimite ? new Date(a.fechaLimite) : new Date(8640000000000000);
                var dateB = b.fechaLimite ? new Date(b.fechaLimite) : new Date(8640000000000000);
                return dateA - dateB;
            });

            var mostRecent = pendingActivities[0];
            var count = pendingActivities.length;

            return `
                <div class="card-ima subject-card cursor-pointer group animate-fade-in-up" onclick="window.expandSubject('${subj.replace(/'/g, "\\'")}')">
                    <div class="flex justify-between items-start mb-4">
                        <div class="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                            <i class="fas fa-book"></i>
                        </div>
                        <span class="px-3 py-1 ${count > 0 ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'} text-[10px] font-black uppercase rounded-full shadow-sm">
                            ${count > 0 ? count + ' Actividades' : 'Sin pendientes'}
                        </span>
                    </div>
                    <h3 class="text-lg font-bold text-gray-900 mb-2 uppercase tracking-tighter">${subj}</h3>
                    <div class="p-4 bg-gray-50 rounded-2xl border border-gray-100 group-hover:border-blue-200 transition-colors">
                        <p class="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">Prioridad de Entrega</p>
                        <p class="text-sm font-semibold ${count > 0 ? 'text-gray-800' : 'text-emerald-600'} truncate">
                            ${count > 0 ? mostRecent.titulo : 'Al día con la materia'}
                        </p>
                        <p class="text-[10px] text-gray-400 font-medium uppercase mt-1">
                            ${count > 0 ? 'Vence: ' + formatDate(mostRecent.fechaLimite) : 'No hay tareas asignadas'}
                        </p>
                    </div>
                    <div class="mt-4 flex justify-end">
                        <span class="text-[10px] font-bold text-blue-600 uppercase tracking-widest flex items-center gap-2 group-hover:gap-3 transition-all">Explorar actividades <i class="fas fa-arrow-right"></i></span>
                    </div>
                </div>
            `;
        }).join('');

        // Si todas las asignaturas fueron filtradas por no tener pendientes
        if (tasksList.innerHTML.trim() === '') {
            tasksList.innerHTML = `
                <div class="col-span-full p-12 text-center bg-white rounded-[2rem] border border-gray-100 animate-fade-in">
                    <div class="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
                        <i class="fas fa-check-double"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800 uppercase tracking-tighter mb-2">¡Felicidades!</h3>
                    <p class="text-gray-400 text-xs font-medium uppercase tracking-widest leading-relaxed">
                        Has completado todas tus actividades para este parcial.
                    </p>
                </div>`;
        }

        // Tarea 2: Expansión Full-Viewport
        window.expandSubject = function(subj) {
            var expandedOverlay = document.createElement('div');
            expandedOverlay.id = 'expanded-subject-overlay';
            expandedOverlay.className = 'fixed inset-0 z-[2200] bg-white overflow-y-auto animate-expansion';

            var subjActivities = currentActivities.filter(function(a) { return a.asignatura === subj; });

            // Ordenar por fecha de vencimiento (más recientes primero)
            subjActivities.sort(function(a, b) {
                return new Date(b.fechaLimite || 0) - new Date(a.fechaLimite || 0);
            });

            expandedOverlay.innerHTML = `
                <div class="container mx-auto px-4 md:px-8 py-8 max-w-5xl">
                    <div class="flex items-center justify-between mb-8 sticky top-0 bg-white/90 backdrop-blur-md py-4 z-10 border-b border-gray-100">
                        <div class="flex items-center gap-4">
                            <button onclick="window.closeExpandedSubject()" class="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all">
                                <i class="fas fa-arrow-left"></i>
                            </button>
                            <div>
                                <h2 class="text-2xl font-black text-gray-900 uppercase tracking-tighter">${subj}</h2>
                                <p class="text-[10px] font-bold text-blue-600 uppercase tracking-widest">${selectedPartial}</p>
                            </div>
                        </div>
                        <div class="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold uppercase tracking-widest border border-blue-100">
                            ${subjActivities.length} Actividades Totales
                        </div>
                    </div>

                    <div id="expanded-tasks-list" class="grid grid-cols-1 gap-6 pb-20">
                        <!-- Se poblará dinámicamente -->
                    </div>
                </div>
            `;
            document.body.appendChild(expandedOverlay);
            document.body.style.overflow = 'hidden';

            var expandedList = document.getElementById('expanded-tasks-list');
            // Reutilizar lógica de renderizado de tareas (con todas las tareas)
            renderActivitiesIntoContainer(subjActivities, expandedList);
        };

        window.closeExpandedSubject = function() {
            var overlay = document.getElementById('expanded-subject-overlay');
            if (overlay) {
                overlay.classList.remove('animate-expansion');
                overlay.classList.add('animate-shrink');
                setTimeout(function() {
                    overlay.remove();
                    document.body.style.overflow = '';
                }, 400);
            }
        };
    }

    // Helper para renderizar tareas en un contenedor específico (necesario para el modo expandido)
    function renderActivitiesIntoContainer(activities, container) {
        if (!container) return;
        container.innerHTML = activities.map(function(a) { return getActivityHtml(a, true); }).join('');
    }

    function getActivityHtml(activity, isExpandedView) {
        var feedbackHtml = '';
        var actionButtonHtml = '';

        if (activity.tipoRecurso === 'GuiaEstudio' || activity.type === 'GuiaEstudio' || activity.tipoRecurso === 'MaterialApoyo') {
            var downloadLink = activity.archivoUrl ? `<a href="${activity.archivoUrl}" target="_blank" class="btn-ima-primary bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs flex items-center gap-2"><i class="fas fa-file-pdf"></i> Descargar Guía</a>` : '<span class="text-xs text-gray-400 italic">Sin archivo adjunto</span>';
            actionButtonHtml = downloadLink;
            feedbackHtml = `<div class="mt-3 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 text-[11px] text-indigo-900 font-medium"><i class="fas fa-info-circle mr-1"></i> Guía informativa de estudio para preparación académica (no requiere entrega evaluable).</div>`;
        } else if (activity.type === 'Tarea' || activity.type === 'Credito Extra' || activity.type === 'Crédito Extra') {
            if (activity.entrega) {
                var status = activity.entrega.estado;
                var isPending = (status === 'Pendiente de revisión' || status === 'Pendiente' || !status);
                var isResubmittable = (status === 'Rechazada' || status === 'Tarea incompleta');

                var statusColor = (status === 'Completada' || status === 'Revisada' || status === 'Finalizado') ? 'text-green-600' : (status === 'Rechazada' || status === 'Tarea incompleta' ? 'text-red-600' : 'text-yellow-600');
                var displayStatus = (status === 'Revisada' || status === 'Finalizado' ? 'Completada' : status);

                var fileLinkHtml = '';
                if (isPending && activity.entrega.fileId) {
                    var fileId = activity.entrega.fileId;
                    var url = activity.entrega.mimeType === 'folder'
                        ? `https://drive.google.com/drive/folders/${fileId}`
                        : `https://drive.google.com/uc?id=${fileId}`;
                    fileLinkHtml = `<div class="mt-2"><a href="${url}" target="_blank" class="text-blue-600 font-medium hover:underline text-sm flex items-center space-x-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg><span>Ver mi entrega</span></a></div>`;
                }

                var deleteBtnHtml = isPending
                    ? `<button class="btn-ima-cancel px-3 py-1 text-[10px] delete-submission-btn" data-type="${activity.type}" data-entrega-id="${activity.entrega.entregaId}">Eliminar Entrega</button>`
                    : '';

                var resubmitBtnHtml = '';
                if (isResubmittable) {
                    resubmitBtnHtml = `<button class="btn-ima-primary mt-3 w-full py-2 text-xs open-submission-modal"
                        data-task-id="${activity.tareaId}"
                        data-task-title="${activity.titulo} (Re-entrega)"
                        data-parcial="${activity.parcial || ''}"
                        data-asignatura="${activity.asignatura || ''}">Subir Parte Pendiente</button>`;
                }

                feedbackHtml = `
                    <div class="mt-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <div class="flex justify-between items-start">
                            <div>
                                <h4 class="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Estado de Entrega</h4>
                                <p class="text-sm font-semibold ${statusColor}">${displayStatus}</p>
                                ${fileLinkHtml}
                            </div>
                            ${deleteBtnHtml}
                        </div>
                        ${activity.entrega.calificacion ? `<div class="mt-3 pt-3 border-t border-gray-100"><span class="text-[10px] font-medium text-gray-400 uppercase">Nota:</span> <span class="text-sm font-semibold text-blue-600">${activity.entrega.calificacion}</span></div>` : ''}
                        ${activity.entrega.comentario ? `<div class="mt-1"><span class="text-[10px] font-medium text-gray-400 uppercase">Obs:</span> <p class="text-xs text-gray-600 italic mt-1 leading-relaxed">${activity.entrega.comentario}</p></div>` : ''}
                        ${resubmitBtnHtml}
                    </div>`;
            } else {
                var now = new Date();
                var isScheduledFuture = false;
                if (activity.horaDisponible) {
                    var availDate = new Date(activity.horaDisponible);
                    if (!isNaN(availDate.getTime()) && now < availDate) {
                        isScheduledFuture = true;
                    }
                }

                if (isScheduledFuture) {
                    actionButtonHtml = `<button class="bg-gray-100 text-gray-400 px-5 py-2 rounded-xl text-[10px] font-bold uppercase cursor-not-allowed" disabled><i class="fas fa-clock mr-1"></i> Programada para ${formatDate(activity.horaDisponible)}</button>`;
                } else {
                    actionButtonHtml = `<button class="btn-ima-primary px-5 py-2 text-xs open-submission-modal"
                        data-task-id="${activity.tareaId}"
                        data-task-title="${activity.titulo}"
                        data-parcial="${activity.parcial || ''}"
                        data-asignatura="${activity.asignatura || ''}"
                        data-fecha-limite="${activity.fechaLimite || ''}">Entregar Tarea</button>`;
                }
            }
        } else if (activity.type === 'Examen') {
            if (activity.entrega) {
                var status = activity.entrega.estado;
                var isPending = (status === 'Pendiente' || !status);
                var statusColor = (status === 'Completada' || status === 'Revisada' || status === 'Finalizado') ? 'text-green-600' : (status === 'Rechazada' ? 'text-red-600' : 'text-yellow-600');
                var displayStatus = (status === 'Revisada' || status === 'Finalizado' ? 'Completada' : status);

                var deleteBtnHtml = isPending
                    ? `<button class="btn-ima-cancel px-3 py-1 text-[10px] delete-submission-btn" data-type="Examen" data-entrega-id="${activity.entrega.entregaId}">Eliminar Entrega</button>`
                    : '';

                feedbackHtml = `
                    <div class="mt-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <div class="flex justify-between items-start">
                            <div>
                                <h4 class="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Estado de Examen</h4>
                                <p class="text-sm font-semibold ${statusColor}">${displayStatus}</p>
                            </div>
                            ${deleteBtnHtml}
                        </div>
                        ${activity.entrega.calificacion ? `<div class="mt-3 pt-3 border-t border-gray-100"><span class="text-[10px] font-medium text-gray-400 uppercase">Nota:</span> <span class="text-sm font-semibold text-purple-600">${activity.entrega.calificacion}</span></div>` : ''}
                        ${activity.entrega.comentario ? `<div class="mt-1"><span class="text-[10px] font-medium text-gray-400 uppercase">Obs:</span> <p class="text-xs text-gray-600 italic mt-1 leading-relaxed">${activity.entrega.comentario}</p></div>` : ''}
                    </div>`;
            } else {
                var estado = activity.estado || 'Inactivo';
                if (estado === 'Activo') {
                    actionButtonHtml = `<a href="exam.html?examenId=${activity.examenId}" class="btn-ima-primary bg-purple-600 hover:bg-purple-700 px-6 py-2 text-xs">Realizar Examen</a>`;
                } else {
                    actionButtonHtml = `<button class="bg-gray-100 text-gray-400 px-5 py-2 rounded-xl text-[10px] font-medium uppercase cursor-not-allowed" disabled>${estado}</button>`;
                }
            }
        }

        var statusLabel = "";
        if (activity.entrega) {
            var s = activity.entrega.estado;
            if (s === 'Completada' || s === 'Revisada' || s === 'Finalizado') {
                statusLabel = '<span class="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[8px] font-black uppercase rounded shadow-sm">Completada</span>';
            } else if (s === 'Rechazada') {
                statusLabel = '<span class="ml-2 px-2 py-0.5 bg-red-100 text-red-700 text-[8px] font-black uppercase rounded shadow-sm">Rechazada</span>';
            } else if (s === 'Tarea incompleta') {
                statusLabel = '<span class="ml-2 px-2 py-0.5 bg-orange-100 text-orange-700 text-[8px] font-black uppercase rounded shadow-sm">Incompleta</span>';
            } else {
                statusLabel = '<span class="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-700 text-[8px] font-black uppercase rounded shadow-sm">Pendiente de revisión</span>';
            }
        }

        // Tarea 3: Sistema de Feedback de Vencimiento
        var alertBadgeHtml = '';
        if (!activity.entrega) {
            var now = new Date();
            var limit = new Date(activity.fechaLimite);
            var diffDays = (limit - now) / (1000 * 60 * 60 * 24);

            if (diffDays < 0) {
                alertBadgeHtml = '<span class="ml-2 px-2 py-0.5 bg-red-100 text-red-700 text-[8px] font-black uppercase rounded shadow-sm"><i class="fas fa-exclamation-circle mr-1"></i> Vencida (-50% Pts)</span>';
            } else if (diffDays <= 3) {
                alertBadgeHtml = '<span class="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-700 text-[8px] font-black uppercase rounded shadow-sm"><i class="fas fa-clock mr-1"></i> Por Vencer</span>';
            } else if (diffDays <= 7) {
                alertBadgeHtml = '<span class="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-[8px] font-black uppercase rounded shadow-sm">A tiempo</span>';
            }
        }

        return `
            <div class="card-ima assignment-card cursor-pointer group ${isExpandedView ? 'is-expanded' : ''}" data-task-id="${activity.tareaId || activity.examenId}">
                <div class="flex justify-between items-start">
                    <div class="flex-grow">
                        <div class="flex items-center gap-2 mb-1">
                            <span class="text-[9px] font-semibold uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded">${activity.type}</span>
                            <span class="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">${activity.asignatura || 'General'}</span>
                            ${alertBadgeHtml}
                        </div>
                        <h3 class="text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors leading-tight uppercase tracking-tighter flex items-center flex-wrap">
                            ${activity.titulo}
                            ${statusLabel}
                        </h3>
                    </div>
                    <div class="flex flex-col items-end">
                        <span class="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">${formatDate(activity.fechaLimite)}</span>
                        ${!isExpandedView ? `<svg class="w-4 h-4 text-gray-300 transform group-[.is-expanded]:rotate-180 transition-transform duration-200 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 9l-7 7-7-7"></path></svg>` : ''}
                    </div>
                </div>
                <div class="assignment-content overflow-hidden ${isExpandedView ? 'max-h-[1200px]' : 'max-h-0'} transition-all duration-300 ease-in-out group-[.is-expanded]:max-h-[1200px]">
                    <div class="pt-4 mt-4 border-t border-gray-50">
                        <div class="assignment-content-scroll scroll-minimalist mb-4">
                            <div class="text-gray-600 text-sm font-medium mb-5 leading-relaxed quill-content">${window.sanitizarHTMLTecnico(activity.descripcion) || 'Sin descripción.'}</div>
                        </div>
                        <div class="flex justify-center md:justify-start">
                            ${actionButtonHtml}
                        </div>
                        ${feedbackHtml}
                    </div>
                </div>
            </div>
        `;
    }

    function renderActivities(inputFiltered) {
        // REQ: Extra Credit Visibility Logic (v7.6.1)
        var hasRejected = allActivitiesData.some(function(a) {
            return a.entrega && (a.entrega.estado === 'Rechazada' || a.entrega.estado === 'Tarea incompleta');
        });

        var filtered = inputFiltered.filter(function(a) {
            if (a.type === 'Crédito Extra' || a.type === 'Credito Extra') {
                return hasRejected;
            }
            return true;
        });

        if (!filtered || filtered.length === 0) {
            tasksList.innerHTML = `
                <div class="col-span-full p-12 text-center bg-white rounded-[2rem] border border-gray-100 animate-fade-in">
                    <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h3 class="text-lg font-bold text-gray-800 uppercase tracking-tighter mb-2">¡Todo al día!</h3>
                    <p class="text-gray-400 text-xs font-medium uppercase tracking-widest leading-relaxed">
                        No hay actividades pendientes ni registradas para esta materia en el parcial seleccionado.
                    </p>
                </div>`;
            return;
        }
        tasksList.innerHTML = filtered.map(function(a) { return getActivityHtml(a); }).join('');
    }

    // --- Lógica del Modal ---
    var currentTaskFechaLimite = null;
    function openSubmissionModal(taskId, taskTitle, parcial, asignatura, fechaLimite) {
        currentTaskId = taskId;
        currentTaskParcial = parcial;
        currentTaskAsignatura = asignatura;
        currentTaskFechaLimite = fechaLimite;
        modalTaskTitle.textContent = taskTitle;
        uploadedFiles = [];
        currentFolderId = null;
        isSubmitting = false; // Resetear flag al abrir

        uploadedFilesList.innerHTML = '';
        uploadedFilesContainer.classList.add('hidden');
        filePreviewContainer.classList.add('hidden');
        fileInput.value = '';

        var textResp = document.getElementById('submission-text-response');
        var extLink = document.getElementById('submission-external-link');
        var privComment = document.getElementById('submission-private-comment');
        if (textResp) { textResp.value = ''; textResp.oninput = updateConfirmButtonState; }
        if (extLink) { extLink.value = ''; extLink.oninput = updateConfirmButtonState; }
        if (privComment) { privComment.value = ''; }

        updateConfirmButtonState();

        submissionModal.classList.remove('hidden');
    }

    async function closeSubmissionModal() {
        if (activeUploads > 0 && !isSubmitting) {
            if (!confirm('Hay una subida en progreso. ¿Estás seguro de cerrar el modal?')) return;
        }

        // Solo mostrar advertencia si NO estamos en proceso de submit y hay archivos (Req 2)
        if (uploadedFiles.length > 0 && !isSubmitting) {
            if (confirm('«Los archivos cargados se perderán si abandona esta entrega. ¿Desea continuar?»')) {
                // Eliminar archivos temporales silenciosamente en segundo plano
                var filesToDelete = [...uploadedFiles];
                uploadedFiles = [];
                filesToDelete.forEach(function(f) {
                    fetchApi('TASK', 'deleteFile', { fileId: f.fileId }).catch(function(e) { console.warn("Fallo limpieza silenciosa:", e); });
                });
            } else {
                return;
            }
        }

        submissionModal.classList.add('hidden');
        submissionForm.reset();
        uploadedFilesList.innerHTML = '';
        uploadedFilesContainer.classList.add('hidden');
        updateConfirmButtonState();
        isSubmitting = false;
    }

    function updateConfirmButtonState() {
        if (!confirmSubmissionBtn) return;
        var textVal = document.getElementById('submission-text-response')?.value.trim() || '';
        var linkVal = document.getElementById('submission-external-link')?.value.trim() || '';
        var hasContent = uploadedFiles.length > 0 || textVal.length > 0 || linkVal.length > 0;

        if (hasContent && activeUploads === 0) {
            confirmSubmissionBtn.disabled = false;
            confirmSubmissionBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        } else {
            confirmSubmissionBtn.disabled = true;
            confirmSubmissionBtn.classList.add('opacity-50', 'cursor-not-allowed');
        }
    }

    function handleActivityClick(e) {
        var assignmentCard = e.target.closest('.assignment-card');
        var isButton = e.target.closest('button, a');

        if (assignmentCard && !isButton) {
            var alreadyExpanded = assignmentCard.classList.contains('is-expanded');
            // Collapse all in current container
            var container = assignmentCard.parentElement;
            container.querySelectorAll('.assignment-card').forEach(function(card) {
                card.classList.remove('is-expanded');
            });
            // Toggle if not already expanded
            if (!alreadyExpanded) {
                assignmentCard.classList.add('is-expanded');
                if (window.setupCodeCopyButtons) {
                    setTimeout(function() { window.setupCodeCopyButtons(); }, 350);
                }
            }
            return;
        }

        if (e.target && e.target.classList.contains('open-submission-modal')) {
            var ds = e.target.dataset;
            openSubmissionModal(ds.taskId, ds.taskTitle, ds.parcial, ds.asignatura, ds.fechaLimite);
        }

        if (e.target && e.target.classList.contains('delete-submission-btn')) {
            var type = e.target.dataset.type;
            var entregaId = e.target.dataset.entregaId;

            if (confirm('ATENCIÓN: Al eliminar tu entrega podrías perder la nota de calificación')) {
                var btn = e.target;
                btn.disabled = true;
                btn.textContent = 'Eliminando...';
                fetchApi(type === 'Examen' ? 'EXAM' : 'TASK', type === 'Examen' ? 'deleteExamSubmission' : 'deleteSubmission', { entregaId: entregaId })
                    .then(function(result) {
                        if (result.status === 'success') {
                            alert('Entrega eliminada correctamente.');
                            fetchAllActivities();
                            if (window.closeExpandedSubject) window.closeExpandedSubject();
                        } else {
                            throw new Error(result.message);
                        }
                    })
                    .catch(function(error) {
                        alert('Error al eliminar entrega: ' + error.message);
                        btn.disabled = false;
                        btn.textContent = 'Eliminar Entrega';
                    });
            }
        }
    }

    if (tasksList) {
        tasksList.addEventListener('click', handleActivityClick);
    }

    // --- (Req 3.3) Optimizador de Subida de Alta Fidelidad ---
    var uploadQueue = [];

    /**
     * Segmentación Lógica por Páginas (Object-Level Parsing) para PDF (Tarea 1)
     * Divide un PDF en partes independientes válidas y legibles.
     */
    async function splitPdfLogically(file, partsCount) {
        try {
            var arrayBuffer = await file.arrayBuffer();
            var pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
            var totalPages = pdfDoc.getPageCount();
            var pagesPerPart = Math.ceil(totalPages / partsCount);
            var segments = [];

            for (var i = 0; i < partsCount; i++) {
                var startPage = i * pagesPerPart;
                var endPage = Math.min((i + 1) * pagesPerPart, totalPages);

                if (startPage >= totalPages) break;

                var newPdf = await PDFLib.PDFDocument.create();
                var pagesToCopy = [];
                for (var j = 0; j < (endPage - startPage); j++) {
                    pagesToCopy.push(startPage + j);
                }
                var copiedPages = await newPdf.copyPages(pdfDoc, pagesToCopy);

                copiedPages.forEach(function(page) { newPdf.addPage(page); });

                var pdfBytes = await newPdf.save();
                segments.push(new Blob([pdfBytes], { type: 'application/pdf' }));
            }
            return segments;
        } catch (e) {
            console.error("[IMA-PDF] Error en segmentación lógica:", e);
            throw new Error("No se pudo procesar la estructura del PDF. El archivo podría estar protegido o dañado.");
        }
    }

    async function compressImage(file) {
        return new Promise(function(resolve) {
            var reader = new FileReader();
            reader.onload = function(e) {
                var img = new Image();
                img.onload = function() {
                    var canvas = document.createElement('canvas');
                    var width = img.width;
                    var height = img.height;
                    var MAX_SIZE = 1200;
                    if (width > height) {
                        if (width > MAX_SIZE) { height *= MAX_SIZE / width; width = MAX_SIZE; }
                    } else {
                        if (height > MAX_SIZE) { width *= MAX_SIZE / height; height = MAX_SIZE; }
                    }
                    canvas.width = width; canvas.height = height;
                    var ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 0.8));
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    async function startAutomatedUpload(files) {
        if (files.length === 0 || activeUploads > 0) return;

        // Configuración de Límites y Fragmentación (Tarea 1: Multipart Reengineering)
        var CHUNK_THRESHOLD = 9.5 * 1024 * 1024; // 9.5MB (Activador de Esquema de Segmentación Binaria Autónoma)
        var CHUNK_SIZE = 5 * 1024 * 1024; // 5MB por fragmento (Optimizado para evitar Gateway Timeout)

        filePreviewContainer.classList.remove('hidden');
        uploadedFilesContainer.classList.remove('hidden');

        for (var i_f = 0; i_f < files.length; i_f++) {
            var currentFile = files[i_f];
            if (uploadedFiles.some(function(u) { return u.fileName === currentFile.name && u.size === currentFile.size; })) continue;

            var currentFileName = currentFile.name;
            var currentFileSize = currentFile.size;

            var li = document.createElement('li');
            li.className = 'flex flex-col text-sm text-gray-700 bg-white p-3 rounded-xl border border-gray-100 shadow-sm animate-fade-in-up gap-3';

            var thumbnailHtml = '<div class="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400"><i class="fas fa-file"></i></div>';
            var ext = currentFileName.split('.').pop().toLowerCase();

            if (currentFile.type.startsWith('image/') || ext === 'heic') {
                if (ext === 'heic') {
                    thumbnailHtml = '<div class="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-400"><i class="fas fa-image"></i></div>';
                } else {
                    var tempUrl = URL.createObjectURL(currentFile);
                    thumbnailHtml = `<img src="${tempUrl}" class="w-12 h-12 object-cover rounded-lg shadow-inner">`;
                }
            } else if (currentFile.type === 'application/pdf' || ext === 'pdf') {
                thumbnailHtml = '<div class="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center text-red-400"><i class="fas fa-file-pdf"></i></div>';
            } else if (['html', 'css', 'js', 'psc'].includes(ext)) {
                var colors = { html: 'text-orange-500', css: 'text-blue-500', js: 'text-yellow-500', psc: 'text-green-500' };
                var icons = { html: 'fa-code', css: 'fa-css3', js: 'fa-js', psc: 'fa-terminal' };
                thumbnailHtml = `<div class="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center ${colors[ext] || 'text-gray-400'}"><i class="fas ${icons[ext] || 'fa-file-code'}"></i></div>`;
            }

            li.innerHTML = `
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3 truncate">
                        ${thumbnailHtml}
                        <div class="truncate">
                            <p class="truncate text-xs font-bold text-gray-800 uppercase tracking-tighter">${currentFileName}</p>
                            <p class="text-[10px] text-gray-400 font-medium uppercase tracking-widest" id="upload-progress-text">Preparando...</p>
                        </div>
                    </div>
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    </div>
                </div>
                <div class="w-full bg-gray-50 h-1.5 rounded-full overflow-hidden border border-gray-100">
                    <div id="upload-progress-bar" class="bg-blue-600 h-full transition-all duration-300" style="width: 0%"></div>
                </div>
            `;
            uploadedFilesList.appendChild(li);

            activeUploads++;
            updateConfirmButtonState();

            try {
                var uploadResult;
                var progressSpan = li.querySelector('#upload-progress-text');
                var progressBar = li.querySelector('#upload-progress-bar');
                var fileData;
                var mimeType = currentFile.type;

                if (currentFile.name.toLowerCase().endsWith('.pdf')) {
                    mimeType = 'application/pdf';
                }

                if (currentFile.type.startsWith('image/') && !currentFile.name.toLowerCase().endsWith('.heic')) {
                    progressSpan.textContent = "Optimizando...";
                    if (progressBar) progressBar.style.width = '10%';
                    var optimizedDataUrl = await compressImage(currentFile);
                    fileData = optimizedDataUrl.split(',')[1];
                } else {
                    fileData = await new Promise(function(resolve, reject) {
                        var reader = new FileReader();
                        reader.onload = function() {
                            var base64 = reader.result.split(',')[1];
                            if (!base64) reject(new Error("Fallo en conversión Base64"));
                            resolve(base64);
                        };
                        reader.onerror = function() { reject(new Error("Error de lectura de archivo")); };
                        reader.readAsDataURL(currentFile);
                    });
                }

                var fileSize = currentFile.size;

                if (window.uploadResumableFile && fileSize >= CHUNK_THRESHOLD) {
                    await new Promise(function(resolveUpload, rejectUpload) {
                        window.uploadResumableFile(currentFile, {
                            userId: currentUser.userId || currentUser.id,
                            tareaId: currentTaskId,
                            chunkSize: CHUNK_SIZE
                        }, {
                            onProgress: function(percent, statusMsg, etaSec) {
                                if (progressBar) progressBar.style.width = percent + '%';
                                if (progressSpan) progressSpan.textContent = statusMsg;
                            },
                            onError: function(err) {
                                rejectUpload(new Error(err));
                            },
                            onSuccess: function(res) {
                                uploadResult = { status: 'success', data: { fileId: res.fileId, folderId: res.folderId, mimeType: 'folder' } };
                                resolveUpload();
                            }
                        });
                    });
                } else if (fileSize >= CHUNK_THRESHOLD) {
                    var totalChunks = Math.ceil(fileSize / CHUNK_SIZE);
                    var segments = [];

                    if (mimeType === 'application/pdf') {
                        progressSpan.textContent = "Analizando estructura PDF...";
                        segments = await splitPdfLogically(currentFile, totalChunks);
                    } else {
                        // Fallback para otros binarios (rebanado plano)
                        for (var i = 0; i < totalChunks; i++) {
                            var start = i * CHUNK_SIZE;
                            var end = Math.min(start + CHUNK_SIZE, fileSize);
                            segments.push(currentFile.slice(start, end, currentFile.type));
                        }
                    }

                    for (var i = 0; i < segments.length; i++) {
                        var percent = Math.round((i / segments.length) * 100);
                        progressSpan.textContent = 'Parte ' + (i + 1) + ' de ' + segments.length + ' (' + percent + '%)';
                        if (progressBar) progressBar.style.width = percent + '%';

                        var blobChunk = segments[i];
                        var chunkData = await new Promise(function(resolve, reject) {
                            var reader = new FileReader();
                            reader.onload = function() {
                                var base64 = reader.result.split(',')[1];
                                if (!base64) reject(new Error("Fallo en conversión Base64"));
                                resolve(base64);
                            };
                            reader.onerror = function() { reject(new Error("Error de lectura de archivo")); };
                            reader.readAsDataURL(blobChunk);
                        });

                        // Nombramiento Estructurado (Tarea 1)
                        var partFileName = currentFileName.split('.')[0] + ' - Parte ' + (i + 1) + ' de ' + segments.length + '.' + currentFileName.split('.').pop();

                        var success = false;
                        var attempts = 0;
                        while (!success && attempts < 5) {
                            try {
                                // Subida Directa e Independiente (Evita Timeout en Reconstrucción)
                                var chunkRes = await fetchApi('TASK', 'uploadFile', {
                                    userId: currentUser.userId,
                                    tareaId: currentTaskId,
                                    fileName: partFileName,
                                    fileData: chunkData,
                                    parcial: currentTaskParcial,
                                    asignatura: currentTaskAsignatura
                                });

                                if (chunkRes.status === 'success') {
                                    success = true;
                                    uploadResult = chunkRes; // El último chunk define el folderId final
                                    currentFolderId = chunkRes.data.folderId;
                                } else throw new Error(chunkRes.message || "Error en subida de parte");
                            } catch (e) {
                                attempts++;
                                console.warn('[IMA-UPLOAD] Intento ' + attempts + '/5 fallido para parte ' + (i + 1));
                                if (attempts >= 5) throw e;
                                await new Promise(function(r) { setTimeout(r, 2000 * attempts); });
                            }
                        }
                    }
                    if (progressBar) progressBar.style.width = '100%';
                    progressSpan.textContent = "Partes subidas";
                } else {
                    progressSpan.textContent = "Subiendo...";
                    if (progressBar) progressBar.style.width = '50%';
                    uploadResult = await fetchApi('TASK', 'uploadFile', {
                        userId: currentUser.userId, tareaId: currentTaskId,
                        fileName: currentFileName, fileData: fileData,
                        parcial: currentTaskParcial, asignatura: currentTaskAsignatura
                    });
                    if (progressBar) progressBar.style.width = '100%';
                }

                if (uploadResult.status === 'success') {
                    var uploadedData = uploadResult.data;
                    // REQ: Si el archivo fue segmentado (o hay varios), la entrega final debe apuntar a la carpeta (Tarea 1)
                    var finalMimeType = fileSize >= CHUNK_THRESHOLD ? 'folder' : uploadedData.mimeType;
                    var finalFileId = fileSize >= CHUNK_THRESHOLD ? uploadedData.folderId : uploadedData.fileId;

                    uploadedFiles.push({
                        fileId: finalFileId,
                        driveFileId: uploadedData.fileId,
                        fileName: currentFileName,
                        size: currentFileSize,
                        mimeType: finalMimeType
                    });
                    currentFolderId = uploadedData.folderId;

                    li.innerHTML = `
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-3 truncate">
                                ${thumbnailHtml}
                                <div class="truncate">
                                    <p class="truncate text-xs font-bold text-gray-800 uppercase tracking-tighter">${currentFileName}</p>
                                    <p class="text-[10px] text-green-600 font-bold uppercase tracking-widest">Listo</p>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
                                <button type="button" class="text-red-400 hover:text-red-600 remove-file-btn p-1 transition-all hover:scale-110" data-file-id="${uploadedData.fileId}">
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>
                        </div>
                    `;
                } else throw new Error(uploadResult.message);

            } catch (error) {
                console.error("Error detallado de subida:", error);
                var friendlyMsg = "Error inesperado";
                var msg = error.message.toLowerCase();
                if (msg.includes("network") || msg.includes("fetch")) friendlyMsg = "Error de conexión";
                else if (msg.includes("large") || msg.includes("size")) friendlyMsg = "Archivo demasiado grande";
                else if (msg.includes("quota") || msg.includes("storage")) friendlyMsg = "Error de almacenamiento";
                else if (msg.includes("corrupt")) friendlyMsg = "Archivo dañado";
                else if (msg.includes("permission") || msg.includes("access")) friendlyMsg = "Error de permisos";

                li.innerHTML = `
                    <div class="flex items-center justify-between w-full p-1 bg-red-50 rounded border border-red-100">
                        <div class="flex items-center gap-2 truncate">
                            <i class="fas fa-exclamation-circle text-red-500 text-xs"></i>
                            <span class="text-red-600 text-[10px] truncate font-bold uppercase tracking-tighter">${friendlyMsg}: ${currentFileName}</span>
                        </div>
                        <button class="text-[10px] text-red-800 font-black ml-2 hover:bg-red-100 px-1.5 py-0.5 rounded" onclick="this.closest('li').remove()">✕</button>
                    </div>`;
            } finally {
                activeUploads--;
                updateConfirmButtonState();
            }
        }
        filePreviewContainer.classList.add('hidden');
        fileInput.value = '';
    }

    if (fileInput) {
        fileInput.addEventListener('change', async function(e) {
            var files = Array.from(e.target.files);
            if (files.length === 0) return;

            var MAX_SIZE_MB = 50;
            var ALLOWED_EXT = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'heic', 'pdf', 'html', 'css', 'js', 'psc', 'xlsx'];

            var validFiles = [];
            for (var i = 0; i < files.length; i++) {
                var file = files[i];
                var ext = file.name.split('.').pop().toLowerCase();
                var sizeMB = file.size / (1024 * 1024);

                if (!ALLOWED_EXT.includes(ext)) {
                    alert('El archivo "' + file.name + '" no tiene un formato permitido.');
                    continue;
                }
                if (sizeMB > MAX_SIZE_MB) {
                    alert('El archivo "' + file.name + '" excede el límite de ' + MAX_SIZE_MB + 'MB.');
                    continue;
                }
                validFiles.push(file);
            }

            if (validFiles.length > 0) {
                startAutomatedUpload(validFiles);
            } else {
                fileInput.value = '';
            }
        });
    }

    if (cancelSubmissionBtn) cancelSubmissionBtn.addEventListener('click', closeSubmissionModal);

    if (uploadedFilesList) {
        uploadedFilesList.addEventListener('click', async function(e) {
            var btn = e.target.closest('.remove-file-btn');
            if (btn) {
                var fileId = btn.dataset.fileId;
                var li = btn.closest('li');

                // (A-30) Eliminar archivo remoto
                btn.disabled = true;
                li.style.opacity = '0.5';

                try {
                    // Se intenta eliminar de Drive pero no bloqueamos si falla la red
                    await fetchApi('TASK', 'deleteFile', { fileId: fileId });
                } catch (error) {
                    console.error("Error al eliminar archivo remoto:", error);
                }

                uploadedFiles = uploadedFiles.filter(function(f) { return f.fileId !== fileId && f.driveFileId !== fileId; });
                li.remove();
                if (uploadedFiles.length === 0) {
                    uploadedFilesContainer.classList.add('hidden');
                }
                updateConfirmButtonState();
            }
        });
    }

    if (submissionForm) {
        submissionForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            // Protección contra duplicados y subidas incompletas (Req 3)
            if (isSubmitting || uploadedFiles.length === 0 || activeUploads > 0) return;

            isSubmitting = true; // Bloquear nuevas acciones (Req 3.1)
            confirmSubmissionBtn.disabled = true;
            confirmSubmissionBtn.classList.add('btn-loading');
            confirmSubmissionBtn.textContent = 'Procesando...'; // Estado de procesamiento (Req 3.3)

            try {
                // Tarea 3: Regla de Puntuación Tardía y Aviso al Usuario
                var isLate = false;
                if (currentTaskFechaLimite) {
                    var now = new Date();
                    var limit = new Date(currentTaskFechaLimite);
                    if (now > limit) isLate = true;
                }

                if (isLate) {
                    if (!confirm('¡ATENCIÓN! Esta actividad ya venció. Al realizar la entrega fuera de tiempo, el sistema aplicará automáticamente una penalización del 50% sobre la calificación obtenida. ¿Desea continuar con la entrega tardía?')) {
                        isSubmitting = false;
                        confirmSubmissionBtn.disabled = false;
                        confirmSubmissionBtn.classList.remove('btn-loading');
                        confirmSubmissionBtn.textContent = 'Entregar Tarea';
                        return;
                    }
                }

                var finalFileId = uploadedFiles[0].fileId;
                var finalMimeType = uploadedFiles[0].mimeType;

                if (uploadedFiles.length > 1) {
                    finalFileId = currentFolderId;
                    finalMimeType = 'folder';
                }

                var textoRespuestaVal = document.getElementById('submission-text-response')?.value || '';
                var enlaceExternoVal = document.getElementById('submission-external-link')?.value || '';
                var observacionesVal = document.getElementById('submission-private-comment')?.value || '';

                var payload = {
                    userId: currentUser.userId,
                    tareaId: currentTaskId,
                    fileId: finalFileId,
                    mimeType: finalMimeType,
                    textoRespuesta: textoRespuestaVal,
                    enlaceExterno: enlaceExternoVal,
                    observaciones: observacionesVal,
                    isLate: isLate
                };

                var result = await fetchApi('TASK', 'submitAssignment', payload);
                if (result.status === 'success') {
                    // Operación exitosa: limpiar archivos para evitar advertencia (Caso 2)
                    uploadedFiles = [];
                    var confirmMsg = '¡Tarea entregada exitosamente!';
                    if (result.data && result.data.submissionToken) {
                        confirmMsg += '\nComprobante de entrega: ' + result.data.submissionToken;
                    }
                    alert(confirmMsg);
                    closeSubmissionModal();
                    fetchAllActivities();
                } else {
                    throw new Error(result.message);
                }
            } catch (error) {
                alert('Error al finalizar la entrega: ' + error.message);
                isSubmitting = false; // Permitir re-intento si falló el servidor
            } finally {
                confirmSubmissionBtn.disabled = false;
                confirmSubmissionBtn.classList.remove('btn-loading');
                confirmSubmissionBtn.textContent = 'Entregar Tarea';
                updateConfirmButtonState();
            }
        });
    }



    /**
     * WhatsApp Group Button Logic
     */
    window.initWhatsAppButton = async function() {
        var waActive = document.getElementById('wa-group-btn');
        var waDisabled = document.getElementById('wa-group-btn-disabled');
        if (!waActive || !waDisabled) return;

        try {
            // [REQ-EXP-006] [Requerimientos de Expansión y Desarrollo] - Integración de grupos de WhatsApp por grado y vista de asignaturas autorizadas.
            var res = await fetchApi('ACADEMIC', 'getWhatsAppLink', {
                grado: currentUser.grado
            });

            if (res.status === 'success' && res.link) {
                waActive.href = res.link;
                waActive.classList.remove('hidden');
                waDisabled.classList.add('hidden');
            } else {
                waActive.classList.add('hidden');
                waDisabled.classList.remove('hidden');
                waDisabled.innerHTML = '<svg class="w-6 h-6 fill-current opacity-50" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.18-2.587-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217s.231.001.332.005c.101.004.242-.038.379.292.144.35.492 1.2.535 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.044c.101-.116.433-.506.549-.68.116-.174.231-.144.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zM12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg> Grupo no disponible para tu grado';
            }
        } catch (e) {
            console.error("Error fetching WhatsApp link:", e);
            waActive.classList.add('hidden');
            waDisabled.classList.remove('hidden');
        }
    };

    // --- Comprobantes de pago: consulta y vista privada mediante ACCOUNTING ---
    var voucherPreviewObjectUrl = null;

    function closeStudentVoucherPreview() {
        var modal = document.getElementById('student-voucher-preview-modal');
        if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
        if (voucherPreviewObjectUrl) {
            URL.revokeObjectURL(voucherPreviewObjectUrl);
            voucherPreviewObjectUrl = null;
        }
    }

    async function showStudentVoucherFile(comprobanteId, button) {
        if (!comprobanteId) return;
        if (button) {
            button.disabled = true;
            button.textContent = 'Cargando archivo...';
        }
        try {
            closeStudentVoucherPreview();
            var result = await fetchApi('ACCOUNTING', 'getPaymentVoucherFile', { comprobanteId: comprobanteId });
            if (!result || result.status !== 'success' || result.encoding !== 'base64' || !result.fileData) {
                throw new Error((result && result.message) || 'No fue posible recuperar el comprobante.');
            }

            var binary = atob(result.fileData);
            var bytes = new Uint8Array(binary.length);
            for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            var blob = new Blob([bytes], { type: result.mimeType || 'application/octet-stream' });
            voucherPreviewObjectUrl = URL.createObjectURL(blob);

            var overlay = document.createElement('div');
            overlay.id = 'student-voucher-preview-modal';
            overlay.className = 'fixed inset-0 z-[10020] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 md:p-6';
            var panel = document.createElement('div');
            panel.className = 'w-full max-w-5xl max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col';
            var header = document.createElement('div');
            header.className = 'flex items-center justify-between gap-3 p-4 border-b border-slate-200';
            var title = document.createElement('h3');
            title.className = 'text-sm font-black text-slate-800 truncate';
            title.textContent = result.fileName || 'Comprobante de pago';
            var actions = document.createElement('div');
            actions.className = 'flex items-center gap-2 flex-shrink-0';
            var download = document.createElement('a');
            download.href = voucherPreviewObjectUrl;
            download.download = result.fileName || 'comprobante';
            download.className = 'px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold';
            download.textContent = 'Descargar';
            var close = document.createElement('button');
            close.type = 'button';
            close.className = 'px-3 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold';
            close.textContent = 'Cerrar';
            close.addEventListener('click', closeStudentVoucherPreview);
            actions.appendChild(download);
            actions.appendChild(close);
            header.appendChild(title);
            header.appendChild(actions);

            var content = document.createElement('div');
            content.className = 'min-h-0 flex-1 overflow-auto bg-slate-100 p-2';
            if (result.mimeType === 'application/pdf') {
                var frame = document.createElement('iframe');
                frame.title = 'Vista previa del comprobante';
                frame.src = voucherPreviewObjectUrl;
                frame.className = 'w-full h-[75vh] bg-white rounded-lg';
                content.appendChild(frame);
            } else if (String(result.mimeType || '').indexOf('image/') === 0) {
                var image = document.createElement('img');
                image.alt = 'Vista previa del comprobante';
                image.src = voucherPreviewObjectUrl;
                image.className = 'block max-w-full max-h-[75vh] mx-auto object-contain';
                content.appendChild(image);
            } else {
                throw new Error('El tipo de archivo recibido no admite vista previa.');
            }

            panel.appendChild(header);
            panel.appendChild(content);
            overlay.appendChild(panel);
            overlay.addEventListener('click', function(event) {
                if (event.target === overlay) closeStudentVoucherPreview();
            });
            document.body.appendChild(overlay);
        } catch (error) {
            closeStudentVoucherPreview();
            alert('No se pudo abrir el comprobante: ' + error.message);
        } finally {
            if (button) {
                button.disabled = false;
                button.textContent = 'Ver comprobante';
            }
        }
    }

    async function renderStudentPaymentVouchers() {
        var container = document.getElementById('student-financial-container');
        if (!container) return;
        container.innerHTML = '<div class="text-center py-8 text-slate-400 text-xs"><i class="fas fa-spinner fa-spin mr-2"></i>Consultando comprobantes...</div>';
        try {
            var response = await fetchApi('ACCOUNTING', 'getPaymentVouchers', {});
            if (!response || response.status !== 'success') {
                throw new Error((response && response.message) || 'No fue posible consultar los comprobantes.');
            }
            var vouchers = Array.isArray(response.comprobantes) ? response.comprobantes : [];
            container.innerHTML = '';

            var heading = document.createElement('div');
            heading.className = 'flex flex-col sm:flex-row sm:items-center justify-between gap-2';
            var headingText = document.createElement('div');
            var title = document.createElement('h2');
            title.className = 'text-lg font-black text-slate-900';
            title.textContent = 'Comprobantes de pago';
            var description = document.createElement('p');
            description.className = 'text-xs text-slate-500 mt-1';
            description.textContent = 'Los archivos se consultan mediante autorización del servidor; no se abre un enlace público de Drive.';
            headingText.appendChild(title);
            headingText.appendChild(description);
            var refresh = document.createElement('button');
            refresh.type = 'button';
            refresh.className = 'px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold';
            refresh.textContent = 'Actualizar';
            refresh.addEventListener('click', renderStudentPaymentVouchers);
            heading.appendChild(headingText);
            heading.appendChild(refresh);
            container.appendChild(heading);

            if (!vouchers.length) {
                var empty = document.createElement('div');
                empty.className = 'p-6 text-center bg-white border border-slate-200 rounded-2xl text-xs text-slate-500';
                empty.textContent = 'No hay comprobantes de pago registrados.';
                container.appendChild(empty);
                return;
            }

            var list = document.createElement('div');
            list.className = 'space-y-3';
            vouchers.forEach(function(voucher) {
                var card = document.createElement('article');
                card.className = 'p-4 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3';
                var details = document.createElement('div');
                details.className = 'min-w-0 space-y-1';
                var id = document.createElement('h3');
                id.className = 'text-xs font-black text-slate-900';
                id.textContent = String(voucher.comprobanteId || 'Comprobante');
                var metadata = document.createElement('p');
                metadata.className = 'text-[11px] text-slate-500';
                var dateValue = voucher.fecha ? new Date(voucher.fecha) : null;
                var dateText = dateValue && !isNaN(dateValue.getTime()) ? window.IMARegionalFormatters.formatDate(dateValue) : 'Fecha no disponible';
                metadata.textContent = dateText + ' · ' + String(voucher.metodoPago || 'Método no indicado') + ' · Ref. ' + String(voucher.referencia || 'N/D');
                var amount = document.createElement('p');
                amount.className = 'text-sm font-black text-slate-800';
                amount.textContent = window.IMARegionalFormatters.formatCurrency(voucher.montoReportado);
                var state = document.createElement('span');
                state.className = 'inline-flex text-[10px] font-bold uppercase tracking-wide text-blue-700 bg-blue-50 rounded-full px-2.5 py-1';
                state.textContent = String(voucher.estado || 'Sin estado');
                details.appendChild(id);
                details.appendChild(metadata);
                details.appendChild(amount);
                details.appendChild(state);

                var action = document.createElement('button');
                action.type = 'button';
                action.className = 'px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50';
                action.textContent = 'Ver comprobante';
                action.disabled = !voucher.tieneComprobante;
                if (!voucher.tieneComprobante) {
                    action.textContent = 'Sin archivo adjunto';
                } else {
                    action.addEventListener('click', function() {
                        showStudentVoucherFile(voucher.comprobanteId, action);
                    });
                }
                card.appendChild(details);
                card.appendChild(action);
                list.appendChild(card);
            });
            container.appendChild(list);
        } catch (error) {
            container.innerHTML = '';
            var errorBox = document.createElement('div');
            errorBox.className = 'p-5 rounded-2xl border border-red-200 bg-red-50 text-red-700 text-xs';
            errorBox.textContent = 'Error al cargar los comprobantes: ' + error.message;
            container.appendChild(errorBox);
        }
    }

    // --- Sistema de Pestañas Principal (Tarea 1 - Fase Diagnóstico) ---
    var tabActivities = document.getElementById('tab-activities');
    var tabProgress = document.getElementById('tab-progress');
    var tabFinancial = document.getElementById('tab-financial');
    var viewActivities = document.getElementById('view-activities');
    var viewProgress = document.getElementById('view-progress');
    var viewFinancial = document.getElementById('view-financial');
    var activeTabClass = "px-8 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 bg-blue-600 text-white shadow-lg shadow-blue-100";
    var inactiveTabClass = "px-8 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 text-gray-500 hover:bg-white hover:text-blue-600";

    function activateStudentTab(tabName) {
        var tabs = { activities: tabActivities, progress: tabProgress, financial: tabFinancial };
        var views = { activities: viewActivities, progress: viewProgress, financial: viewFinancial };
        Object.keys(tabs).forEach(function(key) {
            if (tabs[key]) tabs[key].className = key === tabName ? activeTabClass : inactiveTabClass;
            if (views[key]) views[key].classList.toggle('hidden', key !== tabName);
        });
    }

    if (tabActivities && tabProgress && tabFinancial && viewActivities && viewProgress && viewFinancial) {
        tabActivities.addEventListener('click', function() {
            activateStudentTab('activities');
        });

        tabProgress.addEventListener('click', function() {
            activateStudentTab('progress');
            // Asegurar que las métricas se rendericen al cambiar a la pestaña
            window.renderStudentExpediente(allActivitiesData);
        });

        tabFinancial.addEventListener('click', function() {
            activateStudentTab('financial');
            renderStudentPaymentVouchers();
        });
    }

    fetchAllActivities();
    initWhatsAppButton();

    // REQ: Reactive Scope Synchronization (v7.7.1)
    document.addEventListener('academic-scope-updated', function() {
        if (isFetchingActivities) return;
        console.log("[Student] Academic scope updated, refreshing activities...");
        // Forzar limpieza de cache local para asegurar datos frescos tras cambio de alcance
        if (window.PersistenceManager) {
            window.PersistenceManager.delete('cache_estudiante_dashboard').then(function() {
                fetchAllActivities();
            });
        } else {
            fetchAllActivities();
        }
    });

    async function fetchAndRenderLearningProfile(dataOnly = false) {
        var cacheKeyProfile = 'cache_estudiante_profile_' + (currentUser.userId || 'default');
        if (window.PersistenceManager) {
            var cached = await window.PersistenceManager.get(cacheKeyProfile);
            if (cached && cached.data && !dataOnly) {
                renderLearningProfileData(cached.data);
            }
        }

        try {
            var res = await fetchApi('USER', 'getLearningProfile', { userId: currentUser.userId }, 0, {
                store: cacheKeyProfile,
                onUpdate: function(data) {
                    if (!dataOnly) renderLearningProfileData(data.data || data);
                }
            });
            if (res.status === 'success' && res.data && res.data.length > 0) {
                if (dataOnly) return res.data;
                renderLearningProfileData(res.data);
            }
            return null;
        } catch (e) {
            console.error("Error al cargar perfil de dominio:", e);
            if (!dataOnly) renderLearningProfileData([]);
            return null;
        }
    }

    function renderLearningProfileData(profileData) {
        var profileContainer = document.getElementById('learning-profile-integration');
        var metricsBody = document.getElementById('student-metrics-body');

        // REQ: Defensive Data Validation (v7.7.1)
        if (!Array.isArray(profileData)) profileData = [];

        // REQ 3: Muestra mínima local para renderizado de tabla (Modulo 3.1)
        var validData = (profileData || []).filter(function(i) { return i.intentos >= 5; });

        if (metricsBody) {
            if (validData.length > 0) {
                // Calcular promedios para la tabla superior
                var sumIAK = 0, sumRCE = 0, sumCONS = 0, count = 0;
                validData.forEach(function(d) {
                    if (d.iak !== undefined) {
                        sumIAK += d.iak;
                        sumRCE += (d.rce || 0);
                        sumCONS += (d.consistencia || 100);
                        count++;
                    }
                });

                if (count > 0) {
                    var avgIAK = sumIAK / count;
                    var avgRCE = sumRCE / count;
                    var avgCONS = sumCONS / count;

                    var getStatus = function(val, type) {
                        if (type === 'risk') {
                            if (val < 20) return { label: 'Bajo', class: 'text-emerald-500' };
                            if (val < 50) return { label: 'Medio', class: 'text-yellow-500' };
                            return { label: 'Alto', class: 'text-red-500' };
                        }
                        if (val > 80) return { label: 'Excelente', class: 'text-emerald-500' };
                        if (val > 60) return { label: 'Bueno', class: 'text-blue-500' };
                        return { label: 'Crítico', class: 'text-red-500' };
                    };

                    var iakStat = getStatus(avgIAK, 'auth');
                    var rceStat = getStatus(avgRCE, 'risk');
                    var consStat = getStatus(avgCONS, 'cons');

                    metricsBody.innerHTML = `
                        <tr>
                            <td class="py-3 text-[11px] font-bold text-gray-600 uppercase">Autenticidad del Conocimiento</td>
                            <td class="py-3 text-sm font-black text-gray-900 text-right">${Math.round(avgIAK)}%</td>
                            <td class="py-3 text-center"><span class="text-[9px] font-black uppercase ${iakStat.class}">${iakStat.label}</span></td>
                        </tr>
                        <tr>
                            <td class="py-3 text-[11px] font-bold text-gray-600 uppercase">Riesgo de Consulta Externa</td>
                            <td class="py-3 text-sm font-black text-gray-900 text-right">${Math.round(avgRCE)}%</td>
                            <td class="py-3 text-center"><span class="text-[9px] font-black uppercase ${rceStat.class}">${rceStat.label}</span></td>
                        </tr>
                        <tr>
                            <td class="py-3 text-[11px] font-bold text-gray-600 uppercase">Consistencia Académica</td>
                            <td class="py-3 text-sm font-black text-gray-900 text-right">${Math.round(avgCONS)}%</td>
                            <td class="py-3 text-center"><span class="text-[9px] font-black uppercase ${consStat.class}">${consStat.label}</span></td>
                        </tr>
                    `;
                } else {
                    metricsBody.innerHTML = '<tr><td colspan="3" class="py-4 text-center text-[10px] font-bold text-gray-400 uppercase">Datos psicométricos pendientes de calibración.</td></tr>';
                }
            } else {
                metricsBody.innerHTML = '<tr><td colspan="3" class="py-4 text-center text-[10px] font-bold text-gray-400 uppercase">Se requiere mayor actividad para generar métricas.</td></tr>';
            }
        }

        if (!profileContainer) return;

        if (validData.length === 0) {
             profileContainer.innerHTML = '<div class="p-6 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 rounded-[2rem] border border-gray-100 mt-8">Datos insuficientes para generar diagnóstico psicométrico.</div>';
             return;
        }

        try {
                // REQ: Recomendaciones académicas con enlaces directos
                var findPresentation = function(tema) {
                    if (!window.presentationData) return null;
                    for (var i = 0; i < window.presentationData.length; i++) {
                        var grade = window.presentationData[i];
                        for (var j = 0; j < grade.subjects.length; j++) {
                            var subject = grade.subjects[j];
                            for (var k = 0; k < subject.topics.length; k++) {
                                var topic = subject.topics[k];
                                if (topic.title.toLowerCase().indexOf(tema.toLowerCase()) !== -1 ||
                                    tema.toLowerCase().indexOf(topic.title.toLowerCase()) !== -1) {
                                    return topic.file;
                                }
                            }
                        }
                    }
                    return null;
                };

                var sortedByDominio = [...validData].sort(function(a, b) { return b.dominio - a.dominio; });

                // REQ: Filtrar temas genéricos (v3.2)
                var strengths = sortedByDominio.filter(function(i) { return i.dominio >= 80 && i.tema !== 'General'; }).slice(0, 3);
                var weaknesses = sortedByDominio.filter(function(i) { return i.dominio < 60 && i.tema !== 'General'; }).reverse().slice(0, 3);

                var sumDominio = 0;
                for (var i = 0; i < validData.length; i++) {
                    sumDominio += validData[i].dominio;
                }
                var avgDominio = Math.round(sumDominio / validData.length);

                var classification = "Requiere Refuerzo";
                var badgeClass = "bg-orange-50 text-orange-600";
                if (avgDominio >= 90) { classification = "Maestro"; badgeClass = "bg-purple-50 text-purple-600"; }
                else if (avgDominio >= 75) { classification = "Avanzado"; badgeClass = "bg-emerald-50 text-emerald-600"; }
                else if (avgDominio >= 60) { classification = "Competente"; badgeClass = "bg-blue-50 text-blue-600"; }
                else if (avgDominio >= 40) { classification = "En Desarrollo"; badgeClass = "bg-yellow-50 text-yellow-600"; }

                // REQ: Recomendación Directa (v3.2) - Banner de Alerta Crítica
                var alertBanner = '';
                var criticalTopic = weaknesses.find(function(w) { return w.dominio < 50; });
                if (criticalTopic) {
                    var presFile = findPresentation(criticalTopic.tema);
                    alertBanner = `
                        <div class="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-xl flex items-center justify-between animate-pulse">
                            <div>
                                <p class="text-[10px] font-black text-red-600 uppercase tracking-widest">Alerta de Aprendizaje</p>
                                <p class="text-xs font-bold text-gray-800">Dominio crítico en: ${criticalTopic.tema}</p>
                            </div>
                            ${presFile ? `<button onclick="window.open('${presFile}', '_blank')" class="px-4 py-2 bg-red-600 text-white text-[9px] font-black uppercase rounded-lg shadow-lg">Repasar Ahora</button>` : ''}
                        </div>
                    `;
                }

                profileContainer.innerHTML = `
                    ${alertBanner}
                    <div class="mt-8 pt-8 border-t border-gray-50 animate-fade-in-up">
                        <div class="flex items-center justify-between mb-6">
                            <div>
                                <h4 class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Análisis de Desempeño</h4>
                                <p class="text-base font-bold text-gray-800 tracking-tight">Tu Perfil de Aprendizaje Real</p>
                            </div>
                            <div class="text-right">
                                <span class="px-3 py-1 ${badgeClass} rounded-full text-[9px] font-black uppercase tracking-[0.1em] border border-current opacity-80">${classification}</span>
                                <p class="text-[9px] text-gray-400 font-bold uppercase mt-2">Promedio General: ${avgDominio}%</p>
                            </div>
                        </div>

                        <!-- REQ: Gráficos Psicométricos (Modulo 5) -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div class="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 flex flex-col items-center">
                                <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-4">Estado Cognitivo (Radar)</p>
                                <div class="w-full max-w-[250px]">
                                    <canvas id="student-radar-chart"></canvas>
                                </div>
                            </div>
                            <div class="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 flex flex-col items-center">
                                <p class="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-4">Curva de Aprendizaje</p>
                                <div class="w-full h-[200px]">
                                    <canvas id="student-trend-chart"></canvas>
                                </div>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <!-- Fortalezas -->
                            <div class="bg-emerald-50/30 border border-emerald-100/50 p-5 rounded-[2rem]">
                                <div class="flex items-center gap-2 mb-4">
                                    <div class="w-7 h-7 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-xs shadow-sm">
                                        <i class="fas fa-arrow-trend-up"></i>
                                    </div>
                                    <h5 class="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Tus Fortalezas</h5>
                                </div>
                                <div class="space-y-3">
                                    ${strengths.length > 0 ? strengths.map(function(s) { return `
                                        <div class="flex items-center justify-between">
                                            <span class="text-xs font-bold text-gray-700 uppercase tracking-tighter">${s.tema}</span>
                                            <span class="text-[10px] font-black text-emerald-600 bg-white px-2 py-0.5 rounded-lg shadow-sm border border-emerald-100">${window.redondearMetrica(s.dominio)}%</span>
                                        </div>
                                    `; }).join('') : '<p class="text-[10px] text-gray-400 italic">Sigue practicando para identificar tus fortalezas</p>'}
                                </div>
                            </div>

                            <!-- Debilidades / Recomendaciones -->
                            <div class="bg-orange-50/30 border border-orange-100/50 p-5 rounded-[2rem]">
                                <div class="flex items-center gap-2 mb-4">
                                    <div class="w-7 h-7 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs shadow-sm">
                                        <i class="fas fa-lightbulb"></i>
                                    </div>
                                    <h5 class="text-[10px] font-black text-orange-700 uppercase tracking-widest">Temas a Reforzar</h5>
                                </div>
                                <div class="space-y-4">
                                    ${weaknesses.length > 0 ? weaknesses.map(function(w) {
                                        var file = findPresentation(w.tema);
                                        var action = file ? "window.open('" + file + "', '_blank')" : "window.scrollTo({top: document.getElementById('resources-section')?.offsetTop || 0, behavior: 'smooth'})";
                                        return `
                                        <div class="flex flex-col gap-1">
                                            <div class="flex items-center justify-between">
                                                <span class="text-xs font-bold text-gray-700 uppercase tracking-tighter">${w.tema}</span>
                                                <span class="text-[10px] font-black text-orange-600">${window.redondearMetrica(w.dominio)}%</span>
                                            </div>
                                            <button onclick="${action}" class="w-max text-[9px] font-black text-orange-700 uppercase tracking-widest hover:underline flex items-center gap-1">
                                                <i class="fas fa-book-open text-[8px]"></i> ${file ? 'Repasar Ahora' : 'Ver Presentación'}
                                            </button>
                                        </div>
                                    `; }).join('') : '<p class="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">¡Excelente! No tienes temas críticos pendientes</p>'}
                                </div>
                            </div>
                        </div>
                    </div>
                `;

                // Inicializar Gráficos con Chart.js
                setTimeout(function() { renderStudentCharts(profileData); }, 100);
        } catch (e) {
            console.error("Error al renderizar perfil de dominio:", e);
        }
    }

    /**
     * REQ: Gráficos Psicométricos Interactivos (Modulo 5)
     */
    function renderStudentCharts(profileData) {
        var radarCtx = document.getElementById('student-radar-chart')?.getContext('2d');
        var trendCtx = document.getElementById('student-trend-chart')?.getContext('2d');

        if (!radarCtx || !trendCtx || !profileData || profileData.length === 0) return;

        // 1. Datos para Radar (Promedios de las métricas principales)
        var sumICR = 0, sumMastery = 0;
        for (var i = 0; i < profileData.length; i++) {
            sumICR += (profileData[i].dominio || 0);
            sumMastery += (profileData[i].porcentaje || 0);
        }
        var avgICR = sumICR / profileData.length;
        var avgMastery = sumMastery / profileData.length;
        // IA simulada inversamente proporcional al dominio para visualización
        var avgIA = 100 - avgICR;

        if (window.studentRadarChart) window.studentRadarChart.destroy();
        window.studentRadarChart = new Chart(radarCtx, {
            type: 'radar',
            data: {
                labels: ['Confianza', 'Dominio', 'Estabilidad'],
                datasets: [{
                    data: [avgICR, avgMastery, 100 - avgIA],
                    backgroundColor: 'rgba(37, 99, 235, 0.2)',
                    borderColor: 'rgba(37, 99, 235, 1)',
                    pointBackgroundColor: 'rgba(37, 99, 235, 1)',
                    borderWidth: 2
                }]
            },
            options: {
                scales: { r: { beginAtZero: true, max: 100, ticks: { display: false } } },
                plugins: { legend: { display: false } }
            }
        });

        // 2. Trend Line (Histórico de dominio por tema)
        var trendItems = profileData.slice(-7);
        var trendData = trendItems.map(function(i) { return i.dominio; });
        var trendLabels = trendItems.map(function(i) { return i.tema.substring(0, 5); });

        if (window.studentTrendChart) window.studentTrendChart.destroy();
        window.studentTrendChart = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: trendLabels,
                datasets: [{
                    label: 'Dominio por Tema',
                    data: trendData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { font: { size: 8 } } },
                    x: { ticks: { font: { size: 8 } } }
                },
                plugins: { legend: { display: false } }
            }
        });
    }

    let studentAcademicReportRequestVersion = 0;
    // --- CONSULTA DE RESULTADOS ACADÉMICOS OFICIALES Y BOLETÍN CONTEXTUAL ---
    async function loadStudentAcademicResults() {
        const container = document.getElementById('student-academic-results-container');
        if (!container) return;
        const yearInput = document.getElementById('student-report-year');
        const periodInput = document.getElementById('student-report-period');
        const scope = window.GLOBAL_SCOPE || {};
        if (yearInput && !yearInput.value) {
            yearInput.value = String(scope.AnoLectivo || scope.anoLectivo ||
                currentUser?.AnoLectivo || currentUser?.anoLectivo || new Date().getFullYear());
        }
        if (periodInput && !periodInput.value) {
            periodInput.value = String(window.PARCIAL_ACTUAL || scope.ParcialActual || "I parcial");
        }
        const anoId = String(yearInput?.value || "").trim();
        const periodoId = String(periodInput?.value || "").trim();
        const requestVersion = ++studentAcademicReportRequestVersion;
        const requestedUserId = String(currentUser?.userId || "").trim();
        if (!/^20\d{2}$/.test(anoId) || !periodoId) {
            container.textContent = "Seleccione un año lectivo y un período válidos.";
            return;
        }
        container.innerHTML = '<div class="text-center py-8 text-gray-400 italic text-xs"><i class="fas fa-spinner fa-spin mr-2"></i>Consultando el libro académico consolidado...</div>';
        const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, char =>
            ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
        try {
            const res = await fetchApi('EXAM', 'getStudentAcademicReport', {
                userId: requestedUserId, anoId, periodoId
            });
            if (requestVersion !== studentAcademicReportRequestVersion ||
                requestedUserId !== String(currentUser?.userId || "").trim()) return;
            if (!res || res.status !== 'success' || !res.data) {
                throw new Error(res?.message || "No fue posible consultar el boletín.");
            }
            const report = res.data.libroConsolidado || {};
            const details = Array.isArray(report.detalleAsignaturas) ? report.detalleAsignaturas : [];
            if (!details.length) {
                container.innerHTML = '<div class="text-center py-8 text-gray-500 text-xs bg-gray-50 rounded-2xl p-6 border border-gray-100">' +
                    '<i class="fas fa-info-circle text-2xl text-blue-400 mb-2 block"></i>' +
                    'No hay calificaciones publicadas y vinculadas a este año y período.</div>';
                return;
            }
            const official = report.esDocumentoOficial === true;
            const summary = report.resumenGeneral || {};
            container.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div class="text-xs text-gray-500">Año ${escapeHtml(anoId)} · ${escapeHtml(periodoId)}</div>
                    <span class="px-3 py-1 rounded-full text-[10px] font-bold uppercase ${official ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                        ${official ? 'Boletín oficial · período cerrado' : 'Informe provisional'}
                    </span>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div class="rounded-xl bg-gray-50 p-3"><div class="text-[10px] uppercase text-gray-500">Asignaturas</div><div class="text-xl font-bold">${Number(summary.totalAsignaturas || 0)}</div></div>
                    <div class="rounded-xl bg-gray-50 p-3"><div class="text-[10px] uppercase text-gray-500">Promedio</div><div class="text-xl font-bold">${summary.promedioGeneral == null ? 'Pendiente' : escapeHtml(summary.promedioGeneral)}</div></div>
                    <div class="rounded-xl bg-gray-50 p-3"><div class="text-[10px] uppercase text-gray-500">Aprobadas</div><div class="text-xl font-bold">${Number(summary.asignaturasAprobadas || 0)}</div></div>
                    <div class="rounded-xl bg-gray-50 p-3"><div class="text-[10px] uppercase text-gray-500">Reprobadas</div><div class="text-xl font-bold">${Number(summary.asignaturasReprobadas || 0)}</div></div>
                </div>
                <div class="overflow-x-auto rounded-2xl border border-gray-100">
                    <table class="w-full text-left border-collapse">
                        <thead><tr class="bg-gray-100 text-gray-700 text-[10px] uppercase tracking-wider">
                            <th class="p-3">Asignatura</th><th class="p-3">Grado / Sección</th>
                            <th class="p-3 text-center">Nota consolidada</th><th class="p-3 text-center">Estado</th>
                        </tr></thead>
                        <tbody class="divide-y divide-gray-100 text-xs">
                            ${details.map(item => {
                                const categories = Array.isArray(item.categorias) ? item.categorias : [];
                                const categoryRows = categories.length ? categories.map(category => `
                                    <tr class="border-t border-gray-100">
                                        <td class="p-2">${escapeHtml(category.nombre || category.categoriaId)}</td>
                                        <td class="p-2 text-center">${category.porcentajePonderacion == null ? 'Sin ponderar' : escapeHtml(category.porcentajePonderacion + '%')}</td>
                                        <td class="p-2 text-center">${category.notaObtenida == null ? 'Pendiente' : escapeHtml(category.notaObtenida)}</td>
                                        <td class="p-2 text-center">${category.notaFinalAplicada == null ? 'Pendiente' : escapeHtml(category.notaFinalAplicada)}</td>
                                        <td class="p-2 text-center">${category.recuperacionAplicada === true ? 'Recuperación aplicada' : 'Sin recuperación'}</td>
                                    </tr>`).join('') : '<tr><td colspan="5" class="p-2 text-gray-400">Sin desglose de categorías disponible.</td></tr>';
                                return `<tr>
                                    <td class="p-3 font-semibold">${escapeHtml(item.asignatura)}</td>
                                    <td class="p-3">${escapeHtml(item.grado)} / ${escapeHtml(item.seccion)}</td>
                                    <td class="p-3 text-center font-bold">${item.notaFinal == null ? 'Pendiente' : escapeHtml(item.notaFinal + '%')}</td>
                                    <td class="p-3 text-center">${escapeHtml(item.estado)}</td>
                                </tr>
                                <tr class="bg-gray-50/70"><td colspan="4" class="px-3 pb-3 pt-1">
                                    <details>
                                        <summary class="cursor-pointer text-[10px] font-semibold text-gray-600">Ver desglose de evaluación (${categories.length} categorías · ponderación pendiente: ${escapeHtml(item.ponderacionPendiente == null ? 'No disponible' : item.ponderacionPendiente + '%')})</summary>
                                        <div class="overflow-x-auto mt-2 rounded-lg border border-gray-100 bg-white">
                                            <table class="w-full text-[10px]"><thead><tr class="text-gray-500 uppercase bg-gray-50">
                                                <th class="p-2 text-left">Categoría</th><th class="p-2">Peso</th><th class="p-2">Nota</th><th class="p-2">Nota aplicada</th><th class="p-2">Recuperación</th>
                                            </tr></thead><tbody>${categoryRows}</tbody></table>
                                        </div>
                                    </details>
                                </td></tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
                ${official ? '' : '<p class="text-[11px] text-amber-700 mt-3">Este informe no es oficial: el período debe estar cerrado y todas las ponderaciones deben contar con calificaciones publicadas.</p>'}
            `;
        } catch (error) {
            if (requestVersion === studentAcademicReportRequestVersion &&
                requestedUserId === String(currentUser?.userId || "").trim()) {
                container.textContent = "Error al consultar resultados: " + error.message;
            }
        }
    }

    document.getElementById('btn-refresh-academic-results')?.addEventListener('click', loadStudentAcademicResults);
    document.getElementById('student-report-year')?.addEventListener('change', loadStudentAcademicResults);
    document.getElementById('student-report-period')?.addEventListener('change', loadStudentAcademicResults);

    // --- CIRCULARES Y COMUNICADOS CON ACUSE DE RECIBO (FASE 11) ---
    async function loadStudentAnnouncements() {
        const container = document.getElementById('student-announcements-container');
        if (!container) return;

        container.innerHTML = '<div class="text-center py-6 text-gray-400 italic text-xs"><i class="fas fa-spinner fa-spin mr-1"></i>Cargando comunicados oficiales...</div>';

        try {
            const res = await fetchApi('USER', 'getInstitutionalAnnouncements', { rol: currentUser.rol, audiencia: "TodaLaComunidad" });
            if (res.status === 'success' && Array.isArray(res.data)) {
                const comms = res.data;
                if (comms.length === 0) {
                    container.innerHTML = '<div class="p-4 rounded-2xl bg-gray-50 text-center text-gray-400 text-xs italic">No hay comunicados generales emitidos.</div>';
                    return;
                }

                container.innerHTML = comms.map(c => `
                    <div class="p-4 rounded-2xl bg-indigo-50/40 border border-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div class="flex items-center gap-2 mb-1">
                                <span class="px-2.5 py-0.5 bg-indigo-100 text-indigo-800 text-[8px] font-black uppercase rounded">${c.categoria}</span>
                                <span class="text-[9px] text-gray-400 font-bold">${c.fechaPublicacion ? window.IMARegionalFormatters.formatDate(c.fechaPublicacion) : ''}</span>
                            </div>
                            <h4 class="text-xs font-bold text-gray-900 uppercase tracking-tight">${c.titulo}</h4>
                            <p class="text-xs text-gray-600 mt-1 leading-relaxed">${c.contenido}</p>
                        </div>
                        <div class="flex-shrink-0">
                            ${c.requiereFirma ? `
                                <button onclick="window.confirmAnnouncementReceipt('${c.comunicadoId}')" class="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 shadow-sm">
                                    <i class="fas fa-check-circle"></i> Confirmar Acuse
                                </button>
                            ` : '<span class="text-[9px] text-emerald-600 font-bold uppercase"><i class="fas fa-eye"></i> Informativo</span>'}
                        </div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<div class="p-4 text-center text-gray-400 text-xs italic">No hay comunicados disponibles.</div>';
            }
        } catch (e) {
            container.innerHTML = `<div class="p-4 text-center text-red-500 text-xs italic">Error al cargar comunicados: ${e.message}</div>`;
        }
    }

    window.confirmAnnouncementReceipt = async function(comunicadoId) {
        try {
            const res = await fetchApi('USER', 'submitAnnouncementReceiptConfirmation', {
                comunicadoId: comunicadoId,
                userId: currentUser.userId
            });

            if (res.status === 'success') {
                alert("Acuse de recibo de comunicado registrado con éxito.");
                loadStudentAnnouncements();
            } else {
                alert("Error: " + res.message);
            }
        } catch (e) {
            alert("Error al confirmar lectura: " + e.message);
        }
    };

    document.getElementById('btn-refresh-announcements')?.addEventListener('click', loadStudentAnnouncements);

    // Carga inicial de resultados académicos y comunicados si la pestaña de progreso está activa
    const tabProgressBtn = document.getElementById('tab-progress');
    if (tabProgressBtn) {
        tabProgressBtn.addEventListener('click', () => {
            loadStudentAcademicResults();
            loadStudentAnnouncements();
        });
    }

    window.addEventListener('beforeunload', function(e) {
        if (!isSubmitting && (activeUploads > 0 || uploadedFiles.length > 0)) {
            e.preventDefault();
            e.returnValue = '«Los archivos cargados se perderán si abandona esta entrega. ¿Desea continuar?»';
        }
    });
});

/**
 * REQ: Soporte para copia de código en el dashboard (v7.6.4)
 */
document.addEventListener('DOMContentLoaded', function() {
    // Escuchar cambios en el dashboard para re-inyectar botones
    var observer = new MutationObserver(function() {
        if (window.setupCodeCopyButtons) window.setupCodeCopyButtons();
    });

    var dashboard = document.getElementById('dashboard-content');
    if (dashboard) {
        observer.observe(dashboard, { childList: true, subtree: true });
    }
});

// ---------------------------------------------------------------------------
// [TAREA-F5-004] [Fase 5: Admisiones y Portal de Familias] - Módulo Público de Admisión de Aspirantes
// Proporciona la lógica cliente para el envío público de solicitudes de admisión,
// validación de formato DNI (13 dígitos) y teléfono Honduras, gestión de reintentos
// con clave de idempotencia y consulta de estado por número de seguimiento o DNI.
// ---------------------------------------------------------------------------
window.submitPublicAdmissionRequest = async function(formData) {
    if (!formData || !formData.nombresAspirante || !formData.apellidosAspirante || !formData.gradoSolicitado) {
        return { status: "error", message: "Nombres, apellidos y grado solicitado son obligatorios." };
    }

    const rawIdent = String(formData.identificacion || "").trim();
    const validIdent = /^\d{13}$/.test(rawIdent) || /^\d{4}-\d{4}-\d{5}$/.test(rawIdent);
    if (!validIdent) {
        return { status: "error", message: "Ingrese el DNI de Honduras con 13 dígitos (0801199012345) o con guiones (0801-1990-12345)." };
    }
    const cleanIdent = rawIdent.replace(/-/g, '');

    const cleanPhone = (formData.telefonoContacto || "").replace(/[^0-9]/g, '');
    if (cleanPhone.length < 8) {
        return { status: "error", message: "El teléfono de contacto debe tener al menos 8 dígitos de Honduras." };
    }

    const payload = {
        idempotencyToken: formData.idempotencyToken || ('IDEM-ADM-' + Date.now() + '-' + Math.floor(Math.random() * 100000)),
        anolectivo: formData.anolectivo || "2026",
        gradoSolicitado: formData.gradoSolicitado,
        nombresAspirante: formData.nombresAspirante.trim(),
        apellidosAspirante: formData.apellidosAspirante.trim(),
        identificacion: cleanIdent,
        fechaNacimiento: formData.fechaNacimiento || "",
        nombreResponsable: (formData.nombreResponsable || "").trim(),
        telefonoContacto: cleanPhone,
        emailContacto: (formData.emailContacto || "").trim().toLowerCase(),
        observaciones: (formData.observaciones || "").trim(),
        canalIngreso: formData.canalIngreso || "PortalWebPublico"
    };

    try {
        const res = await window.fetchApi('ACADEMIC', 'createAdmissionRequest', payload);
        if (res && res.status === 'success' && res.publicAccessToken && res.solicitudId) {
            try { localStorage.setItem('ima_admission_access_' + res.solicitudId, res.publicAccessToken); } catch (_) {}
        }
        return res;
    } catch (err) {
        return { status: "error", message: "Error de red al procesar la solicitud de admisión: " + err.message };
    }
};

window.getPublicAdmissionStatus = async function(accessReference) {
    if (!accessReference) return { status: "error", message: "Debe proporcionar la credencial privada de seguimiento." };
    let accessToken = String(accessReference).trim();
    if (!/^[a-f0-9]{64}$/i.test(accessToken)) {
        try { accessToken = localStorage.getItem('ima_admission_access_' + accessToken) || ""; } catch (_) { accessToken = ""; }
    }
    if (!/^[a-f0-9]{64}$/i.test(accessToken)) {
        return { status: "error", message: "No hay una credencial privada guardada para esa solicitud. Use el token recibido al registrarla." };
    }
    try {
        return await window.fetchApi('ACADEMIC', 'getPublicAdmissionStatus', { accessToken: accessToken });
    } catch (err) {
        return { status: "error", message: "Error al consultar el estado de la admisión: " + err.message };
    }
};


/* [TASK-130] Ayuda persistente en el formulario público de matrícula/admisión. */
(function initAdmissionFieldHelp() {
    var apply = function() {
        var identityFields = document.querySelectorAll('input[name="identificacion"],input#identificacion,input#dni');
        for (var i = 0; i < identityFields.length; i++) {
            identityFields[i].setAttribute("data-ui-help-key", "matricula.identidad");
        }
        var birthFields = document.querySelectorAll('input[name="fechaNacimiento"],input#fechaNacimiento,input#fecha-nacimiento');
        for (var j = 0; j < birthFields.length; j++) {
            birthFields[j].setAttribute("data-ui-help-key", "matricula.fechaNacimiento");
        }
        if (window.applyPermanentFieldHelp) window.applyPermanentFieldHelp(document);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
    else apply();
})();

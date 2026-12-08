// ---------------------------------------------------------------------------
// [TAREA-F5-005] [Fase 5: Admisiones y Portal de Familias] - Consola Administrativa de Secretaría & Admisiones
// Proporciona la interfaz de consulta, filtrado avanzado, revisión de expedientes de aspirantes,
// máquina de estados de admisión y conversión atómica a estudiante matriculado en el Dashboard de Secretaría.
// ---------------------------------------------------------------------------

window.allAdmissionRequests = [];

window.loadAdmissionRequestsList = async function() {
    const tblBody = document.getElementById('tbl-admisiones-body');
    if (tblBody) {
        tblBody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-gray-400 font-medium"><i class="fas fa-spinner fa-spin mr-2"></i> Cargando solicitudes de admisión desde el servidor...</td></tr>`;
    }

    try {
        const res = await window.fetchApi('ACADEMIC', 'getAdmissionRequests', {});
        if (res && res.status === 'success' && Array.isArray(res.requests)) {
            window.allAdmissionRequests = res.requests;
            window.updateAdmissionMetricsCards(res.requests);
            window.filterAdmissionRequestsLocal();
        } else {
            if (tblBody) {
                tblBody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-red-500 font-medium">Error al recuperar solicitudes de admisión: ${((res && res.message) || 'Inconveniente del servidor.')}</td></tr>`;
            }
        }
    } catch (err) {
        if (tblBody) {
            tblBody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-red-500 font-medium">Error de conexión: ${err.message}</td></tr>`;
        }
    }
};

window.updateAdmissionMetricsCards = function(requests) {
    if (!Array.isArray(requests)) return;

    let recibidas = 0, revision = 0, evaluacion = 0, admitidas = 0, convertidas = 0;

    requests.forEach(r => {
        const st = r.estadoSolicitud || 'Recibida';
        if (st === 'Recibida') recibidas++;
        else if (st === 'En_Revision') revision++;
        else if (st === 'Evaluacion') evaluacion++;
        else if (st === 'Admitida') admitidas++;
        else if (st === 'Convertida') convertidas++;
    });

    const elRec = document.getElementById('metric-adm-recibidas');
    const elRev = document.getElementById('metric-adm-revision');
    const elEva = document.getElementById('metric-adm-evaluacion');
    const elAdm = document.getElementById('metric-adm-admitidas');
    const elCvt = document.getElementById('metric-adm-convertidas');

    if (elRec) elRec.textContent = recibidas;
    if (elRev) elRev.textContent = revision;
    if (elEva) elEva.textContent = evaluacion;
    if (elAdm) elAdm.textContent = admitidas;
    if (elCvt) elCvt.textContent = convertidas;
};

window.filterAdmissionRequestsLocal = function() {
    const tblBody = document.getElementById('tbl-admisiones-body');
    if (!tblBody) return;

    const filterAno = document.getElementById('filter-adm-ano')?.value || '';
    const filterGrado = document.getElementById('filter-adm-grado')?.value || '';
    const filterEstado = document.getElementById('filter-adm-estado')?.value || '';
    const filterSearch = (document.getElementById('filter-adm-search')?.value || '').trim().toLowerCase();

    let filtered = window.allAdmissionRequests || [];

    if (filterAno) filtered = filtered.filter(r => String(r.anolectivo).trim() === filterAno);
    if (filterGrado) filtered = filtered.filter(r => String(r.gradoSolicitado).trim() === filterGrado);
    if (filterEstado) filtered = filtered.filter(r => String(r.estadoSolicitud).trim() === filterEstado);

    if (filterSearch) {
        filtered = filtered.filter(r => {
            const nom = `${r.nombresAspirante || ''} ${r.apellidosAspirante || ''}`.toLowerCase();
            const ident = (r.identificacion || '').toLowerCase();
            const cod = (r.solicitudId || '').toLowerCase();
            const resp = (r.nombreResponsable || '').toLowerCase();
            return nom.includes(filterSearch) || ident.includes(filterSearch) || cod.includes(filterSearch) || resp.includes(filterSearch);
        });
    }

    if (filtered.length === 0) {
        tblBody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-gray-400 font-medium">No se encontraron solicitudes de admisión con los filtros seleccionados.</td></tr>`;
        return;
    }

    tblBody.innerHTML = filtered.map(r => {
        let badgeColor = "bg-gray-100 text-gray-700";
        if (r.estadoSolicitud === 'En_Revision') badgeColor = "bg-amber-100 text-amber-800 border border-amber-200";
        if (r.estadoSolicitud === 'Evaluacion') badgeColor = "bg-blue-100 text-blue-800 border border-blue-200";
        if (r.estadoSolicitud === 'En_Espera') badgeColor = "bg-indigo-100 text-indigo-800 border border-indigo-200";
        if (r.estadoSolicitud === 'Admitida') badgeColor = "bg-green-100 text-green-800 border border-green-200";
        if (r.estadoSolicitud === 'Rechazada') badgeColor = "bg-red-100 text-red-800 border border-red-200";
        if (r.estadoSolicitud === 'Convertida') badgeColor = "bg-purple-100 text-purple-800 border border-purple-200";

        const fFecha = r.fechaSolicitud ? window.IMARegionalFormatters.formatDate(r.fechaSolicitud) : '-';

        return `
            <tr class="hover:bg-gray-50/80 transition-colors">
                <td class="p-3">
                    <strong class="text-blue-600 block">${r.solicitudId}</strong>
                    <span class="text-[10px] text-gray-400">${fFecha}</span>
                </td>
                <td class="p-3">
                    <strong class="text-gray-900 block">${r.nombresAspirante} ${r.apellidosAspirante}</strong>
                    <span class="text-[10px] text-gray-500">DNI: ${r.identificacion || 'N/A'}</span>
                </td>
                <td class="p-3 font-semibold text-gray-700">
                    ${r.gradoSolicitado}
                    <span class="block text-[10px] text-gray-400">${r.anolectivo}</span>
                </td>
                <td class="p-3">
                    <span class="text-gray-800 font-medium block">${r.nombreResponsable || '-'}</span>
                    <span class="text-[10px] text-gray-500">${r.telefonoContacto || ''} | ${r.emailContacto || ''}</span>
                </td>
                <td class="p-3">
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${badgeColor}">${r.estadoSolicitud || 'Recibida'}</span>
                </td>
                <td class="p-3 text-right space-x-1">
                    <button onclick="window.openAdmissionDetailModal('${r.solicitudId}')" class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg text-[10px] uppercase tracking-wider transition-all">
                        <i class="fa-solid fa-eye"></i> Detalle
                    </button>
                    ${r.estadoSolicitud === 'Admitida' ? `
                        <button onclick="window.convertAdmissionToStudentAction('${r.solicitudId}')" class="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg text-[10px] uppercase tracking-wider transition-all shadow-sm">
                            <i class="fa-solid fa-user-check"></i> Convertir
                        </button>
                    ` : ''}
                </td>
            </tr>
        `;
    }).join('');
};

window.openAdmissionDetailModal = function(solicitudId) {
    const found = (window.allAdmissionRequests || []).find(r => r.solicitudId === solicitudId);
    if (!found) {
        alert('Solicitud no encontrada.');
        return;
    }

    const modal = document.getElementById('modal-admission-detail');
    const titleEl = document.getElementById('modal-adm-title');
    const contentEl = document.getElementById('modal-adm-content');
    const actionsEl = document.getElementById('modal-adm-actions-container');
    const txtJust = document.getElementById('adm-justificacion-text');

    if (titleEl) titleEl.textContent = `Solicitud de Admisión ${found.solicitudId}`;
    if (txtJust) txtJust.value = '';

    const fFecha = found.fechaSolicitud ? window.IMARegionalFormatters.formatDateTime(found.fechaSolicitud) : '-';

    if (contentEl) {
        contentEl.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div><strong class="text-gray-600">Aspirante:</strong> <span class="text-gray-900 font-bold">${found.nombresAspirante} ${found.apellidosAspirante}</span></div>
                <div><strong class="text-gray-600">DNI / Identificación:</strong> <span class="text-gray-900 font-bold">${found.identificacion || 'N/A'}</span></div>
                <div><strong class="text-gray-600">Fecha Nacimiento:</strong> ${found.fechaNacimiento || '-'}</div>
                <div><strong class="text-gray-600">Grado / Año:</strong> ${found.gradoSolicitado} (${found.anolectivo})</div>
                <div><strong class="text-gray-600">Responsable:</strong> ${found.nombreResponsable || '-'}</div>
                <div><strong class="text-gray-600">Contacto Teléfono:</strong> ${found.telefonoContacto || '-'}</div>
                <div><strong class="text-gray-600">Correo Electrónico:</strong> ${found.emailContacto || '-'}</div>
                <div><strong class="text-gray-600">Canal de Ingreso:</strong> ${found.canalIngreso || 'Web'}</div>
                <div><strong class="text-gray-600">Fecha de Recepción:</strong> ${fFecha}</div>
                <div><strong class="text-gray-600">Estado Actual:</strong> <span class="font-bold text-blue-700">${found.estadoSolicitud}</span></div>
            </div>
            ${found.observaciones ? `<div class="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-amber-900"><strong>Observaciones / Histórico:</strong> ${found.observaciones}</div>` : ''}
        `;
    }

    // [TAREA-F5-006] Cargar y renderizar documentos adjuntos de la solicitud
    window.loadAdmissionApplicantDocuments(found.solicitudId);

    // [TAREA-F5-007] Cargar entrevistas y evaluaciones
    window.currentActiveSolicitudId = found.solicitudId;
    window.loadAdmissionInterviews(found.solicitudId);
    window.loadAdmissionEvaluations(found.solicitudId);

    // [TAREA-F5-008] Cargar lista de espera
    window.loadAdmissionWaitlistStatus(found.solicitudId);

    // [TAREA-F5-009] Cargar vinculación de tutor
    window.loadGuardianLinkageStatus(found);

    // [TAREA-F5-010] Cargar disponibilidad de cupos
    window.loadAdmissionCapacityStatus(found.anolectivo, found.gradoSolicitado, found.departmentId);

    // [TAREA-F5-011] Cargar seguimiento de notificaciones enviadas
    window.loadAdmissionNotificationLogs(found.solicitudId);

    // [TAREA-F5-014] Cargar línea de tiempo de trazabilidad
    window.loadAdmissionAuditTrail(found.solicitudId);

    // [TAREA-F5-017] Cargar evaluación de duplicados y coincidencia
    window.checkAdmissionDuplicates(found.solicitudId);

    if (actionsEl) {
        const allowedTransitions = {
            "Recibida": ["En_Revision", "Rechazada", "Retirada"],
            "En_Revision": ["Evaluacion", "Admitida", "Rechazada", "En_Espera", "Retirada"],
            "Evaluacion": ["Admitida", "Rechazada", "En_Espera", "Retirada"],
            "En_Espera": ["Admitida", "Rechazada", "Retirada"],
            "Admitida": ["Convertida", "Rechazada", "Retirada"],
            "Rechazada": ["Reabierta"],
            "Convertida": [],
            "Retirada": ["Reabierta"],
            "Reabierta": ["En_Revision", "Evaluacion"]
        };

        const current = found.estadoSolicitud || 'Recibida';
        const nextStates = allowedTransitions[current] || [];

        let btnsHtml = '';

        nextStates.forEach(st => {
            let label = `Pasar a ${st.replace('_', ' ')}`;
            let btnClass = "bg-blue-600 text-white hover:bg-blue-700";

            if (st === 'Admitida') { label = "Aprobar y Admitir"; btnClass = "bg-green-600 text-white hover:bg-green-700"; }
            if (st === 'Rechazada') { label = "Rechazar Solicitud"; btnClass = "bg-red-600 text-white hover:bg-red-700"; }
            if (st === 'En_Espera') { label = "Mover a Lista de Espera"; btnClass = "bg-indigo-600 text-white hover:bg-indigo-700"; }
            if (st === 'Reabierta') { label = "Reabrir Expediente"; btnClass = "bg-amber-600 text-white hover:bg-amber-700"; }

            if (st === 'Convertida') {
                btnsHtml += `<button onclick="window.convertAdmissionToStudentAction('${found.solicitudId}')" class="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-md"><i class="fa-solid fa-user-check mr-1"></i> Convertir a Matrícula</button>`;
            } else {
                btnsHtml += `<button onclick="window.updateAdmissionStatusAction('${found.solicitudId}', '${st}')" class="px-4 py-2 ${btnClass} font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm">${label}</button>`;
            }
        });

        actionsEl.innerHTML = btnsHtml || `<span class="text-xs text-gray-400 font-semibold">Solicitud en estado final '${current}'.</span>`;
    }

    if (modal) {
        modal.classList.remove('opacity-0', 'pointer-events-none');
    }
};

window.closeAdmissionDetailModal = function() {
    const modal = document.getElementById('modal-admission-detail');
    if (modal) {
        modal.classList.add('opacity-0', 'pointer-events-none');
    }
};

window.updateAdmissionStatusAction = async function(solicitudId, nuevoEstado) {
    const txtJust = document.getElementById('adm-justificacion-text');
    const justificacion = txtJust ? txtJust.value.trim() : '';

    if ((nuevoEstado === 'Rechazada' || nuevoEstado === 'Retirada') && justificacion.length < 10) {
        alert('Debe ingresar una justificación obligatoria de al menos 10 caracteres para rechazar o retirar la solicitud.');
        return;
    }

    try {
        const payload = {
            solicitudId: solicitudId,
            nuevoEstado: nuevoEstado,
            justificacion: justificacion
        };

        const res = await window.fetchApi('ACADEMIC', 'updateAdmissionStatus', payload);
        if (res && res.status === 'success') {
            alert(res.message || `Estado de solicitud actualizado a ${nuevoEstado}.`);
            window.closeAdmissionDetailModal();
            window.loadAdmissionRequestsList();
        } else {
            alert('Error al cambiar el estado: ' + ((res && res.message) || 'Inconveniente del servidor.'));
        }
    } catch (err) {
        alert('Error de conexión con el servidor: ' + err.message);
    }
};

window.convertAdmissionToStudentAction = async function(solicitudId) {
    if (!confirm(`¿Confirma la conversión de la solicitud ${solicitudId} a estudiante matriculado? Se creará el expediente y el registro de matrícula inicial.`)) {
        return;
    }

    try {
        const res = await window.fetchApi('ACADEMIC', 'convertAdmissionToStudent', { solicitudId });
        if (res && res.status === 'success') {
            alert(`¡Conversión completada exitosamente!\nExpediente Estudiantil: ${res.expedienteId}\nMatrícula: ${res.matriculaId}`);
            window.closeAdmissionDetailModal();
            window.loadAdmissionRequestsList();
        } else {
            alert('Error al realizar la conversión: ' + ((res && res.message) || 'Inconveniente con el servidor.'));
        }
    } catch (err) {
        alert('Error de conexión al convertir la solicitud: ' + err.message);
    }
};

// [TAREA-F5-006] [Fase 5: Admisiones y Matrícula] - Módulo de consulta y revisión documental de aspirantes en Secretaría
window.loadAdmissionApplicantDocuments = async function(solicitudId) {
    const docsContainer = document.getElementById('modal-adm-docs-container');
    if (!docsContainer) return;

    docsContainer.innerHTML = `<p class="text-gray-400"><i class="fas fa-spinner fa-spin mr-1"></i> Consultando documentos del aspirante...</p>`;

    try {
        const res = await window.fetchApi('ACADEMIC', 'getStudentDocuments', { solicitudId });
        if (res && res.status === 'success' && Array.isArray(res.documents) && res.documents.length > 0) {
            docsContainer.innerHTML = res.documents.map(d => {
                let badgeClass = "bg-amber-100 text-amber-800 border-amber-200";
                if (d.estadoRevision === 'Aceptado' || d.estadoRevision === 'Aprobado') badgeClass = "bg-green-100 text-green-800 border-green-200";
                if (d.estadoRevision === 'Rechazado' || d.estadoRevision === 'Requiere_Sustitucion') badgeClass = "bg-red-100 text-red-800 border-red-200";

                return `
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-white rounded-xl border border-gray-100 gap-2 shadow-sm">
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="font-bold text-gray-900">${d.tipoDocumento}</span>
                                <span class="px-2 py-0.5 text-[9px] font-bold uppercase rounded-full border ${badgeClass}">${d.estadoRevision || 'EnRevision'}</span>
                            </div>
                            <span class="text-[10px] text-gray-500 block truncate max-w-xs">${d.nombreArchivo || 'Archivo adjunto'}</span>
                            ${d.observaciones ? `<span class="text-[10px] text-amber-700 block mt-0.5">Nota: ${d.observaciones}</span>` : ''}
                        </div>
                        <div class="flex items-center gap-2">
                            ${d.tieneArchivo ? `<button onclick="window.previewApplicantDocumentAction('${d.documentoId}', '${solicitudId}')" class="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg text-[10px] uppercase transition-all"><i class="fa-solid fa-eye"></i> Ver</button><button onclick="window.downloadApplicantDocumentAction('${d.documentoId}', '${solicitudId}')" class="px-2.5 py-1 bg-slate-50 text-slate-700 hover:bg-slate-100 font-bold rounded-lg text-[10px] uppercase transition-all"><i class="fa-solid fa-download"></i> Descargar</button>` : ''}
                            <button onclick="window.updateApplicantDocumentStatusAction('${d.documentoId}', 'Aceptado', '${solicitudId}')" class="px-2.5 py-1 bg-green-50 text-green-700 hover:bg-green-100 font-bold rounded-lg text-[10px] uppercase transition-all" title="Aprobar Documento"><i class="fa-solid fa-check"></i> Aprobar</button>
                            <button onclick="window.updateApplicantDocumentStatusAction('${d.documentoId}', 'Rechazado', '${solicitudId}')" class="px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 font-bold rounded-lg text-[10px] uppercase transition-all" title="Rechazar Documento"><i class="fa-solid fa-xmark"></i> Rechazar</button>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            docsContainer.innerHTML = `<p class="text-gray-400 italic">No se han registrado documentos o requisitos adjuntos para esta solicitud.</p>`;
        }
    } catch (err) {
        docsContainer.innerHTML = `<p class="text-red-500 font-medium">Error al cargar documentos: ${err.message}</p>`;
    }
};

window.openApplicantDocumentAction = async function(documentoId, solicitudId, operation) {
    const accessOperation = operation === 'PREVIEW' ? 'PREVIEW' : 'DOWNLOAD';
    const previewWindow = accessOperation === 'PREVIEW' ? window.open('about:blank', '_blank') : null;
    let objectUrl = '';
    try {
        const tokenResponse = await window.fetchApi('ACADEMIC', 'createStudentDocumentAccessToken', {
            documentoId, solicitudId, operation: accessOperation
        });
        const tokenData = tokenResponse && tokenResponse.data && typeof tokenResponse.data === 'object' ? tokenResponse.data : tokenResponse;
        if (!tokenResponse || tokenResponse.status !== 'success' || !tokenData || !tokenData.accessToken) {
            throw new Error((tokenResponse && tokenResponse.message) || 'No fue posible autorizar el acceso temporal al documento.');
        }
        const streamResponse = await window.fetchApi('ACADEMIC', 'getSecureDocumentStream', {
            accessToken: tokenData.accessToken, operation: accessOperation
        });
        const res = streamResponse && streamResponse.data && typeof streamResponse.data === 'object' ? streamResponse.data : streamResponse;
        if (!streamResponse || streamResponse.status !== 'success' || !res || !res.fileData) {
            throw new Error((streamResponse && streamResponse.message) || 'El documento no está disponible o no superó la verificación de integridad.');
        }
        const binary = atob(res.fileData);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const blob = new Blob([bytes], { type: res.mimeType || 'application/octet-stream' });
        objectUrl = URL.createObjectURL(blob);
        if (accessOperation === 'PREVIEW' && previewWindow) {
            previewWindow.location.href = objectUrl;
        } else if (accessOperation === 'DOWNLOAD') {
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = res.fileName || 'documento';
            document.body.appendChild(link);
            link.click();
            link.remove();
        } else {
            throw new Error('El navegador bloqueó la ventana de vista previa. Permite las ventanas emergentes e inténtalo nuevamente.');
        }
        setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (err) {
        if (previewWindow && !previewWindow.closed) previewWindow.close();
        alert('No fue posible abrir el documento: ' + err.message);
    }
};

window.previewApplicantDocumentAction = function(documentoId, solicitudId) {
    return window.openApplicantDocumentAction(documentoId, solicitudId, 'PREVIEW');
};

window.downloadApplicantDocumentAction = function(documentoId, solicitudId) {
    return window.openApplicantDocumentAction(documentoId, solicitudId, 'DOWNLOAD');
};


window.updateApplicantDocumentStatusAction = async function(documentoId, nuevoEstado, solicitudId) {
    const obs = prompt(`Ingrese observaciones para cambiar el estado del documento a '${nuevoEstado}':`, '');
    if (obs === null) return; // Cancelado

    try {
        const res = await window.fetchApi('ACADEMIC', 'updateDocumentStatus', {
            documentoId: documentoId,
            nuevoEstado: nuevoEstado,
            observaciones: obs
        });

        if (res && res.status === 'success') {
            alert(`Documento actualizado a ${nuevoEstado}.`);
            window.loadAdmissionApplicantDocuments(solicitudId);
        } else {
            alert('Error al actualizar estado del documento: ' + ((res && res.message) || 'Inconveniente del servidor.'));
        }
    } catch (err) {
        alert('Error de comunicación: ' + err.message);
    }
};

// [TAREA-F5-007] [Fase 5: Admisiones y Matrícula] - Controladores de interfaz para Entrevistas y Evaluaciones de Admisión
window.loadAdmissionInterviews = async function(solicitudId) {
    const container = document.getElementById('modal-adm-interviews-container');
    if (!container) return;

    container.innerHTML = `<p class="text-gray-400"><i class="fas fa-spinner fa-spin mr-1"></i> Cargando entrevistas...</p>`;

    try {
        const res = await window.fetchApi('ACADEMIC', 'getAdmissionInterviews', { solicitudId });
        if (res && res.status === 'success' && Array.isArray(res.interviews) && res.interviews.length > 0) {
            container.innerHTML = res.interviews.map(i => {
                let badgeClass = "bg-blue-100 text-blue-800 border-blue-200";
                if (i.estado === 'Completada') badgeClass = "bg-green-100 text-green-800 border-green-200";
                if (i.estado === 'Cancelada' || i.estado === 'No_Asistio') badgeClass = "bg-red-100 text-red-800 border-red-200";

                return `
                    <div class="p-2.5 bg-white rounded-xl border border-gray-100 shadow-sm space-y-1">
                        <div class="flex justify-between items-center">
                            <strong class="text-gray-900">${i.fecha} (${i.horaInicio} - ${i.horaFin})</strong>
                            <span class="px-2 py-0.5 text-[9px] font-bold rounded-full border ${badgeClass}">${i.estado}</span>
                        </div>
                        <p class="text-[10px] text-gray-500">Evaluador: ${i.evaluadorUserId} | ${i.modalidad} (${i.lugarEnlace})</p>
                        ${i.observaciones ? `<p class="text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded-lg border border-amber-100">${i.observaciones}</p>` : ''}
                        ${i.estado === 'Programada' ? `
                            <div class="flex gap-1 pt-1 justify-end">
                                <button onclick="window.recordInterviewOutcomeAction('${i.entrevistaId}', 'Completada')" class="px-2 py-0.5 bg-green-50 text-green-700 font-bold rounded text-[9px]">Completar</button>
                                <button onclick="window.recordInterviewOutcomeAction('${i.entrevistaId}', 'No_Asistio')" class="px-2 py-0.5 bg-red-50 text-red-700 font-bold rounded text-[9px]">No Asistió</button>
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');
        } else {
            container.innerHTML = `<p class="text-gray-400 italic">No hay entrevistas agendadas.</p>`;
        }
    } catch (err) {
        container.innerHTML = `<p class="text-red-500">Error: ${err.message}</p>`;
    }
};

window.promptScheduleInterview = async function() {
    const solicitudId = window.currentActiveSolicitudId;
    if (!solicitudId) return;

    const fecha = prompt("Fecha de la entrevista (AAAA-MM-DD):", new Date().toISOString().split('T')[0]);
    if (!fecha) return;

    const horaInicio = prompt("Hora inicio (HH:MM):", "09:00");
    if (!horaInicio) return;

    const horaFin = prompt("Hora fin (HH:MM):", "09:30");
    if (!horaFin) return;

    const evaluadorUserId = prompt("ID del Evaluador/Docente:", "DOCENTE-001");
    if (!evaluadorUserId) return;

    const modalidad = prompt("Modalidad (Presencial / Virtual):", "Presencial") || "Presencial";
    const lugarEnlace = prompt("Lugar / Enlace:", "Campus Principal - Salón A") || "Campus Principal";

    try {
        const res = await window.fetchApi('ACADEMIC', 'scheduleAdmissionInterview', {
            solicitudId, fecha, horaInicio, horaFin, evaluadorUserId, modalidad, lugarEnlace
        });

        if (res && res.status === 'success') {
            alert("Entrevista agendada exitosamente.");
            window.loadAdmissionInterviews(solicitudId);
        } else {
            alert("Error al agendar entrevista: " + ((res && res.message) || "Error desconocido"));
        }
    } catch (err) {
        alert("Error de comunicación: " + err.message);
    }
};

window.recordInterviewOutcomeAction = async function(entrevistaId, estado) {
    const obs = prompt(`Observaciones de la entrevista (${estado}):`, '');
    if (obs === null) return;

    try {
        const res = await window.fetchApi('ACADEMIC', 'recordInterviewOutcome', {
            entrevistaId, estado, observaciones: obs
        });

        if (res && res.status === 'success') {
            alert("Estado de entrevista actualizado.");
            if (window.currentActiveSolicitudId) window.loadAdmissionInterviews(window.currentActiveSolicitudId);
        } else {
            alert("Error: " + ((res && res.message) || "Inconveniente del servidor."));
        }
    } catch (err) {
        alert("Error: " + err.message);
    }
};

// [F8-Task12] [Anexo Tareas: Seguridad y Roles - Consola Administrativa] - Controladores UI para la administración de roles, responsabilidades y dashboards
document.addEventListener('DOMContentLoaded', function() {
    const btnRoleConfig = document.getElementById('btn-role-config-admin');
    if (btnRoleConfig) {
        btnRoleConfig.onclick = window.openRoleResponsibilityConfigModal;
    }
});

window.openRoleResponsibilityConfigModal = async function() {
    const modal = document.getElementById('modal-role-responsibility-config');
    if (modal) modal.classList.remove('hidden');
    await window.loadRoleConfigAdminData();
};

window.loadRoleConfigAdminData = async function() {
    const container = document.getElementById('role-config-admin-content');
    if (!container) return;

    try {
        const [resCaps, resResp] = await Promise.all([
            window.fetchApi('USER', 'getCentralCapabilitiesCatalog', {}),
            window.fetchApi('USER', 'getInstitutionalResponsibilitiesCatalog', {})
        ]);

        const caps = (resCaps && resCaps.status === 'success' && resCaps.capacidades) ? resCaps.capacidades : (window.CAPACITIES_CATALOG || []);
        const respList = (resResp && resResp.status === 'success' && resResp.responsabilidades) ? resResp.responsabilidades : (window.RESPONSIBILITIES_CATALOG || []);

        container.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="md:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                    <h4 class="font-bold text-slate-800 text-xs uppercase tracking-wider"><i class="fa-solid fa-list-check text-indigo-600 mr-1"></i> Responsabilidades Institucionales Registradas</h4>
                    <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
                        ${respList.map(r => `
                            <div class="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                                <div>
                                    <p class="font-bold text-slate-800">${r.name || r.responsibilityId}</p>
                                    <p class="text-[10px] text-slate-400">${r.description || 'Sin descripción'}</p>
                                </div>
                                <span class="px-2 py-0.5 ${r.estado === 'Inactivo' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'} font-bold rounded-lg text-[10px]">${r.estado || 'Activo'}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="bg-indigo-50 p-4 rounded-2xl border border-indigo-200 space-y-3">
                    <h4 class="font-bold text-indigo-900 text-xs uppercase tracking-wider"><i class="fa-solid fa-cubes text-indigo-600 mr-1"></i> Capacidades Granulares</h4>
                    <div class="space-y-1.5 max-h-72 overflow-y-auto text-xs text-indigo-950 font-medium">
                        ${caps.map(c => `
                            <div class="p-2 bg-white rounded-lg border border-indigo-100 flex items-center justify-between">
                                <span>${c.name}</span>
                                <span class="text-[9px] px-1.5 py-0.5 bg-indigo-100 text-indigo-800 font-bold rounded-md">${c.operation}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    } catch (err) {
        console.error('Error al cargar consola de roles:', err);
        container.innerHTML = '<div class="p-4 bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs rounded-2xl">Error al consultar el catálogo de roles y responsabilidades.</div>';
    }
};

// [TAREA-AD-04] [Anexo Tareas: Dashboards Dinámicos - Referencia Coordinación] - Inicializador y controladores para el Dashboard de Coordinación Académica
window.initCoordinatorDashboard = async function() {
    const userRaw = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser') || '{}';
    const user = JSON.parse(userRaw);

    const userNameEl = document.getElementById('coord-user-name');
    if (userNameEl && user.nombre) userNameEl.textContent = user.nombre + " (" + (user.rol || 'Coordinador') + ")";

    await window.loadCoordinatorDashboardData();

    const btnRefresh = document.getElementById('btn-refresh-coord-dashboard');
    if (btnRefresh) {
        btnRefresh.onclick = window.loadCoordinatorDashboardData;
    }
};

window.loadCoordinatorDashboardData = async function() {
    try {
        const res = await window.fetchApi('ACADEMIC', 'getCoordinatorOverview', {});
        if (res && res.status === 'success' && res.data) {
            const data = res.data;
            const offers = data.ofertas || [];
            const assignments = data.asignaciones || [];
            const schedules = data.horarios || [];

            const totalTeachersEl = document.getElementById('metric-total-teachers');
            if (totalTeachersEl) totalTeachersEl.textContent = Array.from(new Set(assignments.map(a => a.docenteUserId))).filter(Boolean).length || 0;

            const pendingSyllabiEl = document.getElementById('metric-pending-syllabi');
            if (pendingSyllabiEl) pendingSyllabiEl.textContent = "0 Pendientes";

            const totalSectionsEl = document.getElementById('metric-total-sections');
            if (totalSectionsEl) totalSectionsEl.textContent = offers.length || 0;

            const unassignedEl = document.getElementById('metric-unassigned-classes');
            if (unassignedEl) {
                const assignedOfferIds = new Set(assignments.map(a => a.ofertaId));
                const unassignedCount = offers.filter(o => !assignedOfferIds.has(o.ofertaId)).length;
                unassignedEl.textContent = unassignedCount;
            }

            const teachersListEl = document.getElementById('coord-teachers-list');
            if (teachersListEl) {
                if (assignments.length === 0) {
                    teachersListEl.innerHTML = '<div class="p-4 text-center text-xs text-slate-400 italic bg-slate-50 rounded-2xl">No hay asignaciones docentes registradas.</div>';
                } else {
                    teachersListEl.innerHTML = assignments.slice(0, 10).map(a => `
                        <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                            <div>
                                <p class="font-bold text-slate-800"><i class="fa-solid fa-user-tie text-indigo-600 mr-1"></i> ${a.docenteUserId}</p>
                                <p class="text-[10px] text-slate-400">Rol: ${a.rolDocente || 'Titular'} | Oferta: ${a.ofertaId}</p>
                            </div>
                            <span class="px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded-lg text-[10px]">Asignado</span>
                        </div>
                    `).join('');
                }
            }

            const syllabiListEl = document.getElementById('coord-syllabi-list');
            if (syllabiListEl) {
                syllabiListEl.innerHTML = '<div class="p-4 text-center text-xs text-slate-400 italic bg-slate-50 rounded-2xl">Todas las jornalizaciones y sílabos están al día.</div>';
            }
        }
    } catch (err) {
        console.error('Error al cargar datos de coordinación:', err);
    }
};

/*
 * [TAREA-F7-IMP-17] [Fase 7: Planificación Académica, Horarios y Recursos]
 * Módulo de Gestión de Eventos, Actividades e Infraestructura para Secretaría, Coordinación y Dirección.
 */
window.openAcademicEventManagerModal = function(defaultTipo = "Academico") {
    const modal = document.getElementById('modal-academic-event-manager');
    if (!modal) return;

    const tipoSelect = document.getElementById('evm-tipo-dia');
    const inicioInput = document.getElementById('evm-fecha-inicio');

    if (tipoSelect) tipoSelect.value = defaultTipo || "Academico";
    if (inicioInput) inicioInput.value = new Date().toISOString().split('T')[0];

    modal.classList.remove('hidden');
};

window.handleCreateAcademicEventSubmit = async function(e) {
    if (e) e.preventDefault();

    const nombre = document.getElementById('evm-nombre')?.value?.trim();
    const tipoDia = document.getElementById('evm-tipo-dia')?.value;
    const visibilidad = document.getElementById('evm-visibilidad')?.value;
    const fechaInicio = document.getElementById('evm-fecha-inicio')?.value;
    const fechaFin = document.getElementById('evm-fecha-fin')?.value;
    const aulaCodigo = document.getElementById('evm-aula-codigo')?.value?.trim();
    const recursosReservados = document.getElementById('evm-recursos')?.value?.trim();
    const gruposAfectados = document.getElementById('evm-grupos')?.value?.trim();
    const descripcion = document.getElementById('evm-descripcion')?.value?.trim();

    if (!nombre || !fechaInicio) {
        alert("Por favor ingrese el nombre del evento y la fecha de inicio.");
        return;
    }

    try {
        if (window.showLoading) window.showLoading("Procesando reserva de evento y recursos...");
        const res = await window.fetchApi('ACADEMIC', 'createCalendarEvent', {
            anoId: 'ANO-CURRENT',
            nombre,
            tipoDia,
            fechaInicio,
            fechaFin: fechaFin || fechaInicio,
            visibilidad,
            aulaCodigo,
            recursosReservados,
            gruposAfectados,
            responsableUserId: (window.currentUser ? window.currentUser.nombre || window.currentUser.userId : 'Secretaría'),
            descripcion
        });
        if (window.hideLoading) window.hideLoading();

        if (res && res.status === 'warning' && res.hasConflict) {
            alert(`Advertencia de Reserva:\n${res.message}`);
        } else if (res && res.status === 'success') {
            alert(`Evento y reserva registrados exitosamente. ID: ${res.data?.eventoId || 'N/A'}`);
            document.getElementById('modal-academic-event-manager')?.classList.add('hidden');
            if (window.loadAcademicCalendar) window.loadAcademicCalendar();
        } else {
            alert(res?.message || "Ocurrió un error al registrar el evento.");
        }
    } catch (err) {
        if (window.hideLoading) window.hideLoading();
        console.error("Error al registrar evento:", err);
        alert("Error al procesar la solicitud: " + err.message);
    }
};

/*
 * [TAREA-F7-IMP-06] [Fase 7: Planificación Académica, Horarios y Recursos]
 * Gestión de Aulas, Espacios Físicos, Equipamiento e Indisponibilidad.
 */
window.openClassroomManagerModal = async function() {
    const modal = document.getElementById('modal-classroom-manager');
    if (!modal) return;
    modal.classList.remove('hidden');
    await window.loadClassroomResourcesTable();
};

window.loadClassroomResourcesTable = async function() {
    const requestToken = Number(window.__classroomResourcesLoadToken || 0) + 1;
    window.__classroomResourcesLoadToken = requestToken;
    const tbody = document.getElementById('tbl-classroom-resources-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" class="p-3 text-center text-slate-400">Cargando espacios...</td></tr>';

    try {
        const res = await window.fetchApi('ACADEMIC', 'getClassroomResources', {});
        if (requestToken !== window.__classroomResourcesLoadToken) return;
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
                    await window.openClassroomMaintenanceModal(aulaCodigo);
                });
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="7" class="p-3 text-center text-red-500">Error al cargar espacios.</td></tr>';
        }
    } catch (err) {
        console.error('Error al obtener recursos de aulas:', err);
        tbody.innerHTML = '<tr><td colspan="7" class="p-3 text-center text-red-500">Error de comunicación con el servidor.</td></tr>';
    }
};

window.openClassroomMaintenanceModal = async function(aulaCodigo) {
    const motivo = prompt(`Ingrese el motivo del mantenimiento/indisponibilidad para el aula ${aulaCodigo}:`, 'Mantenimiento preventivo de equipos y climatización');
    if (!motivo) return;

    const hoyStr = new Date().toISOString().split('T')[0];
    try {
        if (window.showLoading) window.showLoading('Registrando mantenimiento de aula...');
        const res = await window.fetchApi('ACADEMIC', 'saveClassroomMaintenance', {
            aulaCodigo,
            motivo,
            fechaInicio: hoyStr,
            fechaFin: hoyStr,
            estado: 'Indisponible'
        });
        if (window.hideLoading) window.hideLoading();

        if (res && res.status === 'success') {
            alert(`Mantenimiento registrado e indisponibilidad aplicada al aula ${aulaCodigo}.`);
            await window.loadClassroomResourcesTable();
        } else {
            alert(res && res.message ? res.message : 'Error al registrar mantenimiento.');
        }
    } catch (err) {
        if (window.hideLoading) window.hideLoading();
        console.error('Error al guardar mantenimiento de aula:', err);
        alert('Error al conectar con el servidor.');
    }
};


const btnCloseClsrManager = document.getElementById('btn-close-classroom-manager');
if (btnCloseClsrManager && btnCloseClsrManager.dataset.imaBound !== 'true') {
    btnCloseClsrManager.dataset.imaBound = 'true';
    btnCloseClsrManager.addEventListener('click', () => {
        const modal = document.getElementById('modal-classroom-manager');
        if (modal) modal.classList.add('hidden');
    });
}

const formClassroomResource = document.getElementById('form-classroom-resource');
if (formClassroomResource && formClassroomResource.dataset.imaBound !== 'true') {
    formClassroomResource.dataset.imaBound = 'true';
    formClassroomResource.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (formClassroomResource.dataset.imaSubmitting === 'true') return;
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

        formClassroomResource.dataset.imaSubmitting = 'true';
        try {
            if (window.showLoading) window.showLoading('Guardando recurso de aula/espacio...');
            const res = await window.fetchApi('ACADEMIC', 'saveClassroomResource', {
                aulaCodigo, nombreAula, capacidad, tipoEspacio, estado, equipamiento
            });
            if (window.hideLoading) window.hideLoading();

            if (res && res.status === 'success') {
                alert('Espacio y equipamiento guardado correctamente.');
                formClassroomResource.reset();
                await window.loadClassroomResourcesTable();
            } else {
                alert(res && res.message ? res.message : 'Error al guardar el espacio.');
            }
        } catch (err) {
            if (window.hideLoading) window.hideLoading();
            console.error('Error al guardar espacio:', err);
            alert('Error al conectar con el servidor.');
        } finally {
            formClassroomResource.dataset.imaSubmitting = 'false';
        }
    });
}

/*
 * [TAREA-13] [Fase 1 - Planificación de Carga Académica]
 * Controlador del modal de planificación de carga académica, jefaturas y vacantes.
 */
window.openAcademicLoadPlanningModal = function() {
    const modalAcademicPlanning = document.getElementById('modal-academic-load-planning');
    if (modalAcademicPlanning) {
        modalAcademicPlanning.classList.remove('hidden');
        window.refreshAcademicPlanningData();
    }
};

window.refreshAcademicPlanningData = async function() {
    const requestToken = Number(window.__academicPlanningLoadToken || 0) + 1;
    window.__academicPlanningLoadToken = requestToken;
    const tableBody = document.getElementById('table-academic-planning-vacancies');
    if (!tableBody) return;

    try {
        tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-slate-400 italic">Cargando planificación y vacantes...</td></tr>';
        const res = await window.fetchApi('ACADEMIC', 'getDepartmentAcademicPlanning', {});
        if (requestToken !== window.__academicPlanningLoadToken) return;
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
        if (requestToken !== window.__academicPlanningLoadToken) return;
        console.error('Error al obtener planificación:', err);
        tableBody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-red-500">Error de conexión con el servidor.</td></tr>';
    }
};


const btnCloseAcademicPlanning = document.getElementById('btn-close-academic-load-planning');
if (btnCloseAcademicPlanning && btnCloseAcademicPlanning.dataset.imaBound !== 'true') {
    btnCloseAcademicPlanning.dataset.imaBound = 'true';
    btnCloseAcademicPlanning.addEventListener('click', () => {
        document.getElementById('modal-academic-load-planning')?.classList.add('hidden');
    });
}

const formAssignDeptHead = document.getElementById('form-assign-dept-head');
if (formAssignDeptHead && formAssignDeptHead.dataset.imaBound !== 'true') {
    formAssignDeptHead.dataset.imaBound = 'true';
    formAssignDeptHead.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (formAssignDeptHead.dataset.imaSubmitting === 'true') return;
        const deptId = document.getElementById('load-dept-select')?.value;
        const jefeUserId = document.getElementById('load-dept-head-user-id')?.value?.trim();

        if (!deptId || !jefeUserId) {
            alert('Por favor complete todos los campos obligatorios.');
            return;
        }

        formAssignDeptHead.dataset.imaSubmitting = 'true';
        try {
            if (window.showLoading) window.showLoading('Asignando jefe de departamento...');
            const res = await window.fetchApi('ACADEMIC', 'assignDepartmentHead', {
                departamentoId: deptId,
                jefeUserId: jefeUserId
            });
            if (window.hideLoading) window.hideLoading();

            if (res && res.status === 'success') {
                alert('Jefe asignado correctamente al departamento de ' + deptId + '.');
                document.getElementById('load-dept-head-user-id').value = '';
                await window.refreshAcademicPlanningData();
            } else {
                alert(res && res.message ? res.message : 'No se pudo asignar el jefe de departamento.');
            }
        } catch (err) {
            if (window.hideLoading) window.hideLoading();
            console.error('Error al asignar jefe de departamento:', err);
            alert('Error al conectar con el servidor.');
        } finally {
            formAssignDeptHead.dataset.imaSubmitting = 'false';
        }
    });
}

/*
 * [TAREA-F6-019] Analítica y Reportes de Rendimiento y Cobertura Académica.
 */
function readAcademicAnalyticsFilters_() {
    const form = document.getElementById("academic-analytics-filters");
    if (!form) return {};
    const filters = {};
    Array.from(new FormData(form).entries()).forEach(([key, value]) => {
        const normalized = String(value || "").trim();
        if (normalized) filters[key] = normalized;
    });
    return filters;
}

function bindAcademicAnalyticsFilters_() {
    const form = document.getElementById("academic-analytics-filters");
    if (!form || form.dataset.imaBound === "true") return;
    form.dataset.imaBound = "true";
    form.addEventListener("submit", event => {
        event.preventDefault();
        window.loadAcademicAnalyticsData(readAcademicAnalyticsFilters_());
    });
    const reset = document.getElementById("btn-reset-academic-analytics-filters");
    if (reset) reset.addEventListener("click", () => {
        form.reset();
        window.loadAcademicAnalyticsData({});
    });
}

window.openAcademicAnalyticsModal = function() {
    const modal = document.getElementById('modal-academic-analytics');
    if (!modal) return;
    modal.classList.remove('hidden');
    bindAcademicAnalyticsFilters_();
    window.loadAcademicAnalyticsData(readAcademicAnalyticsFilters_());
};

const btnCloseAcademicAnalytics = document.getElementById('btn-close-academic-analytics');
if (btnCloseAcademicAnalytics && btnCloseAcademicAnalytics.dataset.imaBound !== 'true') {
    btnCloseAcademicAnalytics.dataset.imaBound = 'true';
    btnCloseAcademicAnalytics.addEventListener('click', () => {
        document.getElementById('modal-academic-analytics')?.classList.add('hidden');
    });
}


window.loadAcademicAnalyticsData = async function(filters) {
    const requestToken = Number(window.__academicAnalyticsLoadToken || 0) + 1;
    window.__academicAnalyticsLoadToken = requestToken;
    const container = document.getElementById('academic-analytics-content');
    if (!container) return;
    container.textContent = "Cargando analíticas de rendimiento...";
    try {
        const res = await window.fetchApi('ACADEMIC', 'getCurricularAnalyticsReport', filters || {});
        if (requestToken !== window.__academicAnalyticsLoadToken) return;
        if (!res || res.status !== 'success' || !res.data || !res.data.metrics) {
            throw new Error(res && res.message ? res.message : "Contrato de analíticas no válido.");
        }
        const metrics = res.data.metrics;
        const distribution = metrics.distribucion || {};
        container.innerHTML = "";
        const grid = document.createElement("div");
        grid.className = "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3";
        const cards = [
            ["Promedio institucional", String(Number(metrics.promedioConsolidado || 0).toFixed(2)) + "%"],
            ["Evaluaciones totales", String(metrics.totalEvaluaciones || 0)],
            ["Evaluaciones publicadas", String(metrics.evaluadasCount || 0)],
            ["Notas pendientes", String(metrics.notasPendientes || 0)],
            ["Alertas de acompañamiento", String(metrics.alertasAcompanamiento || 0)],
            ["Excelente (90–100)", String(distribution.excelente || 0)],
            ["Bueno (80–89)", String(distribution.bueno || 0)],
            ["Satisfactorio (70–79)", String(distribution.satisfactorio || 0)],
            ["Necesita mejora (<70)", String(distribution.necesitaMejora || 0)]
        ];
        cards.forEach(([label, value]) => {
            const card = document.createElement("div");
            card.className = "bg-slate-50 p-4 rounded-xl text-center border border-slate-200";
            const title = document.createElement("span");
            title.className = "text-[10px] font-bold text-slate-500 uppercase block";
            title.textContent = label;
            const number = document.createElement("span");
            number.className = "text-2xl font-black text-slate-900";
            number.textContent = value;
            card.appendChild(title);
            card.appendChild(number);
            grid.appendChild(card);
        });
        container.appendChild(grid);
    } catch (err) {
        if (requestToken !== window.__academicAnalyticsLoadToken) return;
        console.error("Error al cargar analíticas:", err);
        container.textContent = "No fue posible cargar las analíticas académicas.";
    }
};

// [TAREA-F6-026] [Fase 6: Expediente Institucional y Ciclo de Vida] - Consulta y exportación controlada de informes administrativos del expediente
window.loadStudentAdministrativeReport = async function(reporteTipo, filters) {
    try {
        const payload = Object.assign({ reporteTipo: reporteTipo || 'ESTADO_EXPEDIENTES' }, filters || {});
        const res = await window.fetchApi('ACADEMIC', 'getStudentFileAdministrativeReports', payload);
        if (res && res.status === 'success' && Array.isArray(res.reporte)) {
            window._lastAdminReportData = res.reporte;
            window._lastAdminReportType = reporteTipo;
            return res.reporte;
        } else {
            alert("Error al consultar reporte: " + ((res && res.message) || "Sin datos disponibles."));
            return [];
        }
    } catch (err) {
        alert("Error al conectar para consultar el reporte: " + err.message);
        return [];
    }
};

window.exportAdministrativeReportCSV = async function(reporteTipo, filters) {
    try {
        const payload = Object.assign({ reporteTipo: reporteTipo || 'ESTADO_EXPEDIENTES', exportLog: true }, filters || {});
        const res = await window.fetchApi('ACADEMIC', 'getStudentFileAdministrativeReports', payload);

        if (!res || res.status !== 'success' || !Array.isArray(res.reporte) || res.reporte.length === 0) {
            alert("No hay registros disponibles para exportar con los filtros seleccionados.");
            return;
        }

        const data = res.reporte;
        const keys = Object.keys(data[0]);
        const headers = keys.join(",");
        const rows = data.map(item => keys.map(k => `"${String(item[k] || '').replace(/"/g, '""')}"`).join(","));

        const csvContent = [headers, ...rows].join("\n");
        const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Reporte_Administrativo_${reporteTipo}_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        if (typeof showToast === 'function') {
            showToast("Reporte administrativo exportado exitosamente con registro de auditoría PII.", "success");
        } else {
            alert("Reporte administrativo exportado exitosamente con registro de auditoría PII.");
        }
    } catch (err) {
        alert("Error al exportar reporte administrativo: " + err.message);
    }
};

// [TAREA-F6-025] [Fase 6: Expediente Institucional y Ciclo de Vida] - Pre-visualización comparativa previa a fusión de expedientes y desvinculación administrativa
window.previewStudentMergeComparison = async function(targetExpedienteId, sourceExpedienteId) {
    if (!targetExpedienteId || !sourceExpedienteId) {
        alert("Especifique ambos expedientes para pre-visualizar la comparación.");
        return;
    }

    try {
        const res = await window.fetchApi('ACADEMIC', 'getMergePreviewComparison', { targetExpedienteId, sourceExpedienteId });
        if (res && res.status === 'success' && res.comparison) {
            const comp = res.comparison;
            let msg = `--- COMPARACIÓN PREVIA DE FUSIÓN DE EXPEDIENTES ---\n\n`;
            msg += `EXPEDIENTE DESTINO (${comp.expedienteDestino.expedienteId}):\n`;
            msg += `• Código: ${comp.expedienteDestino.codigoInstitucional} | Estado: ${comp.expedienteDestino.estado}\n`;
            msg += `• Matrículas: ${comp.expedienteDestino.totalMatriculas} | Documentos: ${comp.expedienteDestino.totalDocumentos}\n\n`;
            msg += `EXPEDIENTE ORIGEN (${comp.expedienteOrigen.expedienteId}):\n`;
            msg += `• Código: ${comp.expedienteOrigen.codigoInstitucional} | Estado: ${comp.expedienteOrigen.estado}\n`;
            msg += `• Matrículas: ${comp.expedienteOrigen.totalMatriculas} | Documentos: ${comp.expedienteOrigen.totalDocumentos}\n\n`;

            if (comp.totalContradicciones > 0) {
                msg += `⚠️ CONTRADICCIONES DETECTADAS (${comp.totalContradicciones}):\n`;
                comp.contradictions.forEach(c => {
                    msg += `• ${c.campo}: Destino='${c.destino}' vs Origen='${c.origen}'\n`;
                });
            } else {
                msg += `✓ Sin contradicciones de datos personales detectadas.\n`;
            }

            alert(msg);
        } else {
            alert("Error: " + ((res && res.message) || "No se pudo recuperar la pre-visualización."));
        }
    } catch (err) {
        alert("Error al obtener la pre-visualización: " + err.message);
    }
};

window.unmergeStudentFilesAction = async function(sourceExpedienteId) {
    const expedienteId = sourceExpedienteId || prompt("Ingrese el ID del expediente fusionado a desvincular/restaurar:", "");
    if (!expedienteId) return;

    const motivoJustificado = prompt("Justificación administrativa obligatoria para la desvinculación (mínimo 10 caracteres):", "");
    if (!motivoJustificado || motivoJustificado.trim().length < 10) {
        alert("Motivo obligatorio requerido con al menos 10 caracteres.");
        return;
    }

    try {
        const res = await window.fetchApi('ACADEMIC', 'unmergeStudentFiles', {
            sourceExpedienteId: expedienteId,
            motivoJustificado
        });

        if (res && res.status === 'success') {
            alert(`Expediente ${expedienteId} desvinculado exitosamente. Estado restaurado a Activo.`);
        } else {
            alert("Error: " + ((res && res.message) || "Fallo del servidor al desvincular."));
        }
    } catch (err) {
        alert("Error al desvincular expediente: " + err.message);
    }
};

// [TAREA-F6-024] [Fase 6: Expediente Institucional y Ciclo de Vida] - Carga y renderizado del historial de notificaciones y seguimiento de trámites en el expediente
window.loadStudentProcedureNotificationLogs = async function(expedienteId, containerId) {
    const container = document.getElementById(containerId || 'stfile-notifications-container');
    if (!container || !expedienteId) return;

    container.innerHTML = '<div class="text-slate-400 text-xs py-4 text-center"><i class="fa-solid fa-spinner fa-spin mr-1"></i>Cargando historial de notificaciones...</div>';

    try {
        const res = await window.fetchApi('USER', 'getStudentProcedureNotificationLogs', { expedienteId });
        const logs = (res && res.status === 'success' && Array.isArray(res.logs)) ? res.logs : [];

        if (logs.length === 0) {
            container.innerHTML = '<div class="text-slate-400 text-xs py-4 text-center font-semibold">No se han registrado notificaciones ni alertas para este expediente.</div>';
            return;
        }

        container.innerHTML = logs.map(log => `
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 mb-2">
                <div class="flex items-center justify-between">
                    <span class="font-bold text-xs text-slate-800">${log.titulo || 'Notificación de Trámite'}</span>
                    <span class="text-[10px] px-2 py-0.5 rounded-full font-bold ${log.estadoEntrega === 'Entregado' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${log.estadoEntrega}</span>
                </div>
                <p class="text-xs text-slate-600">${log.mensaje || ''}</p>
                <div class="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                    <span>Categoría: ${log.categoria || 'Expediente'}</span>
                    <span>${log.fechaEmision ? window.IMARegionalFormatters.formatDateTime(log.fechaEmision) : 'N/A'}</span>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error al cargar notificaciones de expediente:', err);
        container.innerHTML = '<div class="text-amber-600 text-xs py-4 text-center">No se pudo recuperar la bitácora de notificaciones.</div>';
    }
};

// [TAREA-F6-019] [Fase 6: Expediente Institucional y Ciclo de Vida] - Exportación del historial de trazabilidad del estudiante a formato CSV
window.exportLifeCycleAuditTrailCSV = function(timelineEvents, studentCode) {
    if (!Array.isArray(timelineEvents) || timelineEvents.length === 0) {
        if (typeof showToast === "function") {
            showToast("No hay eventos en la línea de tiempo para exportar.", "warning");
        } else {
            alert("No hay eventos en la línea de tiempo para exportar.");
        }
        return;
    }

    const headers = ["Fecha", "Categoría", "Tipo", "Título", "Periodo", "Actor", "Detalle", "RefID"];
    const rows = timelineEvents.map(ev => [
        `"${String(ev.fecha || '').replace(/"/g, '""')}"`,
        `"${String(ev.categoria || '').replace(/"/g, '""')}"`,
        `"${String(ev.tipo || '').replace(/"/g, '""')}"`,
        `"${String(ev.titulo || '').replace(/"/g, '""')}"`,
        `"${String(ev.periodo || '').replace(/"/g, '""')}"`,
        `"${String(ev.actor || '').replace(/"/g, '""')}"`,
        `"${String(ev.detalle || '').replace(/"/g, '""')}"`,
        `"${String(ev.refId || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Historial_Expediente_${studentCode || 'Estudiante'}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (typeof showToast === "function") {
        showToast("Historial de trazabilidad exportado exitosamente.", "success");
    } else {
        alert("Historial de trazabilidad exportado exitosamente.");
    }
};

// [TAREA-F5-009] [Fase 5: Admisiones y Portal de Familias] - Controladores UI de Vinculación Familiar e Invitaciones por Token
window.loadGuardianLinkageStatus = function(solicitudObj) {
    const container = document.getElementById('modal-adm-tutors-container');
    if (!container) return;

    if (!solicitudObj) {
        container.innerHTML = `<p class="text-gray-400">Sin datos de la solicitud.</p>`;
        return;
    }

    const email = solicitudObj.emailContacto || '';
    const name = solicitudObj.nombreResponsable || 'Responsable Declarado';

    container.innerHTML = `
        <div class="p-3 bg-white rounded-xl border border-gray-100 shadow-sm space-y-2">
            <div class="flex justify-between items-center">
                <strong class="text-gray-900">${name}</strong>
                <span class="px-2 py-0.5 text-[9px] font-bold rounded-full bg-blue-100 text-blue-800 border border-blue-200">Declarado</span>
            </div>
            <p class="text-[10px] text-gray-500">Correo Electrónico: ${email || 'N/A'}</p>
            <div class="flex gap-2 justify-end pt-1">
                <button onclick="window.promptIssueTutorInvitation('${solicitudObj.solicitudId}', '${solicitudObj.expedienteId || ''}', '${email}')" class="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg text-[10px] uppercase"><i class="fa-solid fa-key"></i> Generar Token de Invitación</button>
            </div>
        </div>
    `;

    if (solicitudObj.expedienteId) {
        window.loadStudentGuardianConsolidatedList(solicitudObj.expedienteId);
    }
};

// [TAREA-F7-IMP-10] [Fase 7: Planificación Académica, Horarios y Recursos] - Controlador UI de consulta de historial de notificaciones de cambios de horario
window.loadScheduleChangeNotificationLogs = async function(horarioId) {
    try {
        if (window.showLoading) window.showLoading('Consultando notificaciones de cambio de horario...');
        const res = await fetchApi('USER', 'getScheduleChangeNotificationLogs', { horarioId });
        if (window.hideLoading) window.hideLoading();

        if (res && res.status === 'success' && Array.isArray(res.data)) {
            alert(`Historial de Notificaciones de Cambio de Horario:\n\nTotal notificaciones: ${res.data.length}\n` +
                  (res.data.length > 0 ? res.data.map(n => `[${n.estadoEntrega || 'Entregado'}] ${n.titulo} -> Destino: ${n.destinatario} (${n.fecha ? window.IMARegionalFormatters.formatDate(n.fecha) : ''})`).slice(0, 5).join('\n') : 'Sin notificaciones recientes.'));
        } else {
            alert('Error al consultar notificaciones: ' + (res ? res.message : 'Error desconocido'));
        }
    } catch (err) {
        if (window.hideLoading) window.hideLoading();
        alert('Error de comunicación: ' + err.message);
    }
};

// [TAREA-F6-018] [Fase 6: Expediente Institucional y Ciclo de Vida] - Gestión de autorizaciones, responsables legales y lista consolidada de tutores
window.loadStudentGuardianConsolidatedList = async function(expedienteId) {
    const container = document.getElementById('modal-adm-tutors-container');
    if (!container || !expedienteId) return;

    // Limpiar previo consolidado si existe para evitar duplicación en re-renderizados
    const existingList = container.querySelector('.consolidated-tutors-wrapper');
    if (existingList) existingList.remove();

    try {
        const res = await fetchApi('USER', 'getStudentGuardianConsolidatedList', { expedienteId });
        if (res && res.status === 'success' && Array.isArray(res.tutores) && res.tutores.length > 0) {
            let html = `<div class="consolidated-tutors-wrapper space-y-2 pt-2 border-t border-gray-100">
                <p class="text-[10px] font-bold text-gray-700 uppercase tracking-wider">Consolidado de Tutores y Restricciones Judiciales:</p>`;
            res.tutores.forEach(t => {
                const restBadge = t.restriccionActiva
                    ? `<span class="px-2 py-0.5 text-[8px] font-black rounded bg-red-100 text-red-800 border border-red-200">RESTRICCIÓN: ${t.restriccionActiva.tipoRestriccion}</span>`
                    : `<span class="px-2 py-0.5 text-[8px] font-bold rounded bg-emerald-100 text-emerald-800 border border-emerald-200">Sin Restricciones</span>`;
                html += `
                    <div class="p-2.5 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
                        <div class="flex justify-between items-center">
                            <span class="font-bold text-gray-900">${t.nombreTutor} (${t.parentesco})</span>
                            ${restBadge}
                        </div>
                        <p class="text-[9px] text-gray-500">ID Usuario Tutor: <code class="bg-gray-200 px-1 rounded">${t.tutorUserId}</code> | Estado Vínculo: <strong>${t.estadoVinculo}</strong></p>
                        ${t.restriccionActiva ? `<p class="text-[9px] text-red-600 font-medium">Ref. Judicial: ${t.restriccionActiva.ordenJudicialRef || 'N/A'} | Prohibir Contacto: ${t.restriccionActiva.prohibirContacto}</p>` : ''}
                    </div>
                `;
            });
            html += `</div>`;
            container.insertAdjacentHTML('beforeend', html);
        }
    } catch (err) {
        console.warn("No se pudo cargar la lista consolidada de tutores:", err);
    }
};

window.promptRegisterCustodyRestriction = async function(expedienteIdInput) {
    const expedienteId = expedienteIdInput || (window.currentActiveSolicitudObj && window.currentActiveSolicitudObj.expedienteId) || prompt("Ingrese el ID de Expediente del estudiante:", "");
    if (!expedienteId) return;

    const tutorUserId = prompt("Ingrese el UserId del tutor/responsable a restringir:", "");
    if (!tutorUserId) return;

    const tipoRestriccion = prompt("Tipo de Restricción Legal (ej. RestriccionTotal, ParcialLectura, ContactoProhibido):", "RestriccionTotal");
    if (!tipoRestriccion) return;

    const ordenJudicialRef = prompt("Número o Referencia de la Orden Judicial / Resolución:", "");
    const prohibirContacto = confirm("¿Desea prohibir todo contacto y revocar automáticamente permisos del tutor?");
    const observaciones = prompt("Observaciones justificativas de la restricción legal:", "");

    try {
        const res = await fetchApi('USER', 'registerLegalCustodyRestriction', {
            expedienteId,
            tutorUserId,
            tipoRestriccion,
            ordenJudicialRef,
            prohibirContacto,
            observaciones
        });
        if (res && res.status === 'success') {
            alert("Restricción judicial de custodia legal registrada correctamente. ID: " + res.restriccionId);
            if (expedienteId) window.loadStudentGuardianConsolidatedList(expedienteId);
        } else {
            alert("Error al registrar restricción: " + (res ? res.message : "Error desconocido"));
        }
    } catch (err) {
        alert("Error de comunicación: " + err.message);
    }
};

window.promptIssueTutorInvitation = async function(solicitudIdInput, expedienteIdInput, emailInput) {
    const solicitudId = solicitudIdInput || window.currentActiveSolicitudId;
    const email = emailInput || prompt("Correo electrónico del responsable/tutor:", "");
    if (!email) return;

    try {
        const res = await window.fetchApi('USER', 'createLinkInvitation', {
            solicitudId: solicitudId,
            expedienteId: expedienteIdInput || "",
            emailResponsable: email
        });

        if (res && res.status === 'success' && res.data) {
            alert(`¡Invitación por Token Emitida Exitosamente!\n\nToken Seguro: ${res.data.token}\nDestinatario: ${email}\nVigencia: 7 días\n\nEl tutor podrá vincularse ingresando este token en su Portal Familiar.`);
        } else {
            alert("Error al emitir invitación: " + ((res && res.message) || "Inconveniente del servidor."));
        }
    } catch (err) {
        alert("Error de red: " + err.message);
    }
};

// [TAREA-F5-014] [Fase 5: Trazabilidad y Auditoría] - Carga y despliegue del historial de cambios de la solicitud de admisión
window.loadAdmissionAuditTrail = async function(solicitudId) {
    const container = document.getElementById('modal-adm-audit-container');
    if (!container) return;

    container.innerHTML = `<p class="text-gray-400"><i class="fas fa-spinner fa-spin mr-1"></i> Consultando línea de tiempo de trazabilidad...</p>`;

    try {
        const res = await window.fetchApi('USER', 'getEntityAuditHistory', { entityType: 'SolicitudAdmision', entityId: solicitudId, limit: 15 });
        if (res && res.status === 'success' && Array.isArray(res.data)) {
            if (res.data.length === 0) {
                container.innerHTML = `<p class="text-gray-400 italic">No se registran cambios de estado o modificaciones auditadas en la bitácora.</p>`;
                return;
            }

            let html = `<div class="space-y-2 max-h-48 overflow-y-auto pr-1">`;
            res.data.forEach(chg => {
                const dateStr = chg.fechaCambio ? window.IMARegionalFormatters.formatDateTime(chg.fechaCambio) : 'Sin fecha';
                html += `
                    <div class="p-2 bg-white rounded-lg border border-gray-100 flex flex-col gap-1 shadow-sm">
                        <div class="flex justify-between items-center text-[10px]">
                            <span class="font-bold text-gray-800 flex items-center gap-1">
                                <i class="fa-solid fa-clock-rotate-left text-amber-500"></i> ${window.escapeHtml ? window.escapeHtml(chg.accion) : chg.accion}
                            </span>
                            <span class="text-gray-400">${dateStr}</span>
                        </div>
                        <p class="text-gray-600 text-[11px] leading-tight">Por: <strong>${chg.ejecutadoPor}</strong></p>
                        ${chg.valoresNuevos ? `<div class="text-[10px] text-gray-500 bg-gray-50 p-1.5 rounded border border-gray-100 font-mono overflow-x-auto">${window.escapeHtml ? window.escapeHtml(JSON.stringify(chg.valoresNuevos)) : JSON.stringify(chg.valoresNuevos)}</div>` : ''}
                    </div>
                `;
            });
            html += `</div>`;
            container.innerHTML = html;
        } else {
            container.innerHTML = `<p class="text-gray-400 italic">No fue posible cargar el historial de auditoría.</p>`;
        }
    } catch (err) {
        container.innerHTML = `<p class="text-red-500">Error al cargar bitácora: ${err.message}</p>`;
    }
};

// [TAREA-F5-017] Detección de duplicados, calidad de datos y resolución de alertas
window.checkAdmissionDuplicates = async function(solicitudIdTarget) {
    const sId = solicitudIdTarget || window.currentActiveSolicitudId;
    const container = document.getElementById('modal-adm-duplicates-container');
    if (!container) return;

    const found = (window.allAdmissionRequests || []).find(r => r.solicitudId === sId);
    if (!found) {
        container.innerHTML = `<p class="text-gray-400">Seleccione una solicitud para evaluar coincidencias.</p>`;
        return;
    }

    container.innerHTML = `<p class="text-gray-500 text-xs"><i class="fas fa-spinner fa-spin mr-1"></i> Analizando base de datos en busca de posibles duplicados...</p>`;

    try {
        const resp = await window.callAppsScript('findDuplicateStudents', {
            solicitudId: found.solicitudId,
            nombres: found.nombresAspirante,
            apellidos: found.apellidosAspirante,
            identificacion: found.identificacion,
            fechaNacimiento: found.fechaNacimiento,
            email: found.emailContacto,
            telefono: found.telefonoContacto
        });

        if (resp && resp.status === 'success') {
            const candidates = resp.candidates || [];
            if (candidates.length === 0) {
                container.innerHTML = `
                    <div class="p-3 bg-green-50 border border-green-200 rounded-xl text-green-800 text-xs flex items-center justify-between">
                        <div>
                            <span class="font-bold"><i class="fa-solid fa-circle-check text-green-600 mr-1"></i> Sin duplicados detectados</span>
                            <p class="text-[10px] text-green-700 mt-0.5">No se encontraron registros de estudiantes ni solicitudes coincidentes con ${found.nombresAspirante} ${found.apellidosAspirante}.</p>
                        </div>
                        <span class="px-2 py-0.5 bg-green-100 text-green-800 font-bold text-[9px] rounded-full uppercase">100% Único</span>
                    </div>
                `;
            } else {
                let html = `
                    <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs space-y-2">
                        <div class="flex items-center justify-between">
                            <span class="font-bold text-rose-700"><i class="fa-solid fa-triangle-exclamation text-rose-600 mr-1"></i> Se encontraron ${candidates.length} posible(s) coincidencia(s)</span>
                            <button onclick="window.promptResolveAdmissionDuplicate('${sId}')" class="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[9px] rounded-lg uppercase tracking-wider transition-all">
                                Resolver Alerta
                            </button>
                        </div>
                        <div class="space-y-1.5 pt-1">
                `;

                candidates.forEach(c => {
                    const levelColor = c.nivelCoincidencia === 'COINCIDENCIA_EXACTA' ? 'bg-rose-100 text-rose-800 border-rose-300' : (c.nivelCoincidencia === 'COINCIDENCIA_ALTA' ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-blue-100 text-blue-800 border-blue-300');
                    html += `
                        <div class="p-2 bg-white rounded-lg border border-amber-100 flex items-center justify-between text-[11px]">
                            <div>
                                <span class="font-bold text-gray-900">${c.nombreCompleto}</span>
                                <span class="text-gray-500 text-[10px] ml-1">(${c.tipo === 'EXPEDIENTE_ESTUDIANTE' ? 'Estudiante Matriculado' : 'Solicitud de Admisión'})</span>
                                <div class="text-[10px] text-gray-600">ID: ${c.codigoInstitucional || c.id} | DNI: ${c.identificacion || 'N/D'} | Motivo: <span class="font-bold">${c.coincidencia}</span></div>
                            </div>
                            <span class="px-2 py-0.5 font-bold text-[9px] rounded-full border ${levelColor}">${c.nivelCoincidencia || 'COINCIDENCIA'}</span>
                        </div>
                    `;
                });

                html += `
                        </div>
                    </div>
                `;
                container.innerHTML = html;
            }
        } else {
            container.innerHTML = `<p class="text-rose-600 text-xs font-bold">No se pudo verificar la detección de duplicados.</p>`;
        }
    } catch (err) {
        container.innerHTML = `<p class="text-rose-600 text-xs">Error evaluando duplicados: ${err.message}</p>`;
    }
};

window.promptResolveAdmissionDuplicate = async function(sIdTarget) {
    const sId = sIdTarget || window.currentActiveSolicitudId;
    if (!sId) return;

    const action = prompt(`Resolución de alerta de duplicidad para solicitud ${sId}:\n\nSeleccione el número de la acción a ejecutar:\n1. Aprobar como nuevo postulante (Sin duplicado real)\n2. Vincular a expediente de estudiante existente\n3. Rechazar solicitud por ser un registro duplicado`, "1");

    if (!action) return;

    let resolucion = null;
    let expedienteDestinoId = "";

    if (action.trim() === "1") {
        resolucion = "AprobarNuevo";
    } else if (action.trim() === "2") {
        resolucion = "VincularExistente";
        expedienteDestinoId = prompt("Ingrese el identificador del expediente de estudiante destino (ej. EXP-2026-00001):");
        if (!expedienteDestinoId) {
            alert("Operación cancelada: Debe proporcionar el expediente de estudiante destino.");
            return;
        }
    } else if (action.trim() === "3") {
        resolucion = "RechazarDuplicado";
    } else {
        alert("Opción no válida.");
        return;
    }

    const motivoJustificado = prompt("Ingrese la justificación de la decisión (mínimo 10 caracteres):", "Verificado por Secretaría. Expediente verificado y validado.");
    if (!motivoJustificado || motivoJustificado.trim().length < 10) {
        alert("Operación cancelada: Debe proporcionar una motivación justificada de al menos 10 caracteres.");
        return;
    }

    try {
        const resp = await window.callAppsScript('resolveAdmissionDuplicate', {
            solicitudId: sId,
            resolucion: resolucion,
            expedienteDestinoId: expedienteDestinoId,
            motivoJustificado: motivoJustificado
        });

        if (resp && resp.status === 'success') {
            alert(resp.message || 'Alerta de duplicidad resuelta correctamente.');
            await window.loadAdmissionRequestsList();
            window.openAdmissionDetailModal(sId);
        } else {
            alert('Error resolviendo duplicado: ' + (resp ? resp.message : 'Error en servidor'));
        }
    } catch (err) {
        alert('Fallo procesando resolución de duplicado: ' + err.message);
    }
};

// [TAREA-F5-011] [Fase 5: Admisiones y Portal de Familias] - Consulta e inspección de notificaciones despachadas por solicitud
window.loadAdmissionNotificationLogs = async function(solicitudId) {
    const container = document.getElementById('modal-adm-notifications-container');
    if (!container) return;

    container.innerHTML = `<p class="text-gray-400"><i class="fas fa-spinner fa-spin mr-1"></i> Consultando historial de avisos...</p>`;

    try {
        const res = await window.fetchApi('USER', 'getAdmissionNotificationLogs', { solicitudId, limit: 10 });
        if (res && res.status === 'success' && Array.isArray(res.notificaciones)) {
            if (res.notificaciones.length === 0) {
                container.innerHTML = `<p class="text-gray-400 italic">No se registran notificaciones despachadas para este código de seguimiento.</p>`;
                return;
            }

            let html = `<div class="space-y-2 max-h-48 overflow-y-auto pr-1">`;
            res.notificaciones.forEach(n => {
                const dateStr = n.fechaEnvio ? window.IMARegionalFormatters.formatDateTime(n.fechaEnvio) : 'Sin fecha';
                const isEmail = n.emailDestino || (n.canalUtilizado && n.canalUtilizado.includes('Correo'));
                html += `
                    <div class="p-2 bg-white rounded-lg border border-gray-100 flex flex-col gap-1 shadow-sm">
                        <div class="flex justify-between items-center text-[10px]">
                            <span class="font-bold text-gray-800 flex items-center gap-1">
                                <i class="fa-solid fa-paper-plane text-indigo-500"></i> ${window.escapeHtml ? window.escapeHtml(n.titulo) : n.titulo}
                            </span>
                            <span class="text-gray-400">${dateStr}</span>
                        </div>
                        <p class="text-gray-600 text-[11px] leading-tight">${window.escapeHtml ? window.escapeHtml(n.mensaje) : n.mensaje}</p>
                        <div class="flex items-center justify-between mt-1 text-[9px] text-gray-400 border-t border-gray-50 pt-1">
                            <span>Destino: <strong>${n.emailDestino || n.usuarioDestino}</strong></span>
                            <span class="px-1.5 py-0.5 rounded font-semibold ${n.estadoEntrega === 'Entregado' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}">
                                ${n.estadoEntrega || 'Entregado'}
                            </span>
                        </div>
                    </div>
                `;
            });
            html += `</div>`;
            container.innerHTML = html;
        } else {
            container.innerHTML = `<p class="text-gray-400 italic">No fue posible cargar el historial de notificaciones.</p>`;
        }
    } catch (err) {
        container.innerHTML = `<p class="text-red-500">Error al cargar notificaciones: ${err.message}</p>`;
    }
};

// [TAREA-F5-010] [Fase 5: Admisiones y Matrícula] - Consulta y visualización del desglose de capacidad de cupos por grado
window.loadAdmissionCapacityStatus = async function(anolectivo, grado, departmentId) {
    const container = document.getElementById('modal-adm-capacity-container');
    if (!container) return;

    container.innerHTML = `<p class="text-gray-400"><i class="fas fa-spinner fa-spin mr-1"></i> Consultando disponibilidad de cupos...</p>`;

    try {
        const res = await window.fetchApi('ACADEMIC', 'checkEnrollmentCapacity', { anolectivo, grado, departmentId });
        if (res && res.status === 'success') {
            let statusBadge = "bg-green-100 text-green-800 border-green-200";
            let statusText = "Cupos Disponibles";

            if (!res.hayCupo) {
                statusBadge = "bg-red-100 text-red-800 border-red-200";
                statusText = "Capacidad Agotada";
            } else if (res.cuposDisponibles <= 3) {
                statusBadge = "bg-amber-100 text-amber-800 border-amber-200";
                statusText = "Últimos Cupos";
            }

            container.innerHTML = `
                <div class="p-3 bg-white rounded-xl border border-gray-100 shadow-sm space-y-2">
                    <div class="flex justify-between items-center">
                        <span class="font-bold text-gray-900">${grado} (${anolectivo})</span>
                        <span class="px-2 py-0.5 text-[9px] font-bold rounded-full border ${statusBadge}">${statusText}</span>
                    </div>
                    <div class="grid grid-cols-4 gap-2 text-center text-[10px]">
                        <div class="p-1.5 bg-gray-50 rounded-lg">
                            <span class="text-gray-400 block font-bold">Capacidad</span>
                            <span class="font-black text-gray-800 text-sm">${res.capacidadMaxima}</span>
                        </div>
                        <div class="p-1.5 bg-blue-50 rounded-lg">
                            <span class="text-blue-600 block font-bold">Matriculados</span>
                            <span class="font-black text-blue-800 text-sm">${res.inscritosActuales}</span>
                        </div>
                        <div class="p-1.5 bg-indigo-50 rounded-lg">
                            <span class="text-indigo-600 block font-bold">Reservados</span>
                            <span class="font-black text-indigo-800 text-sm">${res.plazasReservadas || 0}</span>
                        </div>
                        <div class="p-1.5 bg-green-50 rounded-lg">
                            <span class="text-green-600 block font-bold">Disponibles</span>
                            <span class="font-black text-green-800 text-sm">${res.cuposDisponibles}</span>
                        </div>
                    </div>
                </div>
            `;
        } else {
            container.innerHTML = `<p class="text-red-500 font-medium">Error al consultar capacidad: ${((res && res.message) || 'Error del servidor')}</p>`;
        }
    } catch (err) {
        container.innerHTML = `<p class="text-red-500 font-medium">Error de conexión: ${err.message}</p>`;
    }
};

window.loadAdmissionEvaluations = async function(solicitudId) {
    const container = document.getElementById('modal-adm-evaluations-container');
    if (!container) return;

    container.innerHTML = `<p class="text-gray-400"><i class="fas fa-spinner fa-spin mr-1"></i> Cargando evaluaciones...</p>`;

    try {
        const res = await window.fetchApi('ACADEMIC', 'getAdmissionEvaluations', { solicitudId });
        if (res && res.status === 'success' && Array.isArray(res.evaluations) && res.evaluations.length > 0) {
            container.innerHTML = res.evaluations.map(e => {
                let badgeClass = "bg-green-100 text-green-800 border-green-200";
                if (e.dictamen === 'Reprobado') badgeClass = "bg-red-100 text-red-800 border-red-200";
                if (e.dictamen === 'Pendiente') badgeClass = "bg-amber-100 text-amber-800 border-amber-200";

                return `
                    <div class="p-2.5 bg-white rounded-xl border border-gray-100 shadow-sm space-y-1">
                        <div class="flex justify-between items-center">
                            <strong class="text-gray-900">${e.tipoEvaluacion} ${e.esObligatoria ? '<span class="text-red-500 font-bold">*</span>' : ''}</strong>
                            <span class="px-2 py-0.5 text-[9px] font-bold rounded-full border ${badgeClass}">${e.dictamen}</span>
                        </div>
                        <p class="text-[10px] text-gray-500">Puntaje: ${e.puntajeNum} pts (${e.escalaQual || 'Standard'}) | Evaluador: ${e.evaluadorUserId}</p>
                        ${e.observaciones ? `<p class="text-[10px] text-gray-600 bg-gray-50 p-1.5 rounded-lg">${e.observaciones}</p>` : ''}
                    </div>
                `;
            }).join('');
        } else {
            container.innerHTML = `<p class="text-gray-400 italic">No se han registrado evaluaciones de ingreso.</p>`;
        }
    } catch (err) {
        container.innerHTML = `<p class="text-red-500">Error: ${err.message}</p>`;
    }
};

window.promptSaveEvaluation = async function() {
    const solicitudId = window.currentActiveSolicitudId;
    if (!solicitudId) return;

    const tipoEvaluacion = prompt("Tipo de Evaluación (Examen de Admisión / Diagnóstico Psicopedagógico):", "Examen de Admisión");
    if (!tipoEvaluacion) return;

    const puntajeNum = parseFloat(prompt("Puntaje Obtenido (0 - 100):", "85")) || 0;
    const dictamen = prompt("Dictamen Final (Aprobado / Reprobado / Pendiente):", puntajeNum >= 70 ? "Aprobado" : "Reprobado") || "Aprobado";
    const esObligatoria = confirm("¿Es esta una evaluación obligatoria para la admisión?");
    const observaciones = prompt("Observaciones / Dictamen Pedagógico:", "Cumple con los requisitos académicos de ingreso.") || "";

    try {
        const res = await window.fetchApi('ACADEMIC', 'saveAdmissionEvaluation', {
            solicitudId, tipoEvaluacion, puntajeNum, dictamen, esObligatoria, observaciones
        });

        if (res && res.status === 'success') {
            alert("Evaluación registrada correctamente.");
            window.loadAdmissionEvaluations(solicitudId);
        } else {
            alert("Error al registrar evaluación: " + ((res && res.message) || "Inconveniente del servidor."));
        }
    } catch (err) {
        alert("Error de red: " + err.message);
    }
};

// [TAREA-F5-008] [Fase 5: Admisiones y Matrícula] - Controladores de interfaz para Lista de Espera de Admisión
window.loadAdmissionWaitlistStatus = async function(solicitudId) {
    const container = document.getElementById('modal-adm-waitlist-container');
    if (!container) return;

    container.innerHTML = `<p class="text-gray-400"><i class="fas fa-spinner fa-spin mr-1"></i> Consultando lista de espera...</p>`;

    try {
        const res = await window.fetchApi('ACADEMIC', 'getWaitlist', {});
        if (res && res.status === 'success' && Array.isArray(res.waitlist)) {
            const match = res.waitlist.find(w => String(w.solicitudId).trim() === String(solicitudId).trim());
            if (match) {
                let badgeClass = "bg-amber-100 text-amber-800 border-amber-200";
                if (match.estadoOferta === 'Plaza_Ofrecida') badgeClass = "bg-indigo-100 text-indigo-800 border-indigo-200";
                if (match.estadoOferta === 'Oferta_Aceptada') badgeClass = "bg-green-100 text-green-800 border-green-200";
                if (match.estadoOferta === 'Oferta_Rechazada') badgeClass = "bg-red-100 text-red-800 border-red-200";

                container.innerHTML = `
                    <div class="p-3 bg-white rounded-xl border border-gray-100 shadow-sm space-y-2">
                        <div class="flex justify-between items-center">
                            <strong class="text-gray-900">Posición #${match.posicion} (Puntaje Prioridad: ${match.puntajePrioridad} pts)</strong>
                            <span class="px-2 py-0.5 text-[9px] font-bold rounded-full border ${badgeClass}">${match.estadoOferta}</span>
                        </div>
                        ${match.fechaExpiracionOferta ? `<p class="text-[10px] text-indigo-700">Vigencia oferta hasta: ${window.IMARegionalFormatters.formatDateTime(match.fechaExpiracionOferta)}</p>` : ''}
                        ${match.justificacionManual ? `<p class="text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded-lg">${match.justificacionManual}</p>` : ''}
                        <div class="flex gap-2 justify-end pt-1">
                            ${match.estadoOferta === 'En_Espera' ? `
                                <button onclick="window.offerWaitlistSlotAction('${match.esperaId}')" class="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold rounded-lg text-[10px] uppercase"><i class="fa-solid fa-gift"></i> Ofrecer Vacante</button>
                                <button onclick="window.reorderWaitlistAction('${match.esperaId}')" class="px-2.5 py-1 bg-gray-100 text-gray-700 font-bold rounded-lg text-[10px] uppercase"><i class="fa-solid fa-arrow-up-down"></i> Reordenar</button>
                            ` : ''}
                        </div>
                    </div>
                `;
            } else {
                container.innerHTML = `<p class="text-gray-400 italic">Esta solicitud no ha sido ingresada a la lista de espera.</p>`;
            }
        } else {
            container.innerHTML = `<p class="text-gray-400 italic">Lista de espera vacía.</p>`;
        }
    } catch (err) {
        container.innerHTML = `<p class="text-red-500">Error: ${err.message}</p>`;
    }
};

window.promptAddToWaitlist = async function() {
    const solicitudId = window.currentActiveSolicitudId;
    if (!solicitudId) return;

    const tieneHermanos = confirm("¿Tiene hermanos matriculados en la institución?");
    const esHijoExalumno = confirm("¿Es hijo de exalumnos de la institución?");
    const esHijoPersonal = confirm("¿Es hijo de personal docente o administrativo?");

    const criteriosJSON = {
        tieneHermanosMatriculados: tieneHermanos,
        esHijoExalumno: esHijoExalumno,
        esHijoPersonal: esHijoPersonal
    };

    try {
        const res = await window.fetchApi('ACADEMIC', 'addToWaitlist', {
            solicitudId, criteriosJSON
        });

        if (res && res.status === 'success') {
            alert(res.message || "Incorporado a lista de espera.");
            window.loadAdmissionWaitlistStatus(solicitudId);
        } else {
            alert("Error: " + ((res && res.message) || "Error desconocido"));
        }
    } catch (err) {
        alert("Error de red: " + err.message);
    }
};

window.offerWaitlistSlotAction = async function(esperaId) {
    const horas = prompt("Horas de vigencia para responder la oferta (ej. 48 o 72):", "72");
    if (!horas) return;

    try {
        const res = await window.fetchApi('ACADEMIC', 'offerWaitlistSlot', {
            esperaId, horasVigencia: horas
        });

        if (res && res.status === 'success') {
            alert("Plaza ofrecida exitosamente a la familia.");
            if (window.currentActiveSolicitudId) window.loadAdmissionWaitlistStatus(window.currentActiveSolicitudId);
        } else {
            alert("Error: " + ((res && res.message) || "Error del servidor."));
        }
    } catch (err) {
        alert("Error: " + err.message);
    }
};

window.reorderWaitlistAction = async function(esperaId) {
    const nuevaPosicion = parseInt(prompt("Ingrese la nueva posición numérica en la lista:", "1"), 10);
    if (isNaN(nuevaPosicion) || nuevaPosicion < 1) return;

    const justificacionManual = prompt("Justificación obligatoria de Dirección/Secretaría (mínimo 10 caracteres):", "");
    if (!justificacionManual || justificacionManual.trim().length < 10) {
        alert("Justificación obligatoria requerida de al menos 10 caracteres.");
        return;
    }

    try {
        const res = await window.fetchApi('ACADEMIC', 'reorderWaitlist', {
            esperaId, nuevaPosicion, justificacionManual
        });

        if (res && res.status === 'success') {
            alert("Posición en lista de espera reordenada.");
            if (window.currentActiveSolicitudId) window.loadAdmissionWaitlistStatus(window.currentActiveSolicitudId);
        } else {
            alert("Error: " + ((res && res.message) || "Error del servidor."));
        }
    } catch (err) {
        alert("Error: " + err.message);
    }
};


// TASK-068: interfaz de búsqueda, revisión y vinculación de identidades.
window.openIdentityMappingManager = function() {
 var m=document.getElementById("modal-identity-mapping");
 if(m){m.classList.remove("hidden");m.classList.add("flex");}
 ["identity-search-identificacion","identity-search-responsable"].forEach(function(id){var field=document.getElementById(id);if(field)field.setAttribute("data-ui-help-key","identidad.busqueda");});
 var birthDate=document.getElementById("identity-search-fecha");
 if(birthDate)birthDate.setAttribute("data-ui-help-key","matricula.fechaNacimiento");
 if(window.applyPermanentFieldHelp)window.applyPermanentFieldHelp(m||document);
 if(window.initAccessibleTooltips)window.initAccessibleTooltips(m||document);
};
window.closeIdentityMappingManager = function() { var m=document.getElementById("modal-identity-mapping"); if(m){m.classList.add("hidden");m.classList.remove("flex");} };
window.handleIdentityMatchSearch = async function(event) {
 if(event)event.preventDefault();var status=document.getElementById("identity-search-status"),results=document.getElementById("identity-match-results");
 if(status)status.textContent="Consultando candidatos…";if(results)results.replaceChildren();
 var val=function(id){return(document.getElementById(id)||{}).value||"";};
 try {var r=await window.findPersonMatches({nombres:val("identity-search-nombres"),apellidos:val("identity-search-apellidos"),identificacion:val("identity-search-identificacion"),codigoInstitucional:val("identity-search-codigo"),emailContacto:val("identity-search-email"),fechaNacimiento:val("identity-search-fecha"),responsableIdentificacion:val("identity-search-responsable"),matriculaId:val("identity-search-matricula")});
 if(!r||r.status!=="success"||!Array.isArray(r.matches))throw new Error((r&&r.message)||"No se pudieron consultar candidatos.");
 if(status)status.textContent=r.matches.length?r.matches.length+" candidato(s). Toda coincidencia requiere revisión humana.":(r.clasificacionGeneral==="COINCIDENCIA_INSUFICIENTE"?"Coincidencia insuficiente: no hay evidencia confiable para sugerir una Persona.":"No se encontraron candidatos.");
 r.matches.forEach(function(x){var card=document.createElement("article");card.className="border rounded-xl p-3 bg-slate-50 space-y-1";var title=document.createElement("div");title.className="font-bold text-sm";title.textContent=String(x.nombres||"")+" "+String(x.apellidos||"");var detail=document.createElement("p");detail.className="text-xs text-slate-600";detail.textContent="PersonaID: "+String(x.personaId||"")+" · Identificación: "+String(x.identificacion||"No registrada")+" · "+String(x.clasificacionIdentidad||"");var caution=document.createElement("p");caution.className="text-[11px] text-amber-700";caution.textContent="Revisión obligatoria; fusión automática deshabilitada.";card.append(title,detail,caution);if(results)results.appendChild(card);});
 }catch(e){if(status)status.textContent="Error: "+String(e.message||e);}
};
window.handleIdentityMappingRegister = async function(event) {
 if(event)event.preventDefault();var status=document.getElementById("identity-review-status"),val=function(id){return(document.getElementById(id)||{}).value||"";};
 try{var r=await window.registerLegacyIdentifierMapping({sistemaOrigen:val("identity-source-system"),tipoEntidad:val("identity-entity-type"),idOriginalLegado:val("identity-legacy-id"),idNuevoPlataforma:val("identity-internal-id")});
 if(!r||r.status!=="success")throw new Error((r&&r.message)||"No se pudo registrar.");var f=document.getElementById("identity-map-id");if(f)f.value=r.idMapeo||"";if(status)status.textContent="Referencia registrada. Estado: "+String(r.estadoCorrespondencia||"Pendiente")+" · "+String(r.idMapeo||"");await window.loadIdentityDecisionHistory();
 }catch(e){if(status)status.textContent="Error: "+String(e.message||e);}
};
window.handleIdentityMappingReview = async function(decision) {
 var status=document.getElementById("identity-review-status"),id=(document.getElementById("identity-map-id")||{}).value||"",reason=(document.getElementById("identity-review-reason")||{}).value||"";
 if(!id.trim()||!reason.trim()){if(status)status.textContent="Indique el ID de correspondencia y el motivo.";return;}
 try{var r=await window.reviewLegacyIdentifierMapping({idMapeo:id.trim(),decision:decision,motivo:reason.trim()});if(!r||r.status!=="success")throw new Error((r&&r.message)||"Decisión no aplicada.");if(status)status.textContent="Decisión registrada: "+String(r.estadoCorrespondencia||decision);await window.loadIdentityDecisionHistory();}
 catch(e){if(status)status.textContent="Error: "+String(e.message||e);}
};
window.loadIdentityDecisionHistory = async function() {
 var status=document.getElementById("identity-review-status"),target=document.getElementById("identity-history-results"),id=(document.getElementById("identity-map-id")||{}).value||"";if(target)target.replaceChildren();
 try{var r=await window.getIdentityDecisionHistory({idMapeo:id.trim()});if(!r||r.status!=="success"||!Array.isArray(r.historial))throw new Error((r&&r.message)||"No se pudo consultar el historial.");
 r.historial.forEach(function(x){var row=document.createElement("div");row.className="border-b py-1";row.textContent=[x.decision,x.motivo,x.actorUserId,x.fechaDecision].map(function(y){return String(y||"");}).join(" · ");if(target)target.appendChild(row);});
 if(status)status.textContent=r.historial.length+" decisión(es) en historial.";
 }catch(e){if(status)status.textContent="Error: "+String(e.message||e);}
};
window.handleIdentityAccountLink = async function(event) {
 if(event)event.preventDefault();var status=document.getElementById("identity-review-status"),val=function(id){return(document.getElementById(id)||{}).value||"";};
 try{var r=await window.linkPersonAccount({userId:val("identity-link-user"),personaId:val("identity-link-person"),motivo:val("identity-link-reason")});if(!r||r.status!=="success")throw new Error((r&&r.message)||"No se pudo vincular.");if(status)status.textContent=r.message||"Cuenta vinculada con historial auditable.";}
 catch(e){if(status)status.textContent="Error: "+String(e.message||e);}
};


// F34/TASK-105: bandeja canónica de justificaciones y decisiones administrativas.
window.absenceJustificationQueue = window.absenceJustificationQueue || [];
window.escapeAbsenceReviewHtml = function(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function(char) {
        return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]);
    });
};

window.loadAbsenceJustificationQueue = async function() {
    const statusNode = document.getElementById('absence-review-status');
    const bodyNode = document.getElementById('absence-justifications-table-body');
    if (!statusNode || !bodyNode) return;
    statusNode.textContent = 'Consultando justificaciones institucionales...';
    bodyNode.innerHTML = '<tr><td colspan="5" class="p-5 text-center text-slate-400">Cargando...</td></tr>';
    try {
        const response = await window.fetchApi('USER', 'getAdministrativeRequests', {});
        if (!response || response.status !== 'success' || !Array.isArray(response.data)) {
            throw new Error(response && (response.message || response.code) || 'No fue posible consultar la bandeja.');
        }
        const rows = response.data.filter(function(item) {
            return String(item.tipoTramite || '').trim() === 'Justificación de Ausencia';
        });
        window.absenceJustificationQueue = rows;
        statusNode.textContent = rows.length + ' justificación(es) registradas.';
        if (!rows.length) {
            bodyNode.innerHTML = '<tr><td colspan="5" class="p-5 text-center text-slate-400">No hay justificaciones registradas.</td></tr>';
            return;
        }
        bodyNode.innerHTML = rows.map(function(item) {
            const id = window.escapeAbsenceReviewHtml(item.solicitudId || '');
            const dates = Array.isArray(item.fechasAfectadas) ? item.fechasAfectadas : [];
            const sessions = Array.isArray(item.sesionesSolicitadas) ? item.sesionesSolicitadas : [];
            const evidenceIds = Array.isArray(item.evidenciaIds) ? item.evidenciaIds : [];
            const status = String(item.estado || 'Pendiente');
            const finalState = ['Rechazada','Cancelada'].indexOf(status) !== -1;
            const attachmentLabel = evidenceIds.length
                ? (evidenceIds.length + ' evidencia(s) versionada(s)')
                : (item.tieneAdjunto ? ('Adjunto · ' + String(item.integridadAdjunto || 'LEGACY_UNVERIFIED')) : 'Sin adjunto');
            const actions = finalState ? '<span class="text-xs text-slate-400">Estado final</span>' : [
                '<button type="button" onclick="window.reviewAbsenceJustificationAction(\'' + id + '\',\'Aprobada\')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700">Aprobar</button>',
                sessions.length > 1 ? '<button type="button" onclick="window.reviewAbsenceJustificationAction(\'' + id + '\',\'PARCIAL\')" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700">Parcial</button>' : '',
                '<button type="button" onclick="window.reviewAbsenceJustificationAction(\'' + id + '\',\'Rechazada\')" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700">Rechazar</button>'
            ].join(' ');
            const attachmentButton = evidenceIds.length
                ? evidenceIds.map(function(evidenceId, index) {
                    return '<button type="button" onclick="window.openAbsenceJustificationAttachment(\'' + id + '\',\'' + window.escapeAbsenceReviewHtml(evidenceId) + '\')" class="mt-1 mr-2 text-xs text-blue-700 font-semibold hover:underline">Ver evidencia ' + (index + 1) + '</button>';
                  }).join('')
                : (item.tieneAdjunto
                    ? '<button type="button" onclick="window.openAbsenceJustificationAttachment(\'' + id + '\')" class="mt-1 text-xs text-blue-700 font-semibold hover:underline">Ver evidencia</button>'
                    : '');
            return '<tr>' +
                '<td class="p-3 align-top"><strong class="block text-slate-800">' + id + '</strong><span class="text-[10px] text-slate-500">Estudiante: ' + window.escapeAbsenceReviewHtml(item.estudianteId || '—') + '</span></td>' +
                '<td class="p-3 align-top text-slate-600">' + window.escapeAbsenceReviewHtml(dates.join(', ') || '—') + '<br><span class="text-[10px] text-slate-400">' + window.escapeAbsenceReviewHtml(item.periodo || '') + '</span><br><span class="text-[10px] text-slate-400">' + sessions.length + ' sesión(es)</span></td>' +
                '<td class="p-3 align-top text-slate-600 max-w-sm"><span class="block whitespace-normal">' + window.escapeAbsenceReviewHtml(item.descripcion || '') + '</span><span class="text-[10px] text-slate-500">' + window.escapeAbsenceReviewHtml(attachmentLabel) + '</span><br>' + attachmentButton + '</td>' +
                '<td class="p-3 align-top"><span class="inline-flex px-2 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">' + window.escapeAbsenceReviewHtml(status) + '</span></td>' +
                '<td class="p-3 align-top text-right"><div class="flex flex-wrap justify-end gap-1">' + actions + '</div></td>' +
            '</tr>';
        }).join('');
    } catch (error) {
        statusNode.textContent = 'No se pudo cargar la bandeja: ' + String(error.message || error);
        bodyNode.innerHTML = '<tr><td colspan="5" class="p-5 text-center text-rose-600">Error al consultar las justificaciones.</td></tr>';
    }
};

window.reviewAbsenceJustificationAction = async function(solicitudId, action) {
    const item = window.absenceJustificationQueue.find(function(row) {
        return String(row.solicitudId || '') === String(solicitudId || '');
    });
    if (!item) { alert('La solicitud ya no está disponible. Actualice la bandeja.'); return; }
    let nuevoEstado = action;
    let sesionIdsAprobadas;
    if (action === 'PARCIAL') {
        const available = Array.isArray(item.sesionesSolicitadas) ? item.sesionesSolicitadas : [];
        if (!available.length) { alert('No hay sesiones verificadas para una aprobación parcial.'); return; }
        const raw = prompt('Ingrese únicamente los IDs de sesión que Secretaría aprueba, separados por coma:\n' + available.join(', '), available.join(', '));
        if (raw === null) return;
        sesionIdsAprobadas = raw.split(',').map(function(value) { return value.trim(); }).filter(Boolean);
        if (!sesionIdsAprobadas.length) { alert('Debe seleccionar al menos una sesión.'); return; }
        nuevoEstado = 'Aprobada';
    }
    const observacionesAdmin = prompt('Observaciones de la decisión administrativa (opcional):', item.observacionesAdmin || '');
    if (observacionesAdmin === null) return;
    try {
        const response = await window.fetchApi('USER', 'reviewAbsenceJustification', {
            solicitudId: solicitudId,
            nuevoEstado: nuevoEstado,
            observacionesAdmin: observacionesAdmin,
            sesionIdsAprobadas: sesionIdsAprobadas
        });
        if (!response || response.status !== 'success') {
            throw new Error(response && (response.message || response.code) || 'No fue posible registrar la decisión.');
        }
        alert(response.message || 'Decisión registrada.');
        await window.loadAbsenceJustificationQueue();
    } catch (error) {
        alert('No se pudo completar la revisión: ' + String(error.message || error));
    }
};

window.openAbsenceJustificationAttachment = async function(solicitudId, evidenciaId) {
    try {
        const response = await window.fetchApi('USER', 'getAdministrativeRequestAttachment', { solicitudId: solicitudId, evidenciaId: evidenciaId || undefined });
        if (!response || response.status !== 'success' || !response.fileData) {
            throw new Error(response && (response.message || response.code) || 'Evidencia no disponible.');
        }
        if (response.integrityVerified !== true &&
            !confirm('La evidencia histórica no tiene verificación SHA-256. ¿Desea abrirla identificada como LEGACY_UNVERIFIED?')) return;
        const binary = atob(response.fileData);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const blob = new Blob([bytes], { type: response.mimeType || 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const opened = window.open(url, '_blank');
        if (opened) opened.opener = null;
        if (!opened) {
            const link = document.createElement('a');
            link.href = url;
            link.download = response.fileName || 'evidencia';
            document.body.appendChild(link);
            link.click();
            link.remove();
        }
        window.setTimeout(function() { URL.revokeObjectURL(url); }, 60000);
    } catch (error) {
        alert('No fue posible abrir la evidencia: ' + String(error.message || error));
    }
};



window.loadFormCorrectionQueue = async function() {
    const statusNode = document.getElementById('form-correction-review-status');
    const listNode = document.getElementById('form-correction-review-list');
    if (!statusNode || !listNode) return;
    statusNode.textContent = 'Consultando formularios con subsanación...';
    listNode.textContent = 'Cargando...';
    try {
        const response = await window.fetchApi('USER', 'getAdministrativeRequests', {});
        if (!response || response.status !== 'success' || !Array.isArray(response.data)) {
            throw new Error(response && (response.code || response.message) || 'No fue posible consultar los trámites.');
        }
        const rows = response.data.filter(function(item) {
            return !!String(item.formId || '').trim() && ['Aprobada', 'Rechazada', 'Cancelada'].indexOf(String(item.estado || '')) === -1;
        });
        window.formCorrectionReviewQueue = rows;
        statusNode.textContent = rows.length + ' solicitud(es) de formulario en seguimiento.';
        if (!rows.length) {
            listNode.innerHTML = '<p class="text-xs text-slate-400 text-center p-5">No hay formularios pendientes de revisión.</p>';
            return;
        }
        listNode.innerHTML = rows.map(function(item) {
            const observations = Array.isArray(item.observacionesCampos) ? item.observacionesCampos : [];
            const corrected = observations.filter(function(obs) { return String(obs.estado || '') === 'Corregida'; }).length;
            const pending = observations.filter(function(obs) { return ['Pendiente', 'No_Subsanada'].indexOf(String(obs.estado || '')) !== -1; }).length;
            const allValidated = observations.length > 0 && observations.every(function(obs) { return String(obs.estado || '') === 'Validada'; });
            const id = window.escapeAbsenceReviewHtml(item.solicitudId || '');
            let action = '';
            if (corrected) action = '<button type="button" onclick="window.openFormCorrectionComparison(\'' + id + '\')" class="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold">Comparar subsanaciones (' + corrected + ')</button>';
            else if (!observations.length || allValidated) action = '<button type="button" onclick="window.openFormCorrectionRequestModal(\'' + id + '\')" class="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold">Solicitar corrección</button>';
            else if (pending) action = '<span class="text-xs text-amber-700 font-semibold">Pendiente del solicitante · ' + pending + ' elemento(s)</span>';
            return '<article class="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">' +
                '<div class="min-w-0"><p class="font-bold text-slate-800 text-sm">' + id + ' · ' + window.escapeAbsenceReviewHtml(item.tipoTramite || 'Formulario institucional') + '</p>' +
                '<p class="text-xs text-slate-500 mt-1">Estudiante: ' + window.escapeAbsenceReviewHtml(item.estudianteId || '—') +
                ' · Formulario: ' + window.escapeAbsenceReviewHtml(item.formId) + ' · Versión de respuestas: ' + window.escapeAbsenceReviewHtml(item.versionRespuestas || 0) + '</p>' +
                '<p class="text-xs text-slate-600 mt-1">Estado: ' + window.escapeAbsenceReviewHtml(item.estado || '') + ' · Observaciones: ' + observations.length + '</p></div>' +
                '<div class="flex flex-wrap gap-2">' + action + '</div></article>';
        }).join('');
    } catch (error) {
        statusNode.textContent = 'No se pudo cargar la bandeja: ' + String(error.message || error);
        listNode.innerHTML = '<p class="text-xs text-rose-600 p-5">Error al consultar las subsanaciones.</p>';
    }
};

window.openFormCorrectionRequestModal = async function(solicitudId) {
    try {
        const response = await window.fetchApi('USER', 'getFormCorrectionContext', { solicitudId: solicitudId });
        const context = response && response.data ? response.data : response;
        if (!context || context.status !== 'success') throw new Error(context && (context.code || context.message) || 'No se pudo abrir el formulario.');
        const definition = typeof context.definicionJSON === 'string' ? JSON.parse(context.definicionJSON || '{}') : (context.definicionJSON || {});
        const sections = Array.isArray(definition.secciones) ? definition.secciones : (Array.isArray(definition.sections) ? definition.sections : []);
        const fields = [];
        sections.forEach(function(section) {
            (Array.isArray(section.campos) ? section.campos : (Array.isArray(section.fields) ? section.fields : [])).forEach(function(field) {
                fields.push({ field: field, section: section });
            });
        });
        (Array.isArray(definition.campos) ? definition.campos : []).forEach(function(field) { fields.push({ field: field, section: null }); });
        const stages = Array.isArray(context.etapasAprobadas) ? context.etapasAprobadas : [];
        const requirements = [];
        try { requirements.push.apply(requirements, JSON.parse(context.requisitosDocumentalesJSON || '[]')); } catch (_) {}
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-[260] flex items-center justify-center bg-slate-950/70 p-3';
        modal.innerHTML = '<div class="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl p-5 space-y-4">' +
            '<div class="flex items-start justify-between"><div><h3 class="text-lg font-black text-slate-900">Solicitar subsanación · ' + window.escapeAbsenceReviewHtml(solicitudId) + '</h3>' +
            '<p class="text-xs text-slate-500">Seleccione solo los campos, secciones o documentos que requieren corrección.</p></div>' +
            '<button type="button" data-corr-close class="px-3 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold">Cerrar</button></div>' +
            '<label class="block text-xs font-bold text-slate-700">Fecha límite de subsanación<input type="date" data-corr-deadline required class="block mt-1 w-full rounded-lg border border-slate-300 p-2"></label>' +
            '<div class="space-y-3"><h4 class="text-sm font-bold text-slate-800">Campos y secciones</h4><div data-corr-field-list class="space-y-2"></div></div>' +
            '<div class="space-y-3"><h4 class="text-sm font-bold text-slate-800">Documentos</h4><div data-corr-document-list class="space-y-2"></div></div>' +
            '<div class="space-y-1"><label class="text-xs font-bold text-slate-700">Observación general (opcional; no desbloquea campos)</label><textarea data-corr-general rows="2" class="w-full rounded-lg border border-slate-300 p-2 text-sm"></textarea></div>' +
            '<div class="flex justify-end gap-2"><button type="button" data-corr-close class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm">Cancelar</button>' +
            '<button type="button" data-corr-submit class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm">Registrar observaciones</button></div>' +
            '<p data-corr-status class="text-xs text-slate-500" aria-live="polite"></p></div>';
        document.body.appendChild(modal);
        const fieldList = modal.querySelector('[data-corr-field-list]');
        const current = context.respuestasFormularioJSON || {};
        function stageOptions() {
            return stages.map(function(stage) { return '<option value="' + window.escapeAbsenceReviewHtml(stage) + '">' + window.escapeAbsenceReviewHtml(stage) + '</option>'; }).join('');
        }
        function observationCard(type, id, label, oldValue, sectionId) {
            const safeId = window.escapeAbsenceReviewHtml(id);
            const safeLabel = window.escapeAbsenceReviewHtml(label);
            const safeValue = window.escapeAbsenceReviewHtml(JSON.stringify(oldValue === undefined ? null : oldValue));
            return '<div class="rounded-xl border border-slate-200 p-3 space-y-2" data-corr-observation data-corr-type="' + type + '" data-corr-id="' + safeId + '" data-corr-section="' + window.escapeAbsenceReviewHtml(sectionId || '') + '">' +
                '<label class="flex items-start gap-2 text-xs font-bold text-slate-800"><input type="checkbox" data-corr-select class="mt-0.5"> ' + safeLabel + '</label>' +
                '<p class="text-[11px] text-slate-500">Valor actual: ' + safeValue + '</p>' +
                '<div class="grid grid-cols-1 md:grid-cols-2 gap-2"><textarea data-corr-reason rows="2" placeholder="Motivo" class="w-full rounded-lg border border-slate-300 p-2 text-xs"></textarea>' +
                '<textarea data-corr-instruction rows="2" placeholder="Instrucción para subsanar" class="w-full rounded-lg border border-slate-300 p-2 text-xs"></textarea></div>' +
                '<div class="grid grid-cols-1 md:grid-cols-2 gap-2"><select data-corr-impact class="rounded-lg border border-slate-300 p-2 text-xs"><option value="SUSTANTIVO">Cambio sustantivo</option><option value="MENOR">Cambio menor</option></select>' +
                '<select data-corr-stages multiple class="rounded-lg border border-slate-300 p-2 text-xs" ' + (stages.length ? '' : 'disabled') + '>' + stageOptions() + '</select></div></div>';
        }
        sections.forEach(function(section) {
            const sectionId = String(section.id || section.seccionId || section.codigo || '');
            const sectionFields = Array.isArray(section.campos) ? section.campos : (Array.isArray(section.fields) ? section.fields : []);
            if (sectionId && sectionFields.length) {
                fieldList.insertAdjacentHTML('beforeend', observationCard('SECCION', sectionId,
                    'Observar sección completa: ' + String(section.titulo || section.nombre || sectionId),
                    sectionFields.reduce(function(out, field) { out[String(field.id || field.campoId || '')] = current[String(field.id || field.campoId || '')]; return out; }, {}), ''));
            }
            sectionFields.forEach(function(field) {
                const id = String(field.id || field.campoId || '');
                if (id) fieldList.insertAdjacentHTML('beforeend', observationCard('CAMPO', id,
                    String(field.label || field.etiqueta || field.nombre || id), current[id], sectionId));
            });
        });
        (Array.isArray(definition.campos) ? definition.campos : []).forEach(function(field) {
            const id = String(field.id || field.campoId || '');
            if (id) fieldList.insertAdjacentHTML('beforeend', observationCard('CAMPO', id, String(field.label || field.etiqueta || id), current[id], ''));
        });
        const documentList = modal.querySelector('[data-corr-document-list]');
        requirements.forEach(function(item) {
            const id = String(item.documentoId || item.id || item.codigo || '');
            if (id) documentList.insertAdjacentHTML('beforeend', observationCard('DOCUMENTO', id,
                'Documento: ' + String(item.nombre || item.label || id), null, ''));
        });
        modal.querySelectorAll('[data-corr-close]').forEach(function(button) { button.addEventListener('click', function() { modal.remove(); }); });
        modal.querySelectorAll('[data-corr-select]').forEach(function(check) {
            check.addEventListener('change', function() {
                if (!check.checked) return;
                const card = check.closest('[data-corr-observation]');
                const type = card.getAttribute('data-corr-type'), sectionId = card.getAttribute('data-corr-section');
                if (type === 'SECCION') {
                    modal.querySelectorAll('[data-corr-observation][data-corr-type="CAMPO"]').forEach(function(other) {
                        if (other.getAttribute('data-corr-section') === sectionId) other.querySelector('[data-corr-select]').checked = false;
                    });
                } else if (type === 'CAMPO' && sectionId) {
                    modal.querySelectorAll('[data-corr-observation][data-corr-type="SECCION"]').forEach(function(other) {
                        if (other.getAttribute('data-corr-id') === sectionId) other.querySelector('[data-corr-select]').checked = false;
                    });
                }
            });
        });
        modal.querySelector('[data-corr-submit]').addEventListener('click', async function() {
            const button = this, status = modal.querySelector('[data-corr-status]');
            button.disabled = true; status.textContent = 'Registrando observaciones...';
            try {
                const observations = [];
                modal.querySelectorAll('[data-corr-observation]').forEach(function(card) {
                    if (!card.querySelector('[data-corr-select]').checked) return;
                    observations.push({ tipo: card.getAttribute('data-corr-type'),
                        campoId: card.getAttribute('data-corr-type') === 'CAMPO' ? card.getAttribute('data-corr-id') : '',
                        seccionId: card.getAttribute('data-corr-type') === 'SECCION' ? card.getAttribute('data-corr-id') : '',
                        documentoId: card.getAttribute('data-corr-type') === 'DOCUMENTO' ? card.getAttribute('data-corr-id') : '',
                        motivo: card.querySelector('[data-corr-reason]').value,
                        instruccion: card.querySelector('[data-corr-instruction]').value,
                        impactoAprobacion: card.querySelector('[data-corr-impact]').value,
                        etapasAfectadas: Array.from(card.querySelector('[data-corr-stages]').selectedOptions).map(function(option) { return option.value; }) });
                });
                const general = modal.querySelector('[data-corr-general]').value.trim();
                if (general) observations.push({ tipo: 'GENERAL', motivo: general, instruccion: general, impactoAprobacion: 'MENOR' });
                if (!observations.length) throw new Error('Seleccione al menos un campo, sección, documento u observación general.');
                const deadline = modal.querySelector('[data-corr-deadline]').value;
                if (!deadline) throw new Error('Indique la fecha límite de subsanación.');
                const result = await window.fetchApi('USER', 'requestFormCorrectionStep', {
                    solicitudId: solicitudId, observacionesCampos: observations, fechaLimiteSubsanacion: deadline,
                    idempotencyKey: 'CORR-' + Date.now() + '-' + Math.random().toString(36).slice(2)
                });
                if (!result || result.status !== 'success') throw new Error(result && (result.code || result.message) || 'No se pudo solicitar la subsanación.');
                status.textContent = result.message || 'Observaciones registradas.';
                setTimeout(function() { modal.remove(); window.loadFormCorrectionQueue(); }, 500);
            } catch (error) { status.textContent = String(error.message || error); button.disabled = false; }
        });
    } catch (error) { alert('No se pudo preparar la solicitud de corrección: ' + String(error.message || error)); }
};

window.openFormCorrectionComparison = async function(solicitudId) {
    try {
        const response = await window.fetchApi('USER', 'getFormCorrectionContext', { solicitudId: solicitudId });
        const context = response && response.data ? response.data : response;
        if (!context || context.status !== 'success') throw new Error(context && (context.code || context.message) || 'No se pudo cargar la comparación.');
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-[260] flex items-center justify-center bg-slate-950/70 p-3';
        modal.innerHTML = '<div class="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl p-5 space-y-4">' +
            '<div class="flex items-start justify-between"><div><h3 class="text-lg font-black text-slate-900">Comparación de subsanación · ' + window.escapeAbsenceReviewHtml(solicitudId) + '</h3>' +
            '<p class="text-xs text-slate-500">Versión actual: ' + window.escapeAbsenceReviewHtml(context.versionRespuestas) + '</p></div>' +
            '<button type="button" data-corr-close class="px-3 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold">Cerrar</button></div><div data-corr-comparison class="space-y-3"></div></div>';
        document.body.appendChild(modal);
        const list = modal.querySelector('[data-corr-comparison]');
        (context.observacionesCampos || []).forEach(function(item) {
            const card = document.createElement('article'); card.className = 'rounded-xl border border-slate-200 p-4 space-y-2';
            const title = document.createElement('h4'); title.className = 'font-bold text-sm text-slate-800';
            title.textContent = (item.tipo || 'Observación') + ' · ' + (item.campoId || item.seccionId || item.documentoId || item.observacionId) + ' · ' + (item.estado || '');
            card.appendChild(title);
            const reason = document.createElement('p'); reason.className = 'text-xs text-slate-600'; reason.textContent = 'Motivo: ' + (item.motivo || '') + ' | Instrucción: ' + (item.instruccion || ''); card.appendChild(reason);
            const oldValue = document.createElement('pre'); oldValue.className = 'whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-[11px]'; oldValue.textContent = 'Valor anterior: ' + JSON.stringify(item.valorAnterior === undefined ? null : item.valorAnterior, null, 2); card.appendChild(oldValue);
            const newValue = document.createElement('pre'); newValue.className = 'whitespace-pre-wrap break-words rounded-lg bg-indigo-50 p-3 text-[11px]'; newValue.textContent = 'Valor corregido: ' + JSON.stringify(item.valorNuevo || item.evidenciaNueva || item.respuestaSolicitante || null, null, 2); card.appendChild(newValue);
            if (String(item.estado || '') === 'Corregida') {
                const actions = document.createElement('div'); actions.className = 'flex flex-wrap gap-2';
                ['ACEPTAR', 'RECHAZAR'].forEach(function(decision) {
                    const button = document.createElement('button'); button.type = 'button';
                    button.className = decision === 'ACEPTAR' ? 'px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold' : 'px-3 py-2 rounded-lg bg-rose-600 text-white text-xs font-bold';
                    button.textContent = decision === 'ACEPTAR' ? 'Validar observación' : 'No subsanada';
                    button.addEventListener('click', async function() {
                        button.disabled = true;
                        try {
                            const reviewNote = prompt('Nota de revisión (opcional):', '');
                            if (reviewNote === null) { button.disabled = false; return; }
                            const result = await window.fetchApi('USER', 'reviewFormCorrectionObservation', {
                                solicitudId: solicitudId, observacionId: item.observacionId, decision: decision,
                                observacionRevision: reviewNote, idempotencyKey: 'REV-' + Date.now() + '-' + Math.random().toString(36).slice(2)
                            });
                            if (!result || result.status !== 'success') throw new Error(result && (result.code || result.message) || 'No se pudo guardar la revisión.');
                            await window.loadFormCorrectionQueue();
                            modal.remove();
                            window.openFormCorrectionComparison(solicitudId);
                        } catch (error) { alert('Error de revisión: ' + String(error.message || error)); button.disabled = false; }
                    });
                    actions.appendChild(button);
                });
                card.appendChild(actions);
            }
            list.appendChild(card);
        });
        modal.querySelectorAll('[data-corr-close]').forEach(function(button) { button.addEventListener('click', function() { modal.remove(); }); });
    } catch (error) { alert('No se pudo abrir la comparación: ' + String(error.message || error)); }
};

(function initFormCorrectionReviewQueue() {
    const initialize = function() {
        if (document.getElementById('form-correction-review-panel')) window.loadFormCorrectionQueue();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
    else initialize();
})();

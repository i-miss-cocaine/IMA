/* IMA TASK-102 — modalidades de trámites institucionales. */
(function () {
  "use strict";

  function readCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser") || "null");
    } catch (_) { return null; }
  }

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function parseDefinition(value) {
    try {
      var parsed = typeof value === "string" ? JSON.parse(value || "[]") : value;
      return parsed && typeof parsed === "object" ? parsed : [];
    } catch (_) { return []; }
  }

  function flattenFields(definition) {
    var sections = Array.isArray(definition) ? definition :
      (Array.isArray(definition.secciones) ? definition.secciones :
        (Array.isArray(definition.sections) ? definition.sections : [definition]));
    var result = [];
    sections.forEach(function (section) {
      if (!section || typeof section !== "object") return;
      var fields = Array.isArray(section.campos) ? section.campos :
        (Array.isArray(section.fields) ? section.fields : []);
      fields.forEach(function (field) { if (field && typeof field === "object") result.push(field); });
      if (!fields.length && (section.label || section.nombre || section.name || section.tipo || section.type)) result.push(section);
    });
    return result;
  }

  function modeAllows(mode, kind) {
    return kind === "ONLINE"
      ? mode === "SOLO_ONLINE" || mode === "HIBRIDA_ONLINE_Y_FISICA"
      : mode === "SOLO_FISICA" || mode === "HIBRIDA_ONLINE_Y_FISICA";
  }

  function base64File(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve({ data: String(reader.result || ""), nombre: file.name }); };
      reader.onerror = function () { reject(new Error("No se pudo leer " + file.name)); };
      reader.readAsDataURL(file);
    });
  }

  function downloadPdf(result) {
    if (!result || result.status !== "success" || !result.pdfBase64) throw new Error(result && result.code || "No se pudo generar el PDF.");
    var binary = atob(result.pdfBase64), bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    var blob = new Blob([bytes], { type: result.mimeType || "application/pdf" });
    var url = URL.createObjectURL(blob), anchor = element("a");
    anchor.href = url;
    anchor.download = result.fileName || "formulario-institucional.pdf";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  async function api(action, payload) {
    if (typeof window.fetchApi !== "function") throw new Error("El cliente API no está disponible.");
    var response = await window.fetchApi("USER", action, payload || {});
    return response && response.data && typeof response.data === "object" ? response.data : response;
  }

  function createPanel(isSecretary) {
    var panel = element("section", "mx-auto my-8 w-full max-w-7xl rounded-3xl border border-slate-200 bg-white p-5 md:p-7 shadow-sm");
    panel.id = "ima-institutional-forms-panel";
    var heading = element("div", "mb-5 flex flex-col gap-2 md:flex-row md:items-center md:justify-between");
    var titleWrap = element("div");
    titleWrap.appendChild(element("h2", "text-xl font-black text-slate-900", isSecretary ? "Formularios y recepción de trámites" : "Trámites institucionales"));
    titleWrap.appendChild(element("p", "text-sm text-slate-500", isSecretary
      ? "Configure modalidades, publique versiones y registre documentos recibidos en ventanilla."
      : "Complete el trámite en línea o descargue el formulario oficial para presentarlo en ventanilla."));
    heading.appendChild(titleWrap);
    if (isSecretary) {
      var controls = element("div", "flex flex-wrap gap-2");
      var newForm = element("button", "rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white", "Nuevo formulario");
      newForm.type = "button";
      newForm.addEventListener("click", function () { openFormEditor(null); });
      controls.appendChild(newForm);
      var refresh = element("button", "rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700", "Actualizar");
      refresh.type = "button";
      refresh.addEventListener("click", loadForms);
      controls.appendChild(refresh);
      heading.appendChild(controls);
    }
    panel.appendChild(heading);
    var status = element("p", "mb-4 text-sm text-slate-500", "Cargando formularios...");
    status.setAttribute("aria-live", "polite");
    status.id = "ima-forms-status";
    panel.appendChild(status);
    var list = element("div", "grid grid-cols-1 gap-3 lg:grid-cols-2");
    list.id = "ima-forms-list";
    panel.appendChild(list);
    if (isSecretary) {
      var intake = element("div", "mt-7 border-t border-slate-200 pt-6");
      intake.appendChild(element("h3", "mb-1 text-lg font-bold text-slate-900", "Registrar recepción física"));
      intake.appendChild(element("p", "mb-4 text-xs text-slate-500", "La recepción registra fecha y funcionario desde el servidor; los anexos se almacenan en Drive privado."));
      var form = element("form", "grid grid-cols-1 gap-3 md:grid-cols-2");
      form.id = "ima-physical-reception-form";
      var formSelect = element("select", "w-full rounded-xl border border-slate-300 p-3 text-sm");
      formSelect.name = "formId";
      formSelect.required = true;
      formSelect.id = "ima-physical-form-select";
      var first = element("option", "", "Seleccione un formulario físico habilitado");
      first.value = "";
      formSelect.appendChild(first);
      form.appendChild(wrapField("Formulario", formSelect));
      var versionInput = element("input", "w-full rounded-xl border border-slate-300 p-3 text-sm");
      versionInput.name = "version";
      versionInput.placeholder = "Versión del formulario (ej. 1.0; opcional)";
      form.appendChild(wrapField("Versión impresa (si es anterior)", versionInput));
      formSelect.addEventListener("change", function () {
        var selected = formSelect.options[formSelect.selectedIndex];
        if (!versionInput.value && selected && selected.dataset.version) versionInput.value = selected.dataset.version;
      });
      var requestId = element("input", "w-full rounded-xl border border-slate-300 p-3 text-sm");
      requestId.name = "solicitudId";
      requestId.placeholder = "ID de solicitud existente (opcional)";
      form.appendChild(wrapField("Vincular a solicitud existente", requestId));
      var studentId = element("input", "w-full rounded-xl border border-slate-300 p-3 text-sm");
      studentId.name = "estudianteId";
      studentId.placeholder = "UserId o ExpedienteID del estudiante (opcional)";
      form.appendChild(wrapField("Estudiante relacionado", studentId));
      var presenter = element("input", "w-full rounded-xl border border-slate-300 p-3 text-sm");
      presenter.name = "personaPresenta";
      presenter.required = true;
      presenter.maxLength = 200;
      presenter.placeholder = "Nombre completo de quien presenta";
      form.appendChild(wrapField("Persona que presenta", presenter));
      var files = element("input", "w-full rounded-xl border border-slate-300 p-3 text-sm");
      files.type = "file";
      files.multiple = true;
      files.accept = ".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp";
      files.required = true;
      files.name = "adjuntos";
      form.appendChild(wrapField("Formularios y anexos escaneados (máx. 10 archivos de 10 MB)", files));
      var notes = element("textarea", "w-full rounded-xl border border-slate-300 p-3 text-sm");
      notes.name = "observaciones";
      notes.maxLength = 2000;
      notes.rows = 3;
      notes.placeholder = "Observaciones iniciales";
      form.appendChild(wrapField("Observaciones", notes));
      var submit = element("button", "md:col-span-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white", "Registrar recepción física");
      submit.type = "submit";
      form.appendChild(submit);
      form.addEventListener("submit", submitPhysicalReception);
      intake.appendChild(form);
      panel.appendChild(intake);
    }
    return panel;
  }

  function wrapField(labelText, control) {
    var wrap = element("label", "block text-xs font-bold text-slate-600");
    wrap.appendChild(element("span", "mb-1 block", labelText));
    wrap.appendChild(control);
    return wrap;
  }

  var allForms = [], isSecretary = false, currentUser = null;

  async function loadForms() {
    var status = document.getElementById("ima-forms-status"), list = document.getElementById("ima-forms-list");
    if (!status || !list) return;
    status.textContent = "Cargando formularios...";
    try {
      var response = await api("getInstitutionalForms", {});
      if (!response || response.status !== "success" || !Array.isArray(response.formularios)) {
        throw new Error(response && (response.code || response.message) || "No se pudieron consultar los formularios.");
      }
      allForms = response.formularios;
      renderForms();
      status.textContent = allForms.length + " formulario(s) disponible(s).";
      if (isSecretary) populatePhysicalFormSelect();
    } catch (error) {
      status.textContent = "No fue posible cargar los formularios: " + error.message;
    }
  }

  function renderForms() {
    var list = document.getElementById("ima-forms-list");
    if (!list) return;
    list.replaceChildren();
    allForms.forEach(function (form) {
      var card = element("article", "rounded-2xl border border-slate-200 p-4");
      var top = element("div", "flex flex-wrap items-start justify-between gap-2");
      var heading = element("div");
      heading.appendChild(element("h3", "font-bold text-slate-900", form.titulo || "Formulario"));
      heading.appendChild(element("p", "text-xs text-slate-500", (form.codigoFormulario || "") + " · v" + (form.version || "1.0") + " · " + (form.departamento || "")));
      top.appendChild(heading);
      top.appendChild(element("span", "rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase text-slate-600", form.modalidadesPermitidas || "SOLO_ONLINE"));
      card.appendChild(top);
      if (form.descripcion) card.appendChild(element("p", "mt-2 text-sm text-slate-600", form.descripcion));
      var actions = element("div", "mt-4 flex flex-wrap gap-2");
      if (modeAllows(form.modalidadesPermitidas, "ONLINE")) {
        var online = element("button", "rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white", "Completar en línea");
        online.type = "button";
        online.addEventListener("click", function () { openOnlineForm(form); });
        actions.appendChild(online);
      }
      if (modeAllows(form.modalidadesPermitidas, "FISICA")) {
        var pdf = element("button", "rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700", "Descargar PDF para imprimir");
        pdf.type = "button";
        pdf.addEventListener("click", async function () {
          pdf.disabled = true;
          try { downloadPdf(await api("getFormBlankTemplatePdf", { formId: form.formId, version: form.version })); }
          catch (error) { window.alert(error.message); }
          finally { pdf.disabled = false; }
        });
        actions.appendChild(pdf);
      }
      if (isSecretary) {
        var edit = element("button", "rounded-lg border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-700", "Editar / nueva versión");
        edit.type = "button";
        edit.addEventListener("click", function () { openFormEditor(form); });
        actions.appendChild(edit);
      }
      card.appendChild(actions);
      list.appendChild(card);
    });
    if (!allForms.length) list.appendChild(element("p", "rounded-xl bg-slate-50 p-5 text-sm text-slate-500", "No hay formularios publicados."));
  }

  function openOnlineForm(form) {
    var modal = element("div", "fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/70 p-3");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    var card = element("div", "max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl");
    card.appendChild(element("h3", "text-lg font-black text-slate-900", form.titulo));
    card.appendChild(element("p", "mb-3 text-xs text-slate-500", "Versión " + form.version + " · Los campos se enviarán a Secretaría."));
    var status = element("p", "mb-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600");
    status.setAttribute("aria-live", "polite");
    status.textContent = "Preparando borrador sincronizado...";
    var attachmentList = element("div", "mb-3 space-y-2");
    var formNode = element("form", "space-y-3");
    var fields = flattenFields(parseDefinition(form.definicionJSON));
    fields.forEach(function (field, index) {
      var label = String(field.label || field.titulo || field.nombre || field.name || field.id || ("Campo " + (index + 1)));
      var key = String(field.id || field.name || ("campo_" + index)).replace(/[^A-Za-z0-9_-]/g, "_");
      var type = String(field.tipo || field.type || "text").toLowerCase();
      var required = field.requerido === true || field.required === true;
      var control;
      if (type.indexOf("textarea") !== -1 || type.indexOf("texto_largo") !== -1 || type.indexOf("observ") !== -1) {
        control = element("textarea", "w-full rounded-lg border border-slate-300 p-2 text-sm");
        control.rows = 3;
      } else if (type.indexOf("select") !== -1 || type.indexOf("opcion") !== -1 || type.indexOf("radio") !== -1) {
        control = element("select", "w-full rounded-lg border border-slate-300 p-2 text-sm");
        var empty = element("option", "", "Seleccione...");
        empty.value = "";
        control.appendChild(empty);
        (Array.isArray(field.opciones) ? field.opciones : (Array.isArray(field.options) ? field.options : [])).forEach(function (option) {
          var optionText = typeof option === "object" ? (option.label || option.nombre || option.value || "") : option;
          var opt = element("option", "", optionText);
          opt.value = String(typeof option === "object" ? option.value || optionText : option);
          control.appendChild(opt);
        });
      } else if (type.indexOf("check") !== -1) {
        control = element("input", "mr-2");
        control.type = "checkbox";
      } else {
        control = element("input", "w-full rounded-lg border border-slate-300 p-2 text-sm");
        control.type = type.indexOf("fecha") !== -1 || type === "date" ? "date" :
          type.indexOf("numero") !== -1 || type === "number" ? "number" :
            type.indexOf("email") !== -1 ? "email" : "text";
      }
      control.name = key;
      control.required = required;
      control.maxLength = 2000;
      formNode.appendChild(wrapField(label + (required ? " *" : ""), control));
    });
    var attachmentInput = element("input", "w-full rounded-lg border border-slate-300 p-2 text-sm");
    attachmentInput.type = "file";
    attachmentInput.multiple = true;
    attachmentInput.accept = ".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp";
    formNode.appendChild(wrapField("Anexos (opcional, máximo 10)", attachmentInput));
    var actions = element("div", "flex flex-wrap justify-end gap-2 border-t pt-4");
    var close = element("button", "rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold", "Cerrar");
    close.type = "button";
    close.addEventListener("click", closeModal);
    var save = element("button", "rounded-lg border border-indigo-300 px-4 py-2 text-sm font-bold text-indigo-700", "Guardar borrador");
    save.type = "button";
    var send = element("button", "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white", "Enviar trámite");
    send.type = "submit";
    actions.appendChild(close);
    actions.appendChild(save);
    actions.appendChild(send);
    formNode.appendChild(actions);
    card.appendChild(status);
    card.appendChild(attachmentList);
    card.appendChild(formNode);
    modal.appendChild(card);
    modal.addEventListener("click", function (event) { if (event.target === modal) closeModal(); });
    document.body.appendChild(modal);

    var draftId = "", draftVersion = 0, draftAttachments = [], debounceHandle = null;
    var cacheKey = "ima:institutional-form-draft:" + String(currentUser && currentUser.userId || "unknown") + ":" + String(form.formId);
    var idempotencyKey = window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() :
      ("DFT-" + Date.now() + "-" + Math.random().toString(36).slice(2));
    var conflictActions = null;
    function closeModal() {
      window.removeEventListener("online", handleOnline);
      if (debounceHandle) clearTimeout(debounceHandle);
      modal.remove();
    }

    function openOfflineAttachmentDb() {
      return new Promise(function (resolve, reject) {
        if (!window.indexedDB) { reject(new Error("INDEXEDDB_UNAVAILABLE")); return; }
        var request = window.indexedDB.open("IMAInstitutionalFormDrafts", 1);
        request.onupgradeneeded = function () {
          var db = request.result;
          if (!db.objectStoreNames.contains("attachments")) db.createObjectStore("attachments", { keyPath: "key" });
        };
        request.onsuccess = function () { resolve(request.result); };
        request.onerror = function () { reject(request.error || new Error("INDEXEDDB_OPEN_FAILED")); };
      });
    }
    async function persistOfflineAttachments(files) {
      var db = await openOfflineAttachmentDb();
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("attachments", "readwrite"), store = tx.objectStore("attachments");
        var request = store.getAll();
        request.onsuccess = function () {
          (request.result || []).forEach(function (item) {
            if (String(item.key || "").indexOf(cacheKey + ":") === 0) store.delete(item.key);
          });
          files.forEach(function (file, index) {
            store.put({ key: cacheKey + ":" + index, name: file.name, type: file.type,
              lastModified: file.lastModified, blob: file });
          });
        };
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = function () { db.close(); reject(tx.error || new Error("INDEXEDDB_WRITE_FAILED")); };
      });
    }
    async function restoreOfflineAttachments() {
      var db = await openOfflineAttachmentDb();
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("attachments", "readonly"), request = tx.objectStore("attachments").getAll();
        request.onsuccess = function () {
          try {
            var stored = (request.result || []).filter(function (item) { return String(item.key || "").indexOf(cacheKey + ":") === 0; });
            if (stored.length && typeof DataTransfer !== "undefined" && typeof File !== "undefined") {
              var transfer = new DataTransfer();
              stored.sort(function (a, b) { return String(a.key).localeCompare(String(b.key)); }).forEach(function (item) {
                transfer.items.add(new File([item.blob], item.name, { type: item.type || "", lastModified: item.lastModified || Date.now() }));
              });
              attachmentInput.files = transfer.files;
            }
            resolve(stored.length);
          } catch (error) { reject(error); }
        };
        request.onerror = function () { reject(request.error || new Error("INDEXEDDB_READ_FAILED")); };
        tx.oncomplete = function () { db.close(); };
      });
    }
    async function clearOfflineAttachments() {
      var db = await openOfflineAttachmentDb();
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("attachments", "readwrite"), store = tx.objectStore("attachments"), request = store.getAll();
        request.onsuccess = function () {
          (request.result || []).forEach(function (item) {
            if (String(item.key || "").indexOf(cacheKey + ":") === 0) store.delete(item.key);
          });
        };
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = function () { db.close(); reject(tx.error || new Error("INDEXEDDB_DELETE_FAILED")); };
      });
    }

    function setStatus(message, state) {
      status.textContent = message;
      status.className = "mb-3 rounded-lg p-3 text-xs " +
        (state === "error" ? "bg-rose-50 text-rose-700" :
          state === "pending" ? "bg-amber-50 text-amber-800" :
            state === "success" ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-600");
    }
    function collectAnswers() {
      var answers = {};
      fields.forEach(function (field, index) {
        var key = String(field.id || field.name || ("campo_" + index)).replace(/[^A-Za-z0-9_-]/g, "_");
        var control = formNode.elements[key];
        if (control) answers[key] = control.type === "checkbox" ? control.checked : control.value;
      });
      return answers;
    }
    function applyAnswers(answers) {
      answers = answers && typeof answers === "object" ? answers : {};
      fields.forEach(function (field, index) {
        var key = String(field.id || field.name || ("campo_" + index)).replace(/[^A-Za-z0-9_-]/g, "_");
        var control = formNode.elements[key];
        if (!control || !Object.prototype.hasOwnProperty.call(answers, key)) return;
        if (control.type === "checkbox") control.checked = answers[key] === true;
        else control.value = answers[key] === null || answers[key] === undefined ? "" : String(answers[key]);
      });
    }
    function renderAttachments() {
      attachmentList.replaceChildren();
      if (!draftAttachments.length) return;
      attachmentList.appendChild(element("p", "text-xs font-bold text-slate-600", "Anexos guardados en el servidor"));
      draftAttachments.forEach(function (item) {
        var line = element("div", "flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2");
        line.appendChild(element("span", "min-w-0 truncate text-xs text-slate-600", item.nombre || "Adjunto"));
        var remove = element("button", "shrink-0 text-xs font-bold text-rose-600", "Quitar");
        remove.type = "button";
        remove.addEventListener("click", async function () {
          draftAttachments = draftAttachments.filter(function (entry) { return entry.fileId !== item.fileId; });
          renderAttachments();
          await saveDraft(false);
        });
        line.appendChild(remove);
        attachmentList.appendChild(line);
      });
    }
    function showConflictButtons() {
      if (conflictActions) conflictActions.remove();
      conflictActions = element("div", "flex flex-wrap gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3");
      conflictActions.appendChild(element("p", "w-full text-xs font-bold text-amber-900", "El borrador cambió en otra sesión. Decide qué versión conservar."));
      var serverButton = element("button", "rounded-lg border border-amber-400 bg-white px-3 py-2 text-xs font-bold text-amber-900", "Usar versión del servidor");
      serverButton.type = "button";
      serverButton.addEventListener("click", function () { resolveConflict("KEEP_SERVER"); });
      var localButton = element("button", "rounded-lg bg-amber-700 px-3 py-2 text-xs font-bold text-white", "Conservar mis cambios");
      localButton.type = "button";
      localButton.addEventListener("click", function () { resolveConflict("KEEP_LOCAL"); });
      conflictActions.appendChild(serverButton);
      conflictActions.appendChild(localButton);
      card.insertBefore(conflictActions, formNode);
    }
    async function resolveConflict(strategy) {
      if (!draftId) return;
      try {
        var result = await api("resolveDraftConcurrencyConflict", {
          draftId: draftId, estudianteId: currentUser.userId, strategy: strategy,
          respuestasJSON: collectAnswers(),
          adjuntosMantenerIds: draftAttachments.map(function (item) { return item.fileId; })
        });
        if (!result || result.status !== "success" || !result.draft) throw new Error(result && (result.code || result.message) || "No se pudo resolver el conflicto.");
        draftId = result.draft.draftId;
        draftVersion = result.draft.versionEdicion;
        draftAttachments = result.draft.adjuntosTemporales || [];
        if (strategy === "KEEP_SERVER") {
          var serverAnswers = {};
          try { serverAnswers = JSON.parse(result.draft.respuestasJSON || "{}"); } catch (_) {}
          applyAnswers(serverAnswers);
        }
        if (conflictActions) conflictActions.remove();
        conflictActions = null;
        renderAttachments();
        localStorage.removeItem(cacheKey);
        setStatus("Conflicto resuelto. Versión " + draftVersion + " sincronizada.", "success");
      } catch (error) { setStatus(error.message, "error"); }
    }
    var savePromise = null;
    async function saveDraft(includeFiles) {
      // Esperar la escritura activa y volver a capturar el estado más reciente.
      if (savePromise) {
        var priorResult = await savePromise;
        if (!priorResult) return false;
        return saveDraft(includeFiles);
      }
      var answers = collectAnswers();
      var localRecord = { formId: form.formId, versionFormulario: String(form.version), respuestasJSON: answers, savedAt: new Date().toISOString() };
      try { localStorage.setItem(cacheKey, JSON.stringify(localRecord)); } catch (_) {}
      var selectedFiles = Array.from(attachmentInput.files || []);
      if (!navigator.onLine) {
        if (includeFiles) {
          try { await persistOfflineAttachments(selectedFiles); }
          catch (_) { setStatus("Respuestas guardadas localmente; no fue posible conservar los anexos sin conexión. Mantén esta página abierta.", "error"); return false; }
        }
        setStatus("Pendiente de sincronización. Las respuestas y los anexos seleccionados permanecen guardados localmente.", "pending");
        return false;
      }
      save.disabled = true;
      setStatus("Guardando borrador en el servidor...", "pending");
      var operation = (async function () {
        try {
          if (includeFiles && (selectedFiles.length > 10 || selectedFiles.some(function (file) { return file.size > 10 * 1024 * 1024; }))) {
            throw new Error("Máximo 10 anexos de 10 MB cada uno.");
          }
          var newAttachments = includeFiles ? await Promise.all(selectedFiles.map(base64File)) : [];
          var result = await api("saveFormDraftSubmission", {
            estudianteId: currentUser.userId, formId: form.formId, versionFormulario: String(form.version),
            draftId: draftId || "", versionEdicion: draftId ? draftVersion : undefined,
            idempotencyKey: idempotencyKey, respuestasJSON: answers,
            adjuntosNuevos: newAttachments,
            adjuntosMantenerIds: draftAttachments.map(function (item) { return item.fileId; })
          });
          if (!result || result.status !== "success" || !result.draft) {
            if (result && result.code === "DRAFT_CONFLICT" && result.draft) {
              draftVersion = result.draft.versionEdicion;
              draftId = result.draft.draftId;
              showConflictButtons();
              setStatus("Conflicto de edición detectado. Tus cambios locales se conservaron.", "error");
              return false;
            }
            throw new Error(result && (result.code || result.message) || "No se pudo guardar el borrador.");
          }
          draftId = result.draft.draftId;
          draftVersion = result.draft.versionEdicion;
          draftAttachments = result.draft.adjuntosTemporales || [];
          if (includeFiles) {
            var currentFiles = Array.from(attachmentInput.files || []);
            var sameSelection = currentFiles.length === selectedFiles.length &&
              currentFiles.every(function(file, index) { return file === selectedFiles[index]; });
            if (sameSelection) {
              attachmentInput.value = "";
              try { await clearOfflineAttachments(); } catch (_) {}
            }
          }
          renderAttachments();
          if (JSON.stringify(collectAnswers()) === JSON.stringify(answers)) localStorage.removeItem(cacheKey);
          if (conflictActions) conflictActions.remove();
          conflictActions = null;
          setStatus("Guardado en servidor · versión " + draftVersion, "success");
          return true;
        } catch (error) {
          setStatus("Error de conexión o guardado. Los cambios siguen en este navegador: " + error.message, "pending");
          return false;
        }
      })();
      savePromise = operation;
      try { return await operation; }
      finally {
        if (savePromise === operation) savePromise = null;
        save.disabled = false;
      }
    }
    function scheduleSave(includeFiles) {
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ formId: form.formId, versionFormulario: String(form.version),
          respuestasJSON: collectAnswers(), savedAt: new Date().toISOString() }));
      } catch (_) {}
      setStatus("Pendiente de sincronización...", "pending");
      if (debounceHandle) clearTimeout(debounceHandle);
      debounceHandle = setTimeout(function () { saveDraft(!!includeFiles); }, 900);
    }

    formNode.addEventListener("input", function () { scheduleSave(false); });
    formNode.addEventListener("change", function (event) {
      scheduleSave(event.target === attachmentInput);
    });
    save.addEventListener("click", function () { saveDraft(true); });
    function handleOnline() { saveDraft(true); }
    window.addEventListener("online", handleOnline);
    formNode.addEventListener("submit", async function (event) {
      event.preventDefault();
      send.disabled = true;
      if (debounceHandle) clearTimeout(debounceHandle);
      try {
        if (!await saveDraft(true)) throw new Error("No se pudo sincronizar el borrador. Revisa tu conexión o resuelve el conflicto antes de enviar.");
        var result = await api("submitInstitutionalFormRequest", {
          estudianteId: currentUser.userId, formId: form.formId, versionFormulario: String(form.version),
          tipoTramite: form.titulo, respuestasFormularioJSON: collectAnswers(),
          draftId: draftId, versionEdicion: draftVersion
        });
        if (!result || result.status !== "success") throw new Error(result && (result.code || result.message) || "No se pudo enviar el trámite.");
        localStorage.removeItem(cacheKey);
        closeModal();
        window.alert("Trámite enviado. Número de solicitud: " + result.solicitudId);
      } catch (error) {
        setStatus(error.message, "error");
        send.disabled = false;
      }
    });

    async function restoreDraft() {
      var offlineAttachmentCount = 0;
      try {
        try { offlineAttachmentCount = await restoreOfflineAttachments(); } catch (_) {}
        var result = await api("getFormDraftSubmission", { estudianteId: currentUser.userId, formId: form.formId });
        if (result && result.status === "success" && Array.isArray(result.borradores)) {
          var match = result.borradores.find(function(item) { return item.formId === form.formId && item.versionFormulario === String(form.version); });
          var outdated = result.borradores.find(function(item) { return item.formId === form.formId && item.versionFormulario !== String(form.version); });
          if (match) {
            draftId = match.draftId;
            draftVersion = match.versionEdicion;
            draftAttachments = match.adjuntosTemporales || [];
            var serverAnswers = {};
            try { serverAnswers = JSON.parse(match.respuestasJSON || "{}"); } catch (_) {}
            applyAnswers(serverAnswers);
            renderAttachments();
            if (match.formVersionWarning) setStatus("El formulario tiene una versión nueva. Este borrador conserva la versión " + match.versionFormulario + ".", "pending");
            else setStatus("Borrador recuperado del servidor · versión " + draftVersion, "success");
          } else if (outdated) {
            setStatus("Existe un borrador de la versión " + outdated.versionFormulario + " y el formulario actual es " + form.version + ". No se mezclaron versiones para evitar alterar tus respuestas.", "pending");
          }
        }
        var localRaw = localStorage.getItem(cacheKey);
        if (localRaw) {
          var local = JSON.parse(localRaw);
          if (local.formId === form.formId && String(local.versionFormulario) === String(form.version)) {
            var serverDraft = draftId && result && Array.isArray(result.borradores)
              ? result.borradores.find(function(item) { return item.draftId === draftId; }) : null;
            var serverTime = Date.parse(serverDraft && serverDraft.fechaUltimaModificacion || "") || 0;
            var localTime = Date.parse(local.savedAt || "") || 0;
            if (!draftId || !serverTime || localTime > serverTime) {
              applyAnswers(local.respuestasJSON || {});
              setStatus("Cambios locales pendientes de sincronización.", "pending");
              if (navigator.onLine) saveDraft(true);
            } else {
              localStorage.removeItem(cacheKey);
            }
          }
        } else if (offlineAttachmentCount && navigator.onLine) {
          await saveDraft(true);
        }
      } catch (error) {
        setStatus("No se pudo recuperar el borrador del servidor: " + error.message, "pending");
        try {
          var local = JSON.parse(localStorage.getItem(cacheKey) || "null");
          if (local && local.formId === form.formId && String(local.versionFormulario) === String(form.version)) applyAnswers(local.respuestasJSON || {});
        } catch (_) {}
      }
    }
    restoreDraft();
  }

  function openFormEditor(existing) {
    var modal = element("div", "fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/70 p-3");
    var card = element("div", "max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl");
    card.appendChild(element("h3", "mb-4 text-lg font-black text-slate-900", existing ? "Nueva versión del formulario" : "Crear formulario institucional"));
    var form = element("form", "grid grid-cols-1 gap-3 md:grid-cols-2");
    function addInput(label, name, value, required) {
      var input = element("input", "w-full rounded-lg border border-slate-300 p-2 text-sm");
      input.name = name; input.value = value || ""; input.required = !!required;
      form.appendChild(wrapField(label, input)); return input;
    }
    addInput("Título", "titulo", existing && existing.titulo, true);
    addInput("Código", "codigoFormulario", existing && existing.codigoFormulario, true);
    addInput("Departamento", "departamento", existing && existing.departamento || "Secretaría", true);
    addInput("Descripción", "descripcion", existing && existing.descripcion, false);
    var mode = element("select", "w-full rounded-lg border border-slate-300 p-2 text-sm");
    [["SOLO_ONLINE","Solo en línea"],["SOLO_FISICA","Solo física"],["HIBRIDA_ONLINE_Y_FISICA","En línea y física"]].forEach(function (entry) {
      var option = element("option", "", entry[1]); option.value = entry[0]; mode.appendChild(option);
    });
    mode.value = existing && existing.modalidadesPermitidas || "SOLO_ONLINE";
    form.appendChild(wrapField("Modalidades permitidas", mode));
    var definition = element("textarea", "min-h-40 w-full rounded-lg border border-slate-300 p-2 font-mono text-xs");
    definition.name = "definicionJSON";
    definition.value = existing ? JSON.stringify(parseDefinition(existing.definicionJSON), null, 2) : JSON.stringify({ secciones: [{ titulo: "Datos del solicitante", campos: [{ id: "nombre", label: "Nombre completo", type: "text", required: true }, { id: "identidad", label: "DNI / Identidad", type: "text", required: true }] }] }, null, 2);
    form.appendChild(wrapField("Definición JSON de campos", definition));
    var instructions = element("textarea", "min-h-24 w-full rounded-lg border border-slate-300 p-2 text-sm");
    instructions.value = existing && existing.instruccionesFisicas || "Complete con tinta azul o negra y entregue en ventanilla escolar.";
    form.appendChild(wrapField("Instrucciones físicas", instructions));
    var legalWarning = element("textarea", "min-h-20 w-full rounded-lg border border-slate-300 p-2 text-sm");
    legalWarning.value = existing && existing.advertenciaLegal || "";
    form.appendChild(wrapField("Advertencia legal oficial (opcional)", legalWarning));
    var requirements = element("textarea", "min-h-20 w-full rounded-lg border border-slate-300 p-2 font-mono text-xs");
    requirements.value = existing && existing.requisitosDocumentalesJSON || "[]";
    form.appendChild(wrapField("Requisitos documentales (JSON array)", requirements));
    var actions = element("div", "md:col-span-2 flex justify-end gap-2 border-t pt-4");
    var cancel = element("button", "rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold", "Cancelar");
    cancel.type = "button"; cancel.addEventListener("click", function () { modal.remove(); });
    var save = element("button", "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white", "Guardar nueva versión");
    save.type = "submit"; actions.appendChild(cancel); actions.appendChild(save); form.appendChild(actions);
    form.addEventListener("submit", async function (event) {
      event.preventDefault(); save.disabled = true;
      try {
        var definitionObject = JSON.parse(definition.value), requirementsObject = JSON.parse(requirements.value || "[]");
        if (!Array.isArray(requirementsObject)) throw new Error("Los requisitos documentales deben ser una lista JSON.");
        var result = await api("saveInstitutionalForm", {
          formId: existing && existing.formId, codigoFormulario: form.elements.codigoFormulario.value,
          titulo: form.elements.titulo.value, departamento: form.elements.departamento.value,
          descripcion: form.elements.descripcion.value, definicionJSON: definitionObject,
          modalidadesPermitidas: mode.value, instruccionesFisicas: instructions.value,
          advertenciaLegal: legalWarning.value, requisitosDocumentales: requirementsObject, estado: "publicado"
        });
        if (!result || result.status !== "success") throw new Error(result && (result.code || result.message) || "No se pudo guardar.");
        modal.remove(); await loadForms(); window.alert("Formulario guardado. Versión " + result.version);
      } catch (error) { window.alert(error.message); save.disabled = false; }
    });
    card.appendChild(form); modal.appendChild(card); document.body.appendChild(modal);
  }

  async function submitPhysicalReception(event) {
    event.preventDefault();
    var form = event.currentTarget, button = form.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      var fileInput = form.elements.adjuntos, files = Array.from(fileInput.files || []);
      if (!files.length || files.length > 10 || files.some(function (file) { return file.size > 10 * 1024 * 1024; })) {
        throw new Error("Seleccione de 1 a 10 archivos de máximo 10 MB cada uno.");
      }
      var attachments = await Promise.all(files.map(base64File));
      var result = await api("registerPhysicalFormReception", {
        formId: form.elements.formId.value, version: form.elements.version.value || (form.elements.formId.options[form.elements.formId.selectedIndex] && form.elements.formId.options[form.elements.formId.selectedIndex].dataset.version) || "",
        solicitudId: form.elements.solicitudId.value || "",
        idempotencyKey: form.dataset.idempotencyKey || (form.dataset.idempotencyKey = (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : "FIS-" + Date.now() + "-" + Math.random().toString(36).slice(2))),
        estudianteId: form.elements.estudianteId.value || "", personaPresenta: form.elements.personaPresenta.value,
        observaciones: form.elements.observaciones.value, adjuntos: attachments
      });
      if (!result || result.status !== "success") throw new Error(result && (result.code || result.message) || "No se pudo registrar la recepción.");
      form.reset();
      delete form.dataset.idempotencyKey;
      window.alert("Recepción registrada. Solicitud: " + result.solicitudId);
      await loadForms();
    } catch (error) { window.alert(error.message); }
    finally { button.disabled = false; }
  }

  function populatePhysicalFormSelect() {
    var select = document.getElementById("ima-physical-form-select");
    if (!select) return;
    select.replaceChildren();
    var first = element("option", "", "Seleccione un formulario físico habilitado");
    first.value = ""; select.appendChild(first);
    allForms.filter(function (form) { return modeAllows(form.modalidadesPermitidas, "FISICA"); }).forEach(function (form) {
      var option = element("option", "", form.titulo + " · v" + form.version);
      option.value = form.formId; option.dataset.version = form.version; select.appendChild(option);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    currentUser = readCurrentUser();
    var path = String(window.location.pathname || "").toLowerCase();
    var isStudent = path.indexOf("student-dashboard") !== -1;
    isSecretary = path.indexOf("dashboard-secretaria") !== -1;
    if ((!isStudent && !isSecretary) || !currentUser) return;
    var host = document.querySelector("main") || document.body;
    var panel = createPanel(isSecretary);
    host.appendChild(panel);
    loadForms();
  });
})();
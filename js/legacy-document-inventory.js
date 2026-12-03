(function () {
  "use strict";
  var page = 1, pageSize = 50, total = 0, hasMore = false, departments = [], records = [];
  var requestSequence = 0;
  var $ = function (id) { return document.getElementById(id); };
  var statusNode, rowsNode;

  function setStatus(message, isError) {
    statusNode.textContent = message;
    statusNode.className = "mt-4 rounded-xl border p-3 text-xs " +
      (isError ? "border-rose-200 bg-rose-50 text-rose-800" : "border-slate-200 bg-slate-50 text-slate-600");
  }
  function option(value, label) {
    var node = document.createElement("option");
    node.value = value;
    node.textContent = label;
    return node;
  }
  function fillDepartmentSelect(select, includeAll, selected) {
    var current = selected === undefined ? select.value : selected;
    select.replaceChildren();
    if (includeAll) select.appendChild(option("", "Todos los departamentos permitidos"));
    departments.forEach(function (department) {
      select.appendChild(option(department.departmentId, department.name + " · " + department.departmentId));
    });
    if (current && Array.prototype.some.call(select.options, function (item) { return item.value === current; })) {
      select.value = current;
    }
  }
  function filters() {
    return {
      departmentId: $("filter-department").value,
      categoriaDocumental: $("filter-category").value,
      formatoSoporte: $("filter-format").value,
      estadoDigitalizacion: $("filter-state").value,
      responsableDocumento: $("filter-responsible").value.trim(),
      periodo: $("filter-period").value.trim()
    };
  }
  function categoryLabel(value) {
    return ({ REGISTROS_DE_DATOS: "Registros de datos", PLANTILLAS: "Plantillas",
      DOCUMENTOS_HISTORICOS: "Documentos históricos" })[value] || value || "—";
  }
  function appendCell(row, value, className) {
    var cell = document.createElement("td");
    cell.className = className || "p-3 align-top text-slate-700";
    cell.textContent = value === null || value === undefined || value === "" ? "—" : String(value);
    row.appendChild(cell);
    return cell;
  }
  function renderRows() {
    rowsNode.replaceChildren();
    if (!records.length) {
      var empty = document.createElement("tr"), cell = document.createElement("td");
      cell.colSpan = 6;
      cell.className = "p-7 text-center text-slate-400";
      cell.textContent = "No hay documentos para los filtros seleccionados.";
      empty.appendChild(cell);
      rowsNode.appendChild(empty);
    } else {
      records.forEach(function (record) {
        var row = document.createElement("tr");
        row.className = "border-t border-slate-100 hover:bg-slate-50";
        var doc = document.createElement("td");
        doc.className = "p-3 align-top";
        var title = document.createElement("strong");
        title.className = "block text-slate-900";
        title.textContent = record.NombreArchivoOriginal || "Documento sin nombre";
        var id = document.createElement("span");
        id.className = "mt-1 block text-[10px] text-slate-400";
        id.textContent = record.DocumentoId || "";
        doc.append(title, id);
        row.appendChild(doc);
        var department = departments.find(function (item) { return item.departmentId === record.DepartamentoPropietario; });
        appendCell(row, department ? department.name : record.DepartamentoPropietario);
        appendCell(row, categoryLabel(record.CategoriaDocumental) + " · " + (record.FormatoSoporte || "—"));
        appendCell(row, record.EstadoDigitalizacion);
        appendCell(row, record.ResponsableDocumento);
        var action = document.createElement("td");
        action.className = "p-3 text-right";
        var edit = document.createElement("button");
        edit.type = "button";
        edit.className = "rounded-lg border border-indigo-200 px-3 py-1.5 text-[10px] font-bold text-indigo-700 hover:bg-indigo-50";
        edit.textContent = "Editar";
        edit.addEventListener("click", function () { editRecord(record); });
        action.appendChild(edit);
        row.appendChild(action);
        rowsNode.appendChild(row);
      });
    }
    $("inventory-total").textContent = total + " documento(s)";
    $("inventory-page").textContent = "Página " + page + " · " + records.length + " de " + total;
    $("inventory-prev").disabled = page <= 1;
    $("inventory-next").disabled = !hasMore;
  }
  async function loadInventory(resetPage) {
    if (resetPage) page = 1;
    var requestId = ++requestSequence;
    setStatus("Consultando el inventario…");
    try {
      var result = await window.fetchApi("USER", "getLegacyDocumentInventory", {
        filters: filters(), page: page, pageSize: pageSize
      });
      if (requestId !== requestSequence) return;
      if (!result || result.status !== "success") throw new Error(result && (result.message || result.code) || "No fue posible consultar el inventario.");
      departments = Array.isArray(result.departments) ? result.departments : [];
      fillDepartmentSelect($("filter-department"), true);
      fillDepartmentSelect($("inv-department"), false);
      if (result.scope === "INSTITUCION") {
        $("inventory-scope").textContent = "Vista institucional";
        $("inventory-scope").classList.remove("hidden");
      } else {
        $("inventory-scope").textContent = "Departamentos asignados";
        $("inventory-scope").classList.remove("hidden");
      }
      records = Array.isArray(result.data) ? result.data : [];
      total = Number(result.total) || 0;
      hasMore = result.hasMore === true;
      renderRows();
      setStatus("Inventario actualizado. " + (result.scope === "INSTITUCION" ?
        "Consulta consolidada de la institución." : "Consulta limitada a los departamentos asignados a su sesión."));
    } catch (error) {
      if (requestId !== requestSequence) return;
      records = [];
      total = 0;
      hasMore = false;
      renderRows();
      setStatus(String(error.message || error), true);
    }
  }
  function resetForm() {
    $("inventory-form").reset();
    $("inv-document-id").value = "";
    $("inv-format").value = "FISICO";
    $("inv-category").value = "REGISTROS_DE_DATOS";
    $("inv-state").value = "Inventariado";
    $("inventory-editor-title").textContent = "Registrar documento";
    $("inv-department").disabled = false;
  }
  function openEditor() {
    $("inventory-editor").classList.remove("hidden");
    $("inventory-editor").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function editRecord(record) {
    resetForm();
    $("inventory-editor-title").textContent = "Editar documento " + record.DocumentoId;
    $("inv-document-id").value = record.DocumentoId || "";
    $("inv-department").value = record.DepartamentoPropietario || "";
    $("inv-department").disabled = true;
    $("inv-area").value = record.AreaResponsable || "";
    $("inv-name").value = record.NombreArchivoOriginal || "";
    $("inv-purpose").value = record.DescripcionProposito || "";
    $("inv-format").value = record.FormatoSoporte || "FISICO";
    $("inv-origin").value = record.UbicacionOrigen || "";
    $("inv-responsible").value = record.ResponsableDocumento || "";
    $("inv-count").value = record.CantidadRegistrosPaginas === "" ? "" : (record.CantidadRegistrosPaginas || "");
    $("inv-frequency").value = record.FrecuenciaUso || "";
    $("inv-period").value = record.FechaCreacionPeriodo || "";
    $("inv-confidentiality").value = record.NivelConfidencialidad || "Interno";
    $("inv-preservation").value = record.EstadoConservacion || "";
    $("inv-category").value = record.CategoriaDocumental || "REGISTROS_DE_DATOS";
    $("inv-state").value = record.EstadoDigitalizacion || "Inventariado";
    $("inv-expedient").value = record.ExpedienteRelacionadoId || "";
    $("inv-subcategory").value = record.SubcategoriaDocumental || "";
    $("inv-origin-key").value = record.ClaveOrigen || "";
    $("inv-notes").value = record.ObservacionesHistoricas || "";
    openEditor();
  }
  async function saveRecord(event) {
    event.preventDefault();
    var documentId = $("inv-document-id").value.trim();
    var record = {
      areaResponsable: $("inv-area").value.trim(),
      nombreArchivoOriginal: $("inv-name").value.trim(),
      descripcionProposito: $("inv-purpose").value.trim(),
      formatoSoporte: $("inv-format").value,
      ubicacionOrigen: $("inv-origin").value.trim(),
      responsableDocumento: $("inv-responsible").value.trim(),
      cantidadRegistrosPaginas: $("inv-count").value === "" ? "" : Number($("inv-count").value),
      frecuenciaUso: $("inv-frequency").value.trim(),
      fechaCreacionPeriodo: $("inv-period").value.trim(),
      nivelConfidencialidad: $("inv-confidentiality").value,
      estadoConservacion: $("inv-preservation").value.trim(),
      categoriaDocumental: $("inv-category").value,
      estadoDigitalizacion: $("inv-state").value,
      expedienteRelacionadoId: $("inv-expedient").value.trim(),
      subcategoriaDocumental: $("inv-subcategory").value.trim(),
      claveOrigen: $("inv-origin-key").value.trim(),
      observacionesHistoricas: $("inv-notes").value.trim()
    };
    var button = $("inventory-save");
    button.disabled = true;
    button.textContent = "Guardando…";
    try {
      var result = await window.fetchApi("USER", "registerLegacyDocumentInventory", {
        documentId: documentId || undefined,
        departmentId: $("inv-department").value,
        record: record
      });
      if (!result || result.status !== "success") throw new Error(result && (result.message || result.code) || "No fue posible guardar el documento.");
      $("inventory-editor").classList.add("hidden");
      resetForm();
      setStatus(documentId ? "Documento actualizado. Se conservó su identificador y se registró el historial." :
        "Documento inventariado correctamente. ID: " + result.documentId);
      await loadInventory(true);
    } catch (error) {
      setStatus(String(error.message || error), true);
    } finally {
      button.disabled = false;
      button.textContent = "Guardar inventario";
    }
  }
  async function exportCsv() {
    var button = $("inventory-export");
    button.disabled = true;
    try {
      var result = await window.fetchApi("USER", "getLegacyDocumentInventory", {
        filters: filters(), export: true
      });
      if (!result || result.status !== "success" || typeof result.csv !== "string") {
        throw new Error(result && (result.message || result.code) || "No fue posible exportar el inventario.");
      }
      var blob = new Blob(["\uFEFF", result.csv], { type: "text/csv;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "inventario-documental-" + new Date().toISOString().slice(0, 10) + ".csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setStatus("Exportación CSV preparada: " + result.total + " documento(s).");
    } catch (error) {
      setStatus(String(error.message || error), true);
    } finally {
      button.disabled = false;
    }
  }
  document.addEventListener("DOMContentLoaded", function () {
    statusNode = $("inventory-status");
    rowsNode = $("inventory-rows");
    var currentUser = null;
    try { currentUser = JSON.parse(localStorage.getItem("currentUser") || sessionStorage.getItem("currentUser") || "null"); }
    catch (ignored) { currentUser = null; }
    if (!currentUser || !currentUser.sessionToken) {
      window.location.replace("login.html");
      return;
    }
    var role = String(currentUser.rol || "");
    var back = role === "Director" || role === "Administrador" ? "dashboard-direccion.html" :
      role === "Secretaría" || role === "Secretaria" ? "dashboard-secretaria.html" :
      role === "Contador" ? "dashboard-contabilidad.html" :
      role === "RecursosHumanos" ? "dashboard-recursos-humanos.html" :
      role === "Coordinador" ? "dashboard-coordinacion.html" : "index.html";
    $("inventory-back").href = back;
    $("inventory-new").addEventListener("click", function () { resetForm(); openEditor(); });
    $("inventory-cancel").addEventListener("click", function () { $("inventory-editor").classList.add("hidden"); });
    $("inventory-form").addEventListener("submit", saveRecord);
    $("inventory-filter").addEventListener("click", function () { loadInventory(true); });
    $("inventory-clear-filters").addEventListener("click", function () {
      ["filter-department", "filter-category", "filter-format", "filter-state", "filter-responsible", "filter-period"].forEach(function (id) { $(id).value = ""; });
      loadInventory(true);
    });
    $("inventory-export").addEventListener("click", exportCsv);
    $("inventory-prev").addEventListener("click", function () { if (page > 1) { page--; loadInventory(false); } });
    $("inventory-next").addEventListener("click", function () { if (hasMore) { page++; loadInventory(false); } });
    loadInventory(true);
  });
})();

"use strict";

(function () {
  const PARAMETER_KEY = "ADMISSION_DEPARTMENT_ROUTING";

  function findParameter(node, depth, seen) {
    if (!node || typeof node !== "object" || depth > 12) return { found: false };
    if (seen.has(node)) return { found: false };
    seen.add(node);

    if (Array.isArray(node)) {
      for (const item of node) {
        const result = findParameter(item, depth + 1, seen);
        if (result.found) return result;
      }
      return { found: false };
    }

    if (Object.prototype.hasOwnProperty.call(node, PARAMETER_KEY)) {
      return { found: true, value: node[PARAMETER_KEY] };
    }

    const key = String(node.clave || node.Clave || node.key || node.Key || "").trim();
    if (key === PARAMETER_KEY) {
      if (Object.prototype.hasOwnProperty.call(node, "valor")) return { found: true, value: node.valor };
      if (Object.prototype.hasOwnProperty.call(node, "Valor")) return { found: true, value: node.Valor };
      if (Object.prototype.hasOwnProperty.call(node, "value")) return { found: true, value: node.value };
      if (Object.prototype.hasOwnProperty.call(node, "Value")) return { found: true, value: node.Value };
      return { found: false };
    }

    for (const value of Object.values(node)) {
      const result = findParameter(value, depth + 1, seen);
      if (result.found) return result;
    }
    return { found: false };
  }

  function parseRoutes(value) {
    const routes = typeof value === "string" ? JSON.parse(value) : value;
    if (!Array.isArray(routes) || routes.length < 1 || routes.length > 250) {
      throw new Error("La configuración debe contener entre 1 y 250 rutas.");
    }
    return routes;
  }

  function initialize() {
    const form = document.getElementById("admission-routing-form");
    const editor = document.getElementById("admission-routing-json");
    const loadButton = document.getElementById("btn-load-admission-routing");
    const saveButton = document.getElementById("btn-save-admission-routing");
    const status = document.getElementById("admission-routing-status");
    if (!form || !editor || !loadButton || !saveButton || !status) return;

    let loading = false;
    let saving = false;

    function setStatus(message, isError) {
      status.textContent = message;
      status.dataset.state = isError ? "error" : "info";
    }

    function setBusy() {
      const busy = loading || saving;
      loadButton.disabled = busy;
      saveButton.disabled = busy;
      editor.disabled = busy;
    }

    async function loadCurrentConfiguration() {
      if (loading || saving) return;
      loading = true;
      setBusy();
      setStatus("Consultando la configuración institucional…", false);
      try {
        const response = await window.fetchApi("ACADEMIC", "getInstitutionParams", {});
        if (!response || response.status !== "success") {
          throw new Error(response && (response.message || response.code) || "No fue posible consultar los parámetros institucionales.");
        }
        const result = findParameter(response, 0, new WeakSet());
        if (!result.found || result.value == null || result.value === "") {
          editor.value = "[]";
          setStatus("El parámetro aún no está configurado. Agregue las rutas institucionales antes de guardar.", false);
          return;
        }
        const routes = parseRoutes(result.value);
        editor.value = JSON.stringify(routes, null, 2);
        setStatus("Configuración cargada: " + routes.length + " rutas.", false);
      } catch (error) {
        setStatus(error && error.message || "No fue posible cargar la configuración.", true);
      } finally {
        loading = false;
        setBusy();
      }
    }

    async function saveConfiguration() {
      if (loading || saving) return;
      let routes;
      try {
        routes = parseRoutes(editor.value);
      } catch (error) {
        setStatus(error && error.message || "El JSON de rutas no es válido.", true);
        return;
      }

      saving = true;
      setBusy();
      setStatus("Validando y guardando el enrutamiento institucional…", false);
      try {
        const response = await window.fetchApi("ACADEMIC", "saveInstitutionParam", {
          clave: PARAMETER_KEY,
          valor: routes
        });
        if (!response || response.status !== "success") {
          throw new Error(response && (response.message || response.code) || "No fue posible guardar el enrutamiento.");
        }
        const data = response.data || response;
        editor.value = JSON.stringify(routes, null, 2);
        const count = Number(data.routesCount);
        setStatus("Enrutamiento guardado correctamente" + (Number.isFinite(count) && count > 0 ? ": " + count + " rutas." : "."), false);
      } catch (error) {
        setStatus(error && error.message || "No fue posible guardar el enrutamiento.", true);
      } finally {
        saving = false;
        setBusy();
      }
    }

    loadButton.addEventListener("click", loadCurrentConfiguration);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      return saveConfiguration();
    });
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", initialize);
  }
})();

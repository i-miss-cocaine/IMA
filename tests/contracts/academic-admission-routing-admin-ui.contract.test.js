"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "../..");
const html = fs.readFileSync(path.join(root, "dashboard-direccion.html"), "utf8");
const source = fs.readFileSync(path.join(root, "js/admission-department-routing-admin.js"), "utf8");

function createHarness(fetchApi) {
  const handlers = Object.create(null);
  const elements = {
    "admission-routing-form": {
      addEventListener: (name, callback) => { handlers["form:" + name] = callback; }
    },
    "admission-routing-json": { value: "[]", disabled: false },
    "btn-load-admission-routing": {
      disabled: false,
      addEventListener: (name, callback) => { handlers["load:" + name] = callback; }
    },
    "btn-save-admission-routing": { disabled: false },
    "admission-routing-status": { textContent: "", dataset: {} }
  };
  const document = {
    addEventListener: (name, callback) => { handlers["document:" + name] = callback; },
    getElementById: id => elements[id] || null
  };
  const window = { fetchApi };
  vm.runInNewContext(source, { document, window });
  handlers["document:DOMContentLoaded"]();
  return { handlers, elements };
}

test("dashboard de Dirección incorpora el panel y carga su controlador", () => {
  assert.match(html, /id="admission-routing-admin-panel"/);
  assert.match(html, /id="admission-routing-json"/);
  assert.match(html, /id="btn-load-admission-routing"/);
  assert.match(html, /id="btn-save-admission-routing"/);
  assert.match(html, /js\/admission-department-routing-admin\.js\?v=1/);
  assert.doesNotThrow(() => new vm.Script(source));
});

test("carga el parámetro desde ACADEMIC y admite la envoltura data/parameters", async () => {
  const routes = [{ anolectivo: "2027", gradoSolicitado: "Décimo", departmentId: "DEP-A", estado: "Activo" }];
  const calls = [];
  const harness = createHarness(async (service, action, payload) => {
    calls.push({ service, action, payload });
    return {
      status: "success",
      data: { parameters: [{ Clave: "ADMISSION_DEPARTMENT_ROUTING", Valor: JSON.stringify(routes) }] }
    };
  });

  await harness.handlers["load:click"]();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].service, "ACADEMIC");
  assert.equal(calls[0].action, "getInstitutionParams");
  assert.equal(JSON.stringify(calls[0].payload), "{}");
  assert.equal(harness.elements["admission-routing-json"].value, JSON.stringify(routes, null, 2));
  assert.match(harness.elements["admission-routing-status"].textContent, /1 rutas/);
  assert.equal(harness.elements["admission-routing-status"].dataset.state, "info");
});

test("guarda una sola solicitud concurrente con clave y rutas exactas", async () => {
  const routes = [{ anolectivo: "2027", gradoSolicitado: "Décimo", departmentId: "DEP-A", estado: "Activo" }];
  let resolveSave;
  let saveCalls = 0;
  let submitted = 0;
  const harness = createHarness((service, action, payload) => {
    assert.equal(service, "ACADEMIC");
    assert.equal(action, "saveInstitutionParam");
    assert.equal(payload.clave, "ADMISSION_DEPARTMENT_ROUTING");
    assert.equal(JSON.stringify(payload.valor), JSON.stringify(routes));
    saveCalls++;
    return new Promise(resolve => { resolveSave = resolve; });
  });
  harness.elements["admission-routing-json"].value = JSON.stringify(routes);

  const event = { preventDefault: () => { submitted++; } };
  const first = harness.handlers["form:submit"](event);
  const second = harness.handlers["form:submit"](event);
  assert.equal(submitted, 2);
  assert.equal(saveCalls, 1);
  assert.equal(harness.elements["btn-save-admission-routing"].disabled, true);
  assert.equal(harness.elements["admission-routing-json"].disabled, true);

  resolveSave({ status: "success", data: { routesCount: 1 } });
  await first;
  assert.equal(harness.elements["btn-save-admission-routing"].disabled, false);
  assert.equal(harness.elements["admission-routing-json"].disabled, false);
  assert.match(harness.elements["admission-routing-status"].textContent, /guardado correctamente/);
});

test("JSON inválido o una lista vacía no envían escrituras", async () => {
  let calls = 0;
  const harness = createHarness(async () => { calls++; return { status: "success" }; });
  harness.elements["admission-routing-json"].value = "{mal formado";
  await harness.handlers["form:submit"]({ preventDefault: () => {} });
  assert.equal(calls, 0);
  assert.equal(harness.elements["admission-routing-status"].dataset.state, "error");

  harness.elements["admission-routing-json"].value = "[]";
  await harness.handlers["form:submit"]({ preventDefault: () => {} });
  assert.equal(calls, 0);
  assert.equal(harness.elements["admission-routing-status"].dataset.state, "error");
});

test("un error de autorización se muestra sin alterar el JSON escrito", async () => {
  const routes = [{ anolectivo: "2027", gradoSolicitado: "Décimo", departmentId: "DEP-A", estado: "Activo" }];
  const harness = createHarness(async () => ({ status: "error", message: "AUTH_PERMISSION_DENIED" }));
  harness.elements["admission-routing-json"].value = JSON.stringify(routes);
  await harness.handlers["form:submit"]({ preventDefault: () => {} });
  assert.equal(harness.elements["admission-routing-json"].value, JSON.stringify(routes));
  assert.equal(harness.elements["admission-routing-status"].textContent, "AUTH_PERMISSION_DENIED");
  assert.equal(harness.elements["admission-routing-status"].dataset.state, "error");
});

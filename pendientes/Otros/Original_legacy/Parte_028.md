- **Tareas existentes ampliadas:** TASK-501 autorización por módulo/acción/ámbito; TASK-636 token e identidad verificada; TASK-663 relaciones rol/responsabilidad/ámbito; TASK-664 auditoría de asignaciones; TASK-665 regresión funcional.
- **Evidencia:** completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676 líneas 4970–4990; USER Code.gs 12079dd410aa6d8afbce55a4bc62a79dea605f9f; ACADEMIC Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; ui-common.js 986938b8a311a41ed4cb3d135b66b6aaea4bed67; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9.
- **Pendientes.md:** blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro: 1.786.011 caracteres, 20.224 líneas, 515 IDs TASK-NNN únicos hasta TASK-636. Blob histórico solicitado 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado: 1.782.094 caracteres, 20.182 líneas, 511 IDs hasta TASK-511. Se conserva el blob actual de HEAD; no se restaura la versión histórica anterior.
- **Pruebas:** inspección manual de código y contratos, dispatcher, filtros, asignaciones, historial de blobs y ramas. No ejecutados Node, Apps Script, HTTP, browser, Sheets productivo ni E2E.
- **Código fuente:** sin modificaciones; rama base intacta.
- **Siguiente tarea exacta:** F8-Task10 — dashboard de coordinador académico como implementación de referencia.
- **Próxima acción:** verificar si existe AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK10.md; si falta, auditar dashboard-coordinacion.html, js/secretary.js, js/teacher.js y backend/academic-service/Code.gs para CA-AD-109/110/111.

- **ID Anterior:** `[TAREA-AD-03]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-03 (P1 · Ámbito de Actuación)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Aislamiento contextual de datos)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Unidades académicas, departamentos, grados, secciones y validación de contexto
- **Descripción del Alcance:**
  Asignar ámbitos específicos de actuación (nivel educativo, departamento, carrera, asignatura, grado, sección o período) a cada responsabilidad de usuario, verificando el ámbito en lectura y escritura.

  Requisitos Funcionales:
  1. Permitir asignar un ámbito específico (Prebásica, Básica, Media, Departamentos, Carreras, Asignaturas, Secciones) a cada responsabilidad.
  2. Soportar coordinaciones por departamento o por carrera de bachillerato.
  3. Validar el ámbito tanto en consultas frontend/backend como en operaciones de mutación.
  4. Impedir la inferencia de permisos adicionales fuera del alcance explícito configurado.
- **Criterios de Aceptación:**
  - CA-AD-107: Los filtros, listas y búsquedas respetan estrictamente los ámbitos asignados al usuario.
  - CA-AD-108: Intentos de consultar o modificar registros fuera del ámbito autorizado son rechazados por el backend.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK11 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK11] / TAREA-AD-05 — Integración de dashboards dinámicos (C1.271)
- **Dictamen:** NO CUMPLE; se conserva [ ] histórica en completadas.md.
- **Criterios:** CA-AD-112 NO CUMPLE; CA-AD-113 NO CUMPLE.
- **Hallazgos:** AUD-NG-320 token no propagado por fetchApi; AUD-NG-321 contratos incompletos/no consumidos y tarjetas inertes; AUD-NG-322 ausencia de aislamiento por módulo y fallback que enmascara errores; AUD-NG-323 endpoint ACCOUNTING sin evidencia de deployment y health check incompleto; AUD-NG-324 suites estáticas que no prueban comportamiento.
- **Tareas nuevas:** TASK-671 adaptadores ejecutables y contratos completos; TASK-672 aislamiento de fallos y logging técnico.
- **Tareas existentes ampliadas:** TASK-636, TASK-501, TASK-666, TASK-662, TASK-663, TASK-665, TASK-488 y TASK-670. No duplicar token, RBAC/ABAC, integridad de catálogo, relaciones, pruebas o dashboards.
- **Evidencia:** completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676 líneas 5021–5042; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; config.js 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc; ui-common.js 986938b8a311a41ed4cb3d135b66b6aaea4bed67; dynamic-dashboard.html 765a45e5666c24c430e841cb70c3d71d03cf9074; USER 12079dd410aa6d8afbce55a4bc62a79dea605f9f; ACADEMIC df87a2eea9f0ef79d0b966d03fd5bbe432003df5; TASK 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe; EXAM 1d93296628fae31f680004f637897e2b1314a64c; ACCOUNTING 38b979d41596b85e888b4a7060b37bbac0840a28.
- **Pendientes.md:** blob actual recuperado 676a3f798715f0cdd7d4bc75768472545b8465ee (1.786.011 caracteres, 20.224 líneas, 0 U+FFFD, 515 IDs únicos, máximo TASK-636); lectura convencional 0 caracteres. No se modificó.
- **Pruebas:** inspección manual y comparación de contratos/dispatchers; no ejecutados Node, Apps Script, HTTP, navegador, hojas productivas, deployment ni E2E.
- **Código fuente:** sin modificaciones; rama base intacta.
- **Siguiente tarea exacta:** F8-Task12 — consola administrativa para configurar dashboards y responsabilidades.
- **Próxima acción:** verificar informe individual F8-Task12; si falta, auditar dashboard-direccion.html, dashboard-secretaria.html, js/secretary.js y USER Code.gs contra CA-AD-116/117.

- **ID Anterior:** `[TAREA-AD-05]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-05 (P1 · Integración de Módulos)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Reutilización de servicios)
- **Archivos Involucrados:**
  - `js/api.js`
  - `js/config.js`
  - Backend microservices (`USER`, `ACADEMIC`, `TASK`, `EXAM`, `ACCOUNTING`)
- **Dependencias Expuestas:** Descubrimiento de servicios, contratos API, adaptadores frontend
- **Descripción del Alcance:**
  Conectar los dashboards dinámicos con la lógica y servicios backend existentes mediante adaptadores y contratos de integración estables sin duplicar funciones ni fuentes de datos.

  Requisitos Funcionales:
  1. Inventariar funciones existentes y crear adaptadores de interfaz para invocar operaciones mediante contratos vigentes.
  2. Definir un contrato de integración por módulo (ID estable, capacidades, servicio responsable, operaciones, parámetros, permisos).
  3. Garantizar que fallos en un módulo opcional no bloqueen la carga del resto del dashboard.
  4. Registrar errores de integración con contexto técnico para diagnóstico.
- **Criterios de Aceptación:**
  - CA-AD-112: Los módulos dinámicos reutilizan las operaciones backend existentes sin fuentes de datos duplicadas.
  - CA-AD-113: Los errores en módulos individuales son aislados sin impedir la navegación en otros componentes.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK12 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK12] / TAREA-AD-07 — Consola administrativa de roles, responsabilidades y dashboards (C1.272)
- **Dictamen:** NO CUMPLE; se conserva [ ] histórica en completadas.md.
- **Criterios:** CA-AD-116 NO CUMPLE; CA-AD-117 NO CUMPLE.
- **Hallazgos:** AUD-NG-325 consola de solo lectura sin CRUD; AUD-NG-326 falta de previsualización aislada; AUD-NG-327 validación server-side insuficiente de módulos/capacidades/estado; AUD-NG-328 actualización destructiva sin versionado ni rollback.
- **Reconciliación:** AUD-NG-309, AUD-NG-311, AUD-NG-313 y AUD-NG-321 se reconfirman; no se duplican.
- **Tareas nuevas:** ninguna. Las causas ya están cubiertas por TASK-505 (consola/ciclo de vida), TASK-661 (catálogo/fallback), TASK-662 (integridad/validación), TASK-663 (relaciones), TASK-664 (trazabilidad/versiones), TASK-667/TASK-668 (ámbitos), TASK-665 (regresión), TASK-501/TASK-666 (autorización), TASK-636 (identidad) y TASK-488 (dashboards).
- **Evidencia:** completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676 líneas 5046–5067; dashboard-direccion.html fefaa3bf7884288aef563cfb8aaf244e6cea8b7c; dashboard-secretaria.html fa0d8c23aace24a6acab2d4956398a7f5e1309b8; secretary.js 08a81266957b4c18cc25f8ba6749eac30a8f2c2c; USER Code.gs 12079dd410aa6d8afbce55a4bc62a79dea605f9f.
- **Pendientes.md:** lectura convencional 0; blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro (1.807.629 bytes, 1.786.011 caracteres, 20.224 líneas, 0 U+FFFD, 515 IDs únicos, máximo TASK-636); blob histórico solicitado 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado (1.803.672 bytes, 1.782.094 caracteres, 20.182 líneas, 0 U+FFFD, 511 IDs únicos, máximo TASK-511). Se conserva la versión actual posterior.
- **Pruebas:** inspección manual de UI, controlador, dispatcher, validación, persistencia, ámbitos, catálogo, trazabilidad y blobs. No ejecutados Node, Apps Script, HTTP, navegador, Sheets productivo, preview real, rollback ni E2E.
- **Código fuente:** sin modificaciones; completadas.md y Pendientes.md sin cambios; rama base intacta.
- **Siguiente tarea exacta:** F8-Task13 — estructura modular de carpetas.
- **Próxima acción:** verificar si existe AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK13.md; si falta, auditar docs/architecture/folder-structure.md y backend/developer-service/Code.gs contra CA-MOD-103/104, incluyendo index.htm en raíz, recursos, clasp/despliegue y exposición de archivos sensibles.

- **ID Anterior:** `[TAREA-AD-07]`
- **Origen del Hallazgo:** Anexo de Tareas: Seguridad y roles / Tarea AD-07 (P1 · Consola Administrativa de Roles)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Administración de roles)
- **Archivos Involucrados:**
  - `dashboard-direccion.html` / `dashboard-secretaria.html`
  - `js/secretary.js`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Gestión de usuarios, catálogo de capacidades, vista previa de interfaz
- **Descripción del Alcance:**
  Proporcionar una interfaz administrativa para crear, editar, consultar, activar y desactivar roles, asociar responsabilidades y capacidades, y previsualizar dashboards.

  Requisitos Funcionales:
  1. Consola visual para crear, editar y desactivar roles asociando responsabilidades y ámbitos.
  2. Permitir previsualizar el dashboard resultante sin conceder permisos reales ni exponer datos.
  3. Impedir la eliminación física de configuraciones requeridas por registros históricos.
  4. Disponer de mecanismo de recuperación a la última configuración válida ante errores de rol.
- **Criterios de Aceptación:**
  - CA-AD-116: Administradores autorizados pueden configurar nuevos roles sin modificar archivos HTML fuente.
  - CA-AD-117: Las configuraciones inválidas son rechazadas en el servidor antes de guardarse como activas.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK13] / TAREA-MOD-02 — Estructura modular de carpetas (C1.273)
- **Dictamen:** NO CUMPLE.
- **Criterios:** CA-MOD-103 NO CUMPLE; CA-MOD-104 PARCIAL/NO ACREDITADO.
- **Hallazgos:** AUD-NG-329 migración física frontend incompleta; AUD-NG-330 validador de estructura con falsos positivos; AUD-NG-331 ausencia de configuración de despliegue/exclusión verificable; AUD-NG-332 divergencia index.htm/index.html.
- **Tareas nuevas:** TASK-673 migrar páginas, scripts, estilos y assets a app/ y reconciliar el punto de entrada; TASK-674 verificar el árbol Git real y corregir el gate Stage 3; TASK-675 configurar despliegue reproducible y exclusión de secretos.
- **Tareas existentes ampliadas:** TASK-665 (pruebas de estructura/rutas/despliegue), TASK-488 (rutas reales de dashboards) y TASK-636 (protección de identidad/secretos).
- **No duplicar:** AUD-NG-324 ya registra la ruta incorrecta de MapaDependencias.md en la suite.
- **Pendientes.md:** blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro (1.786.011 caracteres, 20.224 líneas, 515 IDs únicos, máximo TASK-636); sin cambios. TASK-671/672 se mantienen en el informe F8-Task11 y no se recrean.
- **Evidencia:** folder-structure.md ca44aea0abaf80bab58adb4b7bf51935f404bf96; developer-service Code.gs 8aa4bac67cfe5c8c54da51a0784a56fef633e412; index.html cd742047cdc4948259dd721119429b04f78330ca; dynamic-dashboard.html 765a45e5666c24c430e841cb70c3d71d03cf9074; suite 0495e1d526a872c33310935a003a83d924d34683; README 1d76341a6a286ebd0115e319f77b8c33b727dbba; inventory eeed10fd8da0db3cd119c5a9778e9cb8b2233808; routing c64e6a952c1ce12a47cb00a2d324f39cd6581a47.
- **Rutas no encontradas:** index.htm; app/js/ui-common.js; app/css/style.css; app/assets/logo.png; app/html/dashboard-coordinacion.html; app/html/dashboard-direccion.html; .clasp.json; .claspignore; appsscript.json; .gitignore.
- **Pruebas:** inspección manual; no ejecutados Node, Apps Script, clasp, HTTP, GitHub Pages, navegador ni escaneo completo de secretos.
- **Código fuente:** sin modificaciones; completadas.md y Pendientes.md sin cambios; rama base intacta.
- **Siguiente tarea exacta:** F8-Task14 — modularizar archivos grandes sin eliminar ni duplicar funciones, marcada [ ] en completadas.md desde línea 5097.
- **Próxima acción:** verificar si existe AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK14.md; si falta, auditar docs/architecture/monolith-decomposition-plan.md y backend/developer-service/Code.gs contra CA-MOD-105/106, comprobando contratos públicos, duplicados, colisiones, consumidores y compatibilidad.

- **ID Anterior:** `[TAREA-MOD-02]`
- **Origen del Hallazgo:** Anexo de Tareas: Modularización / Tarea MOD-02 (P1 · Estructura Modular)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Organización de código)
- **Archivos Involucrados:**
  - `docs/architecture/folder-structure.md`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Procesos de despliegue, clasp, servidores locales, rutas de importación
- **Descripción del Alcance:**
  Organizar el repositorio en una estructura modular limpia (`app/html`, `app/js`, `app/css`, `app/assets`, `backend/`, `tests/`, `docs/`) conservando `index.htm` en la raíz.

  Requisitos Funcionales:
  1. Mantener `index.htm` en la raíz conservando su comportamiento.
  2. Separar HTMLs de páginas/componentes, scripts JS, CSS, motores y recursos estáticos en la carpeta `app/`.
  3. Garantizar que la herramienta de despliegue (e.g. clasp para Google Apps Script) reconozca la estructura.
  4. Prevenir la exposición de archivos sensibles o credenciales en carpetas públicas.
- **Criterios de Aceptación:**
  - CA-MOD-103: Los archivos se agrupan por función y responsabilidad dentro de `app/` y `backend/`.
  - CA-MOD-104: `index.htm` permanece en la raíz y la plataforma carga correctamente todos sus recursos.

> **Nota de Arquitectura:** Las estructuras que están en el anexo A (carpetas del repositorio) y en el anexo B (hojas y spreadsheets por rol) son ejemplos de una estructura recomendable, y no una estructura obligatoria.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK14 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK14] / TAREA-MOD-03 — Descomposición de archivos monolíticos (C1.274)
- **Dictamen:** NO CUMPLE.
- **Criterios:** CA-MOD-105 PARCIAL/NO ACREDITADO; CA-MOD-106 NO ACREDITADO.
- **Hallazgos:** AUD-NG-333 archivo developer-service sigue monolítico y plan omite el archivo; AUD-NG-334 validador no analiza fuentes/firmas y confunde acciones repetidas entre servicios; AUD-NG-335 suite solo comprueba presencia textual.
- **Tareas nuevas:** TASK-676 descomponer developer-service Code.gs por responsabilidad con adaptadores compatibles; TASK-677 implementar verificación real de funciones/firmas/colisiones por namespace y pruebas conductuales.
- **Tareas existentes ampliadas:** TASK-665 (pruebas), TASK-662 (contratos alineados a dispatchers reales), TASK-636 (identidad/autorización).
- **No duplicar:** TASK-671/TASK-672 cubren adaptadores ejecutables y aislamiento de fallos; TASK-673/TASK-674/TASK-675 cubren migración de carpetas, validador de árbol y despliegue.
- **Pendientes.md:** blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro (1.786.011 caracteres, 20.224 líneas, 515 IDs únicos, máximo TASK-636); sin cambios.

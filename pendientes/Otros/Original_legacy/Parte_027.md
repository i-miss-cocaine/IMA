  - CA-MOD-111: Los bloqueos de seguridad y restricciones de ámbito son confirmados por las pruebas.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK05] / TAREA-MOD-07 — Reorganización por etapas verificables (C1.265)
- **Dictamen:** NO CUMPLE; se conserva la marca histórica [ ] en completadas.md.
- **Criterios:** CA-MOD-112 NO CUMPLE; CA-MOD-113 NO CUMPLE.
- **Hallazgos:** AUD-NG-297 baseline/tag/checksums no demostrados; AUD-NG-298 verificador de etapas con catálogos estáticos; AUD-NG-299 rollback simulado; AUD-NG-300 omisión de etapa de módulos compartidos y ausencia de trazabilidad por hito.
- **Tareas ejecutables derivadas:** TASK-652 baseline verificable; TASK-653 verificación real y secuencial de etapas; TASK-654 rollback efectivo; TASK-655 etapa de módulos compartidos y trazabilidad. TASK-650/TASK-651 se amplían para integrar pruebas y resultados por etapa, sin duplicarlos.
- **Evidencia:** completadas.md línea 4860 [ ]; staged-migration-procedure.md SHA 2b46af3095596fcd7a9744e4cc500b50b38a34f0; Developer Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412; modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683; ChangesLogs.txt SHA 5b5cff1926b73a05d1b92087a7bf4b2db75326ff.
- **Pendientes.md:** lectura convencional 0 caracteres; blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro (1,786,011 caracteres, 20,224 líneas, 0 U+FFFD). Blob histórico 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c recuperado (1,782,094 caracteres). El blob actual permanece en la rama y no se restauró una versión anterior.
- **Pruebas:** inspección manual de procedimiento, validadores, rollback, suite Node y bitácora; verificación Git y de referencia de baseline. No ejecutados Node, Apps Script, HTTP, browser, migración, rollback ni pruebas productivas.
- **Siguiente tarea:** consultar el siguiente elemento del orden vigente de completadas.md; buscar informe individual y auditar directamente si falta.

- **ID Anterior:** `[TAREA-MOD-07]`
- **Origen del Hallazgo:** Anexo de Tareas: Regresión / Tarea MOD-07 (P1 · Ejecución por Etapas)
- **Prioridad:** P1
- **Severidad/Clasificación:** Crítica (Control de migración segura)
- **Archivos Involucrados:**
  - `docs/architecture/staged-migration-procedure.md`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** Control de versiones, línea base, procedimiento de reversión
- **Descripción del Alcance:**
  Ejecutar la reestructuración del proyecto por fases verificables (Línea base -> Mapa dependencias -> Estructura carpetas -> Módulos compartidos -> Rutas -> Pruebas de regresión) con plan de rollback probado.

  Requisitos Funcionales:
  1. Establecer línea base antes de modificar archivos.
  2. Separar cambios puramente estructurales de cambios funcionales.
  3. Validar cada etapa con pruebas de regresión antes de avanzar a la siguiente.
  4. Mantener procedimiento probado de reversión en caso de fallos.
- **Criterios de Aceptación:**
  - CA-MOD-112: Cada etapa de reorganización se ejecuta y verifica de forma aislada sin romper la aplicación.
  - CA-MOD-113: Existe trazabilidad completa y procedimiento de reversión validado.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK06] Implementar el seguimiento preventivo de las cuotas y la disponibilidad de almacenamiento en Google Drive
- **Dictamen:** NO CUMPLE; se conserva [ ] histórica en completadas.md.
- **Criterios:** CA-F8-010 NO CUMPLE; CA-F8-011 NO CUMPLE; CA-F8-012 NO CUMPLE.
- **Hallazgos:** AUD-NG-301 métricas de cuota no confiables/fail-open; AUD-NG-302 ausencia de supervisión periódica e histórico; AUD-NG-303 umbrales codificados y sin alertas/eventos persistentes; AUD-NG-304 finalización reanudable puede devolver success sin archivo final y eliminar versión anterior; AUD-NG-305 temporales/partes huérfanas; AUD-NG-306 endpoint público de métricas.
- **Tareas derivadas:** TASK-656 cuota autoritativa; TASK-657 trigger/histórico/tendencia; TASK-658 umbrales configurables/alertas/eventos; TASK-659 carga y entrega transaccionales; TASK-660 inventario y limpieza segura de temporales.
- **Ampliación:** TASK-636 (F8-Task01) debe restringir getDriveStorageQuotaMetricsReport a administradores; no duplicar tarea de seguridad.
- **Evidencia:** completadas.md línea 4888 [ ]; task-service Code.gs SHA 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe; student.js e2888cea60322e49a40b89adadb8010489605dcc; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; ChangesLogs.txt 5b5cff1926b73a05d1b92087a7bf4b2db75326ff.
- **Pendientes.md:** blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee, 1.786.011 caracteres, 20.224 líneas, 0 U+FFFD; máximo TASK-636; no contiene F8-Task06 ni TASK-656..660. El blob actual sigue en el árbol de la rama y no se modificó.
- **Limitaciones:** no se encontró appsscript.json ni fuente AUDITORIA_FASE_8_AULA_VIRTUAL_APRENDIZAJE.md; no se puede verificar configuración externa de triggers/Drive Advanced Service. No se ejecutaron Apps Script, Drive real, alertas, cargas, Node, navegador ni E2E.
- **Siguiente tarea exacta:** F8-Task07, arquitectura de dashboards dinámicos para roles configurables; CA-AD-101/102/103. El informe individual no se encontró en el árbol y deberá buscarse de nuevo al iniciar.

- **ID Anterior:** `[TAREA-F8-MANT-01]`
- **Origen del Hallazgo:** `AUDITORIA_FASE_8_AULA_VIRTUAL_APRENDIZAJE.md` / Tarea F8-MANT-01 (P1 · Supervisión de Almacenamiento Drive)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Mantenimiento preventivo y observabilidad)
- **Archivos Involucrados:**
  - `backend/task-service/Code.gs`
  - Componentes de administración, configuración y supervisión
- **Dependencias Expuestas:** Carga de archivos, almacenamiento de materiales, entregas estudiantiles y servicios de supervisión
- **Descripción del Alcance:**
  Verificar periódicamente las cuotas de almacenamiento de Google Drive utilizadas por el aula virtual para materiales, entregas y versiones, detectando riesgos de capacidad antes de que impidan la entrega de trabajos o publicación de contenidos.

  Requisitos Funcionales:
  1. Identificar las ubicaciones y carpetas de Google Drive utilizadas por el servicio para materiales, tareas, entregas y versiones.
  2. Implementar un mecanismo de supervisión periódica que consulte capacidad total, espacio utilizado, espacio disponible y tendencia.
  3. Establecer umbrales configurables de advertencia (e.g. 80%, 90%, 95%) y generar alertas administrativas.
  4. En cargas fragmentadas o fallos por cuota, no confirmar entregas cuyos archivos no se hayan almacenado correctamente.
  5. Evitar archivos huérganos y mostrar mensajes explicativos sin eliminar archivos académicos válidos automáticamente.
  6. Registrar eventos de supervisión distinguiendo entre estado normal, advertencia, riesgo elevado y error confirmado.
- **Criterios de Aceptación:**
  - CA-F8-010: Se identifican y monitorean las ubicaciones de almacenamiento utilizadas por el aula virtual.
  - CA-F8-011: La simulación de cuota cercana al límite genera alertas preventivas para administradores.
  - CA-F8-012: Las cargas fallidas por espacio no se confirman como entregas registradas exitosamente.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK07] / TAREA-AD-01 — Arquitectura de dashboards dinámicos (C1.267)
- **Dictamen:** NO CUMPLE; se conserva la marca histórica [ ] en completadas.md.
- **Criterios:** CA-AD-101 NO CUMPLE; CA-AD-102 NO CUMPLE; CA-AD-103 NO CUMPLE.
- **Hallazgos reconciliados:** AUD-NG-191 confirmado (mapa fijo, fallback de Profesor y tarjetas sin navegación); AUD-NG-225 confirmado (endpoints de roles sin UI integrada y dashboard no consume responsabilidades/asignaciones); AUD-NG-221 confirmado como dependencia (matriz solo rol+acción); AUD-NG-003/TASK-636 ampliado (token no propagado a consulta del dashboard).
- **Tareas derivadas/ampliadas:** TASK-488 composición dinámica y navegación autorizada; TASK-505 consola administrativa/ciclo de vida y asignaciones; TASK-501 permisos por módulo/ámbito; TASK-636 token e identidad verificada. No se crean IDs duplicados.
- **Evidencia:** completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676 líneas 4915–4943; dynamic-dashboard.html 765a45e5666c24c430e841cb70c3d71d03cf9074; ui-common.js 986938b8a311a41ed4cb3d135b66b6aaea4bed67; USER Code.gs 12079dd410aa6d8afbce55a4bc62a79dea605f9f; config.js 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; suite 0495e1d526a872c33310935a003a83d924d34683.
- **Pendientes.md:** lectura convencional 0 caracteres; blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro (1.786.011 caracteres, 20.224 líneas, 0 U+FFFD); tareas TASK-488/501/505/636 ya existen; no se modificó.
- **Pruebas:** inspección manual y contraste de rutas, funciones, autenticación, matriz, catálogo y tareas relacionadas. No ejecutados Node, Apps Script, HTTP, navegador, hojas productivas ni E2E.
- **Código fuente:** sin modificaciones; rama base intacta.
- **Siguiente tarea exacta:** F8-Task08 — catálogo central de responsabilidades, capacidades y módulos.
- **Próxima acción:** verificar existencia de informe F8-Task08; si falta, auditar directamente la persistencia y consumo del catálogo central, validación de módulos/capacidades y coherencia entre configuración, roles y servicios.

- **ID Anterior:** `[TAREA-AD-01]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-01 (P1 · Arquitectura de Dashboards)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Arquitectura base de interfaz adaptable)
- **Archivos Involucrados:**
  - `app/html/dashboards/dynamic-dashboard.html`
  - `js/ui-common.js`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Autenticación, asignación de roles, contratos de integración y RBAC
- **Descripción del Alcance:**
  Permitir incorporar nuevos roles institucionales y asignarles funciones dinámicas adaptadas a sus responsabilidades, permisos y ámbito académico asignado sin desarrollar páginas HTML independientes para cada cargo.

  Requisitos Funcionales:
  1. Crear una interfaz HTML dedicada a dashboards dinámicos separada de páginas estáticas.
  2. Implementar una estructura reutilizable que construya la interfaz según la configuración del rol y permisos efectivos.
  3. Permitir configurar nuevos roles desde herramientas administrativas asignando nombre, descripción, área, capacidades y ámbitos.
  4. Soportar múltiples roles o responsabilidades simultáneas por usuario y ámbitos variables por asignación individual.
  5. Permitir desactivar roles conservando el historial institucional.
  6. Definir comportamiento controlado para roles sin módulos asignados o incompletos sin depender de nombres de roles en código.
- **Criterios de Aceptación:**
  - CA-AD-101: Se puede crear un rol nuevo desde la interfaz administrativa autorizada.
  - CA-AD-102: El dashboard presenta únicamente los módulos correspondientes a la configuración efectiva del usuario.
  - CA-AD-103: Los roles desconocidos o sin permisos no obtienen acceso por defecto.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK08] / TAREA-AD-02 — Catálogo central de responsabilidades, capacidades y módulos (C1.268)
- **Dictamen:** NO CUMPLE; se conserva [ ] histórica en completadas.md.
- **Criterios:** CA-AD-104 NO CUMPLE; CA-AD-105 NO CUMPLE; CA-AD-106 NO CUMPLE.
- **Hallazgos:** AUD-NG-307 catálogos duplicados estáticos; AUD-NG-308 moduleId huérfanos y contratos incompletos/sin validación; AUD-NG-309 ausencia de relación persistente rol-responsabilidad-capacidad-módulo-ámbito y multirol que solo refleja payload; AUD-NG-310 trazabilidad incompleta; AUD-NG-311 fallback de defaults activos cuando no hay responsabilidades activas.
- **Tareas derivadas:** TASK-661 catálogo único persistente; TASK-662 integridad referencial/contratos; TASK-663 relaciones muchos-a-muchos y permisos/ámbitos independientes; TASK-664 auditoría completa; TASK-665 regresión funcional.
- **Dependencias existentes:** TASK-488, TASK-501, TASK-505 y TASK-636; se conservan sin duplicar.
- **Evidencia:** completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676 líneas 4945–4966; config.js 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc; USER Code.gs 12079dd410aa6d8afbce55a4bc62a79dea605f9f; DEVELOPER Code.gs 8aa4bac67cfe5c8c54da51a0784a56fef633e412; modular-dashboard-suite.js 0495e1d526a872c33310935a003a83d924d34683.
- **Pendientes.md:** blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado íntegro (1.786.011 caracteres, 20.224 líneas, 0 U+FFFD); TASK-488/501/505/636 existentes; TASK-661..665 no existentes; no se modificó.
- **Pruebas:** inspección manual de código, contratos, asignaciones, trazabilidad y pruebas; no ejecutados Node, Apps Script, HTTP, navegador, Sheets productivo ni E2E.
- **Código fuente:** sin modificaciones; rama base intacta.
- **Siguiente tarea exacta:** F8-Task09 — gestión del ámbito de actuación de los roles.
- **Próxima acción:** verificar informe F8-Task09; si falta, auditar USER Code.gs, ACADEMIC Code.gs, ui-common.js y las asignaciones para ámbitos por responsabilidad, jerarquías académicas, vigencia, aislamiento en lectura/escritura y denegación por defecto.

- **ID Anterior:** `[TAREA-AD-02]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-02 (P1 · Catálogo de Responsabilidades)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Catálogo de capacidades reutilizables)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `js/config.js`
- **Dependencias Expuestas:** Permisos RBAC, módulos institucionales, control de acceso
- **Descripción del Alcance:**
  Construir roles a partir de responsabilidades reutilizables compuestas por capacidades granulares (Consultar, Crear, Editar, Eliminar, Aprobar, Asignar, Exportar, Administrar).

  Requisitos Funcionales:
  1. Definir un catálogo central de módulos y capacidades representando las funciones reales disponibles.
  2. Agrupar capacidades en responsabilidades institucionales (Coordinación, Planificación, Gestión de Docentes, Supervisión, Horarios, etc.).
  3. Asignar responsabilidades a roles y roles a usuarios especificando ámbito de actuación.
  4. Diferenciar operaciones explícitas (Consultar, Crear, Editar, Eliminar, Aprobar, Asignar, Exportar, Administrar).
  5. Registrar auditoría de creación y modificación de roles y mantener referencias históricas al desactivar responsabilidades.
- **Criterios de Aceptación:**
  - CA-AD-104: Una misma capacidad se reutiliza en diferentes roles con permisos y ámbitos independientes.
  - CA-AD-105: Retirar permisos de una responsabilidad no elimina funciones compartidas por otros roles.
  - CA-AD-106: Las asignaciones de roles y responsabilidades registran trazabilidad completa.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK09] / TAREA-AD-03 — Gestión del ámbito de actuación de los roles (C1.269)
- **Dictamen:** NO CUMPLE; se conserva [ ] histórica en completadas.md.
- **Criterios:** CA-AD-107 NO CUMPLE; CA-AD-108 NO CUMPLE.
- **Hallazgos:** AUD-NG-312 enforcement backend opcional/fail-open; AUD-NG-313 esquema de asignaciones inconsistente y colisiones userId+scopeType; AUD-NG-314 ausencia de resolución por rol, vigencia y jerarquía; AUD-NG-315 filtro frontend permite registros sin atributo de ámbito.
- **Tareas nuevas:** TASK-666 enforcement contextual backend; TASK-667 esquema/clave de asignaciones; TASK-668 resolución jerárquica y temporal; TASK-669 filtros frontend fail-closed.

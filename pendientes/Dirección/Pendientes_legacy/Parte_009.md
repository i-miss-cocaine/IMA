- **Avance C1.895:** panel de Dirección incorpora gestión curricular de asignaturas, planes versionados, relaciones obligatorias/optativas y ofertas. La interfaz consulta datos institucionales y valida el contrato/revisión antes de habilitar escrituras; renderiza metadatos con nodos seguros y textContent.
- **Pruebas C1.895:** Department Reference Consumers Local Contract run 44707543717 SUCCESS; contrato de payloads/UI, sintaxis del módulo, sintaxis docente y parseo ACADEMIC/ACCOUNTING PASS. No se ejecutó navegador ni E2E productivo.
- **Pendiente:** integrar metadatos en reportes y formularios restantes; revisar panel de planificación que todavía consulta una fuente heredada de ofertas (alcance de la tarea propietaria); implementar edición de asignaturas y validación de ciclos cuando exista contrato de edición; verificar varios grados/programas/idiomas y reconciliar AUD-NG-175/AUD-NG-226 sin duplicar su alcance.

- **Avance C1.896:** el consumidor de analíticas de Secretaría ahora usa el contrato real de getCurricularAnalyticsReport (metrics.promedioConsolidado, evaluadasCount, notasPendientes, alertasAcompanamiento y distribución). Se habilita el permiso de lectura agregada para Secretaría/Secretaria y se renderizan métricas con textContent.
- **Pruebas C1.896:** Academic-Service run 44707854006 SUCCESS; Department Reference Consumers run 44707853980 SUCCESS; UI Accessibility run 44707854078 SUCCESS; node --check js/secretary.js PASS. Department Scope conserva fallo independiente Phase22 por configureSchoolDocumentTemplate ausente.
- **Límite:** el reporte continúa agregado y no filtra por asignatura/área/programa/grado ni se une a relaciones curriculares; no se considera completa la propagación analítica.

- **Avance C1.897:** los contratos ahora prueban planes versionados sin sobrescritura, asignaturas con programa/nivel/grado/idioma/carga/créditos/prerrequisitos, asignaturas bilingües y relaciones válidas entre planes de grados distintos. Se rechaza la relación de asignatura incompatible con el grado del plan.
- **Pruebas C1.897:** Academic-Service runs 44708197991 y 44708336347 SUCCESS; el segundo valida HEAD 45bbfc6 e incluye las suites académicas y regresiones.
- **Pendiente:** filtros curriculares reales en reportes; integración de otros formularios; edición y validación de ciclos de prerrequisitos; E2E con programas/productos educativos reales.
- **Avance C1.898:** el cliente mantiene revisiones aplicadas por tipo de catálogo y descarta respuestas antiguas fuera de orden sin bloquear la actualización independiente de otras categorías. El resultado ya no declara autoridad completa al sincronizar una sola categoría; la declara únicamente cuando áreas, asignaturas y departamentos están sincronizados.
- **Pruebas C1.898:** contrato de carreras cliente (consultas concurrentes SUBJECTS, respuesta ALL antigua, actualización parcial/completa) y `node --check js/config.js` PASS. Academic-Service run 44731176886 y Regional Formatting Contract run 44731001731 SUCCESS.
- **Pendiente:** filtros curriculares en reportes y formularios restantes; edición de asignaturas y validación de ciclos de prerrequisitos; E2E con modelos reales; reconciliar AUD-NG-175/AUD-NG-226 sin duplicar sus tareas propietarias.
- **Avance C1.899:** el reporte curricular acepta filtros por área, asignatura, grado, programa, período, año lectivo y sección. Los filtros curriculares se resuelven mediante el catálogo institucional; los registros legacy sin contexto no se atribuyen a áreas/programas y se excluyen de consultas filtradas.
- **Pruebas C1.899:** contrato backend de filtros y esquema legacy fail-closed PASS; consumidor de Secretaría prueba propagación de filtros y descarta respuestas fuera de orden. Academic-Service run 44732559564 y Department Reference Consumers run 44732705738 SUCCESS.
- **Pendiente:** edición de asignaturas y ciclos de prerrequisitos; completar formularios restantes y pruebas E2E con modelos reales; reconciliar AUD-NG-175/AUD-NG-226 sin duplicar tareas propietarias.
- **Avance C1.900:** se incorpora edición controlada de asignaturas por ID, protegida por identidad verificada, ámbito departamental y ScriptLock. Se preserva el estado histórico; los códigos duplicados, referencias inactivas, prerrequisitos duplicados/inválidos y ciclos se rechazan. Los campos identificadores no pueden cambiar cuando existen relaciones académicas, evitando romper referencias históricas.
- **Compatibilidad heredada:** la edición normaliza columnas opcionales ausentes (carga horaria/créditos) a valores vacíos, sin impedir editar registros creados antes de la ampliación del esquema. Este defecto fue detectado por CI y corregido en 277c8f8.
- **Pruebas C1.900:** Academic-Service single authorization context run 44734267865 SUCCESS (Node 22; parseo Apps Script, contratos curriculares, referencias, ciclos, filtros, SACE y regresiones). Department Reference Consumers Local Contract run 44734267872 SUCCESS (Node 24; UI admin, docentes, admisiones, analítica, sintaxis y regresiones).
- **Correcciones de pruebas:** los contratos incorporados en 02382c4 tenían escapes de regex excesivos; corregidos en 72dc2e7. El contrato detectó un caso real de columnas opcionales ausentes en hojas heredadas; corregido en 277c8f8.
- **Hallazgo externo:** Department Scope Contract run 44734267852 continúa fallando únicamente en Phase 22 por falta de configureSchoolDocumentTemplate; no forma parte de AUD-NG-164 ni fue modificado.
- **Límites pendientes:** integración de formularios curriculares restantes y paneles de planificación heredados (requiere reconciliar ownership); E2E con datos/programas reales hondureños; coordinación AUD-NG-175/AUD-NG-226. No se ejecutó navegador real, Apps Script desplegado ni datos productivos.
- **Pruebas adicionales C1.901:** el contrato de actualización cubre autorización denegada, departamento fuera de ámbito, lock ocupado, prerrequisito inactivo/duplicado y ciclo; Academic-Service run 44734763138 SUCCESS y Department Reference Consumers run 44734763152 SUCCESS.
- **Reconciliación C1.902:** AUD-NG-175 queda completada en código (contrato versionado, sincronización cliente/backend, validación de referencias activas, fallback explícito y protección de respuestas fuera de orden). La relación CatalogoDepartamentos/DepartamentosAcademicos permanece bajo AUD-NG-226; no se duplicó ni se marcó cerrada. TASK-062 conserva la política de versionado/cache.


<!-- ID: AUD-NG-226 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-226] [P1] Integridad referencial y atomicidad en departamentos, cargos y adscripciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-226; auditoría TAREA-F4-P1-07 (C1.82).
- **Severidad/Clasificación:** Alto (P1) - Integridad estructural, persistencia y consistencia de asignaciones.
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; dashboard-recursos-humanos.html; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoDepartamentos, CatalogoCargos, HistorialAdscripciones, DepartamentosAcademicos, Usuarios, manageDepartmentPositions, getUserInstitutionalAffiliations, assignDepartmentHead, generateInstitutionalId, TASK-171, TASK-365, TASK-006, AUD-NG-017, AUD-NG-145, AUD-NG-221, AUD-NG-222, AUD-NG-224.
- **Descripción del Alcance:** Asegurar unicidad de IDs y códigos, validación de jefaturas/usuarios/departamentos/cargos existentes y activos, y consistencia entre catálogos administrativos y académicos mediante una relación explícita o separación documentada. Rediseñar ASSIGN_USER para validar todo antes de cerrar la adscripción vigente y ejecutar cierre/alta bajo un mecanismo de concurrencia que impida estados parciales o múltiples adscripciones activas. Incorporar operaciones controladas de edición/desactivación conservando historial y consultas paginadas. Conectar la administración con la consola HR autenticada.
- **Criterios de Aceptación:** No se aceptan IDs duplicados ni referencias a entidades inexistentes/inactivas; IDs del cliente se validan; la generación no usa timestamps como sustituto de unicidad; fallos dejan activa la adscripción anterior; concurrencia no crea más de una activa; consultas aplican permisos/ámbito/paginación; la relación de catálogos se define; consola HR usa datos de catálogo; pruebas cubren FK, duplicados, cuenta inactiva, falla de generación, concurrencia y recuperación. TASK-171 conserva prevención de ciclos y TASK-365 el organigrama visual.
- **Estado:** [ ] Pendiente

---
- **Dependencia resuelta C1.903:** TASK-171 implementa y prueba la prevención de ciclos de jerarquía departamental y consulta iterativa; el resto de AUD-NG-226 permanece pendiente (integridad de cargos/usuarios/adscripciones, atomicidad, concurrencia y consola HR).



<!-- ID: F8-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [F8-TASK10] / TAREA-AD-04 — Dashboard de coordinador académico (C1.270)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Dictamen:** NO CUMPLE; se conserva [ ] histórica en completadas.md.
- **Criterios:** CA-AD-109 NO CUMPLE; CA-AD-110 NO CUMPLE; CA-AD-111 NO CUMPLE (trazabilidad parcial).
- **Hallazgos:** AUD-NG-316 overview global sin filtro de ámbito; AUD-NG-317 métricas placeholder y módulos/filtros incompletos; AUD-NG-318 modelo de coordinación basado en areaId sin dimensiones tipadas para nivel/departamento/carrera; AUD-NG-319 trazabilidad parcial y revisión no integrada al dashboard.
- **Tarea nueva:** TASK-670 completar dashboard de coordinación con datos reales, filtros, módulos y flujo de revisión.
- **Tareas existentes ampliadas:** TASK-488, TASK-505, TASK-501, TASK-636, TASK-663, TASK-664, TASK-665, TASK-666, TASK-667 y TASK-668. No se duplican RBAC, tokens, relaciones, vigencia, trazabilidad ni pruebas.
- **Evidencia:** completadas.md f57f1aef832e81e44fc4f7ec36a852d50e464676 líneas 4995–5017; dashboard-coordinacion.html 08de8e4eb150ee9f6aad536ca08e8f76f2e0e896; secretary.js 08a81266957b4c18cc25f8ba6749eac30a8f2c2c; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; ACADEMIC Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5.
- **Pendientes.md:** blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee recuperado: 1.786.011 caracteres, 20.224 líneas, 0 U+FFFD, 515 IDs únicos hasta TASK-636. No contiene TASK-670 ni F8-Task10. Se conserva sin cambios.
- **Pruebas:** inspección manual de UI, controlador, RBAC, dispatcher, overview, asignaciones, revisión e historial; no ejecutados Node, Apps Script, HTTP, navegador, hojas productivas, pruebas dinámicas de permisos ni E2E.
- **Código fuente:** sin modificaciones; rama base intacta.
- **Siguiente tarea exacta:** F8-Task11 — integrar dashboards dinámicos con los módulos y servicios existentes.
- **Próxima acción:** verificar si existe AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK11.md; si falta, auditar js/api.js, js/config.js y los servicios USER/ACADEMIC/TASK/EXAM/ACCOUNTING contra CA-AD-112/113.

- **ID Anterior:** `[TAREA-AD-04]`
- **Origen del Hallazgo:** Anexo de Tareas: Dashboards dinámicos / Tarea AD-04 (P1 · Referencia Coordinación)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Caso de referencia funcional)
- **Archivos Involucrados:**
  - `dashboard-coordinacion.html`
  - `js/secretary.js` / `js/teacher.js`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Asignaciones docentes, jornalizaciones, sílabos, eventos, horarios y reportes
- **Descripción del Alcance:**
  Construir el dashboard de coordinación académica como primer caso de referencia completo para verificar roles con múltiples responsabilidades, herramientas compartidas y ámbitos variables.

  Requisitos Funcionales:
  1. Panel de resumen académico con indicadores reales de docentes coordinados, jornalizaciones, sílabos, eventos y tareas pendientes.
  2. Supervisión de docentes, cargas académicas y detección de asignaturas sin docente asignado.
  3. Supervisión, observaciones, solicitudes de corrección, aprobación y rechazo de jornalizaciones y sílabos reutilizando flujos existentes.
  4. Supervisión de documentación académica, calendario de eventos, revisión de horarios y generación de reportes de cumplimiento.
- **Criterios de Aceptación:**
  - CA-AD-109: El dashboard se adapta dinámicamente a las responsabilidades y ámbitos configurados para el coordinador.
  - CA-AD-110: Es posible crear coordinadores por nivel, departamento o carrera sin duplicar código.
  - CA-AD-111: Todas las aprobaciones y revisiones conservan trazabilidad institucional.
- **Estado:** Pendiente

---

<!-- ID: F10-TASK11 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [F10-TASK11] Completar la delegación de responsabilidades para asistentes administrativos y académicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea F10-Task03 (P1) y Tarea 10.10
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Delegación de funciones, roles y auditoría de asistentes)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** AsignacionesAmbitosRoles, log de eventos de auditoría
- **Descripción del Alcance:**
  Consolidar el modelo de delegación para asistentes administrativos y académicos, definiendo responsabilidades granulares por cargo (Dirección, Secretaría, Coordinación) con registro de doble identidad (ejecutor y titular delegado) y posibilidad de revocar delegaciones sin alterar historial.
- **Criterios de Aceptación:**
  - Las operaciones de los asistentes identifican al autor real y al titular delegado, bloqueando autorizaciones restringidas.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 509-523; clave F10-Task16; asignación única: Dirección -->

---

<!-- ID: F11-TASK10 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [F11-TASK10] Formalizar el flujo de entrega, observaciones y aprobación de planes docentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Implementar el flujo de entrega, observaciones y aprobación de documentación docente
- **Hallazgo de origen:** sección 3.C.2; la revisión es básica y carece de estados con solicitudes de corrección.
- **Severidad:** Alta. **Objetivo:** hacer trazable el ciclo de revisión y subsanación de documentos docentes.
- **Acción ejecutable:** definir estados de borrador, enviado, en revisión, requiere corrección, reenviado y aprobado; registrar observaciones, responsable, plazos y versiones.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `PlanificacionesPedagogicas`, flujo de revisión documental.
- **Dependencias/riesgos:** F11-Task09, roles de docente/coordinación y versionado; riesgo de aprobar una versión distinta de la revisada.
- **Alcance:** estados y solicitudes de corrección de planes; no duplicar el repositorio documental.
- **Criterios de aceptación:** cada transición valida rol y estado previo; una corrección conserva observación y versión; aprobación identifica exactamente la versión aprobada; el historial no se sobrescribe.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe identifica revisión básica sin flujo de corrección.

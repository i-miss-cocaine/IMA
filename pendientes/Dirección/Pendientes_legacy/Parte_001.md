# Backlog consolidado — Dirección

**Estado operativo del Plan Maestro (ciclo 3):** los estados vigentes son los consignados en cada tarea. Las tareas solo podrán cambiar de estado tras su implementación y verificación conforme al Plan Maestro; la evidencia histórica se conserva.

**Fuentes integradas:** informes de auditoría de `AUDITORIAS/`, `Pendientes.md`, `completadas.md` y los archivos departamentales preexistentes. Los registros con el mismo identificador se reúnen en una sola tarea.

**Integridad:** se conservan los requisitos originales sin resumen ni paráfrasis. Se eliminan líneas exactamente repetidas tras normalizar espacios/capitalización. Los títulos alternativos se conservan como referencia. Las fuentes originales se mantienen sin alteración para trazabilidad.

---

<!-- ID: F16-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->

> **Ciclo 3:** requisito transversal `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` aplicable a cada tarea de este backlog. Los estados vigentes se actualizan conforme a la implementación y verificación; la evidencia histórica se conserva.
### [x] [F16-TASK01] Implementar el catálogo de roles internos organizativos y asignación de responsabilidades
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Gobernanza institucional y separación estricta de permisos vs responsabilidades)
- **Componentes Afectados:** `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs`, `dashboard-recursos-humanos.html`, hoja `CatalogoRolesInternos`.
- **Descripción:** Crear la entidad `CatalogoRolesInternos` que permita parametrizar responsabilidades organizativas (Coordinador de Área, Encargado de Laboratorio, Jefe de Nivel, Orientador) con nombre, departamento, vigencia y suplentes, sin conceder permisos de acceso administrativo por defecto.
- **Criterios de Aceptación:** Se pueden crear roles internos desde el dashboard; el rol se asigna a empleados existentes con fechas de vigencia; un empleado puede tener múltiples responsabilidades; revocar un rol interno no borra el historial y no altera los permisos del rol de acceso en la plataforma.
- **Hallazgo de origen:** C.2, F.1, G.1, tabla E/F16-03, backlog H.1 y continuidad J.
- **Severidad:** Crítica. **Objetivo:** formalizar responsabilidades organizativas sin confundirlas con privilegios RBAC.
- **Acción ejecutable:** crear `CatalogoRolesInternos` con nombre, descripción, departamento, vigencia, suplencias y estado; habilitar alta/edición/asignación desde RR. HH.; permitir varias responsabilidades por empleado y revocación con historial; impedir que asignar un rol funcional otorgue permisos administrativos.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `backend/accounting-service/Code.gs`, `dashboard-recursos-humanos.html`, `AsignacionesAmbitosRoles`, nueva hoja `CatalogoRolesInternos`.
- **Dependencias/riesgos:** identidad de empleados, catálogo de departamentos/cargos, fechas de vigencia y autorización; riesgo de elevación accidental de privilegios o asignaciones huérfanas.
- **Alcance:** catálogo y ciclo de vida de responsabilidades internas; no sustituir `ROLE_PERMISSIONS` ni la matriz ABAC.
- **Criterios de aceptación:** roles configurables desde UI; asignaciones a empleados existentes con inicio/fin; responsabilidades múltiples; revocación conserva historial; ninguna asignación funcional cambia privilegios RBAC.
- **Prioridad:** P0. **Estado:** Completada como trazabilidad de origen de PM-00A/TASK-004; no constituye una implementación independiente.
- **Reconciliación:** C1.82 vincula esta causa con AUD-NG-225/TASK-505; TASK-004 figura históricamente completada, pero su prueba solo comprobó presencia de símbolos. Mantener F16-Task01 como trazabilidad de origen y ampliar/verificar TASK-505; no implementar en paralelo.
- **Evidencia de cierre:** GitHub Actions run 45389871296 SUCCESS; suite completa 70/70 pruebas Node.js PASS, ocho node --check PASS y git diff --check PASS. El runner aislado ejecutó el código fuente de la rama; el checkout en máquina local no pudo obtenerse por DNS y no se presenta como PASS local. Cierre de código aprobado en C3.015; integración real USER Apps Script/Sheets Pendiente beta.

---


**Seguimiento C3.015:** F16-TASK01 queda cerrada como origen trazable de PM-00A/TASK-004; no se duplica la implementación. El catálogo, el ciclo de asignación y el panel de RR. HH. se verificaron con suite conductual y CI. La integración USER Apps Script/Sheets queda Pendiente beta.


<!-- ID: TASK-505 | Fuente original recuperada: Auditoría/legacy/Pendientes.md, TAREA-F4-P1-07; hallazgo AUD-NG-225 -->
### [TASK-505] [TAREA-F4-P1-07] [P1] Cerrar la integridad y el ciclo de vida de roles internos y asignaciones institucionales
- **Origen del Hallazgo:** AUD-NG-225.
- **Severidad/Clasificación:** Alto (P1).
- **Archivos Involucrados:** backend/user-service/Code.gs; dashboard-recursos-humanos.html; js/ui-common.js; tests/regression/academic-grading-suite.js.
- **Dependencias Expuestas:** CatalogoRolesInternos, AsignacionesAmbitosRoles, assignRoleScope, getUserScopeConfig, getInternalRoleAssignments, getUserDynamicDashboardConfig, ROLE_PERMISSIONS, MatrizPermisosRoles.
- **Descripción del Alcance:** Completar el vínculo entre catálogo y asignaciones, la unicidad y actualización no destructiva, la validación temporal de vigencias/suplencias y la consulta histórica. Implementar la consola de gestión de responsabilidades en RRHH y conectar sus operaciones al backend autenticado. Corregir el origen del rol que consume el dashboard dinámico y conectar las tarjetas a destinos reales, sin convertir responsabilidades organizativas en permisos globales.
- **Criterios de Aceptación:** Se cumplen los criterios de AUD-NG-225; roles internos gestionados/asignados desde UI; fechas futuras/vencidas correctas; historial preservado; suite comprueba comportamiento y no solo presencia de funciones.
- **Estado:** [ ] En ejecución (seleccionada en C3.015; sin criterios cerrados aún)
- **Seguimiento C3.015:** bloque original recuperado íntegro. La implementación previa de TASK-004 se reutiliza; esta tarea se limita a cerrar los criterios restantes de AUD-NG-225 sin duplicar ni degradar la funcionalidad ya verificada.

<!-- ID: F17-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK01] Dinamizar el salario base desde los contratos laborales vigentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Integridad financiera y cálculo salarial exacto)
- **Componentes Afectados:** `backend/accounting-service/Code.gs` (`calculatePayrollPeriod`), `ContratosLaborales`.
- **Problema:** `calculatePayrollPeriod` utiliza una constante hardcodeada `const salarioBase = 22000;`, provocando que todos los colaboradores reciban el mismo salario en la nómina calculada.
- **Solución Propuesta:** Consultar la hoja `ContratosLaborales` filtrando por `expedienteId` y estado `active`/`Vigente` para tomar el `salarioBase` individual estipulado en el contrato laboral del empleado.
- **Criterios de Aceptación:** Cada empleado es procesado con su salario contractual real; si no tiene contrato vigente, se registra una advertencia y se excluye de la generación.
- **Hallazgo de origen:** secciones B.1, E.1, F.1 y G (P0); subcapacidad F17-01 de D.
- **Severidad:** Crítica. **Objetivo:** calcular cada planilla con las condiciones salariales contractuales reales de cada empleado.
- **Acción ejecutable:** consultar contratos vigentes por expediente y período; calcular proporcionalmente los intervalos cuando existan cambios de salario, ingresos o salidas dentro del mes; bloquear empleados sin contrato vigente y generar incidencias; resolver contratos sucesivos no superpuestos sin excluir erróneamente al empleado.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `calculatePayrollPeriod`, `ContratosLaborales`, `ExpedientesLaborales`, `PlanillasNomenclatura`, `IncidenciasNomina`.
- **Dependencias/riesgos:** vigencia contractual, jornada, períodos de pago, historial de salarios y cálculo proporcional; riesgo de pagar salarios arbitrarios o excluir empleados válidos.
- **Alcance:** salario base ordinario de planilla; no modificar contratos ni recalcular períodos cerrados sin un proceso de rectificación.
- **Criterios de aceptación:** salario obtenido del contrato vigente para cada intervalo; prorrateo correcto ante altas, bajas y cambios contractuales; ausencia/solapamiento de contrato genera incidencia y no salario de respaldo; resultados reproducibles y auditables.
- **Prioridad:** P0. **Estado:** Pendiente (reapertura/ampliación).
- **Reconciliación:** TASK-007/F17-Task01 fue declarada completada el 2026-11-02, pero AUD-NG-019 identifica que contratos sucesivos no superpuestos dentro de un mismo período todavía excluyen al empleado. Ampliar TASK-007 con AUD-NG-019; no duplicar la implementación dinámica ya realizada.
- **Evidencia de cierre:** pendiente para AUD-NG-019; la implementación histórica de TASK-007 no acredita el requisito ampliado.

---

<!-- ID: F17-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK02] Integrar novedades de asistencia, horas extras aprobadas y permisos sin goce en el cálculo de nómina
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Crítica (Remuneración justa y cumplimiento de jornada)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `AprobacionHorasExtras`, `DeduccionesAsistencia`.
- **Problema:** Las horas extras aprobadas en `AprobacionHorasExtras` y las ausencias/tardanzas en `DeduccionesAsistencia` no impactan automáticamente el total devengado ni deducido de la planilla del mes.
- **Solución Propuesta:** Sumarizar las horas extras aprobadas para el período e incorporarlas en `horasExtras` y `montoHorasExtras` aplicando los recargos legales del Art. 330 del Código del Trabajo (25% diurna, 50% nocturna). Deducir los días de permisos sin goce de sueldo en proporción a la jornada.
- **Hallazgo de origen:** secciones B.3, B.4, C (Art. 330), E.2, F.2 escenarios B/C y G (P0); subcapacidades F17-08, F17-09 y F17-10 de D.
- **Severidad:** Crítica. **Objetivo:** reflejar en la planilla todas las novedades laborales aprobadas y aplicables al período.
- **Acción ejecutable:** incorporar horas extras aprobadas, tardanzas/ausencias y permisos sin goce; aplicar recargos diferenciados según tipo de jornada (incluida la distinción 25%, 50% y 75% descrita en C); aplicar el tratamiento remunerativo/subsidio correcto a incapacidades médicas aceptadas por IHSS; mantener marca de procesamiento e idempotencia asociada al planillaId.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `calculatePayrollPeriod`, `calculateOvertime`, `reviewOvertimeRequest`, `AprobacionHorasExtras`, `DeduccionesAsistencia`, `SolicitudesVacaciones`, `IncapacidadesMedicas`, `PlanillasNomenclatura`.
- **Dependencias/riesgos:** jornada y tarifa ordinaria, calendario, estados de aprobación, incapacidad IHSS, deducciones y recálculo; riesgo de pagos omitidos, descuentos indebidos o novedades consumidas sin importe.
- **Alcance:** novedades ordinarias del período; la amortización mensual de préstamos permanece en F17-Task06 y no debe duplicarse aquí.
- **Criterios de aceptación:** solo novedades aprobadas/vigentes se procesan; cada novedad se aplica una vez; horas extras usan recargo legal según categoría; permisos sin goce se prorratean; incapacidad aprobada no se trata como ausencia injustificada y registra importe/subsidio; se conserva trazabilidad del planillaId.
- **Prioridad:** P0. **Estado:** Pendiente (reapertura/ampliación).
- **Reconciliación:** TASK-008/F17-Task02 fue declarada completada el 2026-11-02. AUD-NG-020 detecta que incapacidades aprobadas pueden marcarse procesadas sin cálculo de subsidio ni tratamiento remunerativo. Además, el informe C distingue recargos 25/50/75 mientras el registro de TASK-008 describe un factor estándar 1.25. Ampliar TASK-008 con AUD-NG-020 y cerrar la discrepancia de recargos; no duplicar la integración inicial.
- **Evidencia de cierre:** pendiente para AUD-NG-020 y la cobertura completa de recargos/incapacidades.

---

<!-- ID: F25-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_25_INTEGRACIONES_EXTERNAS.md -->
### [ ] [F25-TASK03] Detectar duplicados avanzados y validar integridad referencial antes de importar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Hallazgo de origen:** F25-004, sección F y G.3.
- **Severidad:** Crítica. **Objetivo:** evitar duplicados de personas y relaciones huérfanas en importaciones masivas.
- **Acción ejecutable:** ampliar `importDataWithColumnMapping` con búsqueda previa de DNI, correo y claves naturales según entidad; clasificar coincidencias exactas/posibles; validar referencias a grado, sección, departamento y expediente; ofrecer política explícita rechazar/actualizar/vincular.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `importDataWithColumnMapping`, `validateImportPreview`, catálogos maestros y hojas destino.
- **Dependencias/riesgos:** F25-Task02, identificadores canónicos y políticas de merge; riesgo de fusionar personas distintas o duplicar expedientes.
- **Alcance:** detección y decisión previa; no fusionar registros automáticamente solo por nombre.
- **Criterios de aceptación:** DNI/correo normalizados y comparados; duplicados se muestran antes de escribir; referencias foráneas existen/están activas; política de conflicto seleccionada y auditada; importación repetida es idempotente; errores no dejan escritura parcial.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Implementación:** comparación normalizada de DNI/correo y claves naturales; coincidencias exactas/posibles; revisión manual de nombres; referencias de grado/sección, departamento y expediente; políticas RECHAZAR/ACTUALIZAR/VINCULAR con vínculo solo cuando el ID canónico coincide; auditoría de política; unicidad revalidada dentro de LockService en USER/ACADEMIC/ACCOUNTING.
- **Evidencia de cierre:** Accounting Import Preflight Contract PASS (run 44010695701); USER migration writer/identity contract PASS (run 44010128015); academic/accounting migration writer contracts PASS (runs 44009939154 y 44009952334); USER/ACADEMIC snapshot y referencias PASS (run 44010452335); UI Accessibility PASS (run 44010601192). BETA-FUNC-114 pendiente para validación desplegada.

---

<!-- ID: F26-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_26_CONFIGURACION_INSTITUCIONAL_PERSONALIZACION.md -->
### [ ] [F26-TASK01] Implementar motor central de precedencia y configuración jerárquica
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Hallazgo de origen:** F26-002 y F26-010; secciones C.2/C.9, F.1 y G.1.
- **Severidad:** Alta / P0. **Objetivo:** resolver configuraciones de manera determinista respetando la precedencia Global → Institucional → Departamental → Personal.

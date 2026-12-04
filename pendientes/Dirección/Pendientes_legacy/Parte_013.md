- **Severidad/Clasificación:** Alta (Calidad en la contratación, control de requisitos legales y onboarding estructurado)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `dashboard-recursos-humanos.html`
  - `ExpedientesLaborales`
  - `ContratosLaborales`
  - `uploadEmployeeDocument`
  - Nueva entidad lógica `ChecklistIncorporacion`
- **Dependencias Expuestas:** `ExpedientesLaborales`, `ContratosLaborales`, `CandidatosVacantes`, Google Drive
- **Descripción del Alcance:**
  La creación de un expediente permite registrar a un empleado, pero no existe un proceso estructurado que controle las tareas y requisitos necesarios para completar su incorporación (onboarding). Actualmente no hay una lista formal que permita verificar si se firmó el contrato, se cotejaron títulos, se entregaron antecedentes, se realizó la inducción y se completaron las asignaciones de herramientas y cuentas.
  Requerimientos Funcionales Detallados:
  1. Plantillas de incorporación configurables:
     - Diseñar plantillas diferenciadas según el cargo, departamento, tipo de contrato (docente vs administrativo) y políticas institucionales.
     - Tareas parametrizables: firma de contrato laboral, recepción y validación de DNI/RTN, cotejo presencial de títulos académicos, antecedentes penales/policiales, carnet IHSS, examen médico de ingreso, asignación de cargo y departamento, asignación de área académica, horario laboral asignado, creación de correo institucional, entrega de equipo de cómputo, inducción institucional y aceptación firmada de políticas de privacidad y financieras.
     - Clasificar cada tarea como obligatoria u opcional, estableciendo responsables y fechas límite de cumplimiento.
  2. Seguimiento y ejecución del proceso:
     - Generar automáticamente el checklist individual al crear un empleado o formalizar una contratación.
     - Permitir registrar fecha de finalización, responsable que validó la tarea y adjuntar documentos probatorios a Google Drive.
     - Estados de tarea: `Pendiente`, `EnRevision`, `Completada`, `Rechazada`, `Exenta` (exigiendo motivo obligatorio de al menos 10 caracteres si es exenta o rechazada).
     - Mostrar porcentaje de avance del proceso en el dashboard de Recursos Humanos.
     - Permitir que el empleado consulte y cargue documentos desde su portal de autoservicio (`getEmployeeSelfServicePortal`), mientras que RRHH valida y aprueba.
  3. Estados del ciclo de incorporación:
     - Transiciones: `ExpedienteCreado` -> `IncorporacionPendiente` -> `IncorporacionEnRevision` -> `IncorporacionCompletada` -> `Activo`.
     - La activación plena del empleado debe depender del cumplimiento estricto de las tareas obligatorias configuradas.
     - Reutilizar la información existente si el empleado proviene de la selección en `CandidatosVacantes` sin duplicar registros.
- **Criterios de Aceptación:**
  - Se pueden crear y editar plantillas de onboarding desde el dashboard de Recursos Humanos.
  - El sistema crea la lista de tareas individualizada al iniciar la incorporación de un empleado.
  - Cada tarea registra estado, responsable, fecha de validación y archivo adjunto en Drive.
  - La falta de cumplimiento de tareas obligatorias impide el cambio a estado laboral `Activo`.
  - Las tareas opcionales no bloquean la activación del empleado.
  - Una tarea rechazada permite al colaborador corregir y volver a cargar la evidencia.
  - La formalización de un candidato seleccionado reutiliza sus datos sin crear expedientes duplicados.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7127-7169; clave TASK-170; asignación única: Dirección -->

---

<!-- ID: TASK-170 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-170] Incorporar proyección de vacaciones futuras y mejorar la gestión de permisos por horas y fracciones de jornada
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección C (C.3), Sección F y Sección H (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Experiencia de usuario, planificación del descanso y cumplimiento del Código del Trabajo)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `calculateVacationBalances`
  - `submitLeaveVacationRequest`
  - `reviewVacationRequest`
  - `SolicitudesVacaciones`
  - `IncapacidadesMedicas`
  - `HorariosLaborales`
  - `dashboard-recursos-humanos.html`
- **Dependencias Expuestas:** `SolicitudesVacaciones`, `calculateVacationBalances`, `HorariosLaborales`, Portal de Autoservicio
- **Descripción del Alcance:**
  El cálculo actual de vacaciones en `calculateVacationBalances` aplica la escala legal hondureña del Artículo 348 (10, 12, 15 y 20 días según antigüedad). Sin embargo, la auditoría identificó que no se proyecta adecuadamente el saldo disponible a una fecha futura, lo que dificulta solicitar vacaciones que se disfrutarán cuando el empleado ya haya alcanzado la antigüedad necesaria. Además, se requiere ampliar la gestión de permisos por fracciones de jornada y evitar solapamientos.
  Requerimientos Funcionales Detallados:
  1. Proyección de saldos futuros de vacaciones:
     - Diferenciar con total claridad: días ya devengados y disponibles actualmente, días gozados, días en solicitudes aprobadas pendientes de disfrute, días que se proyecta generar hasta la fecha solicitada y saldo neto proyectado a la fecha de disfrute.
     - Calcular la proyección según la fecha de aniversario laboral y antigüedad legal conforme al Artículo 348.
     - Permitir seleccionar fechas futuras comprobando si el empleado tendrá saldo suficiente al momento del goce.
     - Mostrar advertencias claras cuando la solicitud dependa de días aún no devengados.
     - Parametrizar en la plataforma si la institución autoriza o no solicitudes basadas en saldo proyectado.
     - La proyección es un cálculo estimativo y no debe acreditar anticipadamente días en el saldo devengado actual.
  2. Gestión de permisos por horas y fracciones de jornada:
     - Permitir solicitudes por jornada completa, media jornada o por cantidad de horas específicas.
     - Calcular la equivalencia en días o deducir horas según el horario asignado al empleado en `HorariosLaborales`.
     - Excluir días feriados, descansos semanales y días no laborables institucionales del cómputo.
  3. Control de solapamientos y concurrencia:
     - Detectar solapamientos entre solicitudes de vacaciones, permisos personales e incapacidades médicas en `IncapacidadesMedicas`.
     - Evitar que dos solicitudes simultáneas consuman el mismo saldo disponible mediante candados de script.
     - Reflejar inmediatamente las vacaciones y permisos aprobados en los reportes de asistencia laboral (`DeduccionesAsistencia`).
- **Criterios de Aceptación:**
  - El saldo actual coincide exactamente con la escala del Art. 348 del Código del Trabajo.
  - La proyección a fechas futuras calcula los días que se devengarán sin inflar el saldo legal actual.
  - Los días aprobados se descuentan una sola vez; las solicitudes rechazadas o canceladas no descuentan saldo.
  - Se pueden gestionar permisos por fracciones de jornada calculando la duración según el horario asignado.
  - Se detectan y bloquean solicitudes con fechas solapadas para el mismo empleado.
  - Los resultados se presentan con idéntica consistencia matemática en RRHH y en el autoservicio del empleado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7170-7204; clave TASK-171; asignación única: Dirección -->

---

<!-- ID: TASK-171 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-171] Implementar validación de jerarquías organizativas y prevención de ciclos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección F (Brecha en F16-02) y Sección H (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Integridad de la estructura organizativa y prevención de recurrencia infinita)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `manageDepartmentPositions`
  - `CatalogoDepartamentos`
  - `CatalogoCargos`
  - `HistorialAdscripciones`
  - `dashboard-recursos-humanos.html`
- **Dependencias Expuestas:** `manageDepartmentPositions`, `CatalogoDepartamentos`, `CatalogoCargos`
- **Descripción del Alcance:**
  La plataforma permite administrar departamentos y cargos, pero la auditoría identificó que no existe una validación algorítmica para impedir dependencias jerárquicas circulares (ej. Departamento A depende de B y B depende de A). Esto puede provocar bucles infinitos y errores al consultar organigramas, líneas de mando y aprobaciones.
  Requerimientos Funcionales Detallados:
  1. Algoritmo de detección de ciclos en grafos jerárquicos:
     - Validar la jerarquía en backend antes de persistir cualquier creación o modificación de departamento o cargo.
     - Impedir que una unidad dependa de sí misma (ciclo directo).
     - Impedir que una unidad dependa de cualquiera de sus unidades subordinadas o descendientes (ciclos indirectos de N niveles).
     - Permitir múltiples departamentos raíz de nivel superior (sin padre).
     - Diferenciar claramente las jerarquías administrativas de las líneas de coordinación académica.
  2. Integridad referencial y mensajes de error:
     - Rechazar asignaciones de superiores que apunten a departamentos inexistentes o inactivos.
     - Proporcionar mensajes explicativos claros identificando la cadena de dependencias conflictiva en caso de rechazo.
     - Incorporar pruebas unitarias para grafos de árbol válidos y grafos con ciclos simulados.
- **Criterios de Aceptación:**
  - Se rechaza inmediatamente cualquier intento de asignar una unidad como dependiente de sí misma.
  - Se detectan y rechazan ciclos indirectos de dos o más niveles de profundidad.
  - Se permiten estructuras jerárquicas válidas de múltiples niveles sin restricciones indebidas.
  - Las operaciones rechazadas no alteran los registros de departamentos ni causan estados huérfanos.
  - La consulta de líneas de mando maneja estructuras extensas sin generar desbordamiento de pila o bucles infinitos.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7205-7238; clave TASK-172; asignación única: Dirección -->

---
- **Cierre técnico C1.903:** CatalogoDepartamentos incorpora la relación opcional DepartamentoPadreID de forma aditiva y compatible con hojas heredadas. CREATE_DEPT y UPDATE_DEPT validan la cadena de superiores antes de persistir; rechazan ciclos directos/indirectos, referencias ausentes/inactivas y IDs ambiguos bajo ScriptLock. GET_DEPARTMENT_HIERARCHY expone snapshot plano con profundidad, raíces y número de subordinados; usa recorridos iterativos para evitar recursión y detecta corrupción preexistente antes de cualquier alta/edición.
- **Cargos:** CREATE_CARGO rechaza niveles jerárquicos no enteros o menores que 1. El modelo actual no tiene relación padre-cargo; no se inventó una segunda jerarquía ni se mezcló con coordinación académica.
- **Pruebas C1.903:** user-service-department-hierarchy-cycle contract PASS en Department Scope run 44736271430; incluye múltiples raíces, compatibilidad legacy, padre inexistente/inactivo, ciclo directo/indirecto, no mutación ante rechazo, lock, lectura de grafo profundo de 1,500 nodos y corrupción preexistente. node --check backend/user-service/Code.gs PASS en Academic-Service run 44736271416.
- **Hallazgo ajeno:** Department Scope run 44736271430 termina FAILURE únicamente en Phase 22 por configureSchoolDocumentTemplate ausente; el contrato de jerarquías ya había pasado. No se modificó esa función.



<!-- ID: TASK-172 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-172] Integrar alertas de vencimiento documental y contractual en el panel de Recursos Humanos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección B (F16-08, F16-18) y Sección H (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Continuidad contractual, cumplimiento legal y experiencia del administrador)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `getEmployeeContractAlerts`
  - `uploadEmployeeDocument`
  - `getEmployeeDocuments`
  - `ContratosLaborales`
  - `ExpedientesLaborales`
  - `dashboard-recursos-humanos.html`
- **Dependencias Expuestas:** `getEmployeeContractAlerts`, `ContratosLaborales`, `DocumentosLaborales`, Notificaciones
- **Descripción del Alcance:**
  La plataforma dispone de endpoints backend para consultar alertas de contratos (`getEmployeeContractAlerts`), pero parte de esta información no está integrada en una vista de semáforo centralizada en la consola de Recursos Humanos, obligando a revisiones manuales aisladas.
  Requerimientos Funcionales Detallados:
  1. Vista centralizada de alertas laborales y documentales:
     - Visualizar en `dashboard-recursos-humanos.html` un panel consolidado de vencimientos: contratos por vencer, contratos vencidos, documentos laborales expirados (certificaciones, constancias de antecedentes), credenciales por renovar y requisitos obligatorios faltantes.
     - Filtros interactivos por departamento, cargo, empleado, tipo de documento y nivel de urgencia.
     - Configuración de anticipación de alertas (30, 60, 90 días) configurable desde la plataforma.
  2. Gestión de renovaciones y trazabilidad:
     - Permitir registrar la renovación contractual o actualización de documentos directamente desde el panel de alerta.
     - Conservar las versiones documentales anteriores asociadas al historial del empleado sin destruirlas.
     - Despachar notificaciones automáticas preventivas al responsable de RRHH y al colaborador involucrado.
- **Criterios de Aceptación:**
  - El panel de RRHH muestra los contratos próximos a vencer con alertas diferenciadas por color según su urgencia.
  - Los documentos laborales vencidos se identifican y listan automáticamente.
  - La renovación de un contrato archiva la versión anterior y actualiza la vigencia activa.
  - Las alertas resueltas se retiran de la bandeja de pendientes conservando su registro histórico.
  - El módulo de alertas respeta los permisos RBAC impidiendo el acceso a personal no autorizado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7239-7271; clave TASK-173; asignación única: Dirección -->

---

<!-- ID: TASK-173 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-173] Validar colisiones entre horarios laborales, asignaciones docentes y sustituciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección F (Brecha en F16-09) y Sección H (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Coherencia en la planificación, disponibilidad docente y prevención de solapamientos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `HorariosLaborales`
  - `AsignacionesTurnosLaborales`
  - `AsignacionesDocentes`
  - `createTeacherSubstitution`
  - `manageWorkShiftAndSubstitution`
- **Dependencias Expuestas:** `HorariosLaborales`, `AsignacionesDocentes`, `createTeacherSubstitution`, `HorariosClase`
- **Descripción del Alcance:**

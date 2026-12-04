- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área III (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Supervisión académica)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** RevisionesPlanificacion
- **Descripción del Alcance:**
  Gestionar el ciclo de revisión de documentos docentes (Pendiente, EnRevision, RequiereCorrecciones, Aprobado) permitiendo a coordinadores registrar observaciones y evaluar reenvíos.
- **Criterios de Aceptación:**
  - Las aprobaciones quedan ligadas a la versión exacta del documento y al coordinador aprobador.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 204-218; clave F11-Task11; asignación única: Dirección -->

---

<!-- ID: F11-TASK11 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [F11-TASK11] Incorporar rúbricas configurables para observación y evaluación docente
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Desarrollar el sistema de observaciones, rúbricas de supervisión y evaluaciones pedagógicas
- **Hallazgo de origen:** sección 3.C.3; existen observaciones y planes de mejora, pero faltan pautas/rúbricas configurables por nivel.
- **Severidad:** Alta. **Objetivo:** estandarizar la evaluación pedagógica con criterios explícitos por nivel.
- **Acción ejecutable:** permitir configurar rúbricas por nivel/área, criterios, escala, ponderación y versión; asociarlas a observaciones y planes de mejora.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `getTeacherSupervisions`, `getSupervisionObservation`, `getTeacherImprovementPlans`, `SupervisionPedagógica`.
- **Dependencias/riesgos:** catálogo académico, permisos de coordinación y trazabilidad de versiones; riesgo de comparar evaluaciones con escalas incompatibles.
- **Alcance:** rúbricas y asociación a observaciones; no alterar retroactivamente evaluaciones históricas.
- **Criterios de aceptación:** rúbricas se configuran por nivel y periodo; cada evaluación conserva la versión aplicada; ponderaciones y escalas se validan; los resultados pueden auditarse.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe declara la falta de rúbricas configurables.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área III (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Calidad docente)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** SupervisiónPedagógica
- **Descripción del Alcance:**
  Configurar rúbricas y pautas de observación en aula, registrar evaluaciones pedagógicas a docentes y definir compromisos de desarrollo profesional.
- **Criterios de Aceptación:**
  - El docente puede consultar la retroalimentación sin alterar la pauta de evaluación registrada por la dirección.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 219-233; clave F11-Task12; asignación única: Dirección -->

---

<!-- ID: F11-TASK12 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [F11-TASK12] Reconciliar y consolidar el registro de suplencias temporales docentes
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Implementar el sistema de suplencias temporales y relevos docentes con alcance acotado
- **Hallazgo de origen:** sección 3.C.4 declara las sustituciones completas y verificadas; sección 16 conserva F11-Task12 como pendiente.
- **Severidad:** Alta (prioridad histórica P1). **Objetivo:** asegurar que las suplencias mantengan titularidad, periodo y alcance temporal sin duplicar asignaciones.
- **Acción ejecutable:** contrastar `createTeacherSubstitution` y `getTeacherSubstitutions` con todos los criterios del backlog; verificar solapamientos, vigencia, docente titular, sustituto y reversión al terminar; documentar brechas si aparecen.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `SustitucionesDocentes`.
- **Dependencias/riesgos:** asignaciones docentes, calendario y concurrencia; riesgo de sustituciones simultáneas o permanentes por error.
- **Alcance:** verificación de cobertura y brechas del registro de suplencias; no reimplementar lo que ya esté probado.
- **Criterios de aceptación:** evidencia demuestra titular preservado, sustituto autorizado, fechas/alcance acotados, rechazo de solapamientos incompatibles y cierre/reversión temporal; no se altera el estado histórico sin aprobación.
- **Prioridad:** P1. **Estado:** Pendiente (estado original del backlog).
- **Evidencia de cierre:** pendiente. **Discrepancia:** la sección 3.C.4 la declara completa y verificada, pero la tabla consolidada la conserva pendiente; se requiere reconciliación basada en evidencia.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área III (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Continuidad académica)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** SustitucionesDocentes
- **Descripción del Alcance:**
  Asignar suplentes temporales ante ausencias docentes, otorgando acceso acotado a las secciones del titular sin alterar el nombramiento original ni conceder acceso a otros grupos.
- **Criterios de Aceptación:**
  - Al concluir el período de suplencia, los accesos temporales son revocados automáticamente.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 426-441; clave F10-Task11; asignación única: Dirección -->

---

<!-- ID: F16-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK04] Implementar el checklist y proceso de incorporación de nuevos empleados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Alta (Cumplimiento de requisitos de contratación)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `dashboard-recursos-humanos.html`, hoja `ChecklistIncorporacion`.
- **Descripción:** Administrar el proceso previo y posterior a la contratación: lista de verificación de requisitos (contrato firmado, título cotejado, antecedentes penales, carnet IHSS, examen médico, asignación de horario, inducción), impidiendo que el empleado pase a estado `Activo` pleno hasta completar los requisitos obligatorios configurados.
- **Hallazgo de origen:** B/F16-06, F.4, H.2 y continuidad J.
- **Severidad:** Alta. **Objetivo:** asegurar que requisitos documentales y operativos se completen antes de activar plenamente al empleado.
- **Acción ejecutable:** implementar `ChecklistIncorporacion` con requisitos configurables, estados, fechas, responsables y evidencias para contrato firmado, títulos cotejados, antecedentes, carnet IHSS, examen médico, horario, inducción y equipo; bloquear el estado Activo pleno si faltan requisitos obligatorios.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `dashboard-recursos-humanos.html`, hoja `ChecklistIncorporacion`.
- **Dependencias/riesgos:** expediente, contratos, almacenamiento, roles RR. HH. y protección de datos médicos; riesgo de activar sin requisitos o bloquear indebidamente.
- **Alcance:** incorporación previa/posterior al alta; no automatizar decisiones de contratación ni exponer documentación sensible.
- **Criterios de aceptación:** checklist por empleado con responsable, vencimiento y evidencia; requisitos obligatorios configurables; transición a Activo validada en backend; excepciones autorizadas justificadas y auditadas.
- **Prioridad:** P1. **Estado:** Pendiente (estado operativo de migración; el informe no declara estado histórico explícito).
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F16-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK05] Proyectar saldos de vacaciones futuras y gestionar ausencias fraccionadas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Alta (Experiencia de usuario y cumplimiento del Código de Trabajo)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `dashboard-recursos-humanos.html`.
- **Descripción:** Permitir solicitar vacaciones para fechas futuras proyectando los días que se devengarán a la fecha de disfrute (cuando la política institucional lo autorice), permitiendo además la solicitud de permisos por fracciones de jornada (medio día / horas) e impidiendo el solapamiento de solicitudes.
- **Hallazgo de origen:** backlog H.2, tabla E/F16-11 y continuidad J; B/C declaran completo el cálculo actual.
- **Severidad:** Alta. **Objetivo:** permitir solicitudes futuras con proyección de días devengados y gestionar permisos fraccionados sin sobreasignar saldos.
- **Acción ejecutable:** proyectar saldo a fecha de disfrute cuando la política lo permita; admitir medio día/horas; detectar solapamientos y recalcular disponibilidad al aprobar/rechazar.
- **Archivos/módulos:** accounting-service, dashboard RR. HH., `calculateVacationBalances`, `submitLeaveVacationRequest`, `reviewVacationRequest`, `SolicitudesVacaciones`.
- **Dependencias/riesgos:** antigüedad, Art. 348, solicitudes aprobadas, jornada y reglas institucionales; riesgo de proyectar días no devengados o descontar dos veces.
- **Alcance:** proyección y fraccionamiento; no alterar escala legal ni saldos históricos consumidos.
- **Criterios de aceptación:** proyección reproducible; solicitud fraccionada conserva unidad/duración; solapamientos rechazados; saldo real y proyectado diferenciados; aprobación actualiza saldo una sola vez.
- **Prioridad:** P1 en H.2; tabla E marca P0 (discrepancia).
- **Estado:** Pendiente (estado operativo de migración; el informe no declara estado histórico explícito).
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F16-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK06] Impedir jerarquías circulares y validar la estructura de departamentos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Alta (Integridad de la estructura organizativa)
- **Componentes Afectados:** `backend/user-service/Code.gs` (`manageDepartmentPositions`).
- **Descripción:** Incorporar un algoritmo de detección de ciclos en las dependencias jerárquicas de departamentos y cargos, impidiendo que una unidad sea asignada como subordinada de sí misma o de sus unidades dependientes.

- **Hallazgo de origen:** G.1, J, tabla E/F16-02 y backlog H.2. B declara F16-02 completa, pero G.1 identifica cumplimiento parcial por falta de validación de ciclos.
- **Severidad:** Alta. **Objetivo:** preservar una estructura organizativa acíclica y consistente.
- **Acción ejecutable:** validar cada alta/cambio de dependencia mediante detección de ciclos; rechazar auto-referencias, ciclos indirectos y referencias a unidades inexistentes.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `manageDepartmentPositions`, catálogos de departamentos y cargos.
- **Dependencias/riesgos:** integridad referencial, concurrencia y jerarquías existentes; riesgo de romper consultas, organigrama y autorización por ámbito.
- **Alcance:** validación de relaciones jerárquicas; no rediseñar catálogos ni borrar estructuras históricas.
- **Criterios de aceptación:** altas/actualizaciones que generen ciclos rechazadas; relaciones válidas persisten; pruebas cubren ciclo directo/indirecto, referencia inexistente y concurrencia.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Reconciliación:** C1.82 vincula esta causa con TASK-171; verificar cobertura y ampliar esa tarea, sin implementar otro detector.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F17-TASK06 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK06] Vincular y amortizar automáticamente préstamos y anticipos en el ciclo mensual de planilla
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Alta (Recuperación de cuentas por cobrar a empleados)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `AnticiposPrestamosEmpleado`.
- **Solución Propuesta:** Deducir automáticamente la cuota mensual pactada en `otrasDeducciones` y, al cerrar la planilla, descontar la cuota del `SaldoPendiente` en `AnticiposPrestamosEmpleado`.
- **Hallazgo de origen:** secciones B.5, E.2, D/F17-05 y backlog G.2.
- **Severidad:** Alta. **Objetivo:** descontar cuotas pactadas y mantener el saldo de deuda actualizado al cerrar cada planilla.
- **Acción ejecutable:** incluir cuotas mensuales aprobadas en `otrasDeducciones`; al cierre de planilla actualizar saldo pendiente y cuotas pagadas de forma atómica/idempotente; distinguir préstamos ordinarios de anticipos de aguinaldo/14º mes.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `calculatePayrollPeriod`, `updatePayrollPeriodStatus`, `AnticiposPrestamosEmpleado`, `PlanillasNomenclatura`.
- **Dependencias/riesgos:** autorización del préstamo, calendario de cuotas, cierre/rectificación de planilla e idempotencia; riesgo de doble descuento o saldo incorrecto.
- **Alcance:** amortización de préstamos/anticipos ordinarios en planilla mensual; los anticipos específicos de beneficios extraordinarios se mantienen coordinados con F17-Task05.
- **Criterios de aceptación:** solo cuotas vigentes/aprobadas se descuentan; cada cuota se aplica una vez por planilla; saldo y cuotas pagadas se actualizan al cierre; rectificación/reapertura no duplica movimientos; recibo refleja la deducción.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; los registros cotejados acreditan deducción de anticipos de 13º/14º, pero no la amortización mensual general descrita por esta tarea.

---

<!-- ID: F17-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md -->
### [ ] [F17-TASK08] Generar y enviar masivamente boletas de pago firmadas por correo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Severidad:** Alta (Entrega de comprobantes a colaboradores)
- **Componentes Afectados:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`.
- **Solución Propuesta:** Permitir a RRHH enviar en lote las boletas de pago por correo electrónico a todos los empleados de la planilla cerrada con registro de recepción.

- **Hallazgo de origen:** backlog G.2; la sección B.6 solo acredita generación/consulta individual de boletas PDF.
- **Severidad:** Alta. **Objetivo:** distribuir comprobantes de planilla cerrada a cada colaborador con constancia de entrega.
- **Acción ejecutable:** generar/recuperar boletas individuales vinculadas a la planilla y empleado correctos; permitir envío por lote a correos institucionales validados; registrar destinatario, fecha, estado de entrega y reintentos sin duplicar envíos.

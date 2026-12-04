  La planificación laboral y académica está implementada, pero algunas validaciones de horarios docentes se realizan en memoria. Se requiere garantizar la detección rigurosa de incompatibilidades en backend entre la jornada laboral del contrato, los turnos asignados, las clases impartidas y las sustituciones temporales.
  Requerimientos Funcionales Detallados:
  1. Motor de validación de disponibilidad y solapamiento:
     - Contrastar asignaciones laborales y académicas activas al programar o modificar turnos, clases o sustituciones.
     - Validar que un docente no reciba una clase o sustitución fuera de su jornada laboral contratada, ni durante turnos de almuerzo o descansos asignados.
     - Detectar colisiones entre: jornada laboral, horario de clases en aula, turnos de apoyo, sustituciones activas y permisos/vacaciones aprobados en `SolicitudesVacaciones`.
  2. Manejo de excepciones autorizadas:
     - Permitir registrar excepciones justificadas (ej. horas extras autorizadas, eventos institucionales de fin de semana) exigiendo usuario autorizador y motivo formal.
     - Mostrar advertencias visuales descriptivas antes de confirmar cualquier asignación con conflicto de horario.
- **Criterios de Aceptación:**
  - El sistema detecta y bloquea solapamientos entre clases y turnos laborales en backend.
  - No se pueden asignar sustituciones docentes en fechas u horas con permisos de ausencia o vacaciones aprobadas.
  - Se consideran estrictamente las fechas de inicio y fin de vigencia de cada compromiso.
  - Las asignaciones históricas ya vencidas no generan falsos positivos de colisión.
  - Las excepciones autorizadas quedan registradas con trazabilidad del responsable directivo.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7351-7383; clave TASK-176; asignación única: Dirección -->

---

<!-- ID: TASK-176 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-176] Incorporar una interfaz completa de administración de políticas fiscales, laborales y parámetros de cálculo
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_17_PLANILLAS_COMPENSACIONES.md` / Sección B (B.7), Sección G y Sección H (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Parametrización contable, gobernanza tributaria y actualización normativa)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`configureFiscalPolicy`, `getFiscalPolicies`)
  - `PoliticasFiscales`
  - `dashboard-recursos-humanos.html`
  - `dashboard-contabilidad.html`
- **Dependencias Expuestas:** `PoliticasFiscales`, `configureFiscalPolicy`, `F17-Task03`, `F17-Task04`, `F17-Task07`
- **Descripción del Alcance:**
  Existen funciones básicas en backend (`configureFiscalPolicy` y `getFiscalPolicies`), pero carecen de una interfaz gráfica completa y amigable para gestionar, auditar y actualizar los parámetros laborales y tributarios de Honduras utilizados en los cálculos.
  Requerimientos Funcionales Detallados:
  1. Consola administrativa de políticas y techos:
     - Visualizar y administrar parámetros por tipo de obligación: ISR (tabla progresiva anual del SAR), IHSS (techos de Salud y Maternidad / IVM y tasas obrero-patronales), RAP (techo y porcentajes), INFOP (1.0% patronal), salario mínimo por actividad económica y recargos de horas extras del Art. 330.
     - Consultar valores activos, versiones y fechas de vigencia.
     - Crear y modificar parámetros sin tocar directamente Google Sheets, exigiendo fuente normativa oficial (acuerdo ejecutivo, ley o decreto) y justificación.
  2. Trazabilidad y control de vigencias:
     - Almacenar historial de versiones de cada parámetro con usuario que autorizó el cambio y timestamp.
     - Identificar parámetros próximos a vencer o sin vigencia definida.
     - Modo borrador/revisión: permitir preparar actualizaciones normativas (ej. cambio anual de techos del IHSS o tramos del ISR) y someterlas a validación antes de su activación.
     - Advertir visualmente si una planilla se va a procesar con parámetros legales vencidos o desactualizados.
     - Evitar que una actualización se aplique retroactivamente sobre planillas de períodos cerrados.
- **Criterios de Aceptación:**
  - El contador o administrador puede actualizar los techos del IHSS y tramos del ISR desde la interfaz.
  - Toda modificación de un parámetro exige registrar la fuente normativa de respaldo.
  - Un usuario sin permisos de rol financiero no puede modificar los parámetros legales.
  - Los parámetros con vigencia futura no afectan los cálculos de nóminas del período corriente.
  - Al consultar una planilla histórica se visualizan con exactitud los parámetros legales vigentes al momento de su cierre.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8718-8759; clave TASK-219; asignación única: Dirección -->

---

<!-- ID: TASK-275 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-275] [P1] Panel de Control y Seguimiento Integral de Migraciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 27
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `dashboards/dashboard-desarrollador.html`, `js/ui-common.js`
  - `backend/accounting-service/Code.gs` (`getComprehensiveMigrationDashboardData`)
- **Subcapacidades Relacionadas:** F29-19.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task12], [F29-Task13], [F29-Task14], [F29-Task15], [F29-Task20], [F29-Task21].
- **Problema Detectado y Riesgos:**
  No existe una interfaz centralizada para supervisar en tiempo real el avance de las fuentes, lotes de datos, estado de simulaciones, incidencias pendientes, estado de pilotos y transición operativa.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Vista ejecutiva y operativa de migraciones:*
     - Mostrar por ejecución: fuente, entidad, archivo, responsable, fecha, estado, registros procesados, válidos, rechazados, porcentaje de avance, errores y resultado de conciliación.
     - Filtros multicriterio por fuente, entidad, fecha, estado y prioridad.
  2. *Monitoreo de etapas y pruebas posteriores:*
     - Estado de pruebas de humo post-migración, alertas financieras y de notas.
     - Estado de activaciones de usuarios y avances de pilotos.
     - Vistas diferenciadas por perfil: Dirección (consulta ejecutiva de indicadores) vs Administrador (control operativo).
- **Criterios de Aceptación:**
  - [ ] El panel presenta en tiempo real el estado verídico de todas las migraciones.
  - [ ] Permite identificar inmediatamente ejecuciones detenidas o con fallas críticas.
  - [ ] Los perfiles de consulta no pueden alterar ejecuciones ni forzar aprobaciones.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10539-10574; clave TASK-276; asignación única: Dirección -->

---

<!-- ID: TASK-276 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-276] [P1] Gestión Formal de Aprobaciones, Excepciones y Actas de Aceptación Institucional
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 28
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitMigrationApprovalDecision`, `getMigrationApprovals`)
  - `backend/accounting-service/Code.gs`
  - Hoja: `AprobacionesMigracion`
- **Subcapacidades Relacionadas:** F29-12, F29-15, F29-18.
- **Estado de Partida:** Ausente.
- **Dependencias Principales:** [F29-Task13], [F29-Task14], [F29-Task21], [F29-Task27].
- **Problema Detectado y Riesgos:**
  Falta de separación entre la ejecución técnica y la aprobación institucional formal. Una importación completada por un técnico podría pasarse a producción sin la revisión y firma formal del Director o del Contador General.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Flujo de aprobación colegiado por departamento:*
     - Secretaría: Aprobación de expedientes, matrículas e historiales de notas.
     - Contabilidad: Aprobación de saldos de corte, facturas y pagos.
     - Dirección: Autorización final de Go-Live y retiro de sistemas legados.
     - Administración Técnica: Certificación de respaldos, seguridad y pruebas de humo.
  2. *Registro formal de decisiones y excepciones:*
     - Opciones: `APROBADO`, `RECHAZADO`, `DEVUELTO_CON_OBSERVACIONES`.
     - Documentar justificante para cualquier excepción aceptada.
     - Emisión de Acta de Aceptación Institucional en PDF descargable con firmas formales.
     - Cualquier cambio posterior en el archivo de datos o reglas invalida automáticamente la aprobación previa.
- **Criterios de Aceptación:**
  - [ ] Una migración requiere aprobación formal de los responsables departamentales competentes.
  - [ ] Las excepciones críticas quedan documentadas con justificante y firma.
  - [ ] Se bloquea la transición a producción si existen incidencias bloqueantes sin resolver o sin acta aprobada.
  - [ ] Una modificación posterior en los datos invalida la aprobación otorgada.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-279 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-23.md ; Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-279] [P1] Clasificación Automática de Incidencias y Gestión Paramétrica de SLA
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Tipo:** tarea existente ya cubierta.
- **Hallazgo:** TASK-279 cubre clasificación/SLA, no autenticación ni autorización.
- **Objetivo/acción:** verificar reglas por tipo/prioridad y tiempos, sin usar esta tarea como sustituto de seguridad.
- **Archivos:** módulo de tickets y reglas de clasificación/SLA.
- **Dependencias:** modelo de tickets y permisos validados.
- **Alcance:** clasificación y SLA únicamente.
- **Criterios:** reglas y tiempos verificables; esta lógica no concede acceso ni cambia identidad del solicitante.
- **Prioridad/estado:** conservar valores oficiales de TASK-279.
- **Evidencia:** pendiente según registro oficial.
- **Orden de Ejecución:** 9
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitProblemTicket`, `getProblemTicketsWithSLA`, `updateTicketSLAStatus`, `calculateTicketSLAThresholds`)
  - Hoja: `TicketsSoporte`, `ConfiguracionSLA`
- **Subcapacidades Relacionadas:** F30-13.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-13).
- **Problema Detectado y Riesgos:**
  El módulo de tickets de soporte institucional no categoriza automáticamente la severidad ni gestiona acuerdos de nivel de servicio (SLA) para primera respuesta y solución, provocando demoras en la atención de fallos críticos que afectan la operación diaria.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Clasificación por severidad institucional:*
     - P0 (Crítica): Interrupción grave para la integridad, seguridad o continuidad de la plataforma.
     - P1 (Alta): Afectación importante de un proceso institucional o de múltiples usuarios.
     - P2 (Media): Fallo funcional limitado con alternativa operativa viable disponible.
     - P3 (Baja): Solicitud de mejora, duda funcional o inconveniente menor no urgente.
  2. *Evaluación automática y confirmación autorizada:*
     - Evaluar automáticamente severidad según: tipo de problema, módulo, usuarios impactados y riesgo de datos.
     - Permitir a un responsable de soporte confirmar o modificar la prioridad, registrando motivo formal en bitácora.
  3. *Gestión paramétrica de SLA y estados de ticket:*
     - Parámetros configurables de SLA por severidad (tiempos objetivo para primera respuesta, diagnóstico y solución).
     - Soporte para calendarios laborales y horarios hábiles institucionales excluyendo feriados.
     - Ciclo de vida: `Nuevo`, `Clasificado`, `Asignado`, `En_Diagnostico`, `En_Desarrollo`, `En_Validacion`, `Resuelto`, `Cerrado`, `Reabierto`, `Bloqueado`.
     - Alertas antes del vencimiento y escalamiento jerárquico ante incumplimiento.
     - Vinculación con incidencias relacionadas, tareas técnicas del backlog, versiones y capturas de evidencia.
- **Criterios de Aceptación:**
  - [ ] Cada nuevo ticket recibe una clasificación de severidad coherente y fecha límite de SLA calculada.
  - [ ] Las modificaciones de severidad quedan auditadas con usuario y justificación.
  - [ ] Se emiten alertas preventivas antes de que un ticket alcance su tiempo límite de atención.
  - [ ] Los reportes estadísticos reflejan métricas reales de cumplimiento y tiempos promedio de resolución.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10732-10760; clave TASK-282; asignación única: Dirección -->

---

<!-- ID: TASK-282 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-282] [P1] Delegación Temporal de Responsabilidades y Sustituciones Administrativas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 12
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`createTemporaryRoleDelegation`, `getActiveRoleDelegations`, `revokeRoleDelegation`, `verifyActionDelegationPermission`)
  - Hoja: `DelegacionesResponsabilidad`
- **Subcapacidades Relacionadas:** F30-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-07).
- **Problema Detectado y Riesgos:**
  Las ausencias o vacaciones de directores, administradores y coordinadores paralizan autorizaciones clave (compras mayores a L 50,000, revisión de actas de notas, planificaciones pedagógicas). No existe un mecanismo formal para delegar temporalmente atribuciones específicas sin otorgar cuentas compartidas o privilegios permanentes.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura formal de la delegación temporal:*
     - Parámetros: usuario delegante (`titularUserId`), usuario receptor (`delegadoUserId`), conjunto explícito de facultades delegadas, área institucional, fecha/hora inicio, fecha/hora fin, motivo formal y autorizador jerárquico.
     - Delegar facultades puntuales sin conceder la totalidad de privilegios del delegante.
     - Bloquear delegaciones circulares o cadenas no autorizadas de delegación.
  2. *Vigencia automática y trazabilidad de doble identidad:*
     - Revocación automática inmediata al cumplirse la fecha/hora de término.
     - Opción de revocación anticipada bajo demanda por el titular o Dirección.
     - Registro explícito en auditoría de la doble identidad: quién ejecutó la acción en representación de qué titular.
     - Respetar reglas de aprobación mancomunada existentes en transacciones financieras de alto impacto.
- **Criterios de Aceptación:**
  - [ ] El usuario delegado puede ejecutar exclusivamente las facultades autorizadas durante la ventana de vigencia.
  - [ ] Una delegación vencida o revocada es rechazada de forma inmediata por el backend.
  - [ ] Los eventos de auditoría registran con claridad al delegante y al ejecutor delegado.
  - [ ] No es posible delegar permisos superiores a los que ostenta legítimamente el delegante.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10820-10848; clave TASK-285; asignación única: Dirección -->

---

<!-- ID: TASK-285 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->

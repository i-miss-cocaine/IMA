- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03], [F29-Task06], [F29-Task13].
- **Problema Detectado y Riesgos:**
  La migración contable carece de homologación del plan de cuentas y de trazabilidad entre facturas históricas, abonos parciales y el balance de apertura.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Homologación de cuentas contables y terceros:*
     - Mapear plan de cuentas legado con el catálogo estándar de la institución.
     - Conservar números originales de facturas, recibos y referencias bancarias.
  2. *Integración con el modelo de corte:*
     - Importar saldos de cuentas por cobrar y por pagar integrados con `SaldosInicialesCorte`.
     - Los movimientos históricos pueden consultarse sin duplicar saldos operativos.
- **Criterios de Aceptación:**
  - [ ] Los saldos iniciales contables coinciden con el balance de apertura aprobado.
  - [ ] Las facturas y pagos históricos conservan sus referencias y archivos de soporte asociados.
  - [ ] Se previene cualquier duplicación de obligaciones activas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-271] BLOQUE 4. PILOTOS, TRANSICIÓN Y CONTINUIDAD OPERATIVA

---
### [TASK-272] BLOQUE 5. SEGURIDAD, PRIVACIDAD Y ESCALABILIDAD

---
### [TASK-273] [F29-Task26] [P1] Optimización de Almacenamiento, Métricas de Rendimiento y Escalabilidad
- **Orden de Ejecución:** 26
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs` (`evaluateTransactionalStorageMigrationNeed`, `measureExecutionMetrics`)
  - `backend/accounting-service/Code.gs`
- **Subcapacidades Relacionadas:** F29-20.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01], [F29-Task04], [F29-Task11], [F29-Task13].
- **Problema Detectado y Riesgos:**
  La evaluación actual de migración de almacenamiento solo mide un umbral fijo de 50,000 filas. No considera métricas continuas de latencia de lectura/escritura, frecuencia de consultas ni sobrecarga de cuotas de Apps Script.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Telemetría de rendimiento y cuotas:*
     - Medir tiempos de lectura, escritura, validación y conciliación.
     - Monitorear cuotas de Apps Script y llamadas a servicios externos.
     - Umbrales configurables de advertencia y riesgo.
  2. *Optimización de operaciones masivas:*
     - Consultas paginadas y estructuras de índice eficientes para correspondencias de migración.
     - Criterios multidimensionales (no solo conteo de filas, sino concurrencia y latencia) para justificar la transición a almacenamiento externo (SQL) manteniendo los mismos contratos de servicio.
- **Criterios de Aceptación:**
  - [ ] Se identifican los procesos que consumen mayores recursos y tiempos.
  - [ ] Las consultas grandes operan paginadas sin saturar memoria.
  - [ ] Existe evidencia técnica fundamentada para evaluar transiciones de almacenamiento.
- **Estado:** [ ] Pendiente

---
---
### [TASK-274] BLOQUE 6. CONSOLIDACIÓN Y CONTROL DE CALIDAD DE LA TRANSICIÓN

---
### [TASK-275] [F29-Task27] [P1] Panel de Control y Seguimiento Integral de Migraciones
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

---
---
### [TASK-276] [F29-Task28] [P1] Gestión Formal de Aprobaciones, Excepciones y Actas de Aceptación Institucional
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

---

# FASE 30: CONSOLIDACIÓN, CERTIFICACIÓN INTERNA Y MEJORA CONTINUA

## RESUMEN DE SUB-CAPACIDADES Y TAREAS TÉCNICAS (FASE 30)

| ID | Prioridad | Orden Secuencial | Tarea Técnica / Requisito | Componentes Principales | Subcapacidad | Estado |
|---|---|---|---|---|---|---|
| [F30-Task02] | P0 | 1 | Motor de Integridad Referencial Cruzada y Gestión de Registros Huérfanos | `backend/developer-service/Code.gs` | F30-02, F30-05 | [ ] Pendiente |
| [F30-Task03] | P0 | 2 | Versionado Histórico de Políticas, Aranceles y Parámetros de Cálculo | `backend/accounting-service/Code.gs` | F30-03 | [ ] Pendiente |
| [F30-Task04] | P0 | 3 | Acceso Seguro y Temporal a Documentos Institucionales Sensibles | `backend/user-service/Code.gs`, `backend/academic-service/Code.gs` | F30-04 | [ ] Pendiente |
| [F30-Task01] | P0 | 4 | Orquestador de Transacciones Interdepartamentales y Compensación Automática | `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs` | F30-01, F30-08 | [ ] Pendiente |
| [F30-Task05] | P0 | 5 | Asistente de Simulación de Impacto Previo a la Restauración de Respaldos (Dry-Run) | `backend/academic-service/Code.gs` | F30-08 | [ ] Pendiente |
| [F30-Task16] | P0 | 6 | Integración Financiera de Biblioteca, Transporte, Tienda y Cafetería | `backend/accounting-service/Code.gs` | F30-01, F30-02, F30-03 | [ ] Pendiente |
| [F30-Task17] | P0 | 7 | Ampliación de Pruebas Automatizadas End-to-End y Cobertura de Fallos Interdepartamentales | `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs` | F30-14, F30-01 | [ ] Pendiente |
| [F30-Task06] | P1 | 8 | Consola Unificada de Trazabilidad y Correlación de Eventos Interservicios (Trace ID) | `backend/user-service/Code.gs`, `backend/developer-service/Code.gs` | F30-05 | [ ] Pendiente |
| [F30-Task10] | P1 | 9 | Clasificación Automática de Incidencias y Gestión Paramétrica de SLA | `backend/user-service/Code.gs` | F30-13 | [ ] Pendiente |
| [F30-Task11] | P1 | 10 | Alertas Tempranas Push ante Degradación y Fallos de Microservicios | `backend/developer-service/Code.gs` | F30-15 | [ ] Pendiente |
| [F30-Task07] | P1 | 11 | Gestión de Cuotas y Pasarela Alternativa para Notificaciones Masivas | `backend/user-service/Code.gs` | F30-06 | [ ] Pendiente |
| [F30-Task08] | P1 | 12 | Delegación Temporal de Responsabilidades y Sustituciones Administrativas | `backend/user-service/Code.gs` | F30-07 | [ ] Pendiente |
| [F30-Task09] | P1 | 13 | Tablas de Agregación Precalculadas y Optimización de Consultas Consolidadas | `backend/developer-service/Code.gs`, `backend/academic-service/Code.gs` | F30-09 | [ ] Pendiente |
| [F30-Task18] | P1 | 14 | Telemetría Sistemática de Rendimiento, Estabilidad y Capacidad Institucional | `backend/developer-service/Code.gs` | F30-09, F30-15 | [ ] Pendiente |
| [F30-Task19] | P1 | 15 | Actualización Controlada de Dashboards Ejecutivos e Indicadores Institucionales | `dashboards/dashboard-direccion.html`, `backend/user-service/Code.gs` | F30-10, F30-09 | [ ] Pendiente |
| [F30-Task20] | P1 | 16 | Reconciliación Automatizada de Operaciones y Resultados entre Módulos | `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs` | F30-01, F30-02, F30-03 | [ ] Pendiente |
| [F30-Task12] | P2 | 17 | Manuales Operativos y Guías de Usuario por Departamento con Ayuda Contextual | `docs/manuals/`, `js/ui-common.js` | F30-11 | [ ] Pendiente |
| [F30-Task14] | P2 | 18 | Runbooks y Procedimientos de Contingencia y Recuperación Operativa | `docs/runbooks/` | F30-11, F30-08 | [ ] Pendiente |
| [F30-Task13] | P2 | 19 | Módulo de Inducción, Capacitación y Certificación de Competencias del Personal | `js/games-adapter.js`, `dashboard-direccion.html` | F30-12 | [ ] Pendiente |
| [F30-Task15] | P2 | 20 | Protocolo Formal de Autorización de Go-Live y Certificación Departamental | `backend/user-service/Code.gs`, `dashboard-direccion.html` | F30-14, F30-15 | [ ] Pendiente |

---
---
### [TASK-277] BLOQUE 2. OBSERVABILIDAD, COMUNICACIÓN Y GESTIÓN OPERATIVA (P1)

---
### [TASK-278] [F30-Task06] [P1] Consola Unificada de Trazabilidad y Correlación de Eventos Interservicios (Trace ID)
- **Orden de Ejecución:** 8
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getCorrelatedTransactionAuditTrace`, `propagateCorrelationContext`)
  - `backend/developer-service/Code.gs`
  - `dashboards/dashboard-direccion.html`, `js/ui-common.js`
- **Subcapacidades Relacionadas:** F30-05.
- **Origen del Hallazgo:** `AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md` / Sección C (F30-05).
- **Problema Detectado y Riesgos:**
  Los eventos de auditoría se registran en hojas independientes (`LogsSistema`, `RegistroEventos`, `AuditoriaMigraciones`). Rastrear un incidente que atraviesa múltiples microservicios exige cruzar manualmente marcas de tiempo entre distintas hojas, demorando el diagnóstico y la resolución de fallos críticos.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Propagación obligatoria del identificador `correlationId`:*
     - Inyectar en cada transacción un identificador de correlación que viaje a través de todas las llamadas entre microservicios y tareas asíncronas.
     - Estructura del evento: `logId`, `correlationId`, `sagaId`, servicio, operación, usuario/proceso, fecha, estado, severidad, duración, código de error y punteros a eventos anterior/posterior.
  2. *Visor unificado de trazabilidad institucional:*
     - Búsqueda avanzada por: `correlationId`, `sagaId`, usuario ejecutor, estudiante/empleado afectado, microservicio, tipo de operación, rango de fechas, severidad y código de error.
     - Vista cronológica ordenada por operación, destacando etapas exitosas, fallidas, reintentadas y compensadas.
     - Identificación visual de operaciones pendientes o sin evento final de confirmación.
  3. *Seguridad de auditoría y paginación:*
     - Aislamiento RBAC: restringir acceso al visor únicamente a Dirección y Administradores de TI.
     - Sanitización obligatoria: prohibido registrar contraseñas, tokens completos o datos bancarios.
     - Soporte para paginación y exportación de reportes de auditoría en formatos estructurados.
- **Criterios de Aceptación:**
  - [ ] Una búsqueda por `correlationId` consolida cronológicamente la totalidad de llamadas interservicios.
  - [ ] Se identifican claramente las etapas fallidas o inconclusas de una transacción.
  - [ ] Los usuarios sin permisos de auditoría no pueden acceder al visor ni manipular parámetros de consulta.
  - [ ] Los filtros y paginación responden con estabilidad sobre volúmenes masivos de registros.
- **Estado:** [ ] Pendiente

---
---
### [TASK-279] [F30-Task10] [P1] Clasificación Automática de Incidencias y Gestión Paramétrica de SLA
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

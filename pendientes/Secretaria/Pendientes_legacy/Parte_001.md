# Backlog consolidado — Secretaria

**Estado operativo del Plan Maestro (ciclo 3):** los estados vigentes son los consignados en cada tarea. Las tareas solo podrán cambiar de estado tras su implementación y verificación conforme al Plan Maestro; la evidencia histórica se conserva.

**Fuentes integradas:** informes de auditoría de `AUDITORIAS/`, `Pendientes.md`, `completadas.md` y los archivos departamentales preexistentes. Los registros con el mismo identificador se reúnen en una sola tarea.

**Integridad:** se conservan los requisitos originales sin resumen ni paráfrasis. Se eliminan líneas exactamente repetidas tras normalizar espacios/capitalización. Los títulos alternativos se conservan como referencia. Las fuentes originales se mantienen sin alteración para trazabilidad.

---

<!-- ID: F10-TASK01 | Fuentes: Pendientes.md ; pendientes/Secretaria/Pendientes.md -->

> **Ciclo 3:** requisito transversal `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` aplicable a cada tarea de este backlog. Los estados vigentes se actualizan conforme a la implementación y verificación; la evidencia histórica se conserva.
### [ ] [F10-TASK01] Fortalecer la confidencialidad y el control de acceso a expedientes sensibles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_10_ASISTENCIA_DISCIPLINA_CONVIVENCIA.md` / Tarea F10-Task01 (P0) y Tarea 10.7
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Privacidad, confidencialidad y protección de datos sensibles)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/exam-service/Code.gs`
- **Dependencias Expuestas:** Expediente del estudiante, casos de seguimiento y permisos por rol
- **Descripción del Alcance:**
  Garantizar el aislamiento estricto de las notas confidenciales y expedientes de consejería/orientación respecto a docentes generales y personal no autorizado.
  Requisitos Funcionales:
  1. Establecer permisos diferenciados para consultar, crear, modificar, revisar, aprobar, cerrar, reabrir, exportar, eliminar y consultar evidencias.
  2. Verificar que las notas de seguimiento de consejería sólo sean accesibles para los roles autorizados (`Consejeros`, `Orientación`, `Dirección`).
  3. Bloquear consultas directas a la hoja `CasosSeguimiento` por identificadores manipulados.
  4. Anonimizar o filtrar observaciones confidenciales en reportes generales de asistencia o expediente.
  5. Si existen disputas o requerimientos contradictorios entre el nivel de visibilidad institucional y la confidencialidad del profesional, implementar parámetros de visibilidad configurables en la plataforma (`ConfiguracionAcademica`) para definir el nivel de restricción por departamento.
- **Criterios de Aceptación:**
  - Un docente no puede consultar notas confidenciales de consejería de un alumno.
  - Las consultas no autorizadas registran eventos `UNAUTHORIZED_ACCESS_ATTEMPT`.
  - Las configuraciones de visibilidad disputadas son parametrizables desde la plataforma.
- **Estado:** Pendiente

---

<!-- ID: F11-TASK01 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md ; Pendientes.md ; pendientes/Secretaria/Pendientes.md -->
### [ ] [F11-TASK01] Garantizar el aislamiento y la confidencialidad de los expedientes de bienestar
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.

**Otros títulos originales:**
- Fortalecer la seguridad, privacidad y aislamiento de expedientes de bienestar estudiantil
- **Hallazgo de origen:** sección 2.C.3 (seguridad/confidencialidad de observaciones de Consejería y Orientación) y sección 5.8-9 (riesgo P0 de privacidad).
- **Severidad:** Crítica. **Objetivo:** impedir que docentes generales u otros roles no autorizados accedan a notas, expedientes y seguimientos de bienestar.
- **Acción ejecutable:** verificar y completar controles de autorización por rol, alcance y relación institucional en cada lectura/escritura; aislar observaciones confidenciales; registrar intentos no autorizados y probar accesos positivos y negativos.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `CasosSeguimiento`, `CitasOrientacion`, endpoints y vistas consumidoras.
- **Dependencias/riesgos:** modelo de roles y permisos, identidad autenticada y auditoría de accesos; exposición de datos sensibles si una ruta omite el control.
- **Alcance:** expedientes y observaciones de bienestar/orientación; no ampliar permisos generales por conveniencia.
- **Criterios de aceptación:** roles no autorizados no pueden consultar ni modificar datos confidenciales por ninguna ruta; los accesos autorizados conservan la funcionalidad; cada rechazo queda trazado sin revelar el contenido protegido.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** commit de implementación 0aa33574d9112acb0757c18b4f78ca8595d84aeb; contrato Node.js 24: 26/26 PASS; suite Node.js de repositorio: 26/26 PASS; sintaxis Apps Script/JS y git diff --check PASS; Department Scope, Exam-Service security, Academic-Service auth, SACE, Task-Service, Hierarchical Configuration, Department Reference Consumers y Accounting Import Preflight SUCCESS. **Discrepancia:** reconciliada. RegistrosOrientacion no existe en el backend; las fuentes reales protegidas son CasosSeguimiento (acciones/actas) y CitasOrientacion (notas confidenciales). No se creó una hoja ficticia.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área II (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Privacidad y protección de datos sensibles de menores)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** CasosSeguimiento, CitasOrientacion, AsignacionesAmbitosRoles
- **Descripción del Alcance:**
  Garantizar el aislamiento estricto de notas confidenciales de orientación y casos de bienestar respecto a docentes generales, bloqueando accesos por identificador manipulado y registrando auditoría `UNAUTHORIZED_ACCESS_ATTEMPT`.
- **Criterios de Aceptación:**
  - Un docente sin rol autorizado no puede consultar notas privadas de orientación de un estudiante.
- **Estado histórico anterior:** Completada en código/CI (C1.962); BETA-FUNC-133 pendiente de ejecución contra Apps Script/Sheets reales.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 83-98; clave F11-Task03; asignación única: Secretaria -->

---

<!-- ID: F19-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
- **Cierre técnico C1.962:** identidad firmada y rol verificado en cada handler; autorización por ámbito académico efectivo; ResponsableID no se acepta como prueba de asignación; citas verifican orientador asignado y ámbito; estudiante/tutor solo ve sus citas propias/vinculadas tras validar relación y permiso académico, con notas confidenciales redactadas.
- **Protecciones adicionales:** payload de acciones JSON validado y fail-closed; ScriptLock en mutaciones; IDs UUID; auditoría de denegaciones sin notas privadas; reportes agregados sin conteos de casos excluidos; snapshots de casos reutilizados en lecturas por lotes.
- **Pendiente no bloqueante:** BETA-FUNC-133 requiere entorno desplegado y datos sintéticos; no se desplegó ni se consultaron hojas reales.

### [ ] [F19-TASK02] Implementar devolución y recepción formal de activos bajo custodia
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones B, C.2.6, D, E/F19-06 y registro posterior TASK-020.
- **Severidad:** Crítica. **Objetivo:** cerrar correctamente la custodia y liberar o enviar a mantenimiento el activo devuelto.
- **Acción ejecutable:** implementar `returnAssetCustody` con bloqueo transaccional; exigir asignación activa; registrar fecha, custodio, receptor, condición física y acta; si el activo está dañado/incompleto, cambiarlo a mantenimiento y crear orden; si está conforme, limpiar custodio y dejarlo disponible; impedir nuevas asignaciones si el activo no está disponible.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `assignAssetCustody`, `getAssetAssignments`, `manageAssetItem`, `manageMaintenanceOrder`, `ROLE_PERMISSIONS`, `doPost`, `js/accounting.js`, hojas `ActivosPatrimoniales`, `AsignacionesActivos`, `MantenimientoOrdenes`.
- **Dependencias/riesgos:** estado operativo del activo, actas, mantenimiento y permisos; riesgo de doble custodia, reasignación de activos dañados o pérdida del historial de entrega.
- **Alcance:** devolución, inspección y liberación; no eliminar actas ni permitir devolución de una asignación ya cerrada.
- **Criterios de aceptación:** solo asignaciones activas pueden devolverse; cierre registra fecha/receptor/condición/acta; activo conforme pasa a available; activo dañado pasa a maintenance con orden; asignación de activos no disponibles es rechazada; operación idempotente.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-020/F19-Task02 registra el diagnóstico y el plan, pero no se encontró un resultado posterior que demuestre la implementación. No se marca completada por la sola existencia del plan.
- **Evidencia de cierre:** pendiente; falta evidencia de endpoint, UI, permisos y pruebas de devolución.

---

<!-- ID: F19-TASK16 | Fuentes: AUDITORIAS/AUDITORIA_FASE_19_INVENTARIO_ACTIVOS_MANTENIMIENTO.md -->
### [ ] [F19-TASK16] Hacer idempotente el registro de bajas patrimoniales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-142, REQ-EXP-015, evidencia sobre `registerAssetDisposal`.
- **Severidad:** Crítica. **Objetivo:** impedir que reintentos o solicitudes repetidas generen múltiples bajas del mismo activo.
- **Acción ejecutable:** exigir estado patrimonial elegible; usar clave/id de disposición única y lock; registrar una sola acta y transición de estado; reintentos deben devolver la baja existente sin repetir efectos.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `registerAssetDisposal`, `getAssetDisposals`, `ActivosPatrimoniales`, `BajasBienes`.
- **Dependencias/riesgos:** custodia, mantenimiento, contabilidad y actas; riesgo de doble baja o registros patrimoniales inconsistentes.
- **Alcance:** baja lógica y expediente; no eliminar activo ni su historial.
- **Criterios de aceptación:** una disposición por activo/evento; duplicados bloqueados; estado y acta se actualizan atómicamente; auditoría registra actor, motivo y fecha; historial consultable.
- **Prioridad:** P0 (asignada por severidad crítica de AUD-NG-142). **Estado:** Pendiente. **Tipo:** nueva tarea derivada de hallazgo posterior.
- **Evidencia de cierre:** pendiente; AUD-NG-142 documenta que la función no es idempotente.

---

<!-- ID: F22-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK03] Persistir un certificado probatorio inmutable al completar válidamente cada proceso de firma
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones B, C.7, D/F22-19, G.3 y H P0; ampliación AUD-NG-061.
- **Severidad:** Crítica. **Objetivo:** conservar un expediente probatorio descargable y verificable de cada documento firmado.
- **Acción ejecutable:** generar certificado final como artefacto independiente (PDF/JSON firmado según diseño), persistirlo en Drive con ID/version/hash y vincularlo al CUV; incluir documento y versión, firmantes ordenados, roles verificados, correos, timestamps, IP obtenida de fuente confiable, tokens y hash del documento; generar solo cuando todos los pasos requeridos estén completados y válidos.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `generateSignatureAuditCertificate`, `registerDocumentSignature`, `checkAdvancedSignatureStatus`, `backend/accounting-service/Code.gs`, `verifySchoolDocumentByCUV`, `FirmasConformidades`, `DocumentosEscolaresEmitidos`.
- **Dependencias/riesgos:** F22-Task02, F22-Task04, flujo de múltiples firmantes y estados de trámite; riesgo de declarar completado un trámite pendiente/cancelado o no conservar evidencia.
- **Alcance:** certificado final y pista probatoria; no tratar un objeto JavaScript devuelto en memoria como certificado persistido.
- **Criterios de aceptación:** certificado almacenado e inmutable; se genera una sola vez al completar todos los firmantes; estados Pendiente/Cancelada/Vencida/Rechazada nunca se etiquetan como exitosos; orden y firmas se validan; CUV permite recuperar certificado y verificar hashes; correcciones generan nueva evidencia versionada.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Reconciliación:** TASK-040/F22-Task03 registró generador y 227/227 pruebas, pero AUD-NG-061 encuentra certificado solo en memoria, sin persistencia ni disparador automático, y clasifica cualquier estado distinto de Rechazado como CompletadoConExito. Coordinar con TASK-351/AUD-NG-061 para la verificación CUV sin duplicar.
- **Evidencia de cierre:** pendiente; no existe evidencia de certificado independiente persistido y emitido tras finalización válida.

---

- **Subflujo C1.749:** el resumen de auditoría queda limitado a documento/hash/versión exactos; no constituye certificado probatorio ni cierra la tarea. Pendiente: artefacto independiente en Drive, disparador de finalización validada, PSC real y flujo multifirmante.

<!-- ID: F22-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md -->
### [ ] [F22-TASK04] Integrar firma electrónica avanzada con PSC real y proteger credenciales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** secciones A.1.6, B, C.7, D/F22-16/F22-38, G.3 y H P0; ampliaciones AUD-NG-062 y AUD-NG-063.
- **Severidad:** Crítica. **Objetivo:** distinguir conformidad simple de firma avanzada verificable bajo el marco legal hondureño.
- **Acción ejecutable:** diseñar adaptador desacoplado para PSC acreditado; enviar solicitud real autenticada con documento/hash; validar callback por firma del proveedor, token/nonce, certificado X.509, cadena de confianza, sello de tiempo y hash recuperado del PDF; almacenar secretos en gestor de secretos/PropertiesService protegido, nunca en texto claro en hojas.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `configureAdvancedSignatureProvider`, `getAdvancedSignatureProviderConfig`, `createAdvancedSignatureRequest`, `checkAdvancedSignatureStatus`, `ConfiguracionFirmaAvanzada`, `TransaccionesFirmaAvanzada`, `ROLE_PERMISSIONS`, `doPost`.
- **Dependencias/riesgos:** proveedor PSC acreditado, credenciales, PKI, certificados, callback y F22-Task02/03; riesgo crítico de aceptar estados falsos o exponer API keys.
- **Alcance:** integración real y verificación criptográfica; no afirmar firma avanzada por un estado local ni usar proveedor predeterminado simulado como prueba.
- **Criterios de aceptación:** comunicación real con endpoint PSC; callback autenticado y anti-replay; certificado y cadena validados; hash corresponde al PDF final; estado no puede cambiarse por payload libre; secretos cifrados/gestionados fuera de hojas; auditoría completa de transacción.
- **Prioridad:** P0. **Estado:** Pendiente.

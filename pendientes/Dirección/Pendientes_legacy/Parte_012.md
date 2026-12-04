- **Evidencia de cierre:** pendiente; el informe identifica reportes configurables parcialmente implementados y ausencia de persistencia de vistas personalizadas.

---

<!-- ID: F30-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_30_CONSOLIDACION_CERTIFICACION_MEJORA_CONTINUA.md -->
### [ ] [F30-TASK10] Clasificar tickets automáticamente y calcular SLA de soporte
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F30-13; tickets sin severidad automática ni tiempos límite.
- **Severidad:** Alta / P1. **Objetivo:** priorizar incidencias y hacer visible el tiempo de respuesta comprometido.
- **Acción ejecutable:** ampliar `TASK-279` y `TASK-318` con clasificación P0-P3 basada en reglas explicables, categoría, impacto, urgencia, SLA por severidad/horario, pausas justificadas, escalamiento y notificación de vencimiento.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `submitProblemTicket`, `getProblemTickets`, `replyProblemTicket`, `TicketsReporteProblemas`, bandeja personal/departamental.
- **Dependencias/riesgos:** TASK-279 (clasificación/SLA), TASK-318 (bandeja personal/SLA), TASK-316 (notificaciones); riesgo de falsos positivos o cambios de severidad sin auditoría.
- **Alcance:** soporte institucional; no convertir clasificación automática en cierre automático ni alterar el historial de tickets.
- **Criterios de aceptación:** severidad/categoría calculadas con reglas versionadas; usuario puede solicitar revisión; SLA medido con calendario institucional; pausas/escalamiento auditados; bandeja muestra vencimiento y responsable; pruebas de prioridades, horarios no laborables y reapertura.
- **Prioridad:** P1. **Estado:** Pendiente (ampliación de TASK-279/TASK-318).
- **Evidencia de cierre:** pendiente; F30-13 señala que el módulo de tickets carece de clasificación automática y cálculo de SLA.

---

<!-- ID: F31-TASK08 | Fuentes: AUDITORIAS/AUDITORIA_FASE_31_DISENADOR_UNIVERSAL_DOCUMENTOS_PLANTILLAS.md -->
### [ ] [F31-TASK08] Gestionar estilos corporativos globales y encabezados diferenciados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F31-03; plan G.8.
- **Severidad:** Alta / P1. **Objetivo:** mantener identidad visual consistente con encabezados/pies por página y estilos reutilizables.
- **Acción ejecutable:** ampliar `configFormatoJSON` con bibliotecas versionadas de estilos, logotipo, tipografía, márgenes, encabezado primera página y páginas pares/impares; permitir herencia por institución/departamento y previsualización.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `PlantillasEscolares`, `configFormatoJSON`, editor WYSIWYG y generador PDF.
- **Dependencias/riesgos:** F26-Task01 (ámbitos), F26-Task02 (formatos regionales), F31-Task01; riesgo de sobrescribir estilos locales o generar diferencias entre vista previa y PDF.
- **Alcance:** estilos de presentación y herencia; no alterar contenido legal ni permitir recursos externos inseguros.
- **Criterios de aceptación:** estilos versionados por ámbito; precedencia definida; primera página/par/impar configurables; render consistente; previsualización; cambios auditados; pruebas de múltiples plantillas, departamentos y exportación.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz B identifica formato básico, pero falta biblioteca corporativa y encabezados diferenciados.

---

<!-- ID: F33-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK04] Crear consola unificada de trámites y bandejas operativas por SLA
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** Fase 33-16 y riesgo G.3.
- **Severidad:** Alta / P1. **Objetivo:** permitir a Secretaría y Dirección supervisar trámites por estado, prioridad, departamento, responsable y vencimiento.
- **Acción ejecutable:** implementar bandeja central con filtros, búsqueda, paginación, semáforos de SLA, asignación, historial y acciones permitidas por rol; obtener contadores desde backend y no desde arreglos locales.
- **Archivos/módulos:** dashboards de Secretaría/Dirección, `js/ui-common.js`, `backend/user-service/Code.gs`, `getAdministrativeRequests`, `SolicitudesTramites`.
- **Dependencias/riesgos:** TASK-221/TASK-318 (bandejas personales/departamentales y SLA), TASK-279 (clasificación de tickets, solo como patrón de SLA); riesgo de exponer trámites de otros departamentos o mostrar estados desactualizados.
- **Alcance:** bandeja de trámites; no duplicar la bandeja general de trabajo ni reutilizar sin adaptación el SLA de tickets.
- **Criterios de aceptación:** filtros aplicados server-side; autorización por rol/departamento; SLA con calendario y prioridad; asignación/acciones auditadas; paginación estable; estados de carga/error; pruebas multirol, vencimiento, reasignación y acceso cruzado.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el portal familiar lista solicitudes, pero falta consola centralizada para Secretaría y Dirección.

---

<!-- ID: F33-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_33_FORMULARIOS_INSTITUCIONALES_TRAMITES_DIGITALES.md -->
### [ ] [F33-TASK05] Implementar distribución dinámica y delegación temporal de responsables
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** Fase 33-08 y plan H.5.
- **Severidad:** Alta / P1. **Objetivo:** asignar automáticamente trámites al responsable correcto según departamento/grado y cubrir ausencias sin transferir privilegios permanentes.
- **Acción ejecutable:** definir reglas de enrutamiento por tipo de trámite, institución, departamento y grado; permitir delegación temporal con inicio/fin, acciones permitidas, sustituto, revocación y registro de ambos actores.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `saveApprovalWorkflow`, `processWorkflowDecision`, `FlujosAprobacion`, `ROLE_PERMISSIONS`.
- **Dependencias/riesgos:** F30-Task08 (delegación temporal), F23-Task12 (delegación en motor de workflows), AUD-NG-024 (identidad del revisor); riesgo de delegación circular, fuera de ámbito o autoaprobación.
- **Alcance:** asignación/delegación de trámites; no modificar rol base ni delegar acciones no permitidas.
- **Criterios de aceptación:** reglas versionadas; asignación server-side; delegación con vigencia y revocación; actor original y sustituto trazables; restricciones de autoaprobación; pruebas de expiración, ausencia, departamento y conflictos.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existen flujos secuenciales, pero el plan identifica falta de distribución dinámica y sustitución temporal.

---

<!-- ID: F34-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md -->
### [ ] [F34-TASK05] Registrar historial de asignaciones, reasignaciones y traspasos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F34-04 y CAR-F34-07.
- **Severidad:** Alta / P1. **Objetivo:** conocer quién asignó o reasignó cada expediente, a quién, cuándo y por qué motivo.
- **Acción ejecutable:** crear bitácora append-only de asignaciones con solicitud, actor, responsable anterior/nuevo, departamento, motivo, timestamp, estado y origen de la regla; validar que el responsable esté activo y pertenezca al ámbito; permitir revisión colegiada cuando corresponda.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `processWorkflowDecision`, `updateRequestStatus`, `FlujosAprobacion`, `SolicitudesTramites` y nueva hoja `HistorialAsignacionesTramites`.
- **Dependencias/riesgos:** F30-Task08 (delegación temporal), F33-Task05 (distribución dinámica), AUD-NG-024 (identidad del revisor); riesgo de asignar a usuarios inactivos o perder trazabilidad.
- **Alcance:** historial y validación de asignaciones; no sustituir el motor de workflow ni permitir que el cliente asigne responsables arbitrarios.
- **Criterios de aceptación:** cada traspaso append-only; actor derivado de sesión; responsable activo/ámbito validado; motivo obligatorio; asignación múltiple/collegiada con reglas explícitas; pruebas de usuario inactivo, departamento ajeno, delegación vencida y reasignación concurrente.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el backend permite reasignar, pero no conserva historial ni valida todos los casos de pertenencia/actividad.

---

<!-- ID: F37-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md -->
### [ ] [F37-TASK05] Diagnosticar registros huérfanos y desalineados entre departamentos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** F37-12; PT-F37-31; CAR-F37-12.
- **Severidad:** Alta / P1 según el plan I. **Objetivo:** identificar registros almacenados en un destino distinto del propietario esperado y relaciones huérfanas.
- **Acción ejecutable:** implementar escaneo de integridad que compare entidad, ámbito, catálogo de destino y relaciones; generar informe con ubicación real/esperada, origen de escritura, impacto y prioridad; permitir exportar hallazgos.
- **Archivos/módulos:** `backend/developer-service/Code.gs`, `CatalogoSpreadsheets`, `RegistroEventos`, `AuditoriaMigraciones` y servicios Academic/Accounting.
- **Dependencias/riesgos:** F37-Task01/02/03, F30-Task02, F29-Task18; riesgo de marcar como error un registro histórico válido o reparar sin preservar relaciones.
- **Alcance:** diagnóstico y reporte; la reparación se ejecuta solo mediante F37-Task09 y aprobación.
- **Criterios de aceptación:** escaneo de todas las áreas; destino esperado/real; referencias huérfanas y duplicados diferenciados; evidencia/correlationId; exportación de resultados; pruebas de hoja incorrecta, referencia rota y registro histórico legítimo.
- **Prioridad:** P1 en el plan I; la bitácora histórica asigna P0 a Task05. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; PT-F37-31 confirma que no existe diagnóstico de registros mal asignados.

---

<!-- ID: F37-TASK10 | Fuentes: AUDITORIAS/AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md -->
### [ ] [F37-TASK10] Automatizar pruebas de aislamiento y enrutamiento interdepartamental
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** PT-F37-01..PT-F37-32; fallos de destino, proyección, referencias, idempotencia y diagnóstico.
- **Severidad:** Alta / P1. **Objetivo:** prevenir regresiones en límites entre departamentos y servicios.
- **Acción ejecutable:** ampliar AUD-NG-161 con fixtures multiinstitución/departamento, roles, esquemas, destinos, referencias y concurrencia; verificar que los endpoints devuelvan solo campos permitidos y que escrituras fuera de ámbito se rechacen.
- **Archivos/módulos:** `tests/regression/academic-grading-suite.js`, servicios User/Academic/Accounting/Developer, entorno de pruebas aislado.
- **Dependencias/riesgos:** F37-Task01..Task09, AUD-NG-161; riesgo de contaminar datos reales o de aprobar pruebas estructurales sin validar efectos.
- **Alcance:** pruebas conductuales aisladas; no usar hojas productivas ni enviar notificaciones reales.
- **Criterios de aceptación:** 32 escenarios reproducibles; fixtures con dos sedes/departamentos; pruebas positivas/negativas; no fuga de campos; escrituras idempotentes; limpieza/rollback; evidencia por escenario y versión.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la matriz de 32 pruebas contiene fallos funcionales que deben convertirse en regresiones automatizadas.

---

<!-- ID: F39-TASK07 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK07] Crear tablero directivo de avance de digitalización por departamento
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** 3.11 y CAR-F39-11; P21 no aprobado.
- **Severidad:** Alta / P1. **Objetivo:** supervisar volumen inventariado, migrado, pendiente, duplicado y con errores por área.
- **Acción ejecutable:** construir dashboard con métricas derivadas de `InventarioDocumentalLegado`, lotes y manifiestos; segmentar por departamento, tipo, periodo y estado; mostrar frescura, responsable y tendencia.
- **Archivos/módulos:** dashboard Dirección, `backend/developer-service/Code.gs`, `InventarioDocumentalLegado`, reportes institucionales.
- **Dependencias/riesgos:** F39-Task01/02/05/08, F24-Task03/07 y F30-Task12; riesgo de porcentajes engañosos si los denominadores no están completos.
- **Alcance:** métricas de progreso; no inferir digitalización completa a partir de archivos cargados sin verificación.
- **Criterios de aceptación:** conteos por estado/departamento; denominador y fecha de actualización visibles; conciliación con inventario; permisos por rol; filtros y exportación; pruebas con lotes parciales y documentos rechazados.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no existe dashboard de avance de digitalización por departamento.

---

<!-- ID: F39-TASK19 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK19] Implementar búsqueda documental por metadatos y contenido
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** CAR-F39-14; búsqueda cruzada insuficiente por expediente, fecha y tipo.
- **Severidad:** Media / P1. **Objetivo:** localizar documentos digitales e históricos por atributos y contenido extraído autorizado.
- **Acción ejecutable:** indexar tipo, fecha, departamento, expediente, CUV, hash, origen y estado; incorporar texto extraído de DOCX/PDF/OCR cuando exista; aplicar permisos/ámbitos a cada resultado y permitir filtros cruzados.
- **Archivos/módulos:** servicios Academic/User/Developer, `DocumentosEstudiante`, `DocumentosEscolaresEmitidos`, índice de búsqueda y portal documental.
- **Dependencias/riesgos:** F39-Task01/04/05, F32-Task10 (OCR), F37-Task02 (proyección mínima); riesgo de indexar texto sensible y devolver resultados de otro departamento.
- **Alcance:** búsqueda por metadatos y texto autorizado; no indexar contenido sin política de privacidad/retención.
- **Criterios de aceptación:** metadatos normalizados; filtros por expediente/fecha/tipo/departamento; texto indexado solo con permiso; resultados respetan ABAC; reindexación y eliminación controladas; pruebas multiárea, documento revocado y texto confidencial.
- **Prioridad:** P1. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; CAR-F39-14 requiere búsqueda cruzada por metadatos y contenido.

---

<!-- ID: TASK-169 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-169] Implementar el checklist configurable de incorporación de empleados (Onboarding)
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_16_RECURSOS_HUMANOS.md` / Sección F (Brecha F.4) y Sección H (P1)
- **Prioridad:** P1

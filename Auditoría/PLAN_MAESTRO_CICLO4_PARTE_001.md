# Plan Maestro IMA — Ciclo 4, parte activa 001

**Fecha:** 2026-12-05 · **Rama:** NG_beta_0.0.0.1_work  
**Autoridad:** Normas_Desarollo.md 1.12  
**Función:** registro oficial de tareas activas del Ciclo 4. Complementa el índice del Plan Maestro; no es un registro de auditoría.

## C4-002 — TASK-153 USER departmental document delivery / efectos externos (C3.089)

**Estado:** EN EJECUCIÓN · **Prioridad:** P0  
**Alcance:** registerDepartmentalDocumentDelivery, retryDepartmentalDocumentDelivery, revokeDepartmentalDocumentDeliveryLink y dispatchDocumentDelivery_.

### Requisitos que deben conservarse
- Identidad y ámbito institucional/departamental del remitente; permisos SHARE y REVOKE_ACCESS.
- Documento emitido, snapshot, destinatario, hash y versión coincidentes.
- Consentimiento de correo validado antes de enviar; canal soportado.
- Idempotencia de registro y deduplicación de notificaciones.
- ScriptLock para reserva/escritura y revocación; revalidación de actor/ámbito/permiso bajo lock donde corresponde.
- No mantener el lock durante llamadas externas.
- Control de estado de enlace, expiración y documento vigente antes y después del efecto externo.
- Estados de despacho, correo, acuse y enlace independientes y coherentes.
- Registro de eventos y errores recuperables; no filtrar contenido, Drive IDs ni URLs privadas.
- Apertura y recepción no se infieren de que una notificación haya sido aceptada por la bandeja interna.

### Investigación de referencia aplicada
- Google Classroom API: cursos, CourseWork, StudentSubmissions, return/turnIn, OAuth scopes por recurso y notificaciones Pub/Sub. Referencia de flujo: distribuir actividad → recibir entrega → revisar/devolver; la notificación es un evento, no la entrega misma.
- Xero Invoices: factura/bill con estado, historial, archivos adjuntos, envío por correo y OnlineInvoiceUrl; la URL no está disponible para borradores. BankTransactions es una entidad separada y no equivale a estados de cuenta ni pagos aplicados.
- QuickBooks Online: facturación, gastos, conciliación y reportes centralizados; funciones varían por plan/país.
- Opiniones Capterra consultadas: Classroom recibe elogios por facilidad e integración, con quejas de notificaciones saturadas, navegación histórica y reportes/gradebook limitados. QuickBooks recibe elogios por acceso remoto/facturación, con quejas de precios, glitches, desconexiones y soporte. Son opiniones de usuarios, no prueba técnica ni consenso universal.
- Decisión IMA: separar documento, entrega, notificación interna, correo, enlace, apertura y acuse; idempotencia por transición/destinatario; estados auditables; revocación efectiva y reintentos sin duplicados.

Fuentes:
- https://developers.google.com/workspace/classroom/guides/coursework-integration
- https://developers.google.com/workspace/classroom/guides/auth
- https://developers.google.com/workspace/classroom/best-practices/push-notifications
- https://developer.xero.com/documentation/api/accounting/invoices
- https://developer.xero.com/documentation/api/accounting/banktransactions
- https://www.capterra.com/p/186631/Google-Classroom/reviews/
- https://www.capterra.com/p/190778/QuickBooks-Online/reviews/
- Ver matriz extendida: docs/research/PLATAFORMAS_REFERENCIA_FUNCIONAL.md.

### Auditoría integrada única — código en HEAD 85bd274
1. dispatchDocumentDelivery_ revalida identidad/scope/SHARE antes y después del efecto externo, pero al releer la fila solo comprueba ACEPTADO_POR_PLATAFORMA; no comprueba si el enlace fue revocado o expiró durante la llamada. Puede sobrescribir el estado de despacho tras una revocación concurrente.
2. retryFailedNotificationsQueue sí es el mecanismo efectivo de reintento y syncDepartmentalDocumentEmailRetry_ actualiza el estado documental. Sin embargo, la cola actual mantiene ScriptLock durante MailApp.sendEmail y reintenta usando el email almacenado sin revalidar consentimiento, cuenta activa, dirección actual ni estado/expiración del enlace documental.
3. retryDepartmentalDocumentDelivery lee la fila antes de dispatch; el estado mutable debe validarse contra la fila vigente antes de confirmar el efecto.
4. user-document-delivery-permission.contract.test.js cubre denegación/preflight, pero no el ciclo completo ni la carrera revoke-vs-dispatch o reintento de email. C3.088 E2E cubre outbox/apertura, no los cuatro efectos externos.
5. Registro y revocación ya conservan controles bajo ScriptLock; no eliminarlos. No ejecutar la llamada externa dentro del lock.

### Plan de implementación
A. En el cierre de dispatch, consultar el estado vigente y no sobrescribir REVOCADO/EXPIRADO; registrar estado/evento consistente.
B. Añadir E2E/contratos de register/retry/revoke/dispatch con permisos positivos/negativos, snapshot, consentimiento, dedupe, errores externos y lock.
C. Habilitar reintento real de email pendiente sin duplicar la notificación interna; reservar el intento bajo lock, evitar envíos concurrentes y recuperar intentos abandonados con timeout definido.
D. Probar carreras entre register/retry/revoke/dispatch y cambios de documento/destinatario/consentimiento.
E. Ejecutar Node contracts/E2E, node --check, diff-check y Actions. Beta real se registra aparte.

**Criterio de cierre:** todos los requisitos y escenarios anteriores pasan con evidencia; solo entonces marcada como completada y checkpoint. Apps Script/Sheets/Drive real se clasifica separadamente como beta.

## C4-003 — Deduplicación global de tareas
**Estado:** EN EJECUCIÓN. Auditoría integrada y plan en parte 013; inventario de 248 segmentos en INVENTARIO_FUENTES_PARTE_001/002; primer barrido Contabilidad en parte 014. Contrastar ID, título, objetivo, criterios, dependencias y comportamiento entre Plan Maestro, siete backlogs y hallazgos. Clasificar duplicado exacto / solapamiento parcial / independiente. Registrar ID canónico, aliases, requisitos fusionados, dependencias y procedencia. No eliminar IDs ni fusionar tareas distintas.

## C4-004 — Normalización de formato y estados
**Estado:** PENDIENTE. Formato obligatorio: ID/aliases; título; departamento/módulo; objetivo; requisitos funcionales/técnicos; seguridad/privacidad/integridad; alcance/exclusiones; dependencias; referencias; archivos; criterios numerados; pruebas local/CI/beta; prioridad/orden; estado; evidencia/commit/checkpoint; siguiente tarea.
Ninguna tarea hereda marcada como completada en Ciclo 4. Los checks previos son historia; cada cierre exige revalidación y evidencia nueva.

## C4-001 — Consolidación normativa y migración de artefactos de auditoría
**Estado:** EN EJECUCIÓN. NDASC 1.11 concentra el proceso operativo; las auditorías dejan de ser fuente de tareas. Migrar todas las tareas abiertas/hallazgos accionables al Plan Maestro, reconciliar IDs/duplicados y retirar informes únicamente después de verificar su contenido. El árbol tiene 583 archivos bajo Auditoría, incluidos informes, planes, contratos, índices, checkpoints y partes históricas; no se borran en lote.


### Avance parcial C4-002 — corrección de carrera de revocación/expiración
- Código modificado: backend/user-service/Code.gs; dispatch ahora relee el estado vigente al terminar la llamada externa y no sobrescribe enlaces REVOCADO/EXPIRADO/no activos. Si detecta expiración durante el despacho, marca EXPIRADO, registra evento y conserva el lock de escritura.
- Pruebas añadidas: tests/contracts/user-document-delivery-permission.contract.test.js; cubren revocación concurrente y expiración detectada al confirmar el efecto.
- Commit de código: 30d4c54184a2dda804ee82d7bf27838f4f34427c.
- Commit de contratos: bcbf34529fbb2e865214db6fdab205dfc9602ecf.
- GitHub Actions Developer Service Registry, run 47466262634, SHA bcbf345: **1,501/1,501 Node tests PASS**, 0 fallos; node --check de los servicios/archivos del workflow PASS; git diff --check PASS.
- IMA Critical Data Operations run 47466249565, SHA 30d4: contratos contables/académicos y sintaxis PASS; diff-check del commit PASS. El paso adicional de diff acumulado desde C3.020 falló por whitespace histórico en archivos legacy no modificados por esta tarea; no es un fallo de prueba funcional.
- **C4-002 sigue EN EJECUCIÓN:** falta endurecer la cola existente de reintentos de correo (lock/consentimiento/enlace), cobertura E2E de los cuatro handlers y pruebas integradas de idempotencia/concurrencia. No marcar marcada como completada todavía.


## Migración del registro activo de tareas de auditoría — fuente 2026-12-04

**Fuente migrada:** tareas_auditoria_20261204.md (8,702 caracteres). Se incorpora al Plan Maestro y deja de ser fuente operativa. Estados previos son historia; el estado Ciclo 4 queda PENDIENTE DE REVALIDACIÓN. Las entradas repetidas se consolidan sin borrar requisitos ni procedencia.

### PM-HIST-001 — TASK-153-INV-01 / Inventario institucional (F41-08)
- **Histórico:** C3.039; Developer Service Registry Contract #47438815736, 1,421/1,421 PASS y runtime focalizado PASS.
- **Alcance preservado:** ubicaciones, Kardex, conteos físicos, movimientos/transferencias, valorización, exportaciones y reposición; ownership institucional mientras no exista ownership departamental canónico.
- **Relación:** subalcance TASK-153 global; no cierra otros recursos ni aceptación beta.
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN de requisitos/código/pruebas; no hereda cierre.

### PM-HIST-002 — PROC-IMA-001 / Migración documental y checkpoints
- **Histórico:** cierre C3.073 tras 911 documentos textuales revisados; se reportaron 0 archivos por encima de 20,000 caracteres en el inventario de entonces.
- **Fases preservadas:** normas, Plan Maestro, tareas/checkpoints, contexto histórico, organigrama/inventario, plan funcional, completadas, pendientes, metodología, beta_test, changelogs, mapa SACE, inventario de repositorio, instrucciones, estándares de reactivos, backlogs departamentales y mapa de dependencias.
- **Relación actual:** la consolidación normativa y la migración de hallazgos solicitada ahora es una nueva unidad C4-001; el cierre histórico C3.073 no la cubre.
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN de inventario y cierre.

### PM-HIST-003 — AUD-NG-393 / Recuperación y conciliación de tareas (duplicado unificado)
- **Duplicación encontrada:** dos encabezados AUD-NG-393 en el registro fuente describían el mismo objetivo, prioridad y origen. Se consolidan bajo un único ID canónico; no se crean dos tareas.
- **Procedencia preservada:** C3.074 reportó 102 segmentos en un registro y 103 en otro; ambos conteos se mantienen como discrepancia histórica del empaquetado. El snapshot recuperado desde commit 6644610a62551c1327e8665103f3698ea85ffb7e reportó 685 IDs únicos en 702 bloques.
- **Conciliación C3.075/C3.076:** Plan Maestro vigente 1,351 IDs únicos; backlogs actuales 689; 671 faltantes de Otros con bloque original localizable; nueve IDs actuales no indexados TASK-685…TASK-693 preservados; diez IDs legacy-only; Docente 129/129. TAREA-F4-P1-07 reasignada a Dirección.
- **Conteos históricos:** 1,346 fue la intersección del snapshot original; 1,350 no se reprodujo; 1,351 es el conteo vigente documentado. No se localizó commit de recuperación del faltante Docente histórico, por lo que no se inventa esa trazabilidad.
- **Resultado histórico:** C3.076 registró la conciliación cerrada. 
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN de unicidad/IDs contra las fuentes actuales; la duplicación textual del registro queda consolidada aquí.

### PM-HIST-004 — TASK-153 / F41-08 — secuencia C3.077 a C3.080
- **C3.077:** getNews conservado; firma ACADEMIC v2 con canonicalización recursiva, identidad verificada, exclusión de credenciales transitorias y compatibilidad legacy; justificaciones con deduplicación bajo ScriptLock por estudiante/fechas/período, conflictos/ambigüedad explícitos y estados Rechazada/Cancelada terminales. Actions 47454360525: 1,430/1,430 PASS; 18 verificaciones V8 PASS. Run 47454360523 reportó whitespace acumulado en legacy.
- **C3.078:** recheck idempotente de createAdmissionRequest bajo ScriptLock y retorno cacheado antes de abrir Sheets; Actions 47454973120: contratos Node, 16 node --check, diff-check PASS y 4 verificaciones V8 PASS.
- **C3.079:** ACADEMIC/ACCOUNTING reutilizan Spreadsheet/contexto local, sin autorización interservicio/lock adicional; ACADEMIC permiso dinámico una vez, ACCOUNTING mantiene lock/ownership local; Actions 47456130183: 1,438/1,438 PASS, 16 node --check y diff-check PASS.
- **C3.080:** elimina revalidación local redundante de grants/políticas y reutiliza contexto verificado; Developer Service Registry 47457318298: 1,444/1,444 Node/E2E PASS, 16 node --check y diff-check PASS; Critical Data Operations 47455975622: 134/134 contratos PASS, con warning de whitespace histórico.
- **Siguiente alcance histórico:** matriz de aceptación de seis criterios y E2E por endpoint; TASK-153 global permanecía abierta.
- **Estado Ciclo 4:** PENDIENTE DE REVALIDACIÓN integral. Estos cuatro checkpoints se mantienen como evidencia histórica consolidada, no como cierre automático.

**Resultado de migración:** 10 entradas fuente (incluidos dos encabezados repetidos de AUD-NG-393 y cuatro avances C3.077–C3.080) se reorganizan en cuatro registros canónicos. Ningún ID ni discrepancia histórica se elimina; las entradas repetidas se unifican semánticamente.

## Avance C4-001 — consolidación normativa y saneamiento inicial
- Fuente normativa unificada: Normas_Desarollo.md 1.11, ahora integra el ciclo operativo, los estándares de presentaciones, el manual psicométrico de reactivos y los controles técnicos detallados de las cuatro partes NDASC anteriores. Tamaño verificado al escribir: 107,653 caracteres; excepción exclusiva de la norma: máximo 120,000.
- Normas_Presentaciones.md, js/Banco_Preguntas/NORMAS_Y_DISEÑO_REACTIVOS.md, metodología y anexos NDASC antiguos quedaron como índices/redirects; no son fuentes normativas activas.
- Auditoría/README.md declara el directorio como histórico/migración, no como registro operativo.
- tareas_auditoria_20261204.md fue migrado a esta parte activa en cuatro registros canónicos; los dos registros AUD-NG-393 se consolidaron en una sola tarea y se preservaron las diferencias históricas 102/103 segmentos y los conteos conciliados.
- Inspección de las 71 partes del Plan Maestro: se detectaron cuatro marcas históricas marca de completado en las partes 001, 004, 025 y 033; eran referencias narrativas/contradicciones históricas, no criterios activos. Se transformaron a texto histórico y la verificación posterior confirmó cero marcas de completado en el índice activo y la parte activa del Ciclo 4. El resto de las partes no contenía marcas.
- Pendiente: migrar el registro histórico tareas_auditoria.txt y sus siete partes (113,921 caracteres), revisar los 62 informes de auditoría no legacy y demás hallazgos, cotejar las siete listas departamentales y terminar la deduplicación. El inventario inicial contiene 583 archivos bajo Auditoría. No se borra ninguno hasta terminar el mapa de migración y verificar evidencia única.

### C4-005 — Reconciliación de estándares de presentaciones
- Estado: IMPLEMENTACIÓN EN RAMA; cierre pendiente de verificación manual y migración de presentaciones heredadas.
- Decisión respaldada: se fija una estructura de **16 diapositivas**. La sección normativa principal exige 16; la plantilla de referencia `Imperativa_vs_POO.html` ya contiene 16, con transición en 14, cuestionario en 15 y cierre en 16, y usa `js/presentation-engine.js`. La plantilla anterior `Imperativos_Procedurales.html` tenía 14 y dividía el cuestionario en dos bloques de cinco; se normalizó a 16 sin añadir contenido académico externo.
- Secuencia única: 1 portada; 2–12 desarrollo temático (incluye el ejercicio guiado); 13 actividad en clase; 14 transición a evaluación; 15 un cuestionario secuencial de 10 reactivos; 16 cierre institucional.
- Implementación: se separaron los contenidos existentes de variables/memoria y planteamiento/resolución guiada; se trasladaron los 10 reactivos existentes a objetos con las claves `question, options, answer, tema, asignatura, grado, nivel`; el motor valida los diez reactivos, normaliza el banco heredado, falla cerrado si faltan preguntas válidas y vuelve a renderizar al terminar la carga asíncrona.
- Se alinearon el Anexo A de `Normas_Desarollo.md`, la plantilla y el motor. Se añadió `tests/contracts/presentation-structure.contract.test.js`.
- Verificación estática de fuente: 16 bloques de diapositiva, 10 objetos de pregunta, tres selectores únicos del cuestionario, ausencia de los dos bloques antiguos y cero contradicciones de 14 diapositivas en el Anexo A.
- Node/CLI/GitHub Actions no ejecutados conforme a `Normas_Desarollo.md` §2.3. La verificación manual en navegador queda pendiente.
- Alcance heredado no cerrado: otras páginas de Programación aún presentan 14 o 17 diapositivas; no se declaran conformes por el cambio de la plantilla. Su migración requiere revisión individual del contenido fuente.
- Detalle y evidencia: [Parte 124](PLAN_MAESTRO_CICLO4_PARTE_124.md).

## Migración del registro histórico de hallazgos — avance verificado
- Las siete partes del registro tareas_auditoria.txt (114,701 caracteres Unicode efectivos) se copiaron literalmente a PLAN_MAESTRO_CICLO4_PARTE_002.md hasta PARTE_008.md. Se comparó cada destino con su fuente y los siete resultados fueron exactos (destino.endsWith(fuente)=true).
- Tras verificar las siete copias, se retiraron los siete shards de Auditoría/legacy. El índice tareas_auditoria.txt ahora redirige al índice oficial PLAN_MAESTRO_CICLO4_INDICE.md. La historia Git conserva la procedencia.
- El registro migrado contenía 100 encabezados de tarea/seguimiento y 92 IDs únicos; los IDs repetidos más frecuentes (TASK-153, TASK-636, TASK-502, TASK-638, TASK-678, etc.) corresponden principalmente a extensiones cronológicas de la misma tarea, no a entregables independientes.
- Se normalizaron en PLAN_MAESTRO_CICLO4_PARTE_009.md las tareas nuevas TASK-683, TASK-684, TASK-685–TASK-693 y TASK-696. Las ampliaciones AUD-NG-371/372/373 se integraron en TASK-685. TASK-694/TASK-695 se conservaron como antecedentes de diseño, sin crear tareas sin alcance.
- Duplicado confirmado y unificado: dos encabezados AUD-NG-393 del registro activo anterior quedaron como una sola tarea; sus conteos discrepantes se preservaron como historia.
- **Pendiente C4-001/C4-003:** cotejar las 92 IDs contra el Plan Maestro histórico y siete backlogs; migrar hallazgos accionables de los 62 informes no legacy y demás documentos; clasificar solapamientos parciales; no borrar informes hasta verificar cada hallazgo y evidencia única. El inventario inicial sigue registrando 583 archivos bajo Auditoría.

## Evidencia migrada de auditorías recientes — TASK-153 y EXAM
- **C3.083 / EXAM submitExam:** hallazgo de doble validación de identidad/permiso dentro de ScriptLock; se conservó el lock para estado mutable, ownership y escritura. Se reusó contexto autorizado una vez. E2E doPost denegó STU-A/DEP-A sobre EX-B/DEP-B sin escritura. Actions 47459633347: 1,461 PASS; sintaxis y diff-check PASS. Apps Script real NOT RUN. Vincular a TASK-685 como evidencia histórica de control de examen, sin crear otro ID.
- **C3.085 / TASK-153 ACADEMIC secure stream:** token HMAC ligado a documento/versión/usuario/sesión/operación, single-use/replay, scope/ownership, SHA-256 y archivo privado; E2E atraviesa doPost real. Se quitó segunda identidad dentro del lock, conservando ownership y documento bajo lock. Actions 47460768629: 1,469 PASS; 16 sintaxis y diff-check PASS. Apps Script/Sheets/Drive reales NOT RUN.
- **C3.086 / TASK-153 ACCOUNTING secure downloads:** descarga de documentos laborales y boletas con ownership, scope, hash, privacidad, PDF y no bytes ante denegación; E2E doPost real. Una sola identidad/permiso antes del lock; ownership/integridad/bytes dentro. Actions 47461206122: 1,476 PASS; sintaxis y diff-check PASS. Apps Script/Sheets/Drive reales NOT RUN.
- **C3.087:** adjuntos administrativos y firma USER cerrados en código/CI; criterio 5 global permaneció parcial por los cuatro efectos externos USER.
- **Estado Ciclo 4:** esta evidencia se conserva y debe revalidarse cuando TASK-153/TASK-685 sean elegibles. Los cierres C3 no se copian como cierres vigentes ni como aceptación beta.

- Eliminación ejecutada: 50 informes AUDITORIA_*, 51 planes de auditoría/proceso, 7 shards de tareas y la matriz TASK-153 retirados tras migración; árbol actual pendiente de reconteo, cero AUDITORIA_* activos. Restan planes, checkpoints, contratos, legacy y documentos oficiales que requieren clasificación individual.

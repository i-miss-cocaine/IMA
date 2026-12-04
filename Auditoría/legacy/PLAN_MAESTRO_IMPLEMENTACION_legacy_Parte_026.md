<!-- Plan Maestro original; parte 026/071; offsets Unicode [412625,429155); contenido original contiguo. -->

## Seguimiento operativo — C1.292
- **TASK-638:** 24/24 archivos JS inspeccionados estáticamente; integración basada en globals, PersistenceManager/IndexedDB y fetchApi central.
- **Hallazgos:** AUD-NG-354 (Service Worker precarga css/styles.css inexistente) y AUD-NG-355 (timeout 6000 solicitado, 60000 aplicado). TASK-674/TASK-678 ampliadas.
- **Corrección de mapa:** presentation-engine.js no depende directamente de ui-common; la referencia opcional observable va de ui-common a PresentationEngine en popstate.
- **Siguiente paso:** inspeccionar 6 CSS, 6 GS y 27 JSON; después mapear acciones frontend a dispatchers, handlers, permisos y persistencia.


## Seguimiento operativo — C1.293
- **TASK-638:** primera pasada estructural completada para CSS 6/6, Apps Script 6/6 y JSON 27/27. La tarea global permanece En ejecución.
- **Contratos:** 211 llamadas fetchApi literales de cinco servicios coinciden con sus dispatchers; cuatro rutas activas del panel de desarrollador carecen de dispatcher. Se identifican además seis casos de despacho que invocan handlers no declarados.
- **Seguridad:** se amplían AUD-NG-002, AUD-NG-082 y AUD-NG-084; se registran AUD-NG-356..361 para evaluación, borradores de admisión, rutas API, handlers, bancos QuizPro y secreto de recuperación.
- **Persistencia:** cinco servicios comparten un mismo Spreadsheet ID literal; DEVELOPER mantiene placeholder. No se verificaron Script Properties ni deployments.
- **Siguiente paso exacto:** profundizar handler por handler desde cada acción frontend hasta autorización contextual y cada hoja/archivo de persistencia; revisar los servicios públicos TASK/EXAM/ACADEMIC y confirmar la configuración de secretos/deployments con evidencia autorizada. Mantener TASK-638 En ejecución; no corregir código durante la auditoría PM-00.


## Seguimiento operativo — C1.294
- TASK-637 reabierta / En ejecución por AUD-NG-362: inventario 1.013 rutas frente a 1.018 blobs; cinco informes C1.289-C1.293 omitidos y once filas SHA/tamaño desactualizadas.
- TASK-638 Bloqueada por TASK-637; evidencia parcial C1.289-C1.293 conservada.
- Siguiente paso: corregir inventario desde tree completo, validar rutas/metadatos/SELF, autoauditoría y Code Review; luego reanudar TASK-638.
- BETA-FUNC-001..006 registradas Pendientes para TASK-685..690; ejecución futura en beta aislada.


## Seguimiento operativo — C1.295 / commit A de corrección
- **TASK-637:** Completada. AUD-NG-362 cerrado tras reconciliar el inventario con el tree final: 1.021 blobs/rutas únicas; cero omisiones, duplicados, obsoletos o metadatos desactualizados; SELF con tamaño exacto y SHA externo; `index.html` intacto. Informe: `Auditoría/AUDITORIA_TASK-637_C1.295.md`.
- **TASK-638:** congelada durante commit A. Tras verificar su HEAD/árbol, reanudar la auditoría preimplementación desde `pendientes/Contabilidad/Pendientes.md` y el punto pendiente C1.293 del MapaDependencias; no implementar hasta cerrar auditoría y dependencias.
- Checkpoint: C1.295, sesión IMA-AUDIT-20261109-1152Z, `Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt`; índice fila C1.295.


## Seguimiento operativo — C1.296 / TASK-638
- **TASK-637:** Completada y verificada en commit A `0edce6ae2721b1d839ef259dad7ea77962fe8ab3`; inventario integral reconciliado.
- **TASK-638:** En ejecución; auditoría parcial C1.296. La cobertura HTML/HTM, JS, CSS, GS y JSON previa se conserva, pero resta la matriz individual handler → autorización → persistencia y la verificación de deployments.
- **AUD-NG-363:** nuevo hallazgo MEDIO/P2 por cobertura de callsites incompleta; amplía TASK-678 existente sin ID duplicado.
- **Siguiente acción:** completar matriz por cada uno de los al menos 287 callsites identificados, revisar helpers/hojas/Drive y contratos, verificar despliegues con evidencia autorizada; no implementar código durante la auditoría.
- Checkpoint C1.296, sesión `IMA-AUDIT-20261109-1152Z`, `Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt`; índice fila C1.296.


## 10.2 Seguimiento de ejecución del Plan Maestro — C1.298

- Sesión: `IMA-AUDIT-20261109-1222Z-01`; checkpoint C1.298 en Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt.
- PM-00 continúa activo. TASK-637 está verificada; TASK-638 permanece En ejecución y no satisface aún su criterio de cobertura exhaustiva de dependencias/handlers/persistencia ni la verificación de deployments.
- C1.298 amplía el mapa TASK/EXAM y registra AUD-NG-366/367; se amplía F9-TASK03 existente para PM-05. Esta ampliación no habilita adelantar PM-05 ni bloquea la continuación de TASK-638.
- TASK-639 permanece no elegible hasta que TASK-638 esté cerrada y verificada. Se conserva el orden topológico de PM-00.
- HEAD de partida verificado: `103c02dc0ba31c0d3ceb2e5c5a39c1a747cc67f9`; rama base `NG_beta_0.0.0.1` @ `44d9891132332e692dbe2ba8602b41f50a508a59`.


## 10.3 Seguimiento de ejecución del Plan Maestro — C1.299

- Sesión: `IMA-AUDIT-20261109-1232Z-01`; checkpoint C1.299 en `Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt`.
- PM-00 continúa activo; TASK-637 verificada; TASK-638 sigue En ejecución. C1.299 amplía la trazabilidad TASK/EXAM con cierres, Drive, actividad docente, preview, libro de calificaciones, recuperaciones y reportes.
- AUD-NG-368..373 se registran. TASK-636 (PM-01/P0) y TASK-685 se amplían en `tareas_auditoria.txt`; no se generan IDs duplicados ni se adelanta su implementación.
- AUD-NG-369 es CRÍTICO/P0: closeAcademicYear está permitido a Profesor y elimina todas las Entregas/recursos Drive sin filtro por profesor ni backup real. Se registra para resolver en PM-01 antes de habilitar el flujo destructivo; no se ejecuta durante esta auditoría.
- TASK-639 permanece no elegible hasta cerrar y verificar TASK-638. No avanzar a PM-01 mientras la puerta PM-00 siga abierta.
- HEAD de partida: `7520d0b8471d8bb508fe808191a5d55bb2b126bd`; rama base `NG_beta_0.0.0.1` @ `44d9891132332e692dbe2ba8602b41f50a508a59`.


## 10.4 Norma de continuidad de auditorías — C1.300
- Se incorpora el protocolo de auditoría única y control de recursividad de METODOLOGIA_DESARROLLO.md §19.6.
- Cada tarea conserva un expediente principal; las correcciones se verifican de forma focalizada. Las reauditorías completas requieren causa y evidencia nueva; se prohíbe auditar informes de auditoría en cadena.
- El contexto operativo incorpora la misma regla como apartado I del bloque normativo A–I. No cambia el orden PM ni el estado de TASK-638.


## Seguimiento operativo — C1.301
- TASK-638 — Completada / PM-00. Se cierra el inventario estático de dependencias y contratos con la matriz C1.301 en Auditoría/MapaDependencias.md. Se conserva la trazabilidad C1.289–C1.299 sin duplicar informes; los hallazgos se vinculan a TASK-636, TASK-685, TASK-687 y TASK-688.
- Cobertura documentada: 1.024 blobs del tree; 101 HTML/HTM; 24 JS; 6 CSS; 6 Apps Script; 27 JSON; 287 llamadas literales (262 JS + 25 HTML); cinco dispatchers y 745 casos. Los estados de deployments/Script Properties y las pruebas runtime permanecen explícitamente No verificados/No ejecutados; ninguna ruta se declara operativa por mera configuración.
- Siguiente tarea elegible: TASK-639 — Verificar duplicaciones, símbolos globales y ciclos; requisito en pendientes/Secretaria/Pendientes.md; dependencias TASK-637 y TASK-638 satisfechas documentalmente. Aplicar metodología §19.6 y reutilizar el inventario existente.


## Seguimiento operativo — C1.302
- TASK-639 — Completada / PM-00. Auditoría estática de 24 JS y 6 Code.gs; se documentan propietarios, consumidores, redefiniciones, acoplamientos y límites del análisis de ciclos en Auditoría/AUDITORIA_TASK-639_C1.302.md y Auditoría/MapaDependencias.md §C1.302.
- Hallazgos nuevos: AUD-NG-374 (redefiniciones globales backend), AUD-NG-375 (colisión de handlers frontend) y AUD-NG-376 (deriva potencial de helpers/contratos entre microservicios aislados).
- Tareas derivadas: TASK-691, TASK-692 y TASK-693, añadidas a pendientes/Dirección/Pendientes.md y tareas_auditoria.txt. Se asignan a PM-02 y conservan sus dependencias de seguridad PM-01.
- El grafo estático interservicio observado es USER → TASK; no se encontró ciclo. Los ciclos dinámicos/runtime, deployments y pruebas E2E permanecen no verificados/no ejecutados.
- Con TASK-637, TASK-638 y TASK-639 cerradas, PM-00 concluye. Siguiente fase: PM-01; seleccionar tarea concreta con §6.1, prioridad/riesgo y dependencias verificadas. No saltar a PM-02 mientras PM-01 tenga tareas elegibles.


## Bloqueo de selección PM-01 — C1.304
- Candidata prioritaria: TASK-636 (P0), requisito original en `pendientes/Otros/Pendientes.md`.
- El blob actual e histórico alcanzable desde la rama autorizada tiene SHA `e9637ecc6f88b2aa0aec75909538e072509bf507` y tamaño 1.647.413 bytes, pero la lectura UTF-8/base64 y los rangos solicitados devuelven 0 caracteres. El historial por ruta dentro de la rama no ofrece un blob alternativo.
- No se inicia TASK-636 con extractos ni se modifica el backlog. Se requiere recuperar y validar íntegramente el contenido antes de continuar con la auditoría del objetivo, conforme a la regla F del contexto personal.
- Checkpoint C1.304: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.304.


## 10.5 Seguimiento de ejecución del Plan Maestro — C1.307
- TASK-636 — PM-01/P0 — En ejecución. C1.307 protege mutaciones de tareas, aulas, publicaciones y materiales de Task-Service con claims, propietario y asignación docente vigente.
- Se concilia AulasVirtuales con AsignacionesDocentes mediante OfertaID, docente, estado y vigencia. Las aulas de docentes se filtran con ambas fuentes.
- Verificación estática completada; no se ejecutaron pruebas runtime ni por rol.
- Pendiente dentro de TASK-636: archivos no entregados/sesiones de carga, excepciones públicas de ACADEMIC, respaldo/restauración verificables y pruebas técnicas aplicables.
- Checkpoint C1.307: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.307; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.307.


## 10.6 Seguimiento de ejecución del Plan Maestro — C1.308
- TASK-636 — PM-01/P0 — En ejecución. Se protegen archivos, entregas y sesiones de carga de Task-Service mediante claims, vínculo de tarea, metadatos de propietario y claves de sesión UUID.
- Se retira la compartición Drive ANYONE_WITH_LINK; los metadatos amplían columnas al final para conservar compatibilidad histórica. Los registros antiguos sin propietario quedan en fallo cerrado y requieren migración auditada.
- Frontend de carga reanudable transmite TareaID y consume el fileId real reconstruido. Se deshabilita el flujo legacy uploadId/finishChunkedUpload.
- Verificación estática completada; no se ejecutaron runtime ni pruebas por rol. AUD-NG-370 parcialmente abierto; AUD-NG-369 abierto y closeAcademicYear bloqueado.
- Siguiente subalcance: excepciones públicas ACADEMIC con tokens opacos y mínima exposición de PII; después backup/restore aislado verificable.
- Checkpoint C1.308: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.308; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.308.

## 10.7 Seguimiento de ejecución del Plan Maestro — C1.309
- TASK-636 — PM-01/P0 — En ejecución. ACADEMIC protege seguimiento y borradores mediante bearer tokens opacos y hash SHA-256; la respuesta pública se minimiza y la creación de solicitudes siempre adquiere LockService.
- getServiceHealthDiagnostics queda restringido a Administrador/Desarrollador con claims; el cliente no puede usar skipLock.
- deleteFile bloquea archivos presentes en Entregas o EntregasVersiones; AUD-NG-370 sigue abierto por metadatos históricos sin propietario y pruebas dinámicas.
- AUD-NG-357 sigue parcialmente abierto por solicitudes/borradores históricos sin hash; no se infiere identidad desde email/DNI/IDs secuenciales.
- El panel de seguimiento mediante capacidad pública no consulta datos financieros.
- AUD-NG-369 sigue abierto; closeAcademicYear permanece fail-closed con BACKUP_REQUIRED hasta demostrar backup/restore aislado.
- Runtime Apps Script, Sheets/Drive, HTTP, navegador, E2E y pruebas por rol no ejecutadas.
- Checkpoint C1.309: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.309; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.309.

## 10.8 Seguimiento de ejecución del Plan Maestro — C1.310
- TASK-636 — PM-01/P0 — En ejecución. Se integra el contrato de capacidad privada con admision.html: autosave reutiliza draftAccessToken y el envío formal lo adjunta para consumir el borrador.
- La confirmación presenta y permite copiar el token de seguimiento; el formulario conserva la capacidad localmente y el servidor la entrega en la notificación.
- La consulta pública usa token y muestra solo datos mínimos; no acepta DNI/ID secuencial ni muestra PII/estado financiero.
- No se encontró consumidor frontend de getAdmissionDraft; la restauración local permanece disponible. La recuperación cloud UI queda como punto funcional pendiente si está exigida por el requisito original.
- AUD-NG-357 permanece parcialmente abierto por registros históricos sin hash y pruebas dinámicas; AUD-NG-370 por metadatos históricos y runtime; AUD-NG-369 por backup/restore aislado.
- No se ejecutaron Apps Script runtime, navegador, HTTP, Sheets/Drive ni E2E.
- Checkpoint C1.310: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.310; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.310.


## 10.9 Seguimiento de ejecución del Plan Maestro — C1.311
- TASK-636 permanece En ejecución / PM-01 / P0. C1.311 retira closeAcademicYear de los permisos de Profesor y deshabilita el botón docente; el endpoint conserva BACKUP_REQUIRED y el guard administrativo.
- AUD-NG-369 sigue abierto. El backup genérico ACADEMIC no es evidencia válida de restauración; se requiere protocolo específico de Task-Service para Tareas, Entregas, ConfiguracionAcademica y activos Drive, con SHA-256 estricto, prevalidación, lock, rollback y verificación post-restore.
- No se habilita el cierre ni se declara prueba funcional. Apps Script runtime, Sheets/Drive reales y restauración aislada siguen pendientes.
- Checkpoint C1.311: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.311; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.311.


## 10.10 Seguimiento de ejecución del Plan Maestro — C1.312

- TASK-636 — PM-01/P0 — En ejecución. Se incorpora el protocolo dedicado Task-Service para crear, verificar y restaurar snapshots de Tareas, Entregas, ConfiguracionAcademica y activos Drive referenciados; se incluyen hojas relacionadas y Log_Cierres append-only.
- El manifiesto y cada activo se verifican con SHA-256; la restauración usa LockService, remapea referencias/IDs y comprueba datos, fórmulas, activos y permisos. El rollback compensatorio es en memoria y no cubre terminación abrupta.
- closeAcademicYear permanece BACKUP_REQUIRED. No se habilita borrado hasta journal durable y restauración/rollback real en entorno aislado.
- AUD-NG-369 abierto; TASK-636 no completada. Script Node estático añadido pero no ejecutado; Apps Script, Sheets/Drive, HTTP, navegador y E2E no ejecutados.
- Desviación registrada: commit de código cad69a6476f58eaa50d39848a020d17c7db8a588 se generó antes de la consolidación del checkpoint; no se reescribe historia.
- Checkpoint C1.312: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.312; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.312.


## 10.11 Seguimiento de ejecución del Plan Maestro — C1.313

- TASK-636 — PM-01/P0 — En ejecución. Cada restauración Task-Service genera un respaldo compensatorio antes de mutar y persiste un journal durable en ScriptProperties.
- El handler recoverTaskServiceAcademicYearRestore permite recuperar el estado previo tras una interrupción; el journal pendiente bloquea nuevas restauraciones y se conserva ante rollback incompleto.
- El contrato estático verifica la presencia del journal y la ruta de recuperación. No se han ejecutado interrupciones forzadas ni pruebas Apps Script/Sheets/Drive aisladas.
- closeAcademicYear continúa BACKUP_REQUIRED. AUD-NG-369 permanece abierto hasta pruebas dinámicas de restauración, recuperación y rollback.
- Checkpoint C1.313: Auditoría/Contexto_personal_Historico/Checkpoints_Parte_0002.txt — sección C1.313; índice Auditoría/INDICE_CHECKPOINTS.md — fila C1.313.


## 10.12 Seguimiento de ejecución del Plan Maestro — C1.314


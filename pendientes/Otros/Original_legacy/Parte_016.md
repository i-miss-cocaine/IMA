     - Parámetro en `ConfiguracionInstitucional`: `MODO_TRANSACCIONAL_IMPORTACION`: Valores `TODO_O_NADA` (rechaza el lote completo si una fila falla) vs. `IMPORTAR_VALIDOS_DESCARTAR_FALLIDOS`.
- **Criterios de Aceptación:**
  - [ ] Una importación aprobada crea y actualiza realmente los registros en las hojas de destino.
  - [ ] Los registros omitidos o sin cambios no se modifican.
  - [ ] Una misma clave de idempotencia no genera dos ejecuciones efectivas.
  - [ ] Dos importaciones concurrentes no generan duplicados ni sobrescrituras silenciosas.
  - [ ] Una interrupción deja un estado verificable y permite identificar las filas procesadas.
  - [ ] Los registros importados quedan vinculados a su ejecución de origen.
- **Dependencias:** F35-Task06.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5245-5278; clave TASK-116; asignación única: Otros -->

---

<!-- ID: TASK-116 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-116] [P0] Historial detallado y reversión selectiva de importaciones
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 8 (Trazabilidad granular y reversión segura)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`revertImportBatch`, `getMigrationLogs`, `getImportBatchDetail`)
  - Hoja de Cálculo: `AuditoriaMigraciones`, `DetalleRegistrosImportados`
- **Subcapacidades Relacionadas:** F35-15, F35-16.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-15) y Matriz CAR-F35-15.
- **Problema Detectado y Riesgos:**
  Existe trazabilidad general mediante `AuditoriaMigraciones`, pero no hay mecanismo de reversión. Tampoco se conservan los valores anteriores a las actualizaciones, obligando a correcciones manuales riesgosas ante importaciones defectuosas que pueden destruir datos legítimos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Registro granular de operaciones efectuadas:*
     - Auto-crear la hoja `DetalleRegistrosImportados` (`EjecucionId`, `HojaDestino`, `RegistroId`, `TipoOperacion`, `ValoresPreviosJSON`, `ValoresNuevosJSON`, `FechaHora`, `EstadoReversion`).
     - Conservar una copia de los valores anteriores antes de ejecutar cualquier actualización.
  2. *Motor de reversión selectiva y segura:*
     - Implementar `revertImportBatch(payload)` con validaciones estrictas:
       * *Registros creados:* Permitir eliminación lógica o física solo si no existen dependencias o modificaciones posteriores que hagan insegura su eliminación (ej. un cargo no puede revertirse si ya tiene un pago aplicado).
       * *Registros actualizados:* Restaurar los valores anteriores únicamente si sus valores actuales coinciden con los introducidos por la importación.
     - Si un registro cambió posteriormente, bloquear su reversión automática y explicar el conflicto.
     - Permitir reversión parcial cuando algunos registros sean seguros de revertir y otros no.
     - No eliminar registros relacionados creados por otros procesos o usuarios.
     - Registrar cada intento de reversión con responsable, fecha y resultado, evitando que se ejecute dos veces.
- **Criterios de Aceptación:**
  - [ ] Cada importación genera un historial individual con detalle de registros afectados.
  - [ ] Las actualizaciones conservan los valores previos para auditoría y restauración.
  - [ ] Un registro creado puede revertirse solo cuando sea seguro y no tenga transacciones dependientes.
  - [ ] Un registro modificado posteriormente se protege contra restauraciones inseguras.
  - [ ] La reversión parcial conserva los registros que no pudieron revertirse explicando el motivo.
  - [ ] El historial original permanece inalterado tras la reversión.
- **Dependencias:** F35-Task07.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5279-5310; clave TASK-117; asignación única: Otros -->

---

<!-- ID: TASK-117 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-117] [P0] Informe descargable de errores, advertencias y resultados de importación
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 9 (Autonomía de corrección para el usuario)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`generateImportErrorReportCSV`, `validateImportPreview`)
  - `#modal-excel-importer`, `js/teacher.js`
- **Subcapacidades Relacionadas:** F35-13, F35-17.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-13) y Matriz CAR-F35-13.
- **Problema Detectado y Riesgos:**
  Los errores se almacenan en JSON en `AuditoriaMigraciones` limitados rígidamente a los primeros 20 registros, sin permitir descargar los registros rechazados ni ofrecer un informe detallado para corregir archivos masivos y repetir la importación.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Generación de informes descargables en CSV:*
     - Generar informes de validación y de ejecución permitiendo descargar los registros observados en formato CSV.
     - Conservar las columnas y valores originales del archivo para facilitar su identificación.
     - Añadir columnas explicativas: `NumeroFilaOriginal`, `CampoDestino`, `ValorRecibido`, `TipoProblema`, `DescripcionError`, `AccionRecomendada` y `EstadoRegistro`.
  2. *Diagnóstico completo sin límites artificiales:*
     - Eliminar el límite de 20 errores: registrar y permitir consultar todos los errores encontrados.
     - Diferenciar claramente errores bloqueantes, advertencias, duplicados y conflictos.
     - Permitir descargar únicamente los registros fallidos o todos los registros observados.
     - El archivo descargado debe ser editable y utilizable directamente para corregir los datos y volver a intentar la importación.
     - Proteger la descarga según los permisos del usuario sin exponer datos no autorizados.
- **Criterios de Aceptación:**
  - [ ] Un archivo con más de 20 errores conserva y descarga la totalidad de las filas observadas.
  - [ ] Cada error identifica con precisión la fila, la columna y la regla incumplida.
  - [ ] El archivo CSV descargado conserva los datos originales facilitando su corrección.
  - [ ] Los informes se generan tanto para simulaciones sin guardar como para ejecuciones reales.
  - [ ] El archivo corregido puede subirse directamente sin pasos de conversión adicionales.
- **Dependencias:** F35-Task06, F35-Task07.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5311-5341; clave TASK-118; asignación única: Otros -->

---

<!-- ID: TASK-118 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-04.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T05.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F4-P2-01.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-118] [F35-ID-Task01] [P0] Consolidación del motor central de numeración y eliminación de generadores ad-hoc
- **Hallazgo de origen:** FASE2-04, apartados 1 y 4; ampliación de TASK-118.
- **Severidad:** Crítico.
- **Objetivo:** garantizar unicidad, consistencia de esquema y referencias válidas al emitir documentos institucionales.
- **Acción ejecutable:** sustituir el ID temporal DOC-EM por el generador institucional; validar actor y entidad objetivo desde identidad autenticada; alinear los 15 campos escritos/leídos con los encabezados reales; filtrar correlativos por año; eliminar fallbacks que no vuelvan a comprobar unicidad; exigir idempotencia de solicitud.
- **Archivos/módulos afectados:** backend/accounting-service/Code.gs; integración con generadores USER/ACADEMIC.
- **Dependencias y riesgos:** TASK-118 se coordina con AUD-NG-161 y las referencias de seguridad; no duplicar el generador transversal.
- **Alcance:** emisión documental, identidad, correlativo y esquema de persistencia.
- **Criterios de aceptación:** encabezados y DTO coinciden exactamente; actor/titular se derivan y validan; IDs/correlativos son únicos bajo concurrencia y segmentados por año; repetición de la misma solicitud no duplica documentos.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de concurrencia/idempotencia y verificación de esquema.
- **Hallazgo de origen:** requisitos 1..8; duplicidad de generadores USER/ACADEMIC; identidad ad hoc; relaciones PersonaID/UserId/ExpedienteID incompletas; referencias huérfanas.
- **Severidad:** Crítica. **Objetivo:** disponer de un generador institucional autoritativo y reglas verificables de identidad, unicidad, vigencia y relaciones entre entidades.
- **Acción ejecutable:** centralizar la generación de IDs y retirar generadores duplicados; impedir que flags de payload como `skipLock` o `isInternalCall` eludan el bloqueo; sustituir IDs de timestamp/aleatorios/fallback constantes en entidades críticas; validar existencia y unicidad de PersonaID/UserId/ExpedienteID y vínculos antes de persistir; ampliar auditoría de colisiones y referencias a todas las entidades críticas; establecer tratamiento de entidades desactivadas, fusionadas o corregidas.
- **Archivos/módulos:** `backend/user-service/Code.gs`; `backend/academic-service/Code.gs`; `backend/accounting-service/Code.gs`; `SecuenciasIDs`; `Personas`; `Usuarios`; `ExpedientesEstudiantes`; `Matriculas`; `DocumentosEscolaresEmitidos`.
- **Dependencias/riesgos:** coordinación entre deployments y servicios; LockService local no garantiza exclusión global entre proyectos; riesgo de referencias huérfanas, colisiones, migración de IDs históricos y escrituras parciales.
- **Alcance:** identidad institucional y relaciones; preservar claves históricas y referencias, con migración controlada y trazable.
- **Criterios de aceptación:** un único contrato de generación por tipo/entidad; ninguna ruta pública controla bypass de lock; IDs no dependen de timestamp/aleatorio/fallback constante; referencias inexistentes o incompatibles se rechazan; relaciones Persona/Cuenta/Expediente/Matrícula/Documento se verifican; auditoría detecta duplicados y huérfanos en todas las tablas acordadas; pruebas de concurrencia real, reintentos y migración.
- **Prioridad:** P0 (brechas de unicidad e integridad críticas). **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; la auditoría documenta generadores duplicados, rutas que omiten locks, IDs ad hoc, fallbacks fijos y relaciones no verificadas.

- **Hallazgo de origen:** secciones 3.2 y 3.3, reconciliación de la sección 4 y dictamen de la sección 5. USER y ACADEMIC mantienen copias independientes de `generateInstitutionalId`; los `ScriptLock` pertenecen a proyectos Apps Script distintos y no coordinan el acceso a `SecuenciasIDs`. ACADEMIC conserva además el fallback constante `USR-000001` cuando la generación no devuelve un ID. La inicialización de hoja/encabezados ocurre antes de adquirir el lock, y no se acredita validación del contador ni unicidad de filas por entidad.
- **Severidad:** Alta (P1), por el riesgo de colisión de identidad y asociación de registros al usuario equivocado.
- **Objetivo:** disponer de una única operación institucional, atómica y fail-closed para emitir UserId, compartida por todos los servicios que crean o convierten cuentas, sin fallback temporal ni constante.
- **Acción ejecutable:**
  1. Definir un único propietario/servicio de generación de identificadores institucionales y migrar USER, ACADEMIC y cualquier otro consumidor de UserId para que invoquen ese contrato, sin mantener copias independientes del algoritmo.
  2. Hacer atómica la inicialización de `SecuenciasIDs`, la validación de esquema, la lectura del contador, su incremento y la persistencia. La exclusión mutua debe ser efectiva entre proyectos Apps Script, no depender de ScriptLock locales.
  3. Validar que exista exactamente una fila por `entityType`, que `UltimoNumero` sea un entero finito no negativo y que el siguiente identificador no esté ya asignado. Ante esquema corrupto, timeout o fallo de persistencia, abortar sin emitir un identificador alternativo.
  4. Eliminar el fallback `USR-000001` de `convertAdmissionToStudent` y cualquier bypass de bloqueo controlable por payload, incluido `skipLock` si permite saltarse la exclusión mutua desde una frontera no confiable.
  5. Revisar los callers que ya mantienen locks exteriores (incluidos `createSecurityDelegation` y `manageAccountState`) para evitar adquisición anidada o deadlocks; establecer una única política de locking y un orden de adquisición documentado.
  6. Hacer atómica o idempotente la relación entre reserva del identificador y persistencia del usuario, de modo que fallos/reintentos no asignen el mismo ID a dos entidades ni consuman silenciosamente secuencias inconsistentes.
- **Archivos/módulos afectados:** `backend/user-service/Code.gs`; `backend/academic-service/Code.gs`; módulo/servicio institucional de identidad que se defina como propietario; contratos interservicio y configuración de acceso a la secuencia; pruebas de integración asociadas.
- **Dependencias y riesgos:** AUD-NG-161 cubre las pruebas conductuales de colisión, concurrencia y bypasses; TASK-118 conserva el modelo institucional de IDs. Requiere definir autoridad única y coordinación de exclusión entre proyectos. Riesgos: colisiones entre proyectos, deadlocks por locks anidados, pérdida de números por fallos parciales, incompatibilidad con IDs existentes y asociación incorrecta de matrículas/cuentas. No asumir que ScriptLock de USER protege ejecuciones de ACADEMIC.
- **Alcance:** UserId institucional y secuencia `USR-` compartida por los flujos de registro y conversión de usuarios. Incluye la robustez de `SecuenciasIDs`, la exclusión mutua distribuida y el manejo fail-closed de errores. No convierte PersonaID, MAT, CRG ni CUV en UserId; esos identificadores conservan sus tareas y contratos propios.
- **Criterios de aceptación:**
  1. USER y ACADEMIC utilizan el mismo generador autoritativo; no quedan copias capaces de emitir UserId independientemente.
  2. La inicialización y actualización de la secuencia son atómicas frente a ejecuciones simultáneas desde ambos proyectos.
  3. Una prueba concurrente real con llamadas simultáneas USER/ACADEMIC demuestra que no se emiten UserId duplicados y que el contador no retrocede ni pierde actualizaciones.
  4. Filas duplicadas, contador no numérico/negativo, timeout, error de escritura o respuesta incompleta provocan fallo explícito; nunca se usa `USR-000001`, timestamp ni otro fallback.
  5. Ningún parámetro del cliente puede omitir la exclusión mutua ni forzar `skipLock`; los callers internos siguen un contrato seguro que no produce locks anidados.
  6. Reintentos después de pérdida de respuesta o fallo parcial no asignan el mismo UserId a dos usuarios y dejan trazabilidad suficiente para reconciliar la operación.
  7. Los UserId existentes se preservan; la migración no reescribe identificadores históricos ni rompe referencias.
- **Prioridad:** P1.
- **Evidencia de cierre:** pendiente. Adjuntar commits de implementación, pruebas concurrentes cruzadas USER/ACADEMIC, pruebas de fallo y reintento, verificación de unicidad sobre fixtures aislados y evidencia de que no se usaron datos productivos.
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 1 (Infraestructura transversal de identidad)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`generateInstitutionalId`)
  - `backend/academic-service/Code.gs` (`generateInstitutionalId`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `SecuenciasIDs`
- **Subcapacidades Relacionadas:** F35-ID-01, F35-ID-05, F35-ID-06, F35-ID-08.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección B, E y Matriz CAR-ID-01, CAR-ID-06, CAR-ID-09.
- **Problema Detectado y Riesgos:**

     - Permitir excluir registros específicos antes de confirmar.
     - Permitir regresar al mapeo y corregir correspondencias, recalculando la simulación.
  3. *Puerta obligatoria de autorización:*
     - Bloquear terminantemente el botón de confirmación mientras existan errores bloqueantes.
     - No permitir que registros pendientes de revisión se incorporen silenciosamente.
     - Exigir confirmación explícita con resumen de operaciones a ejecutar.
     - Detectar si los datos de la base cambiaron entre la validación y la confirmación, forzando revalidación si hay discrepancias.
- **Criterios de Aceptación:**
  - [ ] Ejecutar la validación no crea ni actualiza registros de negocio.
  - [ ] Los totales de cada categoría coinciden exactamente con el detalle de registros.
  - [ ] Los errores bloqueantes impiden confirmar la importación.
  - [ ] Los registros excluidos no se procesan.
  - [ ] Las actualizaciones muestran claramente los valores anteriores y propuestos.
  - [ ] La ejecución final corresponde a la última simulación confirmada y no a un estado desactualizado.
- **Dependencias:** F35-Task01 a F35-Task05.
- **Estado:** [ ] Pendiente

---
---
### [TASK-115] [F35-Task07] [P0] Ejecución real de importaciones, procesamiento seguro e idempotencia
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 7 (Persistencia atómica y concurrencia controlada)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `executeAtomicImportBatch`)
  - Hojas de destino según entidad (`CargosEstudiante`, `Estudiantes`, etc.)
  - Hoja de Cálculo: `AuditoriaMigraciones`
- **Subcapacidades Relacionadas:** F35-12, F35-16, F35-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-12, F35-16) y Matriz CAR-F35-12.
- **Problema Detectado y Riesgos:**
  `importDataWithColumnMapping(payload)` registra información en `AuditoriaMigraciones`, pero no ejecuta inserciones reales en las tablas de destino. Tampoco existe protección contra ejecuciones concurrentes ni mecanismos de idempotencia, provocando colisiones y duplicaciones ante fallos o reintentos de red.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Inserción y actualización real en tablas de negocio:*
     - Implementar las operaciones efectivas de creación y actualización en las entidades de destino utilizando exclusivamente las decisiones de la última vista previa válida.
     - Asignar un identificador único de ejecución (`ejecucionId`) por lote.
     - Implementar claves de idempotencia para impedir que una misma importación genere registros duplicados ante reintentos de comunicación o respuestas perdidas.
  2. *Control de concurrencia y atomicidad con LockService:*
     - Proteger las secciones críticas de escritura con `LockService.getScriptLock()` (espera de hasta 30 segundos) para serializar importaciones concurrentes.
     - Verificar nuevamente identificadores y condiciones antes de escribir para evitar sobrescribir modificaciones concurrentes ocurridas tras la validación.
     - Mantener relación entre cada registro importado y su ejecución de origen.
     - Registrar detalladamente qué operaciones se completaron y cuáles fallaron ante interrupciones.
     - Respetar los permisos de `ROLE_PERMISSIONS` verificados para Director, Subdirector, Contador y Administrador.
  3. *Parametrización configurable en plataforma:*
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

---
---
### [TASK-116] [F35-Task08] [P0] Historial detallado y reversión selectiva de importaciones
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

---
---
### [TASK-117] [F35-Task09] [P0] Informe descargable de errores, advertencias y resultados de importación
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

---
---
### [TASK-118] [F35-ID-Task01] [P0] Consolidación del motor central de numeración y eliminación de generadores ad-hoc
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
  Existe duplicación de código en la función `generateInstitutionalId` entre `user-service` y `academic-service`, mientras que más de 150 puntos en todos los servicios generan identificadores mediante timestamps crudos (`Date.now()`, `Math.random()`) en trámites (`TRAM-`), justificaciones (`JUST-`), decisiones (`DEC-`), firmas (`SIG-`) y pagos. Esto produce identificadores no correlativos, antiestéticos, no auditables e incapaces de soportar secuencias oficiales institucionales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Unificación del motor central de asignación:*
     - Centralizar `generateInstitutionalId` como la única función canónica de asignación de secuencias, sincronizando o compartiendo su lógica para eliminar la duplicación de código entre servicios.
     - Implementar bloqueo atómico con `LockService.getScriptLock()` (espera de hasta 10 segundos) con lectura de la hoja `SecuenciasIDs` y actualización inmediata antes de liberar el candado.
  2. *Reemplazo progresivo de generadores ad-hoc:*
     - Migrar los puntos de creación de identificadores operativos para utilizar el motor central con prefijos configurados (`TRM-`, `JST-`, `DEC-`, `SIG-`, `MOV-`).
     - Preservar la clave técnica interna inmutable (`personaId` / `registroId`) separada del identificador oficial visible.
  3. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `FALLBACK_TIMESTAMP_SI_TIMEOUT_LOCK`: Valores `LANZAR_ERROR_Y_REINTENTAR` (estricto por defecto) vs. `GENERAR_TIMESTAMP_CON_FLAG_AUDITORIA`.
- **Criterios de Aceptación:**
  - [ ] El motor central genera secuencias consecutivas con relleno de ceros configurable sin colisiones.
  - [ ] Se elimina la duplicación de lógica entre los servicios de usuario y académico.
  - [ ] Las solicitudes concurrentes se serializan mediante `LockService` garantizando números estrictamente distintos.
  - [ ] La tabla `SecuenciasIDs` mantiene actualizado el `UltimoNumero` y fecha para cada tipo de entidad.
- **Dependencias:** Sistema base de persistencia y LockService.

- **Ampliación C1.32 / FASE2-04 (2026-11-05):** `generateSchoolDocument` asigna `docId = "DOC-EM-" + year + "-" + now.getTime()` (línea 15083), sin UUID ni comprobación persistente de unicidad. No se observa integración de un generador institucional canónico en este flujo. `getOrCreateSheet` define ocho encabezados para `DocumentosEscolaresEmitidos`, mientras el emisor escribe quince campos y el verificador lee hasta el índice 14; los campos de Drive, fecha, versión, correlativo y hash quedan sin encabezado al crear la hoja.
- **Relaciones de identidad:** `targetEntityId` / `estudianteUserId` y `solicitanteUserId` se aceptan desde payload; si falta el sujeto se asigna `GENERICO`, y si falta el solicitante se reutiliza `targetId`. No se valida la entidad objetivo ni se deriva el actor de `_verifiedUserId`. Separar clave interna inmutable, código visible, titular del documento y actor autenticado.
- **Correlativos:** `nextCorrelativoNum` toma el máximo de la columna 13 de todas las emisiones sin filtrar el año, aunque el código presenta el folio como `YYYY-######`. La numeración anual debe consultar únicamente la serie/año/ámbito configurados.
- **Reconciliación FASE2-T05:** `generateInstitutionalId` sigue duplicada en User y Academic; Academic admite `skipLock` desde payload y Accounting no integra el generador para docId. TASK-118 debe cubrir la migración de Accounting y eliminar bypasses.
- **Criterios adicionales:** ID documental estable y único separado del correlativo público; actor derivado de sesión verificada; titular y referencias validados en servidor; esquema de quince columnas con encabezados alineados; secuencias anuales/por ámbito verificadas; integración real del motor canónico. Conservar IDs históricos y relaciones durante la migración.


- **Ampliación C1.40 / FASE2-T05 (2026-11-05):**
  1. **Generador duplicado y ámbito del lock:** generateInstitutionalId permanece implementado por separado en USER (1706-1743) y ACADEMIC (2107-2154). Ambos leen/escriben SecuenciasIDs, pero cada servicio usa su propio LockService.getScriptLock(); no se acredita exclusión mutua entre deployments independientes que comparten la hoja.
  2. **Bypass y llamadas sin bloqueo:** ACADEMIC permite conservar skipLock si el payload incluye isInternalCall=true (doPost 675-676), aunque la bandera no se deriva de una envoltura interservicio firmada en ese punto. saveAdmissionDraft, scheduleAdmissionInterview, saveAdmissionEvaluation, addToWaitlist y uploadStudentDocument llaman al generador con skipLock=true sin lock exterior visible. Reconciliar el bypass con AUD-NG-161.
  3. **Identidad de personas/cuentas:** USER createPerson (1663-1687) usa PER- + Date.now() y no valida duplicados; linkPersonAccount (1690-1704) no comprueba que personaId exista en Personas ni que el vínculo sea único. registerUser (2393-2452) genera USR-, pero la comprobación de email y el append no están dentro de una misma sección crítica.

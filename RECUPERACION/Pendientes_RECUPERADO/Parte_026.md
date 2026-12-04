     - Limpiar espacios invisibles y caracteres de control sin modificar el contenido significativo.
  3. *Parametrización configurable en plataforma:*
     - Configuración en `ConfiguracionInstitucional`: `FORMATO_FECHA_IMPORTACION_PREDETERMINADO` (`DD/MM/AAAA` vs `AAAA-MM-DD`) y `SEPARADOR_DECIMAL_IMPORTACION` (`PUNTO` vs `COMA` vs `AUTO_DETECTAR`).
- **Criterios de Aceptación:**
  - [ ] El código `00125` se conserva como texto `"00125"` cuando representa un identificador.
  - [ ] Los números largos de más de 15 dígitos mantienen su valor exacto sin notación científica.
  - [ ] Las cifras `1.250,50` y `1,250.50` se interpretan correctamente según la configuración seleccionada.
  - [ ] Una fecha ambigua no se convierte silenciosamente en una fecha incorrecta.
  - [ ] Los valores no interpretables se identifican con fila, columna y motivo.
  - [ ] El valor original permanece disponible para consulta e informes de error.
  - [ ] La normalización no altera el archivo original.
- **Dependencias:** F35-Task01, F35-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-112] [F35-Task04] [P0] Esquemas de importación, validaciones de negocio y comprobación de campos obligatorios
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 4 (Validación de reglas particulares por entidad)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `getImportSchemaByEntity`)
  - `#excel-target-module` en `teacher-dashboard.html`
  - Hoja de Cálculo: `EsquemasImportacionEntidades`
- **Subcapacidades Relacionadas:** F35-07, F35-20.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-07, F35-20) y Matriz CAR-F35-07, CAR-F35-20.
- **Problema Detectado y Riesgos:**
  `validateImportPreview(payload)` solamente comprueba la presencia del campo identificador. No valida los tipos de datos, campos obligatorios, longitudes máximas y mínimas, catálogos ni reglas particulares de cada entidad, arriesgando la inserción de registros truncados o corruptos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Esquemas estructurados por entidad:*
     - Definir las reglas de importación por entidad y tipo de información. Cada entidad importable debe disponer de una definición que especifique:
       * Nombre descriptivo.
       * Campos disponibles y campos obligatorios.
       * Tipos de datos y longitudes permitidas.
       * Valores admitidos y catálogos de referencia.
       * Identificadores únicos.
       * Relaciones obligatorias.
       * Restricciones de creación y actualización.
       * Permisos requeridos para operar.
     - Prohibir el uso de un único conjunto de validaciones genéricas para todos los módulos.
  2. *Validación exhaustiva registro por registro:*
     - Validar cada registro individualmente y comprobar la consistencia entre campos relacionados.
     - Identificar valores fuera de los catálogos permitidos.
     - Diferenciar errores bloqueantes de advertencias.
     - Mostrar el valor recibido, el campo de destino y la regla específica incumplida.
     - Mantener la validación del lado servidor como autoridad final, impidiendo que manipulaciones en cliente eludan las comprobaciones.
- **Criterios de Aceptación:**
  - [ ] Un registro sin un campo obligatorio se clasifica inmediatamente como inválido.
  - [ ] Una fecha, cantidad o código incompatible se rechaza con el motivo específico.
  - [ ] Las reglas particulares de una entidad no interfieren con las demás.
  - [ ] Los valores fuera de catálogo se identifican antes de cualquier persistencia.
  - [ ] La validación del frontend no permite omitir las comprobaciones del backend.
  - [ ] Un registro inválido no se presenta como listo para importar.
- **Dependencias:** F35-Task02, F35-Task03.
- **Estado:** [ ] Pendiente

---
---
### [TASK-113] [F35-Task05] [P0] Validación relacional, detección de duplicados y resolución de conflictos
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 5 (Consistencia relacional y prevención de colisiones)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportReferencesAndDuplicates`)
  - `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
  - Hojas de Cálculo: `Estudiantes`, `MatriculasEstudiantes`, `CatalogoCuentasContables`, `CargosEstudiante`
- **Subcapacidades Relacionadas:** F35-08, F35-09.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-08, F35-09) y Matriz CAR-F35-08, CAR-F35-09.
- **Problema Detectado y Riesgos:**
  El importador no comprueba si las referencias de los registros existen en la base de datos ni detecta duplicados dentro del archivo o frente a los registros existentes. Esto permite insertar transacciones huérfanas, pagos a estudiantes inexistentes y operaciones duplicadas masivas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Validación de referencias cruzadas y entidades relacionadas:*
     - Consultar las entidades relacionadas antes de permitir la importación:
       * Estudiantes (`estudianteId` en `Estudiantes`).
       * Matrículas (`matriculaId` en `MatriculasEstudiantes`).
       * Cuentas y responsables financieros en `CatalogoCuentasContables`.
     - Comprobar que las referencias no solo existan, sino que pertenezcan a la relación correcta (ej. que la cuenta bancaria corresponda al tutor del estudiante).
     - Detectar referencias inexistentes, inactivas, ambiguas o incompatibles, impidiendo la creación de relaciones huérfanas.
  2. *Detección de duplicados internos y externos:*
     - *Duplicados internos:* Detectar filas duplicadas dentro del archivo utilizando identificador principal, identificadores secundarios o combinaciones clave de campos.
     - *Duplicados externos:* Comparar los registros entrantes con los existentes en la plataforma, clasificando como:
       * `Crear`: Registro nuevo que no existe.
       * `Actualizar`: Registro existente que recibiría cambios en campos permitidos.
       * `Sin Cambios`: Registro existente con exactamente la misma información.
       * `Omitir`: Registro descartado por política.
       * `Revisión`: Ambigüedad que requiere intervención manual.
       * `Conflicto`: Inconsistencias o colisiones de datos.
       * `Error`: Datos inválidos.
     - No fusionar estudiantes, responsables o cuentas únicamente porque compartan un nombre común.
  3. *Resolución de conflictos y políticas configurables:*
     - Mostrar los valores actuales y los entrantes en caso de actualización.
     - Permitir resolver manualmente los conflictos antes de ejecutar la importación.
     - Parámetro en `ConfiguracionInstitucional`: `POLITICA_DUPLICADOS_IMPORTACION`: Valores `OMITIR_EXISTENTES` (por defecto) vs. `ACTUALIZAR_EXISTENTES` vs. `RECHAZAR_LOTE_COMPLETO`.
- **Criterios de Aceptación:**
  - [ ] Una matrícula o estudiante inexistente se identifica antes de guardar.
  - [ ] Una cuenta vinculada a un responsable diferente se marca como conflicto relacional.
  - [ ] Dos filas con el mismo identificador dentro del archivo se detectan como duplicadas.
  - [ ] Una operación ya registrada no vuelve a crearse como nueva.
  - [ ] Las actualizaciones muestran las diferencias entre los valores actuales y propuestos.
  - [ ] La validación relacional respeta estrictamente los permisos del usuario.
- **Dependencias:** F35-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-114] [F35-Task06] [P0] Vista previa integral, simulación y autorización obligatoria de importación
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 6 (Simulación completa sin persistencia previa)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`)
  - `#modal-excel-importer`, `#btn-submit-excel-import` en `teacher-dashboard.html`
  - `js/teacher.js`
- **Subcapacidades Relacionadas:** F35-10, F35-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md` / Sección C (F35-10, F35-11) y Matriz CAR-F35-10, CAR-F35-11.
- **Problema Detectado y Riesgos:**
  La vista previa actual solamente presenta el número total de filas. Además, el botón `#btn-submit-excel-import` envía directamente los datos a persistencia sin exigir una validación aprobada y una confirmación basada en los efectos reales simulados, arriesgando ejecuciones a ciegas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Simulación completa sin efectos persistentes:*
     - Convertir `validateImportPreview(payload)` en una simulación completa que ejecute correspondencias, normalizaciones, validaciones, relaciones y duplicados sin modificar ninguna celda de negocio.
     - Presentar un resumen cuantitativo: total analizados, nuevos a crear, existentes a actualizar, sin cambios, omitidos, pendientes de revisión y errores bloqueantes.
  2. *Inspección individual y filtros:*
     - Mostrar los registros individualmente con filtros por categoría.
     - Mostrar diferencias entre valores actuales y propuestos en actualizaciones.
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

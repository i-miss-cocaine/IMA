  - [ ] Los códigos con formatos ajenos reciben un ID oficial válido y mantienen su código previo como referencia.
  - [ ] La simulación de importación presenta con claridad las decisiones de numeración antes de confirmar.
- **Dependencias:** F35-ID-Task02, F35-Task03 (importador).
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5432-5462; clave TASK-122; asignación única: Otros -->

---

<!-- ID: TASK-122 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-122] [F35-ID-Task05] [P0] Conservación relacional de identificadores históricos y externos
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 5 (Identidad estable y trazabilidad de orígenes externos)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerExternalIdentifier`, `resolveRecordByIdentifier`)
  - Hoja de Cálculo: `IdentificadoresHistoricosExternos`
- **Subcapacidades Relacionadas:** F35-ID-07, F35-ID-10, F35-ID-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección B, E y Matriz CAR-ID-10, CAR-ID-20.
- **Problema Detectado y Riesgos:**
  Cuando un estudiante o empleado proviene de otra institución o del sistema gubernamental SACE, su código anterior no se almacena de forma estructurada. Si se busca por su código previo o si un banco reporta pagos con referencias externas, la búsqueda falla al consultar únicamente el ID oficial visible.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura relacional de identificadores externos e históricos:*
     - Auto-crear la hoja `IdentificadoresHistoricosExternos` (`MapeoId`, `RegistroInternoId`, `EntidadTipo`, `IdentificadorOficialActual`, `CodigoExternoHistorico`, `SistemaOrigen`, `TipoReferencia`, `FechaVinculacion`, `EsActivo`, `NotasAuditoria`).
     - Distinguir entre:
       * `IDENTIFICADOR_ANTERIOR`: Código que tuvo en la misma institución antes de un cambio de serie.
       * `REFERENCIA_EXTERNA_SACE`: Código oficial del sistema gubernamental.
       * `REFERENCIA_EXTERNA_BANCARIA`: Código o cuenta de recaudación en banco.
       * `IDENTIFICADOR_SISTEMA_PREVIO`: Código en sistema legado migrado.
  2. *Búsqueda y resolución bidireccional:*
     - Implementar `resolveRecordByIdentifier(payload)` que busque primero por ID oficial y, si no encuentra, busque en `IdentificadoresHistoricosExternos` resolviendo al registro correcto.
     - Garantizar unicidad de referencias externas por combinación `SistemaOrigen + EntidadTipo + CodigoExterno`.
- **Criterios de Aceptación:**
  - [ ] Se puede localizar un expediente tanto por su identificador oficial actual como por su código SACE o histórico.
  - [ ] El sistema distingue el sistema de origen de cada referencia externa.
  - [ ] Intentar vincular la misma referencia externa de un mismo sistema a dos registros distintos es rechazado por duplicidad.
  - [ ] Modificar el código oficial no destruye ni altera sus referencias históricas asociadas.
- **Dependencias:** F35-ID-Task01.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5463-5511; clave TASK-123; asignación única: Otros -->

---

<!-- ID: TASK-123 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-123] [P0] Enrutamiento declarativo central de destinos y validación de autorización departamental
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 1 (Aislamiento y resolución de destino en backend)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`resolveSpreadsheetSource`, `resolveDataDestination`, `importDataWithColumnMapping`)
  - `backend/user-service/Code.gs` (`getUserVerifiedRole`, `validateRolePermission`)
  - Hoja de Cálculo: `CatalogoSpreadsheets`, `ConfiguracionEnrutamientoDestinos`
- **Subcapacidades Relacionadas:** F37-01, F37-02, F37-06.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-01, F37-06), Matriz CAR-F37-01, CAR-F37-06 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El catálogo `CatalogoSpreadsheets` y el mecanismo `resolveSpreadsheetSource` ya permiten localizar fuentes de datos por dominio y año lectivo. Sin embargo, el importador `importDataWithColumnMapping` acepta `destinoModulo` enviado por el frontend sin comprobar estrictamente que ese destino corresponda a la entidad que se pretende importar y al departamento autorizado del usuario. La selección del destino no puede depender de un valor libre enviado por el cliente; debe determinarlo el backend mediante reglas institucionales verificables.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consolidación de resolución declarativa en servidor:*
     - Consolidar la resolución de destinos en un mecanismo central del backend que reutilice el catálogo de fuentes existente (`CatalogoSpreadsheets`).
     - Cada tipo de entidad importable debe tener una asignación declarativa que determine:
       * Identidad de la entidad.
       * Departamento propietario.
       * Módulo responsable.
       * Fuente de almacenamiento (`spreadsheetId`, hoja o recurso receptor).
       * Ámbito institucional aplicable (sede, año lectivo).
       * Operaciones permitidas (crear, actualizar, consultar, archivar).
       * Roles y permisos efectivos que pueden operar sobre ella.
       * Estado activo o inactivo del destino.
     - La resolución debe utilizar el tipo de entidad real analizado en servidor, no únicamente el nombre de la hoja o los encabezados del archivo.
  2. *Validación de autorización y blindaje ante elusión:*
     - El backend debe obtener el rol verificado (`getUserVerifiedRole`) y validar permisos (`validateRolePermission`) sobre departamento, entidad y operación.
     - Tratar el parámetro `destinoModulo` del cliente únicamente como una solicitud, nunca como una autorización vinculante.
     - Si el cliente envía un destino incompatible con la entidad, el backend debe rechazar la operación con error 403.
     - Si no se envía un destino y existe una única asignación válida, resolverla automáticamente.
     - Si existen varios destinos válidos, solicitar selección explícita entre las opciones autorizadas.
     - Si no existe asignación válida, detener la operación antes de cualquier escritura.
     - Los destinos inactivos no deben aceptar nuevas escrituras, aunque conserven sus registros históricos.
     - Eliminar o renombrar una hoja física no debe provocar escrituras en otras hojas por coincidencia de nombres.
  3. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `MODO_ENRUTAMIENTO_DESTINO`: Valores `ESTRICTO_SERVERSIDE_ONLY` (por defecto) vs. `PERMITIR_SOLICITUD_CLIENTE_CON_VALIDACION_ROL`.
- **Criterios de Aceptación:**
  - [ ] Importar matrículas desde Secretaría se resuelve hacia el destino académico configurado.
  - [ ] Importar pagos desde Contabilidad se resuelve hacia el destino financiero configurado.
  - [ ] Enviar `destinoModulo: "Secretaría"` junto con una entidad financiera es rechazado por el backend.
  - [ ] Enviar un identificador de destino fuera del catálogo autorizado o inactivo es rechazado sin escribir.
  - [ ] Omitir el destino cuando existe una sola asignación válida se resuelve automáticamente.
  - [ ] Configurar dos destinos posibles sin regla de selección exige confirmación manual.
  - [ ] Renombrar una hoja física no provoca escrituras en otro destino por coincidencia de nombre.
  - [ ] Un usuario sin autorización departamental no puede importar aunque conozca el identificador de la fuente.
- **Dependencias:** Catálogo de fuentes `CatalogoSpreadsheets`, control RBAC de `user-service`.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5512-5543; clave TASK-124; asignación única: Otros -->

---

<!-- ID: TASK-124 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-124] [P0] Validación semántica de importaciones y correspondencia entre entidad, estructura, departamento y destino
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 2 (Validación de congruencia entre datos y destino)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `importDataWithColumnMapping`)
  - `js/teacher.js`, `teacher-dashboard.html`
- **Subcapacidades Relacionadas:** F37-01, F37-06.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-06), Matriz CAR-F37-06 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La importación actual puede recibir una estructura de archivo que se parezca a la de otra entidad y permitir que el usuario seleccione un módulo diferente. La validación de columnas obligatorias no garantiza que el contenido corresponda realmente al destino seleccionado. La coincidencia accidental de nombres genéricos como `nombre`, `codigo`, `fecha` o `estado` no debe permitir intercambiar destinos operativos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Definición de estructura y validación en dos capas:*
     - Cada entidad importable debe contar con una definición que especifique: campos admitidos, obligatorios, tipos de datos, formatos, reglas de validación, identificadores y referencias.
     - Diferenciar la validación estructural (columnas y formatos correctos) de la validación semántica (comprobación de que el contenido corresponde a la entidad y operación solicitadas).
     - No aceptar un archivo de matrículas como archivo de pagos simplemente porque coincidan algunas columnas genéricas.
     - Si un archivo contiene datos de varias entidades, evitar que todas las filas se escriban en un único destino indebido.
  2. *Previsualización obligatoria no destructiva:*
     - La previsualización debe mostrar: tipo de entidad detectado, departamento propietario, módulo de destino, fuente de almacenamiento, mapeo de columnas, conteo de registros válidos/erróneos y referencias pendientes.
     - La confirmación debe estar vinculada estrictamente a la previsualización validada; si se modifica el archivo, el mapeo, el destino o los permisos, la validación debe invalidarse y repetirse obligatoriamente.
     - La validación debe ejecutarse en el servidor como autoridad final.
- **Criterios de Aceptación:**
  - [ ] Un archivo financiero con encabezados similares a matrículas no puede importarse como matrícula.
  - [ ] Un archivo académico con un campo llamado `monto` no se clasifica automáticamente como financiero.
  - [ ] Archivos con campos obligatorios ausentes o formatos incompatibles son rechazados antes de escribir.
  - [ ] La previsualización no produce escrituras ni cambios de estado en la base de datos.
  - [ ] Modificar el archivo o destino tras previsualizar obliga a repetir la validación en backend.
  - [ ] El resumen final coincide exactamente con la cantidad de registros procesados.
- **Dependencias:** F37-Task01.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5577-5612; clave TASK-126; asignación única: Otros -->

---

<!-- ID: TASK-126 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-126] [P0] Catálogo declarativo de relaciones interdepartamentales y validación estricta de referencias foráneas
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 4 (Consistencia relacional y prevención de registros huérfanos)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`recordStudentPayment`, `createFiscalInvoice`)
  - `backend/academic-service/Code.gs` (`saveStudentEnrollment`)
  - Hojas de Cálculo: `MatriculasEstudiantes`, `CargosEstudiante`, `Estudiantes`, `CatalogoRelacionesInterdepartamentales`
- **Subcapacidades Relacionadas:** F37-03, F37-04, F37-07.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-04, F37-07), Matriz CAR-F37-04, CAR-F37-07 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma utiliza identificadores estables (`personaId`, `estudianteId`, `matriculaId`, `pagoId`), pero no comprueba de manera suficiente la existencia, vigencia y autorización de las referencias antes de registrar datos dependientes. Se puede intentar registrar un pago con un código de matrícula arbitrario sin verificar que exista o que pertenezca al estudiante indicado, creando pagos huérfanos y distorsiones financieras.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Catálogo de relaciones interdepartamentales:*
     - Auto-crear la hoja `CatalogoRelacionesInterdepartamentales` (`RelacionId`, `EntidadOrigen`, `EntidadDestino`, `CampoClaveForanea`, `TipoRelacion`, `DepartamentoOrigen`, `DepartamentoDestino`, `CondicionVigencia`, `CamposPermitidosJSON`).
     - Toda creación o actualización de un registro dependiente debe validar sus referencias antes de escribir:
       * Existencia real del registro relacionado en su departamento propietario.
       * Identificador institucional correcto.
       * Estado activo o condición válida (ej. matrícula en estado `Activa` o `Aprobada`).
       * Ámbito institucional, sede y año lectivo compatibles.
       * Correspondencia biunívoca entre `estudianteId` y `matriculaId`.
  2. *Prohibición de entidades ficticias y manejo histórico:*
     - Distinguir entre referencia inexistente y referencia a la que no se tiene acceso (rechazar sin revelar datos).
     - Prohibir terminantemente crear automáticamente matrículas o estudiantes ficticios para forzar la transacción.
     - Conservar las referencias históricas aunque la entidad relacionada sea archivada o finalice su vigencia temporal.
- **Criterios de Aceptación:**
  - [ ] Crear un pago asociado a una matrícula válida y activa se acepta correctamente.
  - [ ] Crear un pago con matrícula inexistente se rechaza sin escribir registros.
  - [ ] Indicar un estudiante y una matrícula que pertenecen a personas distintas se rechaza de inmediato.
  - [ ] Utilizar una matrícula de otra sede sin autorización se rechaza con error 403.
  - [ ] Archivar una matrícula no elimina los pagos ni altera la trazabilidad histórica de cobros.
  - [ ] La validación se aplica tanto en importaciones como en operaciones individuales en backend.
- **Dependencias:** F37-Task01, F37-Task03.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5613-5645; clave TASK-127; asignación única: Otros -->

---

<!-- ID: TASK-127 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-127] [P0] Idempotencia, integridad y recuperación de importaciones departamentales
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 5 (Atomicidad, prevención de duplicados y resiliencia transaccional)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `executeAtomicImportBatch`)
  - `backend/academic-service/Code.gs`
  - `LockService`
  - Hoja de Cálculo: `AuditoriaMigraciones`, `RegistroOperacionesImportacion`
- **Subcapacidades Relacionadas:** F37-09, F37-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-09, F37-10), Matriz CAR-F37-09 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  `LockService` serializa las importaciones simultáneas, pero el importador todavía genera duplicados cuando se repite una importación completada. Además, una interrupción durante una escritura puede dejar registros parciales o inconsistentes sin que exista un mecanismo de recuperación o compensación.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Claves de idempotencia compuestas y huella de archivo:*

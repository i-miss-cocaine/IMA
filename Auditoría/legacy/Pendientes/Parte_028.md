  4. **Relaciones académicas:** convertAdmissionToStudent (2156-2380) genera PersonaID y UserId y los usa en ExpedientesEstudiantes/Matriculas, pero el flujo inspeccionado no crea ni valida los registros maestros Personas/Usuarios correspondientes. Si el generador no devuelve generatedId, usa constantes fijas EXP-000001, STU-000001, PER-000001, USR-000001, REL-000001, INV-000001, MAT-000001 y MOV-000001; createAdmissionRequest también contempla ADM-000001. Estos fallbacks no reservan ni validan unicidad. La detección de expediente duplicado compara el PersonaID recién generado o busca la identificación mediante includes en la columna Observaciones, no en un campo de identidad dedicado. registerStudentEnrollment persiste matrícula/cargos sin verificar la existencia de UserId en Usuarios.
  5. **Validador y auditoría incompletos:** generateInstitutionalUUID usa Math.random() y no persiste ni comprueba colisiones; validateInstitutionalIdentifier devuelve isValidFormat=true para cualquier valor no vacío; auditInstitutionalIdentifierCollisions solo inspecciona cuatro tablas y la primera columna.
  6. **ACCOUNTING y CUV:** se confirma que docId sigue usando timestamp, el correlativo no filtra año, el fallback CUV no revalida unicidad y la verificación pública expone campos internos. Mantener TASK-351, AUD-NG-059 y AUD-NG-061; no duplicar.
- **Reconciliación:** TASK-118 es la tarea principal para el generador canónico y las claves internas. AUD-NG-161 conserva bypass/concurrencia; TASK-351 y AUD-NG-059/AUD-NG-061 conservan CUV, integridad binaria y certificado.
- **Criterios adicionales de aceptación:** un único contrato/generador autoritativo para los servicios; exclusión mutua real entre todos los escritores de SecuenciasIDs; ninguna ruta externa puede omitir lock; todos los IDs críticos se generan sin fallback timestamp/aleatorio no auditado; PersonaID/UserId/ExpedienteID y referencias documentales se validan contra registros maestros antes de persistir; la auditoría de colisiones cubre todas las entidades críticas y referencias, y la fusión conserva relaciones e historial.

- **Ampliación C1.88 / TAREA-F4-P2-04:** En USER, `generateInstitutionalId` (1706-1743) crea `SecuenciasIDs` y escribe encabezados antes de adquirir `LockService.getScriptLock()`; la inicialización inicial no queda protegida. Además, `createSecurityDelegation` mantiene un ScriptLock y llama a `generateInstitutionalId` (que adquiere otro ScriptLock); `manageAccountState` mantiene un ScriptLock y llama a `recordEntityChangeLog`, que a su vez llama al generador. Se identifica una posible adquisición anidada del mismo recurso de bloqueo; su efecto (reentrada/timeout) requiere prueba en Apps Script runtime y no se declara como fallo reproducido. Se revalida también que `registerUser` consulta duplicidad de email antes del lock del generador y hace append después, fuera de una sección crítica única; ya estaba incluido en C1.40. No duplicar TASK-118.
- **Estado:** [ ] Pendiente

---
---
### [TASK-119] [F35-ID-Task02] [P0] Catálogo configurable de formatos oficiales y ámbitos institucionales de unicidad
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 2 (Formatos parametrizables y segmentación por sede)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`configureSequencePattern`, `generateInstitutionalId`)
  - `backend/accounting-service/Code.gs`
  - Hoja de Cálculo: `DefinicionesNumeracion`, `SecuenciasIDs`
- **Subcapacidades Relacionadas:** F35-ID-02, F35-ID-03, F35-ID-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección B, E y Matriz CAR-ID-02, CAR-ID-03.
- **Problema Detectado y Riesgos:**
  El motor actual utiliza un formato fijo e inalterable: `pfx + padStart(6, '0')`. No permite incorporar componentes variables como el año lectivo (`MAT-YYYY-#####`), sufijos, separadores configurables (`/`, `-`, `.`) ni segmentar la numeración por sede o institución independiente, forzando a todas las sedes a compartir la misma secuencia o colisionar.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura de definiciones de numeración:*
     - Auto-crear la hoja `DefinicionesNumeracion` (`DefinicionId`, `EntidadTipo`, `AmbitoInstitucional`, `Prefijo`, `Separador`, `ComponenteAno`, `LongitudDigitos`, `Sufijo`, `NumeroInicial`, `Incremento`, `PatronGenerado`, `Estado`, `FechaModificacion`, `ModificadoPor`).
     - Admitir patrones configurables como:
       * `EST-#####` -> `EST-00001`
       * `MAT-YYYY-#####` -> `MAT-2026-00001`
       * `EXP/###/YYYY` -> `EXP/001/2026`
       * `FAC-SSS-PPP-########` -> numeración tributaria fiscal autorizada
  2. *Ámbitos institucionales de unicidad:*
     - Permitir segmentar la secuencia por sede o institución (`GLOBAL`, `SEDE_CENTRAL`, `SEDE_NORTE`, etc.).
     - Dos entidades con el mismo prefijo pueden coexistir únicamente si sus ámbitos de unicidad están explícitamente separados y no comparten espacio de identificación.
  3. *Inmutabilidad de identificadores emitidos:*
     - La modificación del formato o prefijo de una serie afecta únicamente a las emisiones futuras; los registros previamente asignados conservan intacto su código sin modificaciones retroactivas.
- **Criterios de Aceptación:**
  - [ ] El administrador puede configurar el patrón oficial para cada entidad incluyendo año dinámico y longitud numérica.
  - [ ] Los identificadores se generan siguiendo con exactitud el patrón configurado.
  - [ ] La numeración por sede se mantiene en contadores independientes sin interferencias cruzadas.
  - [ ] Modificar una serie no altera los identificadores históricos ya asignados.
- **Dependencias:** F35-ID-Task01.
- **Estado:** [ ] Pendiente

---
---
### [TASK-120] [F35-ID-Task03] [P0] Validador de colisiones potenciales y solapamiento entre formatos
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 3 (Prevención de ambigüedades e inconsistencias)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`validateSequencePatternCompatibility`)
  - Hoja de Cálculo: `DefinicionesNumeracion`
- **Subcapacidades Relacionadas:** F35-ID-03, F35-ID-04.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección C, E y Matriz CAR-ID-04.
- **Problema Detectado y Riesgos:**
  No existe ninguna verificación al dar de alta una nueva serie de numeración. Si un usuario crea una serie con prefijo `EST-#####` y otro define `EST-000##` o `EST#####` en el mismo ámbito, se generarán colisiones inevitables y registros duplicados que romperán las relaciones relacionales de la plataforma.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Análisis sintáctico y de solapamiento de patrones:*
     - Al registrar o modificar una serie en `DefinicionesNumeracion`, analizar si el nuevo patrón produce expresiones regulares que intersecten con series existentes en el mismo ámbito institucional.
     - Detectar colisiones directas (`REG-#####` vs `REG-#####`) y solapamientos condicionales por año (`MAT-YYYY-#####` vs `MAT-2026-#####`).
     - Rechazar la activación de cualquier serie potencialmente ambigua explicando con precisión el conflicto detectado.
  2. *Normalización canónica de comparación:*
     - Comprobar que la validación de unicidad trate de manera normalizada mayúsculas/minúsculas y espacios invisibles para impedir que `EST-001` y `est-001` coexistan como registros distintos.
- **Criterios de Aceptación:**
  - [ ] El sistema bloquea el registro de dos series que produzcan el mismo patrón en el mismo ámbito.
  - [ ] Se detectan y alertan solapamientos condicionales por componentes de fecha o sede.
  - [ ] La validación se ejecuta en servidor impidiendo elusiones desde el navegador.
- **Dependencias:** F35-ID-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-121] [F35-ID-Task04] [P0] Integración del control de numeración en importaciones y gestión de los 5 casos (A-E)
- **Prioridad:** P0 (Bloqueante / Esencial)
- **Orden de Ejecución:** 4 (Convergencia con el importador inteligente de datos)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `importDataWithColumnMapping`)
  - `backend/user-service/Code.gs` (`resolveImportIdentifierPolicy`)
  - Hoja de Cálculo: `SecuenciasIDs`, `IdentificadoresHistoricosExternos`
- **Subcapacidades Relacionadas:** F35-ID-05, F35-ID-09, F35-ID-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección F y Matriz CAR-ID-07, CAR-ID-11, CAR-ID-12.
- **Problema Detectado y Riesgos:**
  El importador procesa identificadores de archivos externos sin coordinarse con `SecuenciasIDs`. Si se importa un lote con IDs superiores o desfasados, el contador no se actualiza (provocando futuras colisiones) o sobrescribe identificadores legítimos preexistentes.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Implementación de los 5 casos normativos de importación:*
     - *Caso A (Formato coincide y está libre):* Conservar el ID como oficial si la política lo permite y actualizar el contador si el número es superior.
     - *Caso B (Número superior al contador actual):* Conservar el ID, avanzar el contador hasta ese valor sin generar registros intermedios artificiales (sin rellenar huecos).
     - *Caso C (ID ocupado por otro registro):* Detectar el conflicto; si es una persona diferente, asignar un nuevo ID oficial libre y guardar el código de origen como referencia histórica.
     - *Caso D (IDs antiguos inferiores libres):* Conservarlos si están libres sin retroceder el contador general de la serie.
     - *Caso E (Formato no cumple el patrón oficial):* Asignar un ID oficial correlativo nuevo y almacenar el código del archivo como identificador externo/histórico.
  2. *Parametrización configurable en plataforma:*
     - Parámetro en `ConfiguracionInstitucional`: `POLITICA_IMPORTACION_IDENTIFICADORES`: Valores `CONSERVAR_SI_ESTA_LIBRE` (por defecto) vs. `REASIGNAR_SIEMPRE_NUEVO_OFICIAL` vs. `RECHAZAR_SI_NO_COINCIDE_PATRON`.
- **Criterios de Aceptación:**
  - [ ] Importar un ID superior al contador (ej. 413 sobre 300) actualiza la secuencia a 414 sin crear registros intermedios ficticios.
  - [ ] Importar un ID ocupado no sobrescribe al titular actual y propone un ID libre preservando el código original en histórico.
  - [ ] Los códigos con formatos ajenos reciben un ID oficial válido y mantienen su código previo como referencia.
  - [ ] La simulación de importación presenta con claridad las decisiones de numeración antes de confirmar.
- **Dependencias:** F35-ID-Task02, F35-Task03 (importador).
- **Estado:** [ ] Pendiente

---
---
### [TASK-122] [F35-ID-Task05] [P0] Conservación relacional de identificadores históricos y externos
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

---
---
### [TASK-123] [F37-Task01] [P0] Enrutamiento declarativo central de destinos y validación de autorización departamental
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

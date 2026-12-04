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
  4. **Relaciones académicas:** convertAdmissionToStudent (2156-2380) genera PersonaID y UserId y los usa en ExpedientesEstudiantes/Matriculas, pero el flujo inspeccionado no crea ni valida los registros maestros Personas/Usuarios correspondientes. Si el generador no devuelve generatedId, usa constantes fijas EXP-000001, STU-000001, PER-000001, USR-000001, REL-000001, INV-000001, MAT-000001 y MOV-000001; createAdmissionRequest también contempla ADM-000001. Estos fallbacks no reservan ni validan unicidad. La detección de expediente duplicado compara el PersonaID recién generado o busca la identificación mediante includes en la columna Observaciones, no en un campo de identidad dedicado. registerStudentEnrollment persiste matrícula/cargos sin verificar la existencia de UserId en Usuarios.
  5. **Validador y auditoría incompletos:** generateInstitutionalUUID usa Math.random() y no persiste ni comprueba colisiones; validateInstitutionalIdentifier devuelve isValidFormat=true para cualquier valor no vacío; auditInstitutionalIdentifierCollisions solo inspecciona cuatro tablas y la primera columna.
  6. **ACCOUNTING y CUV:** se confirma que docId sigue usando timestamp, el correlativo no filtra año, el fallback CUV no revalida unicidad y la verificación pública expone campos internos. Mantener TASK-351, AUD-NG-059 y AUD-NG-061; no duplicar.
- **Reconciliación:** TASK-118 es la tarea principal para el generador canónico y las claves internas. AUD-NG-161 conserva bypass/concurrencia; TASK-351 y AUD-NG-059/AUD-NG-061 conservan CUV, integridad binaria y certificado.
- **Criterios adicionales de aceptación:** un único contrato/generador autoritativo para los servicios; exclusión mutua real entre todos los escritores de SecuenciasIDs; ninguna ruta externa puede omitir lock; todos los IDs críticos se generan sin fallback timestamp/aleatorio no auditado; PersonaID/UserId/ExpedienteID y referencias documentales se validan contra registros maestros antes de persistir; la auditoría de colisiones cubre todas las entidades críticas y referencias, y la fusión conserva relaciones e historial.

- **Ampliación C1.88 / TAREA-F4-P2-04:** En USER, `generateInstitutionalId` (1706-1743) crea `SecuenciasIDs` y escribe encabezados antes de adquirir `LockService.getScriptLock()`; la inicialización inicial no queda protegida. Además, `createSecurityDelegation` mantiene un ScriptLock y llama a `generateInstitutionalId` (que adquiere otro ScriptLock); `manageAccountState` mantiene un ScriptLock y llama a `recordEntityChangeLog`, que a su vez llama al generador. Se identifica una posible adquisición anidada del mismo recurso de bloqueo; su efecto (reentrada/timeout) requiere prueba en Apps Script runtime y no se declara como fallo reproducido. Se revalida también que `registerUser` consulta duplicidad de email antes del lock del generador y hace append después, fuera de una sección crítica única; ya estaba incluido en C1.40. No duplicar TASK-118.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5342-5375; clave TASK-119; asignación única: Otros -->

---

<!-- ID: TASK-119 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-119] [F35-ID-Task02] [P0] Catálogo configurable de formatos oficiales y ámbitos institucionales de unicidad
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5376-5401; clave TASK-120; asignación única: Otros -->

---

<!-- ID: TASK-120 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-120] [F35-ID-Task03] [P0] Validador de colisiones potenciales y solapamiento entre formatos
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 5402-5431; clave TASK-121; asignación única: Otros -->

---

<!-- ID: TASK-121 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-121] [F35-ID-Task04] [P0] Integración del control de numeración en importaciones y gestión de los 5 casos (A-E)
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

- **Descripción del Alcance:** Ampliar el modelo y la clave de búsqueda para resolver particiones por dominio, ciclo lectivo, departamento, área, servicio, tipo de información y cuenta propietaria, con reglas explícitas de precedencia y unicidad.
- **Criterios de Aceptación:** Dos fuentes con mismo dominio/año y diferente departamento/servicio se resuelven por contexto sin colisión; las claves únicas y reglas de fallback están documentadas; el catálogo conserva propietario y servicio responsable.

### [AUD-NG-076] Bloquear fallback silencioso a la fuente principal cuando no existe una partición autorizada
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-076 (TASK-046 / F23-Task03)
- **Dependencias Expuestas:** resolveSpreadsheetSource, SPREADSHEET_ID, política de fuentes predeterminadas y aislamiento por ciclo lectivo.
- **Descripción del Alcance:** Definir una política explícita de fuente predeterminada por dominio y servicio. Si no existe coincidencia ni fallback autorizado, devolver error de fuente no configurada; no resolver automáticamente al Spreadsheet principal de forma global.
- **Criterios de Aceptación:** Una fuente inexistente no provoca lectura de otra partición; el fallback solo opera si existe una regla vigente y autorizada; los ciclos lectivos quedan aislados y el error se registra de forma trazable.

### [AUD-NG-077] Validar disponibilidad, permisos, esquema y cambios históricos de las fuentes
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-077 (TASK-046 / F23-Task03)
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; CatalogoSpreadsheets
- **Dependencias Expuestas:** registerSpreadsheetSource, resolveSpreadsheetSource, schemaVersion, SpreadsheetApp.openById y bitácora de fuentes.
- **Descripción del Alcance:** Antes de activar una fuente, verificar que el Spreadsheet exista, que el servicio tenga acceso y que cumpla el contrato de hojas/columnas esperado. Mantener historial inmutable de altas, cambios de ID, estado, esquema y propietario; serializar modificaciones concurrentes.
- **Criterios de Aceptación:** Una fuente inexistente/inaccesible/incompatible se rechaza; las versiones de esquema se comparan con el contrato; cada cambio conserva valores anteriores, actor y fecha; las altas concurrentes no generan registros duplicados.

### [AUD-NG-078] Exigir metadatos verificados y permisos de mínimo privilegio al registrar servicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-078 (TASK-047 / F23-Task04)
- **Archivos Involucrados:** backend/developer-service/Code.gs; CatalogoServicios; integración de cuentas Google/Apps Script
- **Dependencias Expuestas:** registerServiceInstance, cuentaPropietaria, endpointUrl, spreadsheetAsociado, permisosConcedidos y proyecto Apps Script.
- **Descripción del Alcance:** Requerir y validar propietario, proyecto Apps Script, endpoint desplegado, Spreadsheet, dominio, versión de contrato y permisos explícitos. Verificar control/acceso del responsable sobre los recursos antes de activar el servicio. Eliminar el permiso ["*"] como valor predeterminado; aplicar lista cerrada de privilegios de mínimo alcance.
- **Criterios de Aceptación:** No se activa un servicio sin recursos/propietario verificados; no se asignan permisos wildcard por omisión; un propietario no verificado es rechazado; cada servicio conserva projectId, endpoint, Spreadsheet y permisos efectivos.

### [AUD-NG-079] Evitar que el catálogo devuelva servicios de ejemplo o éxito ante errores de lectura
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-079 (TASK-047 / F23-Task04)
- **Archivos Involucrados:** backend/developer-service/Code.gs
- **Dependencias Expuestas:** getCentralServiceRegistry, CatalogoServicios, defaultServices y JSON.parse.
- **Descripción del Alcance:** Separar explícitamente datos de demostración de datos institucionales. Cuando el catálogo esté vacío, devolver una colección vacía o un estado de inicialización; ante errores de lectura/parseo, devolver error observable y registrar incidente sin presentar el fallback como inventario real.
- **Criterios de Aceptación:** Un catálogo vacío devuelve cero servicios reales; un error de lectura no se convierte en status success con datos de ejemplo; ningún propietario/Spreadsheet ficticio se presenta como registrado; las respuestas distinguen demo, vacío y error.

### [AUD-NG-080] Completar el historial de cambios de servicios con actor verificado y persistencia consistente
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-080 (TASK-047 / F23-Task04)
- **Archivos Involucrados:** backend/developer-service/Code.gs; CatalogoServicios; HistorialServiciosDistribuidos
- **Dependencias Expuestas:** registerServiceInstance, updateServiceStatus, updatedBy, _verifiedUserId, LockService y bitácora de cambios.
- **Descripción del Alcance:** Registrar altas y toda modificación de propietario, responsable, endpoint, Spreadsheet, dominio, versión, permisos y estado. Derivar actor de la sesión verificada; coordinar actualización del catálogo e historial como una operación recuperable y proteger cambios concurrentes.
- **Criterios de Aceptación:** Cada cambio conserva valor anterior/nuevo, actor autenticado, fecha y motivo; un fallo no deja el catálogo cambiado sin historial; altas también generan evento; no se acepta updatedBy arbitrario como prueba de identidad.

### [AUD-NG-081] Implementar pruebas funcionales de enrutamiento y registro multicuenta
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-081 (TASK-046 y TASK-047 / F23-Task03 y F23-Task04)
- **Archivos Involucrados:** tests/regression/academic-grading-suite.js; backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; backend/developer-service/Code.gs; entorno aislado
- **Dependencias Expuestas:** resolveSpreadsheetSource, registerSpreadsheetSource, registerServiceInstance, getCentralServiceRegistry, updateServiceStatus y CatalogoServicios.
- **Descripción del Alcance:** Sustituir comprobaciones includes por pruebas funcionales en Spreadsheets aislados y cuentas de prueba autorizadas. Verificar selección de partición real, aislamiento de ciclos, ausencia de fallback no autorizado, esquema incompatible, fuente deshabilitada, registro multicuenta, permisos, revocación, historial y duplicados.
- **Criterios de Aceptación:** Las pruebas consultan/escriben en la partición esperada; demuestran aislamiento entre dominios/ciclos; intentos sin permiso son rechazados; servicios de dos cuentas se registran con recursos verificados; los estados y el historial coinciden con las operaciones; ningún dato de producción se altera.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2444-2485; clave TASK-048; asignación única: Otros -->

---

<!-- ID: TASK-069 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-069] [P0] Motor de Validación Integral y Control de Calidad de Datos
- **Orden de Ejecución:** 2
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`validateImportPreview`, `validateStagedImportBatch`)
  - `backend/academic-service/Code.gs`
  - Hoja: `AuditoriaMigracionesDetalle`
  - `js/teacher.js`, `js/accounting.js` (UI de previsualización de errores)
- **Subcapacidades Relacionadas:** F29-02, F29-04, F29-11.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task01].
- **Problema Detectado y Riesgos:**
  La validación actual comprueba principalmente la presencia de identificadores y algunos requisitos estructurales básicos. No detecta de manera suficiente duplicados existentes en base institucional, inconsistencias entre entidades, valores fuera de rango (ej. notas > 100), relaciones inválidas ni incompatibilidades con las reglas académicas y administrativas.
- **Requisitos Funcionales y Técnicos Convergentes:**
  Implementar tres niveles complementarios de validación antes de persistir cualquier registro:
  1. *Nivel A: Validación Estructural:*
     - Formato esperado (CSV, XLSX, JSON). Columnas obligatorias presentes, encabezados duplicados, nombres ambiguos.
     - Identificar filas vacías, registros incompletos, columnas inesperadas, tipos de datos, longitudes, rangos y caracteres ilegibles/codificación UTF-8.
     - Fechas imposibles, números mal formados y valores monetarios inválidos en Lempiras.
  2. *Nivel B: Validación de Identidad:*
     - Identificadores repetidos dentro del archivo. Comparación contra registros existentes en base institucional.
     - Consulta a `CorrespondenciaIdentificadores` para reconocer registros ya migrados. Detección de homónimos y conflictos entre fuentes.
     - Evitar sobreescrituras silenciosas de datos institucionales válidos.
  3. *Nivel C: Validación Relacional y de Reglas de Negocio:*
     - Matrículas asociadas a estudiantes existentes; compatibilidad de grado, curso, sección, modalidad y ciclo académico.
     - Asignaturas correspondientes al nivel y grado; calificaciones respetando la escala y reglas del período de origen.
     - Pagos asociados a estudiantes, responsables o cargos existentes; documentos vinculados a expediente real.
     - Relaciones de empleados, cargos, departamentos y nómina; consistencia de fechas (matrícula, traslado, retiro, promoción).
     - Detección de relaciones circulares, huérfanas o contradictorias.
  4. *Clasificación y exportación de incidencias:*
     - Clasificar incidencias por severidad: `ERROR_BLOQUEANTE`, `ADVERTENCIA_CORREGIBLE`, `DIFERENCIA_ACEPTABLE`.
     - Mostrar registro, campo, valor recibido y regla incumplida; sugerir correcciones seguras.
     - Exportar el detalle completo de incidencias para corrección externa y posterior reimportación.
- **Criterios de Aceptación:**
  - [ ] Detecta identificadores duplicados dentro del archivo y contra la base institucional.
  - [ ] Detecta calificaciones fuera de la escala correspondiente (0-100 o escala de origen).
  - [ ] Detecta asignaturas incompatibles con el grado o ciclo.
  - [ ] Detecta matrículas, pagos y documentos con referencias inexistentes.
  - [ ] Diferencia errores bloqueantes de advertencias.
  - [ ] Permite consultar y exportar el detalle completo de incidencias en CSV/Excel.
  - [ ] Una fila inválida no se incorpora silenciosamente a los registros definitivos.
  - [ ] Las reglas pueden aplicarse a distintas fuentes sin duplicar código.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3536-3567; clave TASK-070; asignación única: Otros -->

---

<!-- ID: TASK-070 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-070] [P0] Área de Preparación de Datos (Staging) y Aislamiento de Importaciones
- **Orden de Ejecución:** 4
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`stageIncomingDataBatch`, `commitStagedBatch`, `discardStagedBatch`)
  - Hoja: `StagingMigracionRegistros`, `StagingMigracionLotes`
- **Subcapacidades Relacionadas:** F29-02, F29-04, F29-11.
- **Estado de Partida:** Defectuosa.
- **Dependencias Principales:** [F29-Task02], [F29-Task03].
- **Problema Detectado y Riesgos:**
  La recepción y procesamiento actual trabajan directamente con los datos recibidos en memoria o impactando hojas de producción, sin un área de preparación aislada. Esto genera riesgos graves de escrituras parciales ante caídas de conexión y dificulta revisar o corregir los datos antes de su confirmación definitiva.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Estructura independiente de Staging:*
     - Almacenar temporalmente los registros recibidos asignando un `ejecucionId` único (`MIG-STAGE-xxx`).
     - Registrar metadatos: fuente origen, archivo recibido, usuario responsable, fecha recepción, tipo entidad, perfil mapeo, versión reglas, estado validación (`PENDIENTE`, `VALIDADO_CON_ERRORES`, `LISTO_PARA_APROBACION`, `CONFIRMADO`, `DESCARTADO`).
  2. *Aislamiento absoluto respecto a producción:*
     - Mantener los registros preparados en tablas de staging separadas; una importación fallida o pendiente no toca tablas institucionales definitivas.
  3. *Operaciones sobre el área de preparación:*
     - Consultar, revisar, corregir y descartar lotes completos antes de confirmar.
     - Permitir reanudar importaciones interrumpidas sin duplicar registros confirmados.
     - Cancelar ejecuciones limpiamente sin dejar residuos en producción.
     - Controles de acceso RBAC estrictos para consultar o aprobar datos en staging.
- **Criterios de Aceptación:**
  - [ ] Una importación recibida en staging no altera registros institucionales antes de su confirmación.
  - [ ] Es posible auditar el conjunto completo de registros preparados en la hoja de staging.
  - [ ] Una ejecución interrumpida puede reanudarse sin duplicar registros.
  - [ ] Una ejecución cancelada no deja modificaciones parciales en producción.
  - [ ] Las importaciones de diferentes usuarios o fuentes permanecen aisladas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3674-3705; clave TASK-074; asignación única: Otros -->

---

<!-- ID: TASK-074 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-074] [P0] Modo de Simulación Integral (Dry-Run) sin Escrituras en Producción
- **Orden de Ejecución:** 10
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`executeMigrationPipeline`)
  - `backend/academic-service/Code.gs`
  - Hoja: `AuditoriaMigraciones`
  - `js/teacher.js`, `js/accounting.js` (selector de simulación en interfaz)
- **Subcapacidades Relacionadas:** F29-02, F29-04, F29-11.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task02], [F29-Task03], [F29-Task04].
- **Problema Detectado y Riesgos:**
  No existe un modo de simulación que ejecute el pipeline completo de recepción, mapeo, transformación, validación y conciliación sin modificar las tablas institucionales definitivas, obligando a realizar pruebas que ensucian la base de datos de producción.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Parámetro global `dryRun: true`:*
     - Ejecutar el 100% de las transformaciones y validaciones sobre los datos en staging.
     - Simular correspondencias de identificadores, relaciones académicas, consecuencias financieras y cálculo de saldos.
  2. *Garantía de inmutabilidad en producción:*
     - Asegurar que la simulación no modifique hojas definitivas, calificaciones, saldos ni usuarios.
  3. *Informe pre-migración y comparabilidad:*
     - Generar matriz detallada: registros nuevos, actualizaciones, duplicados, conflictos y rechazos.
     - Permitir comparar diferentes configuraciones de mapeo sobre el mismo archivo.
     - La confirmación definitiva posterior debe utilizar exactamente el mismo conjunto de datos y versión de reglas validadas en la simulación; cualquier cambio en el archivo invalida la aprobación anterior.
- **Criterios de Aceptación:**
  - [ ] Una simulación completa no inserta ni modifica una sola fila en tablas de producción.
  - [ ] El informe de simulación detalla registros aceptados, rechazados, actualizaciones y conflictos.
  - [ ] La confirmación real solo se habilita tras una simulación exitosa sin errores bloqueantes.
  - [ ] Los resultados de la simulación son reproducibles con el mismo archivo y reglas.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3706-3737; clave TASK-075; asignación única: Otros -->

---

<!-- ID: TASK-075 | Fuentes: Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-075] [P0] Conciliación Integral Cuantitativa y Cualitativa entre Origen y Destino
- **Orden de Ejecución:** 13
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`executeComprehensiveMigrationReconciliation`, `generateReconciliationActPDF`)

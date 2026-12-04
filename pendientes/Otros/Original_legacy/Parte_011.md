- **Severidad/Clasificación:** Crítica (Aseguramiento continuo de emisión CUV, correlativos seguros, firmas, compatibilidad SACE y no regresión)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas de la Fase 22 (`F22-Task01` a `F22-Task12`), suites de pruebas del ecosistema institucional.
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase22DocumentManagementAndSACERegressionSuite` que valide de manera continua la generación documental con CUV, concurrencia, validación binaria, hash criptográfico de firmas, explorador documental, flujos de aprobación y procesamiento exacto de cuadros oficiales SACE sin regresión de las fases anteriores.
  Requerimientos Funcionales Detallados:
  1. Batería de pruebas automatizadas:
     - Documentos y almacenamiento: generación de documentos, correlativos anuales, CUV único, concurrencia con `LockService`, versionado de plantillas v1.0/v1.1, validación binaria de archivos (Magic Bytes) y recuperación documental.
     - Formularios y trámites: creación de formularios con definición JSON, envío de solicitudes, adjuntos en Drive, revisión y aprobación de trámites, rechazo justificado, vencimientos y trazabilidad.
     - Firmas: aceptación simple, cálculo de hash SHA-256, verificación de integridad, certificado de finalización de firma, múltiples firmantes secuenciales/paralelos y detección de documentos modificados.
     - Explorador documental: búsqueda por CUV/correlativo, filtros combinados, previsualización y aislamiento RBAC/ABAC entre expedientes.
     - Cuadros SACE: reconocimiento de plantillas oficiales en repositorio, validación de asignatura/grado/sección, correspondencia estricta de alumnos sin ceros automáticos, conservación absoluta de fórmulas, estilos y áreas de impresión, y descarga automática.
  2. No regresión del ecosistema:
     - Verificar que las nuevas implementaciones no alteren registros de producción ni deterioren las 53 pruebas de regresión previas de las Fases 9, 10, 11, 15, 16, 17, 18, 19, 20 y 21.
- **Criterios de Aceptación:**
  - [ ] Las pruebas de generación CUV y correlativos se ejecutan correctamente garantizando unicidad.
  - [ ] Las pruebas de integridad criptográfica detectan documentos alterados.
  - [ ] Las pruebas de permisos detectan y bloquean accesos no autorizados a expedientes.
  - [ ] Las pruebas de flujos verifican todos los estados y transiciones válidas.
  - [ ] Las pruebas SACE verifican las celdas y notas de cada alumno preservando el formato original del libro Excel.
  - [ ] Las funcionalidades previamente verificadas mantienen su comportamiento y las 53 pruebas previas se mantienen aprobadas al 100%.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 2353-2396; clave TASK-046; asignación única: Otros -->

---

<!-- ID: TASK-046 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-01.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-03.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T04.md ; Pendientes.md ; pendientes/Otros/Pendientes.md -->
### [ ] [TASK-046] TAREAS DERIVADAS DE AUDITORÍA — TASK-046 Y TASK-047 / FASE 23 (2026-11-04)

**Otros títulos originales:**
- [P0] [Arquitectura Distribuida - Enrutador Universal de Spreadsheets y Resolución Dinámica de Fuentes de Datos]
- **Hallazgo de origen:** FASE2-01, sección 3; ampliación de TASK-046, sin crear identificador duplicado.
- **Severidad:** Crítico.
- **Objetivo:** impedir que los servicios compartan implícitamente una hoja maestra y asegurar que cada operación use su fuente autorizada.
- **Acción ejecutable:** integrar el resolver en todos los consumidores; resolver por servicio, departamento/área, tipo de información y año lectivo; validar recurso, permisos y esquema; eliminar el fallback silencioso al SPREADSHEET_ID común.
- **Archivos/módulos afectados:** los seis microservicios y sus consumidores de SpreadsheetApp.openById; catálogo de fuentes y configuración de despliegues.
- **Dependencias y riesgos:** AUD-NG-083, AUD-NG-084 y AUD-NG-086; migración de datos y compatibilidad de hojas.
- **Alcance:** resolución y aislamiento efectivos, no solo catálogo estático.
- **Criterios de aceptación:** cada operación crítica identifica su fuente autorizada; fuente ausente/inactiva/incompatible falla de forma explícita; pruebas multi-servicio/multi-cuenta demuestran ausencia de lecturas y escrituras cruzadas.
- **Prioridad:** P0.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de aislamiento, matriz de fuentes y trazas por servicio.
- **Hallazgo de origen:** FASE2-03, secciones 1 y 4; ampliación explícita de TASK-046.
- **Objetivo:** asegurar que la selección de fuente sea inequívoca, validada y compatible con el contexto institucional.
- **Acción ejecutable:** ampliar la clave de resolución para incluir departamento, servicio y tipo de información además de dominio/año; persistir y consultar esos metadatos; validar existencia, disponibilidad, acceso y schemaVersion; corregir la inicialización/lectura de encabezados; retirar fallback a la hoja principal cuando no exista coincidencia; integrar el resolver en todos los consumidores.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs, js/config.js y consumidores de fuentes en USER, ACCOUNTING, TASK y EXAM.
- **Dependencias y riesgos:** AUD-NG-083, AUD-NG-084 y AUD-NG-086; evitar lecturas cruzadas y pérdida de compatibilidad con fuentes existentes.
- **Alcance:** ampliación de tarea existente, sin generar TASK/AUD duplicado para el enrutamiento ya documentado.
- **Criterios de aceptación:** dos fuentes del mismo dominio/año pero distinto departamento/servicio/tipo se resuelven independientemente; una fuente ausente/inactiva/sin permiso/esquema incompatible devuelve error explícito; el resolver no usa SPREADSHEET_ID como fallback; todos los consumidores críticos lo invocan.
- **Evidencia de cierre:** pruebas de resolución por combinación, aislamiento y migración de consumidores.
- **Hallazgo de origen:** FASE2-T04; tarea existente relacionada.
- **Objetivo:** evitar que un catálogo o fuente de otro ámbito se use como fallback.
- **Acción ejecutable:** incluir departamento, servicio y tipo de información en la clave; validar permisos y esquema; integrar resolver en consumidores y retirar fallback implícito a SPREADSHEET_ID.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs, js/config.js y consumidores de microservicios.
- **Dependencias y riesgos:** AUD-NG-083/084/086; preservar aislamiento entre servicios.
- **Alcance:** ampliación de TASK-046 ya existente.
- **Criterios de aceptación:** selección inequívoca por contexto; fuente ausente/inactiva/incompatible falla de forma explícita; pruebas demuestran ausencia de lecturas cruzadas.
- **Evidencia de cierre:** matriz de fuentes y pruebas multiámbito.
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `CatalogoSpreadsheets`, `F23-Task04`.
- **Capacidades Relacionadas:** F23-008, F23-009.
- **Problema Detectado:**
  Existe un catálogo de fuentes distribuidas en el servicio contable, pero la resolución de datos no está estandarizada en todos los servicios. Persisten referencias rígidas a `SPREADSHEET_ID`, especialmente en servicios académicos y de usuarios. Esto limita la distribución de información por cuentas, departamentos, dominios y ciclos lectivos.
- **Requisitos Funcionales:**
  1. Establecer un mecanismo común (`resolveSpreadsheetSource`) para resolver la fuente de datos que corresponde a cada operación.
  2. Utilizar el catálogo de fuentes existente como referencia arquitectónica, conservando su funcionalidad y ampliándolo cuando sea necesario.
  3. Permitir registrar múltiples Spreadsheets por:
     - Dominio institucional.
     - Departamento.
     - Área de responsabilidad.
     - Ciclo lectivo.
     - Tipo de información.
     - Cuenta propietaria.
     - Servicio responsable.
  4. Permitir definir una fuente predeterminada cuando no exista una partición específica.
  5. Resolver automáticamente la fuente adecuada según el contexto de la consulta.
  6. Evitar que cada servicio tenga que mantener una tabla independiente de identificadores de Spreadsheets.
  7. Incorporar validaciones de existencia, disponibilidad, autorización y compatibilidad de esquema.
  8. Permitir registrar versiones de esquema.
  9. Detectar fuentes inexistentes, deshabilitadas, duplicadas o incompatibles.
  10. Mantener referencias históricas a las fuentes utilizadas por registros y operaciones anteriores.
  11. Permitir agregar nuevas fuentes sin modificar manualmente todas las funciones que consultan información.
- **Comportamiento Esperado:**
  Cuando un módulo solicite información de un dominio y ciclo lectivo determinados, el enrutador deberá identificar la fuente correspondiente y proporcionar acceso únicamente si el servicio tiene autorización.
  La ausencia de una fuente no debe provocar una lectura silenciosa desde un Spreadsheet incorrecto.
- **Criterios de Aceptación:**
  - [ ] Registrar fuentes de diferentes dominios y ciclos lectivos.
  - [ ] Resolver fuentes desde los servicios académico, usuario y contable de manera transparente.
  - [ ] Comprobar que un ciclo lectivo no consulte datos de otro ciclo sin autorización explícita.
  - [ ] Intentar consultar una fuente inexistente y verificar el manejo seguro del error.
  - [ ] Deshabilitar una fuente y comprobar que se rechaza su utilización.
  - [ ] Registrar una nueva partición sin tener que modificar cada consumidor.
  - [ ] Comprobar la compatibilidad de esquemas entre particiones.
  - [ ] Verificar que las referencias históricas no cambian al registrar nuevas fuentes.
- **Ampliación C1.29 / FASE2-01:** USER, ACCOUNTING, ACADEMIC, TASK y EXAM mantienen el mismo `SPREADSHEET_ID` literal. `resolveSpreadsheetSource` solo está definido en USER/ACCOUNTING/ACADEMIC y cada uno tiene una única llamada adicional; TASK y EXAM no lo implementan. En USER/ACCOUNTING/ACADEMIC la mayoría de accesos siguen usando `SpreadsheetApp.openById(SPREADSHEET_ID)` (más de 150 referencias por servicio). El `SERVICE_REGISTRY.resources.spreadsheetId` del frontend contiene IDs de ejemplo que no corresponden al ID operativo. No se acredita partición física ni resolución universal por servicio/dominio.
- **Criterios adicionales:** Cada servicio debe resolver su fuente autorizada por catálogo, dominio, cuenta y contexto; los accesos directos fijos deben migrarse o justificarse. Probar aislamiento de lecturas/escrituras entre USER, ACADEMIC, TASK, EXAM y ACCOUNTING con fuentes distintas; no aceptar IDs placeholder ni fallback a la hoja compartida.

**Ampliación C1.31 / FASE2-03 - Auditoría de resolución y catálogo académico (2026-11-05):**
- En `backend/academic-service/Code.gs`, `registerSpreadsheetSource` (líneas 11453-11496) exige dominio, año y spreadsheetId, pero la clave de actualización solo considera dominio+año. Aunque recibe `departamento` y `servicio`, no los persiste; tampoco registra área de responsabilidad, tipo de información ni cuenta propietaria. `schemaVersion` se almacena sin comprobar compatibilidad. No valida que el Spreadsheet exista, esté disponible o sea accesible por el servicio. Las actualizaciones sobrescriben la fila y no conservan historial de fuentes.
- `resolveSpreadsheetSource` (líneas 11499-11538) ignora departamento y servicio, resuelve únicamente por dominio+año y devuelve `status:"success"` con `resolved:false` y el `SPREADSHEET_ID` principal cuando no encuentra una partición. Esto puede dirigir una consulta al archivo equivocado y contradice el requisito de no realizar fallback silencioso.
- `getSpreadsheetCatalog` (líneas 11541-11566) devuelve todas las filas sin distinguir fuentes activas/inactivas ni aplicar un filtro contextual.
- El helper académico `getOrCreateSheet` (líneas 85-150) no inicializa encabezados para `CatalogoSpreadsheets`. En una instalación donde la hoja no exista, la primera alta puede quedar en la fila 1 y luego ser excluida por los `.slice(1)` usados por el resolver y el catálogo.
- Se confirma el resultado C1.29: el resolver continúa sin integración general en las operaciones de negocio; la mayoría de accesos académicos siguen abriendo el `SPREADSHEET_ID` fijo. No duplicar AUD-NG-083, AUD-NG-084 ni AUD-NG-086; conservar estos requisitos y esta evidencia como ampliación de TASK-046.
- **Criterios adicionales:** almacenar y resolver la clave compuesta completa (dominio, departamento, área, año, tipo de información, cuenta y servicio); inicializar esquema explícito; validar ID, permisos y versión; rechazar fuentes inexistentes/incompatibles; eliminar fallback implícito o exigir una fuente predeterminada configurada y autorizada; conservar historial; integrar el resolver en los consumidores de lectura/escritura; probar aislamiento con archivos distintos.

### [AUD-NG-073] Integrar el enrutador de fuentes en las operaciones reales de cada microservicio
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-073 (TASK-046 / F23-Task03)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs
- **Dependencias Expuestas:** resolveSpreadsheetSource, registerSpreadsheetSource, SPREADSHEET_ID y funciones de lectura/escritura.
- **Descripción del Alcance:** Incorporar la resolución dinámica en los puntos de acceso a datos de negocio, reemplazando el uso rígido de SPREADSHEET_ID donde corresponda. Cada operación debe resolver su fuente según contexto y abrir/utilizar el Spreadsheet autorizado, sin limitarse a exponer el endpoint de consulta.
- **Criterios de Aceptación:** Una operación real en cada microservicio usa la fuente asignada a su dominio/año; cambiar la partición cambia el destino de lectura/escritura de forma verificable; ninguna función sensible continúa usando la fuente principal por omisión cuando existe partición aplicable.
- **Estado:** [ ] Pendiente

### [AUD-NG-074] Centralizar el catálogo de fuentes para todos los microservicios
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-074 (TASK-046 / F23-Task03)
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; servicio central de configuración
- **Dependencias Expuestas:** CatalogoSpreadsheets, registerSpreadsheetSource, resolveSpreadsheetSource y SPREADSHEET_ID.
- **Descripción del Alcance:** Establecer una fuente de verdad institucional compartida para el catálogo de particiones y eliminar los registros locales divergentes por servicio. Definir acceso autenticado de lectura/escritura, contrato de sincronización y estrategia de migración que conserve referencias históricas.
- **Criterios de Aceptación:** Los tres servicios consultan el mismo catálogo; una modificación registrada queda visible consistentemente; no existen copias locales editables que puedan divergir; los registros previos conservan sus identificadores y trazabilidad.

### [AUD-NG-075] Incorporar todas las dimensiones de partición en el catálogo y en su clave de resolución
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-075 (TASK-046 / F23-Task03)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/user-service/Code.gs; backend/academic-service/Code.gs; backend/accounting-service/Code.gs; esquema CatalogoSpreadsheets
- **Dependencias Expuestas:** dominioArea, anoLectivo, departamento, servicio, cuenta propietaria, tipo de información y área de responsabilidad.

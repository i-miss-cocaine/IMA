  2. Enrutamiento en `switchTab`:
     - Incorporar en `window.switchTab` el bloque para ejecutar `renderBibliotecaModule(container)` cuando `tab === 'biblioteca'`.
  3. Conexión de subpestañas operativas:
     - Asegurar la interacción fluida entre las subpestañas (`libros`, `prestamos`, `reservas`, `incidencias`, `digitales`) con carga reactiva de datos del backend.
- **Criterios de Aceptación:**
  - Al hacer clic en el botón "Biblioteca" del dashboard, se despliega la interfaz del módulo sin errores de consola.
  - Se puede navegar entre las 5 subpestañas y cada una carga sus datos correspondientes desde Google Sheets.
  - Los formularios de registro y modales de préstamo operan de forma interactiva y notifican al usuario.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1653-1679; clave TASK-025; asignación única: Docente -->

---

<!-- ID: TASK-025 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-025] Normalización relacional del catálogo: separación entre Obras y Ejemplares
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E (Defecto 3), Sección C y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Normalización de datos bibliográficos, modelo FRBR/RDA y prevención de duplicidad de obras)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`manageLibraryBook`, `getLibraryBooks`, nuevas funciones `manageBibliographicWork`, `getBibliographicWorks`)
  - Hoja `BibliotecaCatalogoObras`
  - `BibliotecaEjemplares`
  - `js/accounting.js`
- **Dependencias Expuestas:** `BibliotecaEjemplares`, `BibliotecaPrestamos`, `F20-Task01`
- **Descripción del Alcance:**
  La hoja `BibliotecaEjemplares` almacena en una sola fila el título, autor, ISBN y categoría junto con el identificador del ejemplar físico (`EjemplarID`). Si la biblioteca adquiere 10 copias de un mismo libro, se deben duplicar 10 veces todos los metadatos bibliográficos, provocando inconsistencias ante correcciones editoriales.
  Requerimientos Funcionales Detallados:
  1. Hoja maestra `BibliotecaCatalogoObras`:
     - Almacenar los metadatos bibliográficos de la obra: `ObraID`, `IsbnCodigo`, `Titulo`, `Subtitulo`, `AutoresJSON`, `Editorial`, `EdicionAno`, `Idioma`, `Categoria`, `MateriaAcademica`, `NivelEducativo`, `PortadaUrl`, `Descripcion`, `PalabrasClave`, `EstadoObra`.
  2. Reestructuración de `BibliotecaEjemplares`:
     - Almacenar las copias físicas individuales vinculadas a la obra: `EjemplarID`, `ObraID`, `CodigoBarrasQR`, `UbicacionFisica` (Edificio/Estante/Nivel), `CondicionFisica` (`Nuevo`, `Bueno`, `Deteriorado`), `EstadoDisponibilidad` (`available`, `on_loan`, `reserved`, `maintenance`, `lost`, `disposed`), `Observaciones`.
  3. Consultas consolidadas:
     - Al consultar una obra, mostrar la ficha bibliográfica única con el desglose de cuántos ejemplares existen en total, cuántos están disponibles en estantería y cuántos están prestados o en mantenimiento.
- **Criterios de Aceptación:**
  - Se puede registrar una obra bibliográfica una sola vez y asociarle múltiples ejemplares físicos independientes.
  - Modificar los datos de la obra (ej. corregir nombre de la editorial) actualiza la ficha global sin tocar los registros de préstamos de sus ejemplares.
  - Cada ejemplar físico mantiene su propio estado de disponibilidad y ubicación física aislada.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1680-1708; clave TASK-026; asignación única: Docente -->

---

<!-- ID: TASK-026 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-026] Control de políticas de circulación, límites de préstamo y bloqueo por mora
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E (Defecto 4), Sección C y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Políticas institucionales de circulación, límites por rol escolar y prevención de retención indebida de libros)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`processLibraryLoan`, `getLibraryLoans`)
  - `BibliotecaPrestamos`
  - Hoja `BibliotecaPoliticasCirculacion`
- **Dependencias Expuestas:** `BibliotecaPrestamos`, `BibliotecaEjemplares`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  `processLibraryLoan` aplica una fecha fija de devolución a 7 días sin importar el perfil del usuario, y no valida cuántos libros tiene prestados actualmente, permitiendo que un alumno retire cantidades excesivas de material sin devolver los anteriores.
  Requerimientos Funcionales Detallados:
  1. Políticas de circulación configurables por rol:
     - Estudiante: máximo 2 libros simultáneos, período de préstamo de 7 días calendario.
     - Docente / Profesor: máximo 5 libros simultáneos, período de préstamo de 15 días calendario.
     - Personal Administrativo / Dirección: máximo 3 libros simultáneos, período de 15 días.
     - Obras de Referencia / Consulta en Sala (Diccionarios, enciclopedias): no prestables a domicilio (préstamo interno de 1 día).
  2. Validación y bloqueo preventivo:
     - Antes de conceder un nuevo préstamo, verificar cuántos préstamos activos (`on_loan`) mantiene el `userId`.
     - Si ha alcanzado el límite configurado para su rol, rechazar el préstamo informando el tope máximo permitido.
     - Si el usuario mantiene algún préstamo con fecha de devolución vencida no devuelto (`mora activa`), bloquear la emisión de nuevos préstamos hasta que regularice su situación.
- **Criterios de Aceptación:**
  - Un estudiante con 2 libros en préstamo intenta solicitar un 3º y el sistema rechaza la operación por límite de cupo alcanzado.
  - Un usuario con un libro vencido no puede recibir nuevos préstamos hasta devolver el material atrasado.
  - Un docente puede recibir hasta 5 libros con fecha de retorno configurada a 15 días.
- **Estado:** Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 1709-1733; clave TASK-027; asignación única: Docente -->

---

<!-- ID: TASK-027 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-027] Control de concurrencia e idempotencia en circulación bibliotecaria
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Pendiente; evidencia histórica conservada en Git.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección F (PT-20-24, PT-20-25) y Plan de Trabajo P0
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Integridad transaccional, prevención de doble asignación de ejemplares y protección de reintentos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`processLibraryLoan`, `reserveLibraryBook`)
  - `BibliotecaPrestamos`
  - `BibliotecaEjemplares`
- **Dependencias Expuestas:** `LockService`, `BibliotecaPrestamos`, `BibliotecaEjemplares`
- **Descripción del Alcance:**
  Las operaciones de préstamo y reserva no utilizan candados de concurrencia. Si dos bibliotecarios intentan prestar el mismo ejemplar simultáneamente, o si un usuario reintenta la solicitud por lentitud de red, se pueden generar préstamos dobles sobre el mismo libro físico.
  Requerimientos Funcionales Detallados:
  1. Bloqueo transaccional atómico:
     - Adquirir candado de script (`LockService.getScriptLock()`) al inicio de `processLibraryLoan` y `reserveLibraryBook`.
     - Re-leer el estado más reciente del ejemplar en `BibliotecaEjemplares` para asegurar que continúa en estado `available`.
     - Si ya fue prestado por otra transacción milisegundos antes, liberar el candado y responder con error controlado.
  2. Claves de idempotencia:
     - Evitar que una doble pulsación de botón registre dos préstamos idénticos mediante clave única de operación (`ejemplarId + userId + fechaActual`).
- **Criterios de Aceptación:**
  - Dos solicitudes simultáneas sobre el mismo ejemplar resultan en un préstamo exitoso y un rechazo controlado.
  - Los reintentos de red no duplican las filas de préstamo en `BibliotecaPrestamos`.
- **Estado:** Pendiente.
- **Evidencia:** commits `a5774ef2f16008579a48055a943d734d4c32ef37` (transacciones y permisos), `bfa405b863386ca114c2e24a043919662aab9c8e` (contrato local), `034567c4f698d622de7d74f0fac27b3c00cc227b` (rechazo de esquema malformado) y `ee53929533621905f1889ccd63dad2a3bf896230` (contención de lock y carreras programadas).
- **Cierre técnico:** `processLibraryLoan` y `reserveLibraryBook` adquieren ScriptLock antes de leer estado; vuelven a leer el ejemplar bajo el lock; rechazan ejemplares ambiguos/no disponibles; usan clave idempotente por operación, institución, ejemplar, usuario y fecha (o clave explícita validada); registran ledger de idempotencia; actualizan préstamo/ejemplar/ledger con rollback compensatorio ante fallos; liberan lock en finally. Identidad y permiso del operador se verifican server-side.
- **Contrato Node.js 24:** run `44080687260` SUCCESS; sintaxis ACCOUNTING y test PASS; contrato ejecutado PASS. Casos: préstamo/devolución/reserva, reintentos duplicados, colisión de idempotency key, usuario sin sesión, rol denegado, esquema de ejemplares inválido, lock ocupado, contención reentrante y dos solicitudes programadas sobre el mismo ejemplar; una operación gana y la otra se rechaza, sin duplicar filas.
- **Límite de evidencia:** la prueba local modela contención determinista y ordenamiento de solicitudes; no sustituye una prueba simultánea con LockService real en Apps Script desplegado.
- **Siguiente:** BETA-FUNC-117 para dos operadores sintéticos y un mismo ejemplar en el despliegue de prueba.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 3568-3600; clave TASK-071; asignación única: Docente -->

---

<!-- ID: TASK-071 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-071] [P0] Protección de Historiales Académicos y Conservación de Calificaciones Históricas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 5
- **Prioridad:** P0 (Crítica)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`calculateUnifiedAcademicGrade`, `generateStudentReportCard`, `importHistoricGradesBatch`)
  - Hojas: `CalificacionesEstudiantes`, `RecuperacionesEstudiante`, `HistorialAcademicoMigrado`
- **Subcapacidades Relacionadas:** F29-04, F29-06, F29-12.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03].
- **Problema Detectado y Riesgos:**
  Las calificaciones históricas pueden importarse desde estructuras diferentes a las utilizadas actualmente (semestres, trimestres, notas finales anuales sin desglose). Si posteriormente se ejecutan los motores vigentes de cálculo académico, las notas podrían recalcularse con ponderaciones o reglas de 2024 que no corresponden al ciclo en que fueron generadas, alterando promedios y estados de aprobación pasados.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Marcado de procedencia histórica e inalterabilidad:*
     - Incorporar bandera obligatoria `esRegistroHistoricoMigrado: true`, `esquemaEvaluativoOrigen: string`, `formulaEquivalencia: string`.
  2. *Protección en motores de cálculo:*
     - Modificar `calculateUnifiedAcademicGrade` y `generateStudentReportCard` para que los registros con `esRegistroHistoricoMigrado === true` no sufran recálculo automático ni re-ponderación.
     - Conservar y desplegar la nota final original, promedios y estados de aprobación históricos (`Aprobado`, `Reprobado`, `Recuperación`).
  3. *Advisión de estructuras de evaluación heterogéneas:*
     - Permitir importar notas organizadas por semestres, trimestres, unidades o consolidadas anuales en `HistorialAcademicoMigrado`.
     - Conservar calificaciones finales cuando no exista desglose de parciales.
     - Prohibición de conversión automática de escalas sin regla explícita aprobada.
  4. *Protocolo de rectificaciones excepcionales:*
     - Exigir procedimiento autorizado para rectificaciones de notas históricas, registrando valor previo, nuevo valor, usuario autorizador y justificante formal.
- **Criterios de Aceptación:**
  - [ ] Una nota histórica migrada no cambia al modificar las ponderaciones del ciclo actual.
  - [ ] Se importan historiales semestrales y estructuras diferentes a las 4 parciales vigentes.
  - [ ] Los boletines reproducen exactamente los resultados y promedios históricos originales.
  - [ ] Las escalas diferentes se conservan o convierten únicamente mediante reglas explícitas aprobadas.
  - [ ] Las rectificaciones históricas quedan registradas y auditables.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 4717-4778; clave TASK-105; asignación única: Docente -->

---

<!-- ID: TASK-105 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [x] [TASK-105] [P0] Unificación del ciclo de vida de las justificaciones de asistencia y sincronización con los registros académicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Estado operativo:** Completada en código/CI según C1.754; BETA-FUNC-103 pendiente de validación beta.
- **Prioridad:** P0 (Crítica)
- **Orden de Ejecución:** 1 (Dependencia base para sincronización académica)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`submitStudentAbsenceJustification`, `reviewAbsenceJustification`, `updateRequestStatus`)
  - `backend/academic-service/Code.gs` (`submitAttendanceJustification`, `reviewAttendanceJustification`, `RegistrosAsistencia`, `SesionesAsistencia`, `JustificacionesAsistencia`)
  - Hojas de Cálculo: `SolicitudesTramites`, `JustificacionesAsistencia`, `RegistrosAsistencia`, `SesionesAsistencia`
- **Subcapacidades Relacionadas:** F34-01, F34-07, F34-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-12), Matriz CAR-F34-03 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  Existen dos implementaciones independientes para presentar y revisar excusas estudiantiles:
  1. El servicio de usuarios registra solicitudes en `SolicitudesTramites`.
  2. El servicio académico registra justificaciones en `JustificacionesAsistencia` y es el único que actualiza `RegistrosAsistencia` (`Justificada = true`).
  Como consecuencia directa, una excusa aprobada desde el flujo administrativo en Secretaría puede no reflejarse en la asistencia académica, produciendo inconsistencias críticas entre la resolución administrativa y los registros que consultan los docentes, derivando en inasistencias injustificadas erróneas y sanciones académicas indebidas para el estudiante.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Ciclo de vida unificado e inequívoco:*
     - Establecer un único ciclo de vida institucional para las justificaciones de asistencia, independientemente de la interfaz o departamento desde el que se presenten.
     - Mantener una relación relacional inequívoca entre:
       * Solicitud original (`solicitudId` / `justificacionId`).
       * Estudiante (`estudianteId` / `userId`).
       * Representante legal o tutor que la presentó.
       * Fechas y sesiones de asistencia afectadas (`fechaAusencia`, `periodo`).
       * Evidencias adjuntas (`adjuntoUrl`, hash criptográfico).

- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Fecha:** 2026-11-08; sesión IMA-AUDIT-20261108-1814Z.
- **Checkpoint inicial:** C1.249; HEAD auditado ae26055ea27c87adfeb473a45e31bff8d5da43b1.
- **Dictamen:** NO CUMPLE; se conserva [ ] histórico en completadas.md, líneas 4487-4521.
- **Criterios:** CA-F7-112 NO CUMPLE; CA-F7-113 NO CUMPLE; CA-F7-114 PARCIAL; CA-F7-115 NO CUMPLE; CA-F7-116 PARCIAL.
- **Fuentes:** informe individual y fuente de fase no existen; auditoría directa desde completadas.md. ChangesLogs.txt 2471-2495 contiene afirmaciones no corroboradas por HTML/motor actuales.
- **Hallazgos:** AUD-NG-254 y AUD-NG-255 nuevos ALTO/P1; ampliar AUD-NG-001, AUD-NG-168, AUD-NG-236, AUD-NG-239, AUD-NG-246, AUD-NG-248 y AUD-NG-250.
- **Evidencia:** motor curricular dentro de if(aulaCodigo), payload sin asignatura/grado/sección, índices de HorariosClase incompatibles, conflictos no declarado y errores silenciados; solo dos tipos de regla; esquema sin año/período/tipo de actividad; CRUD append-only sin historial/preview/lock; actor cliente-controlado; UI ausente; fetchApi sin token; suite solo comprueba estructura.
- **Tareas derivadas:** nuevas TASK-613 (modelo/ciclo de vida), TASK-614 (motor e integración) y TASK-615 (UI conectada). Ampliar TASK-516, TASK-519, TASK-533, TASK-567, TASK-598, TASK-605 y TASK-606.
- **Archivos inspeccionados:** Code.gs (84-155, 168-265, 465-585, 671-830, 4816-4880, 6335-6458, 6900-7120, 7493-7693, 13509-13650, 14000-14173); js/api.js (1-100); js/teacher.js (1512-1595); teacher-dashboard.html completo; academic-grading-suite.js (412 líneas); ChangesLogs 2471-2495; completadas 4487-4521; informes IMP-01/04; Pendientes blob.
- **SHAs:** Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5; api.js 6b24f666db30a811a8e9b38d466fc6001cf6dfa9; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; teacher-dashboard cbb9e6a272a7d8ad33f99727303305d950533e71; academic-grading-suite a22cb3ef376fe09e65c1b17c2f4f5125290bfba6; completadas f57f1aef832e81e44fc4f7ec36a852d50e464676; Pendientes 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c; ChangesLogs 5b5cff1926b73a05d1b92087a7bf4b2db75326ff; metodología cf796728bb384a32537392df2f9c72a339fa03ee.
- **Pruebas:** inspección estática/manual, recuperación del blob y verificación Git. No ejecutados Apps Script runtime, HTTP/OAuth, DOM/navegador, Sheets productivas, generación/publicación real, concurrencia, rollback, Node ni E2E.
- **Nuevo:** AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-18.md.
- **Actualizados:** Auditoria.txt, MapaDependencias.md, AUDITORIA_COMPLETADAS_PLAN.md y Contexto_personal.txt.
- **Sin cambios:** código, UI, pruebas, completadas.md, Pendientes.md, ChangesLogs.txt, metodología y rama base.
- **Última tarea auditada:** TAREA-F7-IMP-18.
- **Siguiente tarea exacta:** TAREA-F7-IMP-19, control de capacidad y distribución de estudiantes por sección (CA-F7-117..121).
===============================================================================

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-18 (P2 · Dependencias Curriculares)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva capacidad de planificación académica avanzada)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `CatalogoAsignaturas`, `MallaCurricular`, `F7-IMP-01`, `F7-IMP-04`
- **Descripción del Alcance:**
  Implementar la configuración de restricciones de co-requisito horario entre asignaturas (clases simultáneas requeridas, bloques estrictamente consecutivos o dictados secuenciales obligatorios) e integrarlas en el motor de validación.

  Requisitos Funcionales:
  1. Permitir representar las relaciones académicas que afecten a la planificación.
  2. Distinguir entre:
     - Actividades que deben coincidir en horario.
     - Actividades que no pueden coincidir.
     - Actividades que requieren una secuencia temporal.
     - Actividades que necesitan compartir recursos.
     - Actividades que deben permanecer separadas.
  3. Permitir asociar las restricciones con asignaturas, secciones o tipos de actividad, según corresponda.
  4. Validar que las relaciones no sean contradictorias.
  5. Considerar las dependencias al generar o reorganizar horarios.
  6. Explicar qué restricción impide una asignación.
  7. Permitir desactivar o modificar una relación con los permisos adecuados.
  8. Conservar el historial de cambios en las reglas.
  9. Evitar que las dependencias se apliquen a períodos o secciones ajenos a su ámbito.
  10. Permitir comprobar las consecuencias de una modificación antes de aplicarla.
- **Criterios de Aceptación:**
  - CA-F7-112: Una relación configurada se aplica únicamente a las asignaciones comprendidas en su ámbito.
  - CA-F7-113: Las relaciones obligatorias se respetan al validar y publicar horarios.
  - CA-F7-114: Las reglas contradictorias se identifican antes de generar un escenario.
  - CA-F7-115: El sistema explica las dependencias que impiden una asignación.
  - CA-F7-116: Los cambios en las reglas no alteran silenciosamente los registros históricos.
- **Estado:** Pendiente

---

<!-- ID: TASK-191 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-191] Flujo de devolución con inspección física y derivación a incidencias
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección F (PT-20-21) y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Preservación del fondo bibliográfico, control de deterioro y reporte inmediato de averías)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`processLibraryLoan`, `recordLibraryIncident`)
  - `BibliotecaPrestamos`
  - `BibliotecaEjemplares`
  - `BibliotecaIncidencias`
  - `js/accounting.js`
- **Dependencias Expuestas:** `BibliotecaPrestamos`, `BibliotecaEjemplares`, `F20-Task01`
- **Descripción del Alcance:**
  Al procesar una devolución con `accion: "Devolucion"`, el sistema cambia incondicionalmente el libro a `available` sin permitir evaluar el estado físico en que se entrega. Si el libro fue devuelto roto, rayado o sin páginas, vuelve a estar disponible para préstamo erróneamente.
  Requerimientos Funcionales Detallados:
  1. Inspección física obligatoria al devolver:
     - Permitir registrar en la devolución la condición física del material: `Excelente`, `Bueno`, `DeterioradoNormal`, `DañadoGrave`, `Incompleto/FaltanPaginas`.
     - Si la condición es `Excelente` o `Bueno`, cerrar el préstamo y marcar el ejemplar como `available`.
     - Si la condición es `DañadoGrave` o `Incompleto`, cambiar el estado del ejemplar a `maintenance` (en reparación) o `damaged` (dañado fuera de servicio).
     - Generar automáticamente la incidencia en `BibliotecaIncidencias` vinculada al préstamo y al usuario que entregó el material dañado.
  2. Cálculo de días de mora:
     - Calcular automáticamente si hubo retraso respecto a la `FechaDevolucionPrevista` y registrar los días de mora acumulados.
- **Criterios de Aceptación:**
  - Devolver un libro en buen estado lo restituye a disponibilidad para préstamo.
  - Devolver un libro dañado lo coloca en estado de reparación y registra la incidencia asociada al estudiante responsable.
  - Se calculan de forma exacta los días de retraso si el libro fue entregado después de la fecha límite.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 7949-7974; clave TASK-192; asignación única: Docente -->

---

<!-- ID: TASK-192 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-192] Renovaciones de préstamo con bloqueo automático por reservas en lista de espera
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Equidad en el acceso a recursos bibliográficos, control de lista de espera y límites de renovación)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `renewLibraryLoan`, `processLibraryLoan`)
  - `BibliotecaPrestamos`
  - `BibliotecaReservas`
- **Dependencias Expuestas:** `BibliotecaPrestamos`, `BibliotecaReservas`, `F20-Task01`
- **Descripción del Alcance:**
  No existe la capacidad de renovar préstamos. Los usuarios deben devolver el libro físicamente y solicitarlo de nuevo, y no se comprueba si otros estudiantes están esperando la obra mediante una reserva activa.
  Requerimientos Funcionales Detallados:
  1. Función `renewLibraryLoan`:
     - Permitir solicitar la renovación de un préstamo activo antes de su vencimiento.
     - Validar que el usuario no haya excedido el número máximo de renovaciones permitidas por obra (predeterminado: máximo 1 renovación).
  2. Bloqueo por reservas pendientes:
     - Antes de conceder la renovación, verificar si existen solicitudes activas en `BibliotecaReservas` para la misma obra.
     - Si existen reservas en lista de espera de otros usuarios, bloquear la renovación obligando a entregar el libro en su fecha para atender a los estudiantes en espera.
- **Criterios de Aceptación:**
  - Un usuario puede renovar su préstamo extendiendo la fecha de vencimiento según las reglas de su rol.
  - Si la obra cuenta con una reserva pendiente de otro estudiante, el sistema rechaza la renovación informando de la lista de espera.
  - Se impide renovar un préstamo más de las veces autorizadas por la política de circulación.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8004-8030; clave TASK-194; asignación única: Docente -->

---

<!-- ID: TASK-195 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-195] Asociación curricular de obras bibliográficas con asignaturas y niveles
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.8) y Plan de Trabajo P1
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Apoyo pedagógico, bibliografía recomendada por materia y pertinencia académica)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `linkBookToSubject`, `getBooksBySubject`)
  - Hoja `BibliotecaAsociacionesCurriculares`
  - `BibliotecaCatalogoObras`
  - `js/teacher.js`
- **Dependencias Expuestas:** `BibliotecaCatalogoObras`, Malla curricular académica
- **Descripción del Alcance:**
  Los libros del catálogo no están asociados con las asignaturas ni con los planes de estudio de la institución. Los docentes no pueden publicar listas de lecturas obligatorias o sugeridas para su clase directamente desde la biblioteca.
  Requerimientos Funcionales Detallados:
  1. Vínculo curricular de obras:
     - Asociar obras del catálogo a combinaciones de: Grado/Nivel educativo, Asignatura y Parcial/Período.
     - Clasificación pedagógica: `LecturaObligatoria`, `LecturaSugerida`, `MaterialConsultaTecnica`.
  2. Consulta de bibliografía de curso:
     - Permitir a los estudiantes de una clase consultar en un solo clic la bibliografía recomendada para sus materias activas y verificar en tiempo real si hay copias disponibles en la biblioteca física o enlaces en la biblioteca digital.
- **Criterios de Aceptación:**
  - Un docente puede vincular títulos del catálogo como lecturas recomendadas para su clase.
  - Los alumnos inscritos en la materia visualizan la lista bibliográfica con la disponibilidad de ejemplares.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8252-8275; clave TASK-203; asignación única: Docente -->

---

<!-- ID: TASK-216 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-216] Compatibilidad con las plantillas oficiales de cuadros de calificaciones de SACE
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E, Sección G y Plan de Trabajo TAREA 22-09
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Compatibilidad con el sistema educativo oficial SACE de Honduras, llenado exacto de calificaciones y preservación de formato)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (`fillAndExportSACETemplate`, `validateSACETemplateFile`, `verifySACETemplateCompatibility`)
  - `js/teacher.js` (Cuadro de Calificaciones)
  - Archivos Excel oficiales SACE en repositorio
- **Dependencias Expuestas:** Cuadro de calificaciones docente, registros académicos, matrícula, asignaturas, grados y secciones, repositorio de plantillas SACE y mecanismo de procesamiento de archivos Excel.
- **Descripción del Alcance:**
  La plataforma administra calificaciones académicas, pero necesita exportar los resultados al formato oficial de cuadros de calificaciones de SACE completando correctamente el archivo oficial que el docente utiliza y entrega, sin reconstruirlo desde cero ni alterar su estructura original.
  Requerimientos Funcionales Detallados:
  1. Análisis y mapeo de las plantillas oficiales de SACE:
     - Localizar y examinar los archivos de cuadros de SACE disponibles en el repositorio.
     - Analizar cada archivo para determinar: hojas de cálculo incluidas, nombres y distribución, filas y columnas utilizadas, celdas combinadas, encabezados institucionales, centro educativo, año lectivo, grado, sección, jornada, asignatura, identificación del docente, lista de alumnos, columnas de calificaciones por parcial, totales/promedios, fórmulas preexistentes, validaciones de datos, formatos numéricos y áreas protegidas.
     - Determinar exactamente qué dato de la plataforma corresponde a cada celda del archivo oficial.
     - Reconocer las fórmulas que ya incorpora SACE y conservarlas intactas sin sustituirlas por valores estáticos calculados, salvo exigencia expresa de la plantilla.
  2. Reconocimiento y validación del archivo seleccionado:
     - Al seleccionar «Llenar cuadro de SACE» en el menú del cuadro de notas del docente, abrir el selector para elegir el archivo Excel oficial.
     - Analizar el archivo y comprobar: que corresponde a una plantilla SACE reconocida, que el grado coincide con el que califica el docente, que la sección coincide, que la asignatura corresponde, que el año lectivo es correcto y que la lista de alumnos coincide.
     - Si existe incompatibilidad, detener el proceso y explicar exactamente qué dato no coincide.
  3. Correspondencia estricta de alumnos y calificaciones:
     - Leer la lista de alumnos incluida en el archivo oficial y establecer correspondencia con la plataforma mediante identidad oficial (DNI) o comparación robusta de nombres (manejando mayúsculas, acentos, espacios y orden de apellidos).
     - Nunca asignar una calificación basándose en una coincidencia dudosa de nombres; si no es confiable, solicitar revisión.
     - Detectar alumnos ausentes en SACE o en la plataforma e informar discrepancias.
     - Colocar cada calificación en la celda correspondiente al alumno y parcial.
     - Respetar la escala de calificación; no convertir calificaciones vacías en ceros ni sustituir valores sin advertirlo.
  4. Conservación absoluta del formato del archivo oficial:

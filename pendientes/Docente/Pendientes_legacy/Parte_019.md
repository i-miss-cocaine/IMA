- **Archivos/módulos:** `backend/academic-service/Code.gs`, `getCurricularAnalyticsReport`, `PlanificacionesPedagogicas`, `SupervisionPedagógica`.
- **Dependencias/riesgos:** calidad de datos y definiciones institucionales; riesgo de métricas engañosas o comparaciones no homogéneas.
- **Alcance:** agregación y reporte; no inferir calidad docente individual a partir de métricas sin contexto.
- **Criterios de aceptación:** cada indicador tiene fórmula/fuente documentada; los agregados concilian con registros fuente; filtros y permisos se aplican; los resultados pueden reproducirse por periodo.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el informe describe métricas existentes, pero identifica el consolidado como faltante.

---

<!-- ID: TAREA-F7-IMP-04 | Fuentes: completadas.md -->
### [ ] [TAREA-F7-IMP-04] Incorporar planificación masiva y optimización de horarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-04 (P2 · Planificación Masiva)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Nueva herramienta de planificación avanzada)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `publishClassSchedules`, `checkScheduleConflict`, `F7-IMP-01`, `F7-IMP-02`, `F7-IMP-03`
- **Descripción del Alcance:**
  Desarrollar un entorno de escenarios de planificación masiva en borrador que permita generar, reorganizar y optimizar conjuntos completos de horarios respetando restricciones obligatorias (disponibilidad docente, exclusividad de aula, jornadas) y evaluando preferencias configurables sin alterar el horario oficial hasta su publicación explícita.

  Requisitos Funcionales:
  1. Permitir preparar un escenario de planificación sin modificar el horario oficial.
  2. Incorporar las clases, asignaturas, secciones, docentes, aulas y períodos que participarán en el escenario.
  3. Utilizar como restricciones obligatorias: disponibilidad docente, exclusividad de aulas y recursos, compatibilidad de jornadas, disponibilidad de las secciones, duración de las clases, restricciones académicas configuradas.
  4. Permitir establecer preferencias, cuando sean pertinentes: reducir períodos libres innecesarios, distribuir la carga docente, evitar concentraciones de clases o evaluaciones, favorecer uso eficiente de aulas, respetar preferencias docentes autorizadas.
  5. Diferenciar las restricciones obligatorias de las preferencias optimizables.
  6. Permitir comparar el escenario propuesto con el horario actual.
  7. Mostrar las asignaciones que no pudieron ubicarse y las razones identificadas.
  8. Permitir bloquear asignaciones que no deban cambiar durante una reorganización.
  9. Recalcular las asignaciones afectadas cuando cambie una restricción.
  10. Permitir guardar un escenario como borrador y retomarlo posteriormente.
  11. Exigir validación y confirmación antes de publicar el resultado.
  12. Registrar los cambios introducidos al aplicar un escenario.
- **Criterios de Aceptación:**
  - CA-F7-24: La generación de un escenario no modifica el horario oficial.
  - CA-F7-25: Ningún escenario puede publicarse si contiene conflictos obligatorios no resueltos.
  - CA-F7-26: Las asignaciones bloqueadas se conservan durante la reorganización.
  - CA-F7-27: Las restricciones imposibles de satisfacer se identifican de forma explícita.
  - CA-F7-28: Las preferencias no sustituyen a las restricciones obligatorias.
  - CA-F7-29: El sistema permite comparar la carga docente y la utilización de recursos antes y después.
  - CA-F7-30: Una ejecución fallida no destruye el escenario anterior ni el horario oficial.
  - CA-F7-31: La publicación requiere una confirmación explícita y una validación final.
- **Estado:** Pendiente

---

<!-- ID: TASK-357 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-357] Ampliar los indicadores de calidad educativa y cumplimiento pedagógico
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` / Área III (P2)
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Métricas institucionales)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** IndicadoresCalidad
- **Descripción del Alcance:**
  Consolidar métricas agregadas de cumplimiento de planificaciones, cobertura de contenidos por asignatura y avance del calendario académico.
- **Criterios de Aceptación:**
  - Los indicadores muestran estadísticas globales por nivel/departamento sin exponer datos confidenciales individuales.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13835-13857; clave TASK-382; asignación única: Docente -->

---

<!-- ID: TASK-382 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-382] Identificación y escaneo de ejemplares mediante códigos QR y códigos de barras
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.2) y Plan de Trabajo P2
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Agilidad en mostrador de préstamo, reducción de errores de digitación y etiquetado físico)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `BibliotecaEjemplares`
  - `dashboard-contabilidad.html`
  - `js/accounting.js`
- **Dependencias Expuestas:** `BibliotecaEjemplares`, `F20-Task01`
- **Descripción del Alcance:**
  Los préstamos y devoluciones requieren teclear manualmente los identificadores de los libros (`LIB-...`), lo que retrasa la atención en horas punta de recreo y propicia errores de captura.
  Requerimientos Funcionales Detallados:
  1. Generación e impresión de etiquetas con código de barras/QR:
     - Generar dinámicamente etiquetas para lomo o portada con el código del ejemplar, título resumido, signatura de estantería y código QR/barra legible.
     - Permitir utilizar lectores ópticos USB o cámaras móviles en el mostrador para escanear el libro y el carné del estudiante, completando el préstamo en menos de 5 segundos.
- **Criterios de Aceptación:**
  - Se pueden imprimir etiquetas adhesivas individuales o por pliego para los ejemplares físicos.
  - El escaneo del código QR en el formulario de préstamo rellena automáticamente el ejemplar y abre la ficha del libro.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14583-14631; clave TASK-406; asignación única: Docente -->

---

<!-- ID: TASK-617 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-20.md -->
### [ ] [TASK-617] Optimizar consultas de horarios y recursos con filtros de origen y resultados acotados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgos de origen:** AUD-NG-257 y AUD-NG-259.
- **Prioridad:** P2.
- **Objetivo:** reducir filas/columnas transferidas y procesadas por las consultas de planificación, manteniendo el contrato semántico.
- **Acciones:** definir filtros canónicos por año/período, docente, oferta, sede y rango semanal; aplicarlos en la lectura de origen cuando sea viable; leer únicamente columnas necesarias; eliminar recorridos anidados evitables de mantenimientos; incorporar paginación/cursor estable y límites configurables en consultas extensas; alinear informes y vistas con el mismo ámbito temporal.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `js/teacher.js`, `js/student.js`; hojas HorariosClase, OfertaAcademica, Matriculas, SedesAulas y MantenimientoAulas.
- **Criterios:** una consulta semanal no procesa historial ajeno al año/período; los filtros reducen el conjunto leído; paginar todas las páginas no omite ni duplica filas; el orden es estable; informes y vistas usan el mismo filtro; resultados equivalen funcionalmente al contrato correcto anterior.
- **Dependencias:** TASK-234; AUD-NG-168/236/241. No duplicar correcciones de esquema ni índices ya asignadas a esas auditorías.
- **Estado:** Pendiente.

---

<!-- ID: TAREA-F7-IMP-23 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_PLAN.md ; completadas.md -->
### [ ] [TAREA-F7-IMP-23] Ampliar las herramientas de impresión y distribución de horarios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Dictamen:** NO CUMPLE; se conserva la marca histórica [ ].
- **Criterios:** CA-F7-138 NO CUMPLE; CA-F7-139 NO CUMPLE; CA-F7-140 NO CUMPLE; CA-F7-141 NO CUMPLE; CA-F7-142 NO VERIFICABLE.
- **Hallazgos:** AUD-NG-270..273 nuevos: impresión docente desconectada; estado/período falsos; impresión estudiante sin área imprimible; paginación insuficiente.
- **Tareas ejecutables derivadas:** TASK-626 UI/filtros/preview docente; TASK-627 impresión estudiante y ámbito de matrícula; TASK-628 snapshot con versión y metadatos reales; TASK-629 paginación multipágina.
- **Ampliaciones:** AUD-NG-246/TASK-584..589 para DOM y ámbito; AUD-NG-247 para filtros; AUD-NG-248/TASK-597..602 para exportación CSV/JSON; AUD-NG-161 para pruebas conductuales.
- **Evidencia:** teacher-dashboard.html 1-1475; student-dashboard.html 1-412; teacher.js 592-682/1251-1294; student.js 874-955; style.css 946-971; Code.gs 3403-3427/6718-6770/7986-8070; ChangesLogs registro IMP-23; completadas.md 4658-4688.
- **SHAs:** teacher-dashboard cbb9e6a272a7d8ad33f99727303305d950533e71; student-dashboard 6379ea0ed39d71b89747a0280bb925fdf12202c1; teacher.js c475fce5afcd28fca23e7b64398ad32b17773746; student.js e2888cea60322e49a40b89adadb8010489605dcc; style.css f1ff84312ce70949a58eaa099b2aad0ff0a59cb6; Code.gs df87a2eea9f0ef79d0b966d03fd5bbe432003df5.
- **Pruebas:** inspección manual/estática y Git/blob. No ejecutados navegador, impresión/PDF, CSV real, Apps Script, Sheets productivas, HTTP/OAuth, roles/matrículas reales, Node ni E2E.
- **Siguiente tarea exacta:** TAREA-F7-IMP-24, preferencias de calendario y personalización de vistas.

- **Origen del Hallazgo:** `AUDITORIA_FASE_7_PLANIFICACION_HORARIOS_RECURSOS.md` / Tarea F7-IMP-23 (P3 · Exportación e Impresión)
- **Prioridad:** P3
- **Severidad/Clasificación:** Bajo (Mejora de accesibilidad y distribución de información)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `student-dashboard.html`
  - `js/teacher.js`
  - `js/student.js`
- **Dependencias Expuestas:** `getClassSchedules`, `getStudentSchedule`, `F7-IMP-02`, `F7-IMP-12`
- **Descripción del Alcance:**
  Incorporar vistas de impresión formateadas CSS `@media print` y exportación limpia para horarios de docentes, secciones y aulas con membrete institucional e identificación explícita de versión publicada o borrador.

  Requisitos Funcionales:
  1. Permitir preparar horarios imprimibles por docente, sección, aula y período.
  2. Permitir seleccionar el intervalo de fechas y los filtros pertinentes.
  3. Mostrar la información necesaria para identificar cada clase.
  4. Diferenciar los horarios vigentes de los borradores.
  5. Evitar incluir información que el usuario no esté autorizado a consultar.
  6. Mantener una distribución legible en páginas impresas.
  7. Permitir exportar los datos en los formatos admitidos.
  8. Mostrar la fecha de generación y el período al que corresponde el documento.
  9. Identificar si el horario exportado corresponde a una versión publicada.
  10. Evitar que los documentos distribuidos presenten cambios pendientes como si fueran oficiales.
- **Criterios de Aceptación:**
  - CA-F7-138: El documento exportado coincide con los filtros y el horario seleccionado.
  - CA-F7-139: La información se presenta de manera legible.
  - CA-F7-140: Los datos restringidos no se incluyen en la exportación.
  - CA-F7-141: El documento permite identificar su período y estado.
  - CA-F7-142: Las modificaciones posteriores no alteran retroactivamente un documento ya generado.
- **Estado:** Pendiente

---

<!-- ID: AUD-NG-105 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-105] Alinear el contrato de almacenamiento, permisos y lectura del historial académico
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-105
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** backend/academic-service/Code.gs; js/student.js
- **Dependencias Expuestas:** ROLE_PERMISSIONS, saveToAcademicHistory, getAcademicHistory, fetchAcademicHistory.
- **Descripción del Alcance:** saveToAcademicHistory crea IDs hist-XXXX en la primera columna y profesorId en la octava, sin studentId. getAcademicHistory compara verifiedUserId con r[0]. Además, getAcademicHistory está permitido para Alumno, pero no para Estudiante, aunque el dashboard estudiantil invoca la acción. La función también permite que Padre/Tutor/Responsable y Profesor consulten usando estudianteId, grado y sección del payload; validateContextualAccess en ACADEMIC solo restringe Estudiante/Alumno y no valida vínculo familiar ni asignación docente. Si se omiten los filtros, el historial puede quedar sin acotar.
- **Criterios de Aceptación:** Definir si el historial es de asignaciones por grupo o individual; alinear esquema, filtro y permisos; la lectura usa una columna de identidad real o un alcance institucional validado; Estudiante/Alumno solo consultan su historial; Padre/Tutor/Responsable solo consultan estudiantes vinculados activamente; Profesor solo consulta estudiantes de sus asignaciones activas; omitir o manipular estudianteId/grado/sección nunca amplía el acceso.
- **Ampliación C1.73:** Se confirma que getAcademicHistory solo fuerza verifiedUserId para Estudiante/Alumno. La matriz permite la acción a Padre/Tutor/Responsable y Profesor, pero el control contextual académico no comprueba sus relaciones/ámbitos. Se amplía este hallazgo existente; no se crea ID duplicado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-107 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-107] Aplicar la validación de grado del estudiante antes de autorizar recursos por tema
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-107
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** js/config.js
- **Dependencias Expuestas:** SUBJECT_GRADE_MAP, isContentAuthorized, GLOBAL_SCOPE.
- **Descripción del Alcance:** Cuando contentTopic coincide con TemaActual, isContentAuthorized retorna true antes de ejecutar la validación Tier 2 que compara asignatura y contentGrade con el grado del usuario. Con metadata incompleta, el mapa de grado no se aplica en esa rama.
- **Criterios de Aceptación:** Las restricciones del perfil se aplican antes de cualquier retorno de autorización; un recurso temático de una asignatura ajena al grado se rechaza incluso si el tema coincide; pruebas cubren metadata presente y ausente.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-108 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-108] Aislar la configuración académica por el profesor autenticado
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** Auditoria.txt / AUD-NG-108

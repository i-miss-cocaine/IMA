     - Modificar exclusivamente las celdas de calificaciones y datos autorizados del mapeo.
     - Conservar: nombre original del archivo, estructura y orden de hojas, celdas combinadas, fuentes, tamaños, bordes, colores, anchos de columna, fórmulas, configuración de impresión y áreas de impresión.
     - Prohibido convertir a CSV/PDF para reconstruir como Excel ni generar archivos nuevos con apariencia aproximada.
  5. Descarga automática del archivo completado:
     - Al terminar, iniciar automáticamente la descarga del archivo completado conservando el nombre original exacto, formato y extensión.
     - Mostrar confirmación con resumen de alumnos identificados y notas colocadas, advirtiendo si quedaron elementos sin correspondencia.
- **Criterios de Aceptación:**
  - [ ] Se identifican y analizan las plantillas SACE existentes en el repositorio documentando el mapeo.
  - [ ] La opción «Llenar cuadro de SACE» aparece en el menú de acciones del cuadro de calificaciones.
  - [ ] El sistema identifica asignatura, grado, sección y año lectivo del archivo seleccionado.
  - [ ] Se rechaza un archivo correspondiente a otra asignatura, grado o sección.
  - [ ] Se reconoce correctamente la lista de alumnos que ya contiene el archivo SACE.
  - [ ] Las calificaciones se asignan a los alumnos correctos sin que las vacías se conviertan en cero.
  - [ ] Las fórmulas originales y celdas ajenas al mapeo permanecen intactas.
  - [ ] El archivo conserva su nombre original, formato Excel, hojas, estilos y configuración de impresión.
  - [ ] La descarga comienza automáticamente y el archivo abre en Excel sin advertencias de reparación.
  - [ ] El sistema informa cualquier alumno o calificación que no haya podido procesarse.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 8682-8710; clave TASK-217; asignación única: Docente -->

---

<!-- ID: TASK-217 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-217] Administración de versiones y compatibilidad de plantillas SACE
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E, Sección G y Plan de Trabajo TAREA 22-10
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Gestión de cambios de formato oficial SACE, retrocompatibilidad y mapeo versionado)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - Hoja `PlantillasSACEVerificadas`
- **Dependencias Expuestas:** `F22-Task09`, repositorio de archivos SACE y mecanismo de procesamiento Excel.
- **Descripción del Alcance:**
  Las plantillas oficiales de SACE pueden cambiar entre períodos o años lectivos. Si el sistema utiliza posiciones fijas, una actualización del formato ministerial podría provocar que las notas se escriban en columnas erróneas.
  Requerimientos Funcionales Detallados:
  1. Catálogo versionado de plantillas SACE:
     - Separar el reconocimiento de plantillas de la escritura de calificaciones.
     - Registrar en `PlantillasSACEVerificadas`: Identificador, Versión, Año lectivo/vigencia, Tipo de cuadro, Grado o nivel aplicable, Asignatura aplicable, Estructura de hojas, Mapeo de celdas (`ColumnasMapJSON`), Reglas de identificación de alumnos y Reglas de conservación.
  2. Validación estructural previa:
     - Detectar cambios en encabezados, posiciones, nombres de hojas y celdas combinadas.
     - Identificar plantillas desconocidas o modificadas; evitar utilizar un mapeo antiguo cuando la estructura no coincida.
     - Permitir probar una plantilla nueva con archivos de ejemplo antes de habilitarla.
     - Mantener disponibles las versiones anteriores para procesar cuadros históricos.
- **Criterios de Aceptación:**
  - [ ] Se pueden registrar y administrar distintas versiones de plantillas SACE.
  - [ ] El sistema identifica la versión de la plantilla del archivo seleccionado.
  - [ ] Un archivo modificado de forma incompatible es rechazado con explicación clara.
  - [ ] Una nueva plantilla puede configurarse y probarse sin alterar las existentes.
  - [ ] Cada procesamiento registra la versión del mapeo utilizado.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10306-10335; clave TASK-263; asignación única: Docente -->

---

<!-- ID: TASK-263 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-263] [P1] Migración de Asistencia y Registros Operativos Históricos Consolidados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 9
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/academic-service/Code.gs` (`importAttendanceHistoricalSummary`, `getAsistenciaEstudiante`)
  - Hojas: `AsistenciasDiarias`, `AsistenciasHistoricasConsolidadas`
- **Subcapacidades Relacionadas:** F29-10.
- **Estado de Partida:** Requiere mejoras.
- **Dependencias Principales:** [F29-Task01], [F29-Task02], [F29-Task03].
- **Problema Detectado y Riesgos:**
  La plataforma admite asistencia diaria detallada, pero muchas fuentes legadas solo conservan acumulados anuales o porcentajes de asistencia por ciclo. Forzar la creación de fechas ficticias o no admitir consolidados impide migrar el historial de conducta y asistencia.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Soporte para detalle diario y acumulados consolidados:*
     - Importar registros diarios cuando existan.
     - Crear tabla `AsistenciasHistoricasConsolidadas` para fuentes con totales por ciclo/parcial.
     - Diferenciar: asistencias, inasistencias justificadas, inasistencias injustificadas, retardos y porcentajes consolidados.
  2. *Preservación de fidelidad y reglas de integridad:*
     - Prohibición estricta: No inventar fechas individuales cuando el origen solo contiene totales acumulados.
     - Conservar ciclo, grado, sección, período y método de cálculo del porcentaje.
     - No mezclar acumulados históricos con la asistencia diaria del ciclo activo.
     - Detección de inconsistencias (ej. inasistencias superiores a los días lectivos oficiales).
- **Criterios de Aceptación:**
  - [ ] Se importan históricos de asistencia tanto en detalle diario como en consolidados anuales.
  - [ ] Los acumulados se muestran en los expedientes sin generar fechas ficticias.
  - [ ] Los registros históricos de asistencia no alteran los porcentajes del ciclo activo actual.
  - [ ] Los reportes diferencian claramente el nivel de detalle disponible.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 10423-10449; clave TASK-269; asignación única: Docente -->

---

<!-- ID: TASK-269 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-269] [P1] Importación y Exportación Integral de Información SACE
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Orden de Ejecución:** 16
- **Prioridad:** P1 (Alta)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`importSACEDataFile`, `exportSACETemplateData`)
  - Módulos de compatibilidad SACE en `developer-service`
- **Subcapacidades Relacionadas:** F29-01, F29-03, F29-16.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Principales:** [F29-Task01] a [F29-Task04], [F29-Task10].
- **Problema Detectado y Riesgos:**
  Existe validación de plantillas SACE, pero falta el flujo completo de importación masiva de calificaciones y matrículas desde los archivos oficiales ministeriales y la exportación verificada con perfiles versionados.
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Importador de archivos oficiales SACE:*
     - Reconocer automáticamente plantilla, ciclo, grado, sección y centro educativo.
     - Validar RNE (13 dígitos) y mapear con identidades institucionales existentes.
     - Importar calificaciones y matrículas con vista previa obligatoria.
  2. *Exportación y revalidación:*
     - Exportar datos al formato ministerial oficial exacto y comparar contra los registros de origen.
     - Conservar perfiles versionados ante cambios futuros en las plantillas de la Secretaría de Educación.
- **Criterios de Aceptación:**
  - [ ] Importa plantillas SACE oficiales asociando los registros a los expedientes institucionales correspondientes.
  - [ ] Exporta datos en el formato ministerial exacto pasando la validación estructural.
  - [ ] Se conserva la versión de plantilla utilizada.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 13047-13061; clave TASK-357; asignación única: Docente -->

---

<!-- ID: TASK-517 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-01.md -->
### [ ] [TASK-517] Unificar calendario y contexto temporal de las asignaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-236 / H5-H6; amplía AUD-NG-168.
- **Severidad:** Alto.
- **Objetivo:** validar asignaciones dentro de su año, período y fechas efectivas con un esquema de calendario único.
- **Acción ejecutable:** definir contrato canónico de CalendarioAcademico; actualizar inicializador/lectores; transmitir anoId, período y fecha efectiva hasta checkScheduleConflict; filtrar carga docente por período y estados pertinentes.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; teacher-dashboard.html; js/teacher.js.
- **Dependencias y riesgos:** CalendarioAcademico, HorariosClase, HorariosLaborales, PeriodosAcademicos, AnosLectivos y reportes consumidores.
- **Alcance:** validación de fechas y períodos de la asignación; no rediseñar el calendario institucional.
- **Criterios de aceptación:** todos los consumidores comparten el mismo esquema; una fecha no lectiva activa bloquea asignaciones ordinarias; una fecha/período distinto no genera conflicto artificial; la carga docente solo suma asignaciones vigentes aplicables.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-522 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-02.md -->
### [ ] [TASK-522] Implementar disponibilidad por intervalos y filtros temporales/organizativos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-237 / H2/H4/H5; amplía AUD-NG-168.
- **Severidad:** Alto.
- **Objetivo:** calcular disponibilidad simultánea de docente, sección, aula y recursos en año/período/fecha concretos.
- **Acción ejecutable:** incorporar filtros año, período, jornada, sede, grado, sección y estado; calcular intervalos ocupados/libres por entidad; excluir estados no vigentes; relacionar mantenimientos y recursos; sustituir capacidad fija de 40h por disponibilidad configurable.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
- **Dependencias y riesgos:** AnosLectivos, PeriodosAcademicos, JornadasAcademicas, OfertaAcademica, AsignacionesDocentes, SedesAulas, MantenimientoAulas y catálogo de recursos.
- **Alcance:** consultas y visualización de disponibilidad; la validación final antes de guardar corresponde a F7-IMP-01.
- **Criterios de aceptación:** consulta por intervalo devuelve ocupación y huecos correctos; filtros combinados son acumulativos; no mezcla períodos/años; recursos simultáneos se validan con fixtures.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-527 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-03.md -->
### [ ] [TASK-527] Ampliar generación de candidatos y agrupación de conflictos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-238 / H2-H3.
- **Severidad:** Alto.
- **Objetivo:** evaluar alternativas de docente, aula, horario, día, recurso y reprogramación.
- **Acción ejecutable:** obtener todos los registros participantes; agrupar por docente/aula/sección/recurso/actividad; generar candidatos dinámicos según jornada y disponibilidad; validar cada candidato contra todas las restricciones obligatorias y devolver motivos de rechazo.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js.
- **Dependencias y riesgos:** checkScheduleConflict, getClassSchedules, getTeacherTeachingLoad, getClassroomResources, asignaciones, calendario y recursos.
- **Alcance:** propuestas de resolución; la aplicación persistente queda en TASK-529/530.
- **Criterios de aceptación:** alternativas cubren sustituto/aula/horario/recurso/reprogramación; se identifican todas las asignaciones; candidatos inválidos incluyen regla e intervalo; no se presenta una opción incompleta como válida.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-533 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-04.md -->
### [ ] [TASK-533] Implementar asignación masiva basada en restricciones y preferencias
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-239 / H3-H4.
- **Severidad:** Alto.
- **Objetivo:** generar soluciones que consideren frecuencia, duración, disponibilidad, recursos, jornadas y preferencias autorizadas.
- **Acción ejecutable:** reemplazar primera opción greedy por motor de planificación; aplicar restricciones obligatorias primero; optimizar preferencias después; considerar varias sesiones por oferta, duración real, docentes/aulas/recursos compatibles y asignaciones bloqueadas.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs.
- **Dependencias y riesgos:** F7-IMP-01/02/03, disponibilidad docente, secciones, aulas, recursos, períodos y reglas académicas.
- **Alcance:** generación de escenarios; mantener separación entre hard constraints y soft preferences.
- **Criterios de aceptación:** ninguna solución viola restricciones obligatorias; preferencias nunca anulan bloqueos; parámetros de duración/hora son efectivos; asignaciones bloqueadas permanecen intactas.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente de implementación, pruebas y revisión.

---

<!-- ID: TASK-534 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-04.md -->
### [ ] [TASK-534] Explicar restricciones imposibles y comparar impacto antes/después
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** AUD-NG-239 / H5.
- **Severidad:** Alto.
- **Objetivo:** permitir decidir con información completa antes de aplicar un escenario.
- **Acción ejecutable:** guardar causas por oferta/asignación no ubicada; calcular carga docente, utilización de aulas/recursos y períodos libres en horario actual/propuesto; producir diferencias y consecuencias.
- **Archivos/módulos afectados:** backend/academic-service/Code.gs; js/teacher.js; teacher-dashboard.html.
- **Dependencias y riesgos:** DTO de horarios, reportes de carga, recursos y filtros de matriz.
- **Alcance:** diagnóstico y comparación; no publicar ni alterar el escenario.

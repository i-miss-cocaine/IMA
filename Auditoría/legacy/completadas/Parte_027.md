  - `backend/academic-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `js/config.js`
- **Dependencias Expuestas:** Configuración académica institucional, asignaturas, niveles, períodos, competencias y motor de cálculo existente
- **Descripción del Alcance:**
  Garantizar que las reglas sean configurables, consistentes entre materias y períodos, y compatibles con las distintas modalidades educativas sin introducir valores fijos que puedan resultar incorrectos en otros contextos.

  Requisitos Funcionales:
  1. Permitir configurar métodos de evaluación por nivel educativo, grado, asignatura y período académico, según corresponda.
  2. Admitir, como mínimo: promedio aritmético, promedio ponderado por categorías, cálculo proporcional por puntos obtenidos respecto a puntos posibles, escalas numéricas, escalas cualitativas, evaluación por competencias e indicadores de logro.
  3. Permitir configurar pesos por categoría y validar que la suma corresponda al total requerido por el método seleccionado.
  4. Permitir que las ponderaciones se distribuyan entre categorías y actividades sin duplicar accidentalmente su contribución al resultado final.
  5. Definir expresamente cómo se tratan las actividades pendientes, las exenciones, las ausencias justificadas y no justificadas, las actividades no calificadas y las calificaciones recuperadas.
  6. Evitar que una actividad pendiente se interprete automáticamente como cero, salvo que una regla institucional explícita y aplicable determine ese comportamiento.
  7. Configurar las escalas de calificación con límites, equivalencias, estados de aprobación y reglas de redondeo.
  8. Evitar que los umbrales de aprobación o las equivalencias institucionales se apliquen universalmente cuando deban variar según el nivel, la modalidad o la normativa aplicable.
  9. Mantener versiones de las reglas utilizadas en cada período, de modo que los cambios de configuración no modifiquen retroactivamente los resultados históricos.
  10. Proporcionar una vista previa que muestre cómo cambia el resultado de un estudiante de prueba al modificar las ponderaciones o el método de cálculo.
  11. Permitir reutilizar configuraciones entre materias o grupos compatibles, conservando la posibilidad de ajustarlas de forma independiente.
  12. Presentar el desglose del cálculo para que el docente y los responsables autorizados puedan comprender cómo se obtuvo la nota final.
- **Criterios de Aceptación:**
  - Dos configuraciones independientes pueden utilizar categorías con nombres iguales sin compartir accidentalmente sus ponderaciones.
  - Una ponderación inválida impide activar la configuración o genera un estado explícito que impide calcular resultados oficiales.
  - El mismo conjunto de datos y la misma versión de reglas producen el mismo resultado.
  - Las notas pendientes y las exenciones se procesan según las reglas configuradas.
  - Cambiar una configuración no modifica silenciosamente las calificaciones históricas.
  - Los resultados de la vista previa coinciden con los del cálculo definitivo.
  - Las escalas numéricas y cualitativas se representan correctamente en el libro de calificaciones y en los reportes.
- **Estado:** [X] Completado

---

### [X] [F9-Task04] Fortalecer la precisión de los cálculos y la detección de inconsistencias académicas
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task04 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Integridad de las calificaciones y resultados oficiales)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `backend/task-service/Code.gs`
- **Dependencias Expuestas:** F9-Task03, libro de calificaciones, evaluaciones, recuperaciones e historial académico
- **Descripción del Alcance:**
  Garantizar que todos los procesos que generan, modifican o consolidan calificaciones apliquen exactamente el mismo conjunto de reglas y precisión estandarizada.

  Requisitos Funcionales:
  1. Identificar todos los flujos que producen o modifican notas: exámenes, tareas, proyectos, rúbricas, recuperaciones, competencias y registros manuales.
  2. Verificar que los resultados oficiales utilicen el mismo conjunto de reglas y que ningún módulo aplique una fórmula incompatible.
  3. Validar que las puntuaciones obtenidas no excedan los puntos máximos permitidos, salvo que una regla explícita admita bonificaciones.
  4. Detectar ponderaciones duplicadas, categorías sin configuración, actividades vinculadas a períodos incorrectos y evaluaciones que no correspondan a la asignatura.
  5. Verificar el tratamiento de los decimales, el redondeo y la precisión intermedia para evitar diferencias entre el libro de notas, el boletín y la exportación.
  6. Definir el orden de aplicación de las reglas de recuperación, redondeo, equivalencia y aprobación.
  7. Evitar que una modificación de una actividad altere resultados de estudiantes o períodos que no estén relacionados con ella.
  8. Detectar resultados imposibles o inconsistentes, como promedios fuera del rango permitido, notas finales incompatibles con las calificaciones de origen o totales que no coincidan con sus componentes.
  9. Registrar los datos de origen y la versión de las reglas necesarias para reproducir un resultado oficial.
  10. Proporcionar un diagnóstico que permita distinguir entre un dato de entrada incorrecto, una regla mal configurada y un fallo del cálculo.
- **Criterios de Aceptación:**
  - Los cálculos de prueba coinciden con resultados de referencia definidos para cada método.
  - Las mismas notas no producen promedios diferentes entre los módulos que presentan el resultado oficial.
  - Los valores fuera de rango se rechazan o se procesan únicamente cuando una regla explícita lo permite.
  - Los errores de configuración se identifican antes de publicar resultados afectados.
  - Las modificaciones se propagan a los resultados dependientes sin alterar registros ajenos.
  - Se pueden reproducir los resultados históricos utilizando sus reglas originales.
- **Estado:** [X] Completado

---

### [X] [F9-Task05] Completar el ciclo de revisión, aprobación, cierre y publicación de calificaciones
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task06 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Gestión de períodos académicos y publicación oficial)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `teacher-dashboard.html` / `js/teacher.js`
  - `dashboard-secretaria.html` / `js/secretary.js`
- **Dependencias Expuestas:** F9-Task03, F9-Task04, F9-Task05 y sistema de permisos
- **Descripción del Alcance:**
  Garantizar que las etapas de revisión, aprobación, cierre y publicación representen estados diferenciados, con controles adecuados para impedir que resultados incompletos o no autorizados lleguen a estudiantes y tutores.

  Requisitos Funcionales:
  1. Diferenciar los estados de borrador, pendiente de revisión, observado, aprobado, cerrado y publicado, según el flujo institucional aplicable.
  2. Permitir que el docente finalice la preparación de las calificaciones sin publicarlas automáticamente.
  3. Proporcionar a los responsables autorizados un resumen de las notas pendientes, evaluaciones sin calificar, inconsistencias y excepciones.
  4. Permitir devolver un período al docente para corregir problemas identificados antes de su aprobación.
  5. Validar las condiciones de cierre antes de bloquear nuevas modificaciones.
  6. Identificar las excepciones que requieren autorización, como estudiantes con actividades pendientes o registros sujetos a revisión.
  7. Exigir una confirmación explícita antes de ejecutar operaciones de cierre o publicación.
  8. Diferenciar el cierre administrativo de la disponibilidad de las notas en los portales de estudiantes y tutores.
  9. Garantizar que los borradores no sean visibles como calificaciones oficiales.
  10. Registrar quién inició, aprobó, cerró y publicó el período, con sus respectivas fechas.
  11. Si la publicación incluye notificaciones, registrar los intentos de envío y permitir detectar fallos sin repetir innecesariamente avisos ya entregados.
  12. Evitar que una operación interrumpida deje el período en un estado contradictorio entre el libro de calificaciones, la configuración del período y el portal estudiantil.
- **Criterios de Aceptación:**
  - No se puede publicar un período que no haya cumplido las condiciones de aprobación establecidas.
  - Las calificaciones en borrador permanecen ocultas para los usuarios que solo tienen acceso a resultados oficiales.
  - El cierre impide las modificaciones ordinarias no autorizadas.
  - La publicación actualiza correctamente la visibilidad de los resultados.
  - Las transiciones de estado quedan registradas y pueden consultarse.
  - Los errores durante el cierre o la publicación no dejan el período en un estado inconsistente.
  - Las notificaciones fallidas pueden identificarse y gestionarse sin duplicar las operaciones académicas.
- **Estado:** [X] Completado

---

### [X] [F9-Task06] Fortalecer las rectificaciones de notas y la trazabilidad de los cambios
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task07 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad académica, auditoría e integridad histórica)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** F9-Task04, F9-Task06, servicio de usuarios, permisos y bitácora institucional
- **Descripción del Alcance:**
  Garantizar que cada rectificación tenga un motivo documentado, conserve el valor anterior y permita reconstruir qué ocurrió con la calificación desde su registro inicial hasta su publicación definitiva.

  Requisitos Funcionales:
  1. Registrar cada modificación de una calificación con el valor anterior, el nuevo valor, el usuario responsable, la fecha, el motivo y el contexto académico.
  2. Identificar el estudiante, la asignatura, la actividad y el período afectados.
  3. Exigir una justificación para las rectificaciones de resultados oficiales y las reaperturas de períodos cerrados.
  4. Permitir que los responsables autorizados aprueben o rechacen solicitudes de rectificación, cuando el flujo institucional lo requiera.
  5. Diferenciar la solicitud, la autorización, la ejecución y la publicación de una corrección.
  6. Conservar el historial de modificaciones sin eliminar silenciosamente los registros anteriores.
  7. Registrar las operaciones realizadas sobre lotes de calificaciones e identificar cada nota efectivamente modificada.
  8. Recalcular los promedios y documentos dependientes cuando una rectificación aprobada lo requiera.
  9. Registrar la versión anterior y posterior de los resultados afectados.
  10. Evitar que un usuario pueda modificar una nota oficial utilizando una operación de actualización ordinaria que omita los controles de rectificación.
  11. Impedir que usuarios sin autorización alteren o eliminen los registros de auditoría.
  12. Proporcionar consultas filtrables por estudiante, docente, asignatura, período, usuario responsable y fecha.
- **Criterios de Aceptación:**
  - Toda rectificación oficial deja un registro completo y consultable.
  - Los cambios no autorizados se rechazan en el servidor, incluso si se envían solicitudes directamente a la API.
  - El valor anterior puede recuperarse desde el historial.
  - Las notas corregidas se reflejan en los cálculos y documentos que dependan de ellas.
  - Los intentos fallidos de rectificación no modifican el resultado oficial.
  - Las rectificaciones masivas permiten identificar cada cambio individual.
  - El historial conserva la relación entre la solicitud, la autorización y la modificación efectuada.
- **Estado:** [X] Completado

---

### [X] [F9-Task07] Fortalecer la generación de boletines, certificados e historiales académicos
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task10 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Documentación académica y resultados oficiales)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `student-dashboard.html` / `js/student.js`
- **Dependencias Expuestas:** F9-Task03, F9-Task04, F9-Task06, F9-Task07 y expediente académico
- **Descripción del Alcance:**
  Garantizar la consistencia entre las calificaciones oficiales, los documentos emitidos y las versiones históricas de esos documentos.

  Requisitos Funcionales:
  1. Generar boletines por estudiante, período, grado y año lectivo.
  2. Incluir las asignaturas correspondientes, las calificaciones, los promedios, los estados de aprobación y las observaciones autorizadas.
  3. Diferenciar los resultados parciales, los resultados finales y las calificaciones de recuperación.
  4. Permitir consultar el historial académico agrupado por año lectivo, grado, período y asignatura.
  5. Generar certificados e historiales a partir de datos oficiales y de las reglas aplicables al período correspondiente.
  6. Mantener coherencia entre las notas mostradas en el portal y las incluidas en los documentos descargables.
  7. Evitar que una corrección posterior modifique silenciosamente un documento oficial previamente emitido.
  8. Permitir reemitir documentos cuando exista una rectificación autorizada, conservando la trazabilidad de la versión anterior.
  9. Registrar la fecha de emisión, el período cubierto, la versión del documento y el usuario responsable, según corresponda.
  10. Aplicar permisos para impedir la consulta o descarga de documentos pertenecientes a estudiantes no autorizados.
  11. Diferenciar entre documentos informativos y documentos oficiales que requieran aprobación, firma o validación institucional.
  12. Permitir generar reportes individuales y consolidados para los responsables autorizados, sin exponer datos de estudiantes ajenos al ámbito de consulta.
- **Criterios de Aceptación:**
  - Los documentos coinciden con los resultados académicos oficiales de su período.
  - Los promedios y estados de aprobación son coherentes con el libro de calificaciones.
  - Las rectificaciones generan versiones actualizadas sin borrar la trazabilidad anterior.
  - Los documentos históricos conservan su contexto académico.
  - Los usuarios no autorizados no pueden consultar ni descargar documentos ajenos.
  - Las asignaturas exentas, las recuperaciones y los resultados pendientes se representan de acuerdo con las reglas aplicables.
- **Estado:** [X] Completado

---

### [X] [F9-Task08] Fortalecer el control de permisos y la separación de responsabilidades académicas
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task12 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad, privacidad y acceso a calificaciones)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Servicios de usuarios, matrícula, asignaciones docentes, expediente académico y operaciones de exportación
- **Descripción del Alcance:**
  Verificar y aplicar estrictamente los controles de seguridad tanto en la interfaz como en cada operación del servidor que consulte, registre, modifique, publique o exporte calificaciones.

  Requisitos Funcionales:
  1. Verificar los permisos tanto en la interfaz como en cada operación del servidor que consulte, registre, modifique, publique o exporte calificaciones.
  2. Limitar a los docentes a las asignaturas, grupos y períodos que tengan asignados.
  3. Permitir a Secretaría, Dirección y Coordinación acceder a las operaciones correspondientes a sus responsabilidades institucionales.

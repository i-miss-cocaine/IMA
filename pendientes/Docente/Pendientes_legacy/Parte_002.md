- **Ampliación C1.298 — AUD-NG-366/AUD-NG-367:** la inicialización de CategoriasEvaluacion no debe insertar un segundo encabezado cuando getOrCreateSheet ya creó la fila de encabezados; getEvaluationCategories debe respetar el ámbito solicitado o aplicar la regla explícita de categorías globales y específicas.
- **Criterios de aceptación adicionales:** (1) una hoja inexistente o vacía queda con exactamente un encabezado y una sola serie de categorías predeterminadas; (2) llamadas repetidas y concurrentes no duplican encabezados ni categorías; (3) getEvaluationCategories filtra por ámbito y solo agrega categorías globales cuando el contrato lo permite; (4) pruebas cubren hoja inexistente, vacía, solo encabezado, poblada y concurrencia; (5) no hay regresión en libro de calificaciones ni modificación retroactiva de resultados históricos.
- **Origen de ampliación:** `Auditoría/AUDITORIA_TASK-638_C1.298.md`; se conserva F9-TASK03 y su historial, sin crear ID duplicado.
- **Estado:** Pendiente

---

<!-- ID: F9-TASK04 | Fuentes: completadas.md -->
### [ ] [F9-TASK04] Fortalecer la precisión de los cálculos y la detección de inconsistencias académicas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Estado:** Pendiente

---

<!-- ID: F9-TASK05 | Fuentes: completadas.md -->
### [ ] [F9-TASK05] Completar el ciclo de revisión, aprobación, cierre y publicación de calificaciones
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Estado:** Pendiente

---

<!-- ID: F9-TASK06 | Fuentes: completadas.md -->
### [ ] [F9-TASK06] Fortalecer las rectificaciones de notas y la trazabilidad de los cambios
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Estado:** Pendiente

---

<!-- ID: F9-TASK07 | Fuentes: completadas.md -->
### [ ] [F9-TASK07] Fortalecer la generación de boletines, certificados e historiales académicos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
- **Estado:** Pendiente

---

<!-- ID: F9-TASK08 | Fuentes: completadas.md -->
### [ ] [F9-TASK08] Fortalecer el control de permisos y la separación de responsabilidades académicas
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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
  4. Restringir a estudiantes y tutores la consulta a los resultados para los que tengan autorización.
  5. Validar las relaciones entre el usuario, el estudiante, el grupo, la asignatura, el período y la operación solicitada.
  6. Impedir que la modificación de identificadores en una petición permita consultar o alterar calificaciones de otros estudiantes.
  7. Aplicar las mismas restricciones a las descargas, los reportes, los boletines, los historiales y los archivos de SACE.
  8. Evitar que las funciones de administración de permisos permitan ampliar privilegios sin autorización.
  9. Registrar los accesos denegados y los intentos de operaciones sensibles, sin exponer datos académicos innecesarios en los mensajes de error.
  10. Mantener los controles de acceso al cambiar la matrícula de un estudiante, las asignaciones de un docente o las relaciones entre tutores y estudiantes.
- **Criterios de Aceptación:**
  - Un docente no puede modificar notas de una asignatura que no tiene asignada, aunque envíe una petición directa al servicio.
  - Un estudiante no puede consultar resultados de otro alumno alterando un identificador.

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
  - Un tutor solo puede consultar a los estudiantes vinculados a su perfil y autorizados para esa consulta.
  - Los permisos se aplican de igual manera a las operaciones individuales, masivas y de exportación.
  - Los intentos no autorizados se rechazan sin modificar los datos.
  - Los cambios en las relaciones académicas actualizan los permisos efectivos de manera coherente.
- **Estado:** [X] Completado

---

### [X] [F9-Task09] Completar las pruebas automatizadas de regresión de la Fase 9
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task14 (P0)
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Calidad funcional e integridad académica)
- **Archivos Involucrados:**
  - `tests/regression/academic-grading-suite.js`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** F9-Task01 a F9-Task13, según las capacidades cubiertas por cada prueba
- **Descripción del Alcance:**
  Establecer pruebas reproducibles y automatizadas para verificar el correcto funcionamiento de los cálculos, cierres, rectificaciones, exportaciones SACE y seguridad.

  Requisitos Funcionales:
  1. Establecer pruebas reproducibles para los métodos de cálculo, las ponderaciones, las escalas, las recuperaciones y los estados de aprobación.
  2. Crear casos de prueba para notas mínimas, máximas, decimales, valores inválidos, actividades pendientes y estudiantes exentos.
  3. Verificar que las modificaciones de una calificación se reflejen correctamente en los promedios, los boletines y los historiales.
  4. Comprobar las restricciones de edición en períodos cerrados y años históricos.
  5. Probar los flujos de aprobación, publicación, rectificación y reapertura.
  6. Probar la generación de archivos SACE con las plantillas reales existentes en el repositorio.
  7. Verificar que las plantillas originales mantengan su estructura después de generar los archivos completados.
  8. Comprobar el aislamiento entre estudiantes, tutores, docentes, asignaturas y secciones.
  9. Simular fallos de conexión, reintentos, guardados concurrentes y errores durante la generación de archivos.
  10. Probar la generación de reportes con estudiantes trasladados, matrículas inactivas, asignaturas exentas y registros históricos.
  11. Verificar la accesibilidad de las operaciones principales con teclado y pantallas pequeñas.
  12. Incorporar pruebas de regresión para evitar que una corrección en el cálculo, la exportación o la publicación afecte las funciones existentes.
- **Criterios de Aceptación:**
  - Los casos de prueba tienen resultados esperados explícitos y reproducibles.
  - Los cálculos coinciden con los resultados de referencia.
  - Las operaciones no autorizadas se rechazan.
  - Las rectificaciones mantienen la trazabilidad histórica.
  - Los archivos generados respetan las plantillas utilizadas en las pruebas.
  - Los fallos simulados no provocan pérdida silenciosa de calificaciones.
  - Las modificaciones posteriores no reintroducen defectos en los flujos previamente verificados.
- **Estado:** [X] Completado

---

## TAREAS DE ALTA PRIORIDAD (P1 - MEJORAS OPERATIVAS Y EVALUACIÓN AVANZADA)

---

### [X] [F9-Task10] Ampliar el libro de calificaciones para mejorar el registro individual y masivo
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task05 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Portal docente y administración de calificaciones)
- **Archivos Involucrados:**
  - `teacher-dashboard.html`
  - `js/teacher.js`
  - `backend/exam-service/Code.gs`
- **Dependencias Expuestas:** F9-Task03, permisos docentes, matrícula, servicio de calificaciones y mecanismos de persistencia
- **Descripción del Alcance:**
  Asegurar que el registro sea eficiente, claro y resistente a errores, especialmente cuando el docente administra varios grupos, numerosas actividades o cantidades elevadas de estudiantes.

  Requisitos Funcionales:
  1. Mostrar el grupo, asignatura, sección, período y docente correspondientes al libro abierto.
  2. Permitir consultar las calificaciones por estudiante, actividad, categoría y período.
  3. Facilitar la navegación entre celdas mediante teclado, sin exigir el uso constante del ratón.
  4. Permitir registrar notas y observaciones individualmente y en lotes.
  5. Admitir la importación de calificaciones desde archivos tabulares cuando se disponga de una estructura reconocible y validable.
  6. Permitir aplicar una calificación a un conjunto seleccionado de estudiantes, con confirmación previa y sin sobrescribir datos accidentalmente.
  7. Diferenciar visualmente las notas guardadas, los borradores, las actividades pendientes y los errores de validación.
  8. Mostrar el estado de guardado de cada lote y permitir identificar qué registros se guardaron y cuáles fallaron.
  9. Evitar duplicados cuando se repita una petición de guardado o el docente vuelva a intentar una operación tras una desconexión.
  10. Detectar modificaciones simultáneas y advertir cuando otro usuario haya cambiado los mismos datos.
  11. Advertir antes de abandonar una página con cambios pendientes y recuperar los borradores cuando sea posible.
  12. Permitir copiar configuraciones de evaluación entre grupos compatibles sin copiar calificaciones personales ni información que corresponda a otros estudiantes.
  13. Ofrecer filtros por estado de calificación, actividad y estudiante, además de una búsqueda rápida.
  14. Mantener la interfaz utilizable en dispositivos móviles y en pantallas pequeñas.
- **Criterios de Aceptación:**
  - Un docente solo puede consultar y editar los grupos y asignaturas que tiene autorizados.
  - Un lote con errores informa los registros afectados sin ocultar el resultado de los demás.
  - Repetir una operación no duplica calificaciones.
  - Una actualización concurrente no sobrescribe silenciosamente una modificación ajena.
  - Las modificaciones no guardadas se advierten antes de abandonar el libro.
  - El registro de grupos numerosos mantiene tiempos de respuesta aceptables y no produce guardados incompletos silenciosos.
  - La interfaz permite completar el flujo de registro desde teclado y dispositivos móviles.
- **Estado:** [X] Completado

---

### [X] [F9-Task11] Ampliar las recuperaciones académicas y su integración con los resultados oficiales
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task08 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Recuperaciones, evaluaciones extraordinarias y promoción académica)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `teacher-dashboard.html` / `js/teacher.js`
- **Dependencias Expuestas:** F9-Task03, F9-Task04, F9-Task07 y matrícula académica
- **Descripción del Alcance:**
  Garantizar que los métodos de recuperación se apliquen de acuerdo con las reglas institucionales y que el resultado sea coherente con los registros históricos, los boletines y los archivos oficiales.

  Requisitos Funcionales:
  1. Asociar cada recuperación con el estudiante, la asignatura, el período y la calificación original que pretende recuperar.
  2. Permitir registrar el motivo, la fecha, el tipo de recuperación y la regla de cálculo utilizada.
  3. Definir qué métodos están permitidos en cada contexto académico.
  4. Evitar que la recuperación cree accidentalmente una segunda calificación independiente que se contabilice como una actividad ordinaria adicional.
  5. Calcular el resultado final de acuerdo con la política aplicable, distinguiendo entre sustitución, promedio y conservación de la nota más alta.
  6. Validar los rangos y condiciones de las notas originales y recuperadas.
  7. Conservar las dos calificaciones y el método aplicado, incluso cuando el resultado oficial utilice únicamente una nota final.
  8. Actualizar los promedios, estados de aprobación, boletines e historiales que dependan de la calificación recuperada.
  9. Restringir el registro y la aprobación de recuperaciones según las responsabilidades asignadas.
  10. Evitar que una recuperación posterior altere un período cerrado sin seguir el procedimiento de rectificación o reapertura autorizado.
  11. Permitir consultar el historial de recuperaciones de un estudiante por período y asignatura.
- **Criterios de Aceptación:**
  - Cada recuperación queda vinculada a su calificación original.
  - El resultado coincide con el método configurado.
  - Una recuperación no se contabiliza dos veces en el promedio.
  - Los cambios se reflejan en los documentos dependientes.
  - Los períodos cerrados mantienen sus restricciones.
  - Las recuperaciones fuera de las condiciones permitidas se rechazan o quedan pendientes de autorización.
- **Estado:** [X] Completado

---

### [X] [F9-Task12] Ampliar la evaluación por competencias, rúbricas e indicadores de logro
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task09 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Evaluación formativa y seguimiento del aprendizaje)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs`
  - `backend/exam-service/Code.gs`
  - `js/config.js`
- **Dependencias Expuestas:** F9-Task03, sistema de rúbricas, catálogo de competencias y permisos
- **Descripción del Alcance:**
  Garantizar que estas capacidades permitan evaluar competencias e indicadores de logro de manera consistente, sin reducir obligatoriamente todos los resultados a una nota numérica.

  Requisitos Funcionales:
  1. Permitir configurar competencias, indicadores de logro y niveles de desempeño por nivel educativo, grado y asignatura.
  2. Asociar las actividades y rúbricas con las competencias que evalúan.
  3. Permitir definir criterios de evaluación con descripciones, niveles de desempeño y puntuaciones opcionales.
  4. Admitir escalas cualitativas y numéricas, con equivalencias configurables cuando sean necesarias.
  5. Permitir registrar observaciones específicas por estudiante y criterio evaluado.
  6. Mostrar el nivel alcanzado en cada competencia y los indicadores que todavía no han sido evaluados.
  7. Diferenciar entre una competencia no evaluada y una competencia evaluada cuyo resultado sea insuficiente.
  8. Permitir consolidar resultados de varias actividades sin duplicar la contribución de una misma competencia.
  9. Mantener la relación entre cada resultado y la rúbrica, la versión de los criterios y la actividad utilizada.
  10. Permitir reutilizar rúbricas en asignaturas o grupos compatibles sin compartir accidentalmente resultados individuales.
  11. Presentar al docente un resumen de las competencias que requieren atención y de los criterios con resultados insuficientes.
  12. Mostrar a estudiantes y tutores únicamente los resultados y observaciones que tengan autorización para consultar.
- **Criterios de Aceptación:**
  - Cada resultado puede relacionarse con una competencia y un criterio de evaluación.
  - Las escalas cualitativas se conservan sin conversiones numéricas obligatorias.
  - Las competencias pendientes se distinguen de las evaluadas.
  - Las rúbricas reutilizadas mantienen su configuración sin mezclar las notas de diferentes grupos.
  - Las consolidaciones coinciden con las reglas configuradas.
  - Los resultados se muestran únicamente a los perfiles autorizados.
- **Estado:** [X] Completado

---

### [X] [F9-Task13] Optimizar la exportación académica y los formatos de intercambio
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task11 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Exportaciones, interoperabilidad y reportes descargables)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `js/secretary.js` / `js/teacher.js`
- **Dependencias Expuestas:** F9-Task01, F9-Task02, F9-Task04 y F9-Task10
- **Descripción del Alcance:**
  Proporcionar opciones de exportación para análisis interno en formatos adicionales (XLSX, CSV) sin alterar ni sustituir el formato oficial requerido por SACE.

  Requisitos Funcionales:
  1. Permitir exportar calificaciones por estudiante, asignatura, sección, grupo, docente y período, según los permisos del usuario.
  2. Mantener la compatibilidad con las plantillas oficiales de SACE y diferenciar esa operación de las exportaciones destinadas a análisis interno.
  3. Ofrecer formatos adicionales para los reportes internos cuando resulten útiles, como XLSX y CSV, sin sustituir ni modificar el formato oficial requerido.
  4. Permitir seleccionar las actividades, categorías, calificaciones, observaciones y resultados que se incluirán en los reportes compatibles con cada formato.
  5. Incluir identificadores fiables para relacionar los registros exportados con los estudiantes y las actividades correspondientes.
  6. Diferenciar las calificaciones definitivas de los borradores y las notas que todavía no han sido aprobadas.
  7. Proporcionar una vista previa de los datos que se exportarán antes de generar el archivo.
  8. Registrar la fecha, el usuario, el contexto académico y el resultado de cada operación de exportación.
  9. Detectar registros incompletos y ofrecer un informe de errores que permita corregirlos.
  10. Evitar la duplicación de registros cuando se repita una exportación o se regenere un archivo.
  11. Permitir exportar únicamente los registros nuevos o modificados cuando el formato y el proceso de destino admitan esa modalidad.
  12. Conservar los permisos y las restricciones de acceso al exportar datos de varios grupos o estudiantes.
- **Criterios de Aceptación:**
  - Los archivos contienen únicamente los registros incluidos en los filtros seleccionados.
  - Los valores exportados coinciden con los resultados académicos oficiales.
  - Los borradores no se presentan como calificaciones definitivas.
  - Los archivos oficiales conservan la estructura exigida por su plantilla.
  - Los errores de exportación identifican los registros afectados.
  - Las exportaciones no permiten acceder a información fuera del ámbito autorizado.
  - La repetición de una exportación no modifica las calificaciones originales.
- **Estado:** [X] Completado

---

### [X] [F9-Task14] Mejorar el rendimiento, la persistencia y la recuperación de operaciones de calificación
- **Origen del Hallazgo:** `AUDITORIA_FASE_9_EVALUACIONES_CALIFICACIONES_RESULTADOS.md` / Tarea F9-Task13 (P1)
- **Prioridad:** P1
- **Severidad/Clasificación:** Alta (Estabilidad, rendimiento y almacenamiento)
- **Archivos Involucrados:**
  - `backend/exam-service/Code.gs`
  - `js/api.js`
- **Dependencias Expuestas:** F9-Task04, F9-Task05, servicios de persistencia y mecanismos de auditoría
- **Descripción del Alcance:**

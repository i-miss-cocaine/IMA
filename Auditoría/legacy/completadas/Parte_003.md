- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & H)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/exam-service/Code.gs`, `js/quizpro.js`, `js/exam.js`, `exam.html`, `results.html`
- **Dependencias Expuestas:** Tarea 08, Tarea 09, sistema de evaluación y registro académico.
- **Descripción del Alcance:**
  1. Soporte para preguntas de opción múltiple, selección múltiple, verdadero/falso, respuesta corta, respuesta extensa, numéricas, emparejamiento, ordenación y preguntas con archivos/imágenes.
  2. Bancos de preguntas organizados por área, asignatura, grado, tema y nivel de dificultad en `BancoPreguntas`.
  3. Etiquetas, objetivos de aprendizaje y criterios.
  4. Reutilización de reactivos en distintos exámenes sin duplicar.
  5. Configuración de duración, fechas, intentos, aleatoriedad y disponibilidad.
  6. Separación estricta de respuestas correctas antes del momento autorizado.
  7. Recuperación ante interrupciones de conectividad y prevención de solicitudes duplicadas.
  8. Calificación manual para preguntas abiertas con asignación de puntos parciales y rúbricas.
  9. Analítica psicométrica por pregunta, tema, asignatura y grupo.
- **Criterios de Aceptación:**
  - Cada tipo de pregunta tiene reglas de validación y calificación definidas.
  - Los exámenes respetan las fechas, la duración y los intentos configurados.
  - La interrupción de conexión no duplica una respuesta ya registrada.
  - Las respuestas correctas no se exponen antes del momento autorizado.
  - Las preguntas de revisión manual permanecen pendientes hasta que el docente las califique.
  - Las calificaciones se reflejan correctamente en los resultados académicos.
  - Los análisis estadísticos coinciden con las respuestas y puntuaciones almacenadas.
  - Los cambios en un banco de preguntas no alteran silenciosamente exámenes ya realizados.
- **Estado:** [X] Completada

### [X] [TAREA-12] Unificar la evaluación académica, las rúbricas y las calificaciones
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección B & H)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/academic-service/Code.gs`, `js/teacher.js`, `js/student.js`, `teacher-dashboard.html`
- **Dependencias Expuestas:** Configuración curricular, servicios de tareas y exámenes, rúbricas, calificaciones y boletines.
- **Descripción del Alcance:**
  1. Relacionar tareas, exámenes y proyectos con criterios institucionales.
  2. Ponderaciones configurables por asignatura y periodo.
  3. Rúbricas analíticas con niveles de desempeño y comentarios cualitativos.
  4. Estados de calificación: pendientes, provisionales, publicadas, rectificadas, cerradas.
  5. Inalterabilidad de periodos cerrados y procedimientos autorizados de rectificación con historial auditorable.
  6. Reglas de recuperación, nivelación y reevaluación.
  7. Compatibilidad con boletines oficiales SACE y cuadro de honor.
- **Criterios de Aceptación:**
  - Las calificaciones se calculan de acuerdo con las ponderaciones configuradas.
  - Las notas pendientes no se interpretan como cero salvo que la regla institucional lo establezca.
  - Las rectificaciones preservan el historial anterior.
  - Los periodos cerrados no se modifican mediante operaciones ordinarias.
  - Los docentes no pueden modificar notas de estudiantes fuera de su ámbito autorizado.
  - Los boletines y los historiales coinciden con las calificaciones consolidadas.
  - Las escalas de distintos programas curriculares pueden coexistir sin confusión.
- **Estado:** [X] Completada

### [X] [FASE2-T03] Establecer contratos API verificables y pruebas automáticas de compatibilidad
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 2)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/api.js`, `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`
- **Dependencias Expuestas:** `js/api.js`, puntos de entrada de los microservicios y consumidores identificados.
- **Descripción del Alcance:**
  1. Inventariar las operaciones expuestas por cada servicio y sus consumidores reales.
  2. Definir para cada operación su propósito, parámetros, tipos, campos obligatorios, restricciones, respuesta satisfactoria y errores posibles.
  3. Documentar los requisitos de autenticación y autorización, los efectos secundarios y las reglas de repetición.
  4. Establecer un formato común para errores de validación, autorización, ausencia de datos, conflicto, cuota y fallo interno.
  5. Diferenciar claramente una respuesta satisfactoria de una respuesta incompleta, vacía, fallida o de respaldo.
  6. Incorporar validación de solicitudes y respuestas, sin depender exclusivamente de las comprobaciones de la interfaz.
  7. Definir una estrategia de compatibilidad para cambios en contratos, incluidos los campos nuevos, los campos opcionales y las modificaciones incompatibles.
  8. Proporcionar pruebas automatizadas que detecten discrepancias entre los contratos y la implementación real.
  9. Permitir que las operaciones devuelvan información de paginación, correlación o idempotencia cuando corresponda.
- **Criterios de Aceptación:**
  1. Cada operación incluida en el alcance tiene parámetros y respuestas documentados.
  2. Las solicitudes con campos obligatorios ausentes, tipos incorrectos o valores fuera de rango son rechazadas por el servidor.
  3. Una respuesta de error no se interpreta como éxito.
  4. Los cambios incompatibles en una respuesta hacen fallar una prueba de contrato antes de desplegarse.
  5. Las operaciones protegidas conservan sus controles de autorización.
  6. Las respuestas HTML, vacías o malformadas se gestionan sin provocar falsos éxitos.
  7. Las pruebas cubren casos válidos, inválidos, límites y errores de dependencias.
  8. Los consumidores existentes siguen funcionando después de un cambio compatible de contrato.
- **Estado:** [X] Completada

### [X] [FASE2-T04] Establecer una fuente de verdad institucional para catálogos, configuraciones y referencias
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 3)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/config.js`, `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `js/config.js`, servicios que mantienen catálogos, almacenamiento institucional y consumidores de referencias.
- **Descripción del Alcance:**
  1. Inventariar los catálogos, parámetros, referencias y definiciones compartidas por varios servicios.
  2. Determinar cuál es la fuente autorizada de cada elemento y qué componente puede modificarlo.
  3. Diferenciar configuraciones institucionales persistentes de constantes técnicas que legítimamente pertenecen al cliente.
  4. Evitar mantener reglas de negocio duplicadas en múltiples controladores.
  5. Establecer mecanismos para obtener los catálogos vigentes y validar las referencias en el servidor.
  6. Definir cómo se publican cambios, cómo se invalidan las cachés y cómo se detectan versiones incompatibles.
  7. Mantener identificadores estables aunque cambien los nombres visibles.
  8. Permitir configuraciones específicas por nivel educativo, departamento o contexto institucional cuando sea necesario.
  9. Evitar que una lista local desactualizada permita crear registros inválidos.
  10. Conservar los valores históricos necesarios para interpretar correctamente los registros antiguos.
- **Criterios de Aceptación:**
  1. Los catálogos compartidos tienen una fuente autorizada y documentada.
  2. Dos módulos que consultan el mismo catálogo reciben definiciones compatibles.
  3. Una referencia inválida enviada manualmente al backend se rechaza aunque no aparezca en la interfaz.
  4. Un cambio de catálogo se refleja según una política de actualización comprobable.
  5. Una caché obsoleta no permite persistir silenciosamente referencias inválidas.
  6. Cambiar el nombre visible de una entidad no altera su identidad.
  7. Las configuraciones obligatorias ausentes producen errores identificables, no valores predeterminados peligrosos.
  8. Las diferencias legítimas entre configuraciones institucionales, académicas y técnicas se conservan.
- **Estado:** [X] Completada

### [X] [FASE2-T05] Unificar y validar el sistema de identificadores institucionales
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 4)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Almacenamiento de entidades, generación de documentos, registros académicos y servicios que relacionen datos institucionales.
- **Descripción del Alcance:**
  1. Inventariar los identificadores reales utilizados por cada entidad.
  2. Diferenciar la clave interna de la entidad, el número correlativo visible, el identificador externo y el código público de verificación.
  3. Definir qué identificadores son permanentes y cuáles pueden cambiar.
  4. Establecer reglas de unicidad, generación, validación y tratamiento de colisiones.
  5. Evitar que nombres, correos electrónicos, números de fila o posiciones en hojas de cálculo actúen como identidad permanente.
  6. Modelar correctamente las relaciones entre personas, cuentas de acceso, familias, matrículas, documentos y transacciones.
  7. Mantener referencias históricas cuando una entidad se desactive, se archive o se corrija.
  8. Definir un procedimiento seguro para detectar y resolver duplicados.
  9. Verificar las relaciones entre identificadores internos y CUV de documentos.
  10. Evitar exponer datos personales innecesarios mediante identificadores públicos.
- **Criterios de Aceptación:**
  1. Cada entidad crítica tiene una clave identificable y una regla de unicidad.
  2. Dos entidades diferentes pueden compartir un nombre sin confundirse.
  3. Cambiar el correo o el nombre no cambia la identidad interna.
  4. La repetición de una operación no genera una segunda entidad con la misma identidad lógica.
  5. Una referencia inexistente o incompatible se rechaza.
  6. Las relaciones entre personas, cuentas y documentos se mantienen al modificar datos descriptivos.
  7. La verificación de un CUV detecta documentos inexistentes o códigos alterados conforme al algoritmo real.
  8. Los procedimientos de corrección de duplicados preservan las relaciones y los historiales que deban conservarse.
- **Estado:** [X] Completada

### [X] [FASE2-T06] Corregir y formalizar la concurrencia y la consistencia entre servicios
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 5)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Servicios académico y contable, operaciones críticas de escritura, mecanismos de idempotencia y claves de las entidades.
- **Descripción del Alcance:**
  1. Inventariar las operaciones concurrentes y sus recursos compartidos.
  2. Determinar el ámbito real de cada bloqueo y los servicios que quedan fuera de él.
  3. Identificar las operaciones que necesitan exclusión mutua, control de versiones, validación de estado o deduplicación.
  4. Evitar que una bandera como "skipLock" permita omitir protecciones en rutas accesibles desde solicitudes externas.
  5. Definir una política de adquisición, tiempo de espera y liberación de bloqueos.
  6. Distinguir la protección de una sección crítica de una transacción que abarca varias escrituras.
  7. Definir cómo se detectan y recuperan operaciones parcialmente completadas.
  8. Resolver conflictos mediante una regla explícita, por ejemplo, rechazo por versión desactualizada o reintento controlado.
  9. Mantener la consistencia de identificadores y relaciones cuando dos procesos compiten por crear o actualizar el mismo registro.
- **Criterios de Aceptación:**
  1. Dos operaciones concurrentes que generan el mismo recurso lógico no crean duplicados.
  2. Los bloqueos se liberan tras éxito y error.
  3. Un tiempo de espera al adquirir un bloqueo genera un error controlado.
  4. La omisión de bloqueo no puede activarse arbitrariamente desde una solicitud pública.
  5. Los bloqueos de un servicio no se presentan como garantía de exclusión mutua en otro servicio independiente.
  6. Una interrupción entre escrituras relacionadas produce un estado detectable y un procedimiento de recuperación.
  7. Las pruebas concurrentes no muestran pérdidas de actualizaciones ni relaciones inválidas.
  8. Los procesos recuperados conservan la integridad de los registros existentes.
- **Estado:** [X] Completada

### [X] [FASE2-T07] Fortalecer el motor de eventos y la ejecución de procesos automáticos
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Servicio de usuarios, preferencias de notificaciones, servicios que producen eventos y mecanismos de registro.
- **Descripción del Alcance:**
  1. Inventariar los eventos que desencadenan acciones entre departamentos.
  2. Definir para cada evento su origen, destinatarios, datos necesarios, efectos secundarios y reglas de autorización.
  3. Establecer un identificador único del evento y una referencia a la operación que lo originó.
  4. Registrar estados como pendiente, procesado, fallido y pendiente de recuperación, según el mecanismo utilizado.
  5. Definir políticas de reintento, espera progresiva y límite de intentos.
  6. Evitar que la repetición de un evento duplique notificaciones, pagos, documentos u otras acciones.
  7. Definir qué procesos requieren orden de ejecución y cómo se manejan los eventos retrasados.
  8. Permitir detectar procesos atascados y fallos reiterados.
  9. Mantener la configuración de canales y preferencias de los destinatarios sin comprometer la entrega de acciones institucionales obligatorias.
  10. Separar el estado de la operación principal del estado de una notificación secundaria.
  11. Evitar ciclos de eventos y ejecuciones recursivas sin límite.
  12. Registrar los resultados y errores sin almacenar información sensible innecesaria.
- **Criterios de Aceptación:**
  1. Un evento válido provoca el resultado esperado en su destinatario.
  2. Un evento repetido no duplica efectos secundarios.
  3. Un fallo del destinatario queda registrado y puede identificarse posteriormente.
  4. Un proceso recuperado no repite una acción que ya se completó.
  5. Los eventos inválidos o no autorizados no ejecutan acciones protegidas.
  6. Es posible distinguir un evento pendiente de uno procesado y de uno fallido.
  7. La indisponibilidad de un canal de notificación no modifica incorrectamente el estado de la operación institucional principal.
  8. Los procesos automáticos no generan ciclos ilimitados.
  9. Las alertas de riesgo académico, inasistencia y mora conservan sus reglas de negocio, y sus umbrales pueden verificarse con casos de prueba.
  10. Los fallos reiterados pueden detectarse sin depender de inspecciones manuales del código.
- **Estado:** [X] Completada

### [X] [FASE2-T08] Implementar trazabilidad y correlación de operaciones entre servicios
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 6 & 7)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `js/api.js`

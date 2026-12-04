  - [ ] La comparación entre diferentes cohortes utiliza períodos y métricas equivalentes.
  - [ ] Los resultados analíticos históricos permanecen estables ante cambios en la configuración académica actual.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15119-15175; clave TASK-417; asignación única: Docente -->

---

<!-- ID: TASK-417 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-417] [P2] [SACE - Fortalecimiento de la Generación y Validación de Archivos SACE Oficiales]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - Hojas `PlantillasSACEVerificadas`, `CalificacionesEstudiantes`
- **Estado de Partida:** Completa y verificada; optimización y ampliación controlada.
- **Dependencias Expuestas:** F25-003, F25-004 y F25-017.
- **Capacidades Relacionadas:** F25-008, F25-017.
- **Problema que Resuelve:**
  La generación de archivos SACE ya valida columnas obligatorias, conserva estados no evaluables y aplica la regla de recuperación identificada en la auditoría. No corresponde reconstruir estas capacidades. La mejora consiste en ampliar la administración de plantillas, la validación de datos y la trazabilidad de los archivos generados, evitando que la compatibilidad dependa de una única estructura fija.
- **Requisitos Funcionales:**
  1. Administración ampliada de plantillas SACE:
     - Mantener plantillas independientes por procedimiento oficial (Matrícula inicial, Calificaciones parciales, Cuadro final de rendimiento).
     - Identificar la versión oficial de cada plantilla.
     - Registrar procedencia institucional y fecha de verificación.
     - Identificar campos obligatorios y opcionales.
     - Identificar tipos de datos y valores admitidos por la Secretaría de Educación de Honduras.
     - Detectar cambios de estructura oficial.
     - Permitir desactivar plantillas obsoletas conservando versiones históricas.
  2. Validación académica estricta:
     - Conservar las reglas existentes verificadas: identificación del estudiante (DNI/código SACE), nombre del alumno, calificación ordinaria, calificación de recuperación, estados no evaluables (`Pendiente`, `Exento`, `Ausente`) y cálculo de nota final (`Math.max(ordinaria, recuperacion)`).
     - No convertir automáticamente valores como `Pendiente`, `Exento` o `Ausente` en cero (0).
     - La regla de cálculo de recuperación no debe modificarse sin verificar que corresponde al procedimiento oficial y a la plantilla vigente.
  3. Validaciones adicionales previas a la generación:
     - Identificar estudiantes matriculados sin correspondencia en el cuadro SACE.
     - Detectar identificadores repetidos en el grupo evaluado.
     - Detectar calificaciones fuera de rango (menores a 0 o mayores a 100).
     - Comprobar campos obligatorios completos.
     - Validar que el período académico coincida con el ciclo evaluado.
     - Identificar asignaturas o secciones incompatibles.
     - Advertir sobre registros incompletos mostrando lista de errores antes de generar el archivo final.
  4. Evidencia y trazabilidad de generación:
     - Relacionar cada archivo con plantilla y versión, período académico, asignatura, sección, docente responsable, fecha y hora de generación, datos incluidos y resultado de validación.
- **Cambios Necesarios:**
  1. Ampliar la administración de plantillas verificadas en `PlantillasSACEVerificadas`.
  2. Relacionar plantillas con procedimientos específicos de Secretaría de Educación.
  3. Integrar validaciones de integridad académica en `fillAndExportSACETemplate`.
  4. Incorporar control de estudiantes duplicados y notas fuera de rango.
  5. Incorporar información de procedencia y versión al historial de descargas.
  6. Mantener el formato de salida requerido por cada plantilla oficial.
  7. Evitar modificar las reglas académicas ya verificadas sin necesidad demostrada.
- **Comportamiento Esperado:**
  El personal docente y de secretaría podrá generar cuadros SACE oficiales con validación previa exhaustiva, garantizando que el archivo cumpla las normativas de la Secretaría de Educación sin alterar calificaciones de los estudiantes.
- **Criterios de Aceptación:**
  - [ ] Generar un archivo utilizando la plantilla actualmente verificada y comprobar que se conserva su estructura oficial.
  - [ ] Verificar que los estados no evaluables (`Pendiente`, `Exento`, `Ausente`) permanecen intactos sin transformarse en cero.
  - [ ] Probar calificaciones ordinarias y de recuperación verificando el cálculo de nota final SACE.
  - [ ] Probar valores fuera de rango (< 0 o > 100) y comprobar que son bloqueados con advertencia clara.
  - [ ] Probar estudiantes duplicados en la lista y verificar detección.
  - [ ] Probar estudiantes sin identificación válida y comprobar reporte de inconsistencia.
  - [ ] Comprobar que una plantilla obsoleta genera una advertencia o bloqueo según su nivel de incompatibilidad.
  - [ ] Verificar que el archivo generado queda vinculado a su plantilla, versión y responsable en auditoría.
  - [ ] Comprobar que las 53 pruebas de la suite académica existente continúan aprobadas al 100%.
  - [ ] Verificar que no se presenta el archivo como aceptado por SACE si no se ha realizado una validación oficial de carga.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15400-15462; clave TASK-424; asignación única: Docente -->

---

<!-- ID: TASK-424 | Fuentes: Pendientes.md ; pendientes/Docente/Pendientes.md -->
### [ ] [TASK-424] [P2] [Continuidad Offline - Continuidad Operativa Fuera de Línea y Sincronización Diferida Académica]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Componentes Afectados:**
  - `js/api.js`
  - `js/teacher.js`
  - `backend/academic-service/Code.gs`
  - Hojas `RegistrosAsistencia`, `CalificacionesEstudiantes`
  - Almacenamiento local del navegador (`localStorage` / `IndexedDB`)
- **Subcapacidades Relacionadas:** F27-008, F27-006.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Idempotencia (`getIdempotencyPayloadSignature`), sincronización, validación académica y almacenamiento local.
- **Problema Detectado:**
  La plataforma dispone de fallback local en delegaciones interservicios, pero no cuenta con una estrategia estandarizada de funcionamiento fuera de línea para la captura de información académica crítica en el aula. La pérdida de conectividad durante la jornada de clases impide a los docentes registrar asistencias o capturar borradores de calificaciones, aun cuando los datos podrían guardarse localmente y sincronizarse de forma diferida al restablecerse la red.
- **Requisitos Funcionales:**
  1. Operaciones académicas habilitadas fuera de línea:
     - Asistencia: consultar listas descargadas, registrar presentes, ausencias, tardanzas, justificaciones y observaciones permitidas.
     - Calificaciones: consultar nóminas y asignaturas descargadas, capturar calificaciones como borradores locales (`esBorrador: true`) y editar notas locales no sincronizadas.
     - Bloquear operaciones que exijan validación en vivo del servidor (ej. cierre oficial de actas, promociones).
  2. Preparación y descarga de datos locales con conexión activa:
     - Descargar listas de estudiantes, asignaturas autorizadas, horarios y reglas de evaluación para la sesión de trabajo.
  3. Almacenamiento local persistente y seguro:
     - Guardar en almacenamiento estructurado del navegador (`IndexedDB` / `localStorage` cifrado) con metadatos: `operacionLocalId`, `userId`, tipo operación, timestamp de captura local, versión de datos y estado.
     - No depender de variables volátiles en memoria; resistir el cierre o recarga de la página.
  4. Estados de sincronización transparentes en UI:
     - `Guardado local`, `Pendiente de sincronización`, `En proceso`, `Sincronizado`, `Rechazado`, `En conflicto`.
     - Nunca presentar un dato guardado localmente como registrado oficialmente en el sistema hasta recibir confirmación del backend.
  5. Sincronización automática y manual:
     - Detección de recuperación de conectividad (`navigator.onLine` / eventos de red) y disparo de sincronización por lotes.
     - Botón de sincronización manual con indicador de cantidad de operaciones pendientes.
  6. Idempotencia y protección contra duplicados:
     - Cada operación local conserva su identificador único; reintentos no deben crear filas duplicadas en `RegistrosAsistencia` ni en calificaciones.
  7. Validación estricta en servidor antes de aplicar:
     - Validar permisos docentes, correspondencia de grado/sección, estados de períodos (rechazar si el período se cerró mientras estaba desconectado) y rangos numéricos.
     - Conservar por separado la fecha real de captura en aula y la fecha de recepción en servidor.
  8. Detección y resolución de conflictos:
     - Detectar colisiones si otro usuario o proceso modificó la calificación en el servidor durante la desconexión.
     - No aplicar política ciega de "el último gana"; presentar diferencias y solicitar confirmación al docente autorizado.
  9. Aislamiento y seguridad local:
     - Limpiar datos locales al cerrar sesión formal para evitar que otro usuario del mismo dispositivo acceda a información de alumnos ajenos.
- **Cambios Necesarios:**
  - Implementar módulo `OfflineSyncManager` en `js/api.js`.
  - Adaptar formularios de asistencia en `js/teacher.js` para operar en modo offline-first con indicador visual de conectividad.
  - Implementar endpoint en backend `syncOfflineAttendanceAndGrades` con validaciones de período y candados atómicos.
  - Registrar eventos de sincronización diferida en auditoría.
- **Comportamiento Esperado:**
  Un docente puede preparar sus listas y capturar asistencias o borradores de calificaciones sin conexión a internet. Al restablecerse la red, la plataforma sincroniza las operaciones válidas, detecta conflictos y actualiza los registros oficiales sin duplicaciones.
- **Criterios de Aceptación:**
  - [ ] El docente puede consultar listas de alumnos previamente descargadas estando sin conexión a internet.
  - [ ] Es posible registrar asistencias completas de un grupo en modo fuera de línea.
  - [ ] Es posible capturar calificaciones parciales como borradores locales en modo fuera de línea.
  - [ ] Las operaciones pendientes se conservan íntegras tras cerrar y volver a abrir el navegador.
  - [ ] La interfaz gráfica distingue claramente entre datos guardados localmente y registros confirmados oficialmente por el servidor.
  - [ ] Al detectar conexión, el sistema inicia automáticamente la sincronización de tareas pendientes.
  - [ ] La interfaz proporciona un botón funcional para sincronización manual inmediata.
  - [ ] Una operación sincronizada no se duplica en la base de datos ante reintentos de red.
  - [ ] El servidor valida rigurosamente los permisos docentes y períodos académicos antes de persistir.
  - [ ] Una operación capturada para un período que fue cerrado durante la desconexión es rechazada con aviso claro.
  - [ ] Las modificaciones concurrentes entre local y servidor se detectan y presentan como conflicto para revisión.
  - [ ] Se conservan en auditoría la fecha/hora original de captura en el aula y la fecha de sincronización en el servidor.
  - [ ] Una sincronización interrumpida a la mitad puede reanudarse sin pérdida ni duplicación de registros.
  - [ ] Cerrar sesión limpia de forma segura el almacenamiento local para prevenir exposición de datos a terceros.
- **Estado:** [ ] Pendiente


---

<!-- ID: TASK-685 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-685] Proteger las consultas de evaluaciones por estudiante
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-356, ALTO/P1.
- **Objetivo:** impedir lecturas anónimas o IDOR de exámenes, entregas, calificaciones y comentarios.
- **Archivos:** backend/exam-service/Code.gs, js/student.js, js/teacher.js.
- **Acción:** retirar getStudentExams/getAllExams de PUBLIC_ACTIONS salvo DTO público mínimo; exigir token vigente; derivar estudiante desde claims; verificar relación tutor/estudiante y asignación docente; no aceptar userId arbitrario.
- **Criterios:** sin token se rechaza; cambiar userId no permite consultar otro expediente; tutores y docentes solo acceden a relaciones/ámbitos vigentes; pruebas negativas y positivas por rol.
- **Estado:** Pendiente.

---

<!-- ID: TASK-689 | Fuentes: AUDITORIA_TASK-638_C1.293.md -->
### [ ] [TASK-689] Estabilizar identificadores y disponibilidad de bancos QuizPro
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo:** AUD-NG-360, MEDIO/P2.
- **Objetivo:** conservar la identidad de cada pregunta y evitar niveles habilitados sin contenido.
- **Archivos:** js/config.js, js/quizpro.js, js/Banco_Preguntas/.
- **Acción:** asignar IDs estables y únicos a 791 preguntas; eliminar fallback aleatorio para datos persistidos; completar o deshabilitar explícitamente siete bancos vacíos; validar esquema antes de publicar.
- **Criterios:** el ID se conserva entre cargas; seen_questions/refuerzo y analítica usan IDs estables; combinaciones habilitadas contienen preguntas válidas; un banco vacío no genera recarga en bucle.
- **Estado:** Pendiente.

  8. Permitir que una secretaria autorizada realice cobros en efectivo y emita facturas sin tener que crear una segunda cuenta de usuario.
  9. Registrar cada operación con el usuario y el contexto de autorización correspondiente, sin asumir que todas las operaciones realizadas por una misma persona pertenecen a su rol principal.
  10. Permitir incorporar nuevas subáreas mediante configuración, sin reconstruir el microservicio.

  Estructura inicial de Google Drive:
  - `Administracion_Financiera/`
    - `Contabilidad/`
      - `Facturacion/`
      - `Cuentas_por_Cobrar/`
      - `Cuentas_por_Pagar/`
      - `Recibos/`
      - `Inventarios/`
      - `Bancos_y_Conciliaciones/`
      - `Reportes/`
      - `Otros_Modulos/`
    - `Recursos_Humanos/`
      - `Expedientes_Laborales/`
      - `Planillas/`
      - `Acciones_de_Personal/`
      - `Contratos/`
      - `Permisos_y_Ausencias/`
      - `Evaluaciones/`
      - `Otros_Modulos/`

  La estructura deberá generarse automáticamente al inicializar el servicio. Las nuevas subáreas se incorporarán mediante configuración, sin duplicar carpetas existentes ni reconstruir las que ya contienen documentos.
- **Criterios de Aceptación:**
  - CA-053: Dirección y Secretaría operan mediante el microservicio compartido, con permisos diferenciados y sin duplicación de entidades.
  - CA-054: Los módulos financieros y administrativos funcionan dentro del microservicio compartido con separación interna de responsabilidades.
  - CA-055: La estructura de carpetas se crea sin duplicar carpetas existentes.
  - CA-056: Cada documento queda asociado con su área y subárea.
  - CA-057: Un usuario sin autorización no puede consultar ni modificar información restringida.
  - CA-058: Facturas, cobros y recibos mantienen referencias consistentes.
  - CA-059: Las nuevas subáreas pueden incorporarse mediante configuración.
  - CA-060: La indisponibilidad de un módulo no bloquea las operaciones independientes de los demás.
  - CA-148: Un usuario con varios roles puede ejecutar operaciones autorizadas en distintas áreas desde una sola identidad institucional.
  - CA-149: Los permisos de una subárea no se extienden automáticamente a las demás.
  - CA-150: Los documentos y las transacciones conservan su trazabilidad al ser utilizados por usuarios con distintas responsabilidades.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-031] Crear una plantilla de microservicio académico reutilizable para múltiples áreas
- **Origen del Hallazgo:** F6-009 / Modularización y reutilización de código
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Modularización y reutilización)
- **Archivos Involucrados:** Servicio de tareas y exámenes, dashboards de docentes y estudiantes, configuración académica, asignación de asignaturas, gestión de usuarios y despliegues académicos.
- **Descripción del Alcance:**
  Permitir que cada área académica disponga de un microservicio independiente utilizando una misma plantilla de código, sin mantener copias adaptadas manualmente para cada área. Los nombres de las áreas, asignaturas, grados, secciones, períodos y docentes deben ser configurables.

  A. Plantilla académica genérica:
  La plantilla debe contemplar las funciones existentes y previstas de: gestión de grados y secciones, gestión de asignaturas, asignación de asignaturas a grados y secciones, matrículas y relaciones académicas de estudiantes, asignación de docentes a asignaturas, grados, secciones y períodos, gestión de tareas, exámenes y evaluaciones, publicación, edición y consulta de actividades, fechas de apertura y cierre, estados de publicación, entrega y calificación, entregas de estudiantes y archivos adjuntos cuando corresponda, calificaciones, observaciones y retroalimentación, consultas de docentes sobre sus asignaciones autorizadas, consultas de estudiantes sobre las asignaturas en las que están matriculados, validaciones de integridad y relaciones entre entidades, registros de operaciones y diagnóstico, comunicación con los servicios de usuarios, matrículas, expedientes y demás dependencias institucionales necesarias.

  B. Áreas académicas iniciales:
  Configurar, como mínimo, estas 7 áreas y asignaturas iniciales:
  - Área 1. Comunicaciones: Español, Ortografía, Caligrafía, Literatura.
  - Área 2. Inglés: Spelling, Writing, Literature, Grammar, Otras asignaturas de inglés.
  - Área 3. Ciencias Sociales: Historia de Honduras, Estudios Sociales, Sociología, Educación Cívica, Otras asignaturas relacionadas.
  - Área 4. Ciencias: Química, Biología, Ciencias Naturales, Otras asignaturas científicas.
  - Área 5. Matemáticas: Matemáticas, Geometría, Física, Otras asignaturas relacionadas.
  - Área 6. Informática: Computación, Informática I, Informática Aplicada, Análisis y Diseño, Otras asignaturas de informática.
  - Área 7. Contaduría y Finanzas: Economía, Contabilidad, Otras asignaturas relacionadas.
  No incorporar mediante condiciones `if`, `switch` ni nombres fijos dentro de la lógica de negocio.

  C. Modelo de relaciones académicas:
  - Una institución puede tener varios grados.
  - Un grado puede tener varias secciones.
  - Un grado o sección puede tener varias asignaturas.
  - Una asignatura puede impartirse en distintos grados o secciones.
  - Una asignatura puede tener docentes diferentes según el grado, sección o período.
  - Un estudiante puede estar inscrito en varias asignaturas mediante sus relaciones de matrícula.
  - Un docente puede impartir varias asignaturas y atender diferentes secciones.
  - Cada tarea o examen pertenece a una asignatura y a una asignación académica específica.
  - Cada entrega, calificación y retroalimentación queda vinculada al estudiante y actividad correctos.
  - Los cambios de grado, sección, docente o período no alteran retroactivamente las calificaciones históricas ni reasignan actividades antiguas a personas incorrectas.
  Las relaciones deben utilizar identificadores únicos e inmutables.

  D. Coordinación académica configurable:
  Permitir crear y administrar áreas de coordinación que agrupen asignaturas, docentes y responsabilidades de supervisión (ID único, nombre, descripción, estado activo/inactivo, grados/secciones/períodos aplicables, asignaturas asociadas, coordinadores, docentes supervisados, alcance de supervisión, permisos de consulta/supervisión, reportes, historial de asignaciones).

  E. Independencia de cada instancia:
  Cada instancia dispone de proyecto y despliegue de Apps Script, Spreadsheet y datos propios, configuración independiente, registros propios, permisos y límites específicos, versión identificable y carpetas de Drive propias.
- **Criterios de Aceptación:**
  - CA-061: La plantilla no contiene nombres fijos de áreas, grados, asignaturas, docentes o secciones en la lógica funcional.
  - CA-062: Se puede crear una asignatura sin modificar el código.
  - CA-063: Se pueden crear grados, secciones y asignaciones docentes sin modificar el código.
  - CA-064: Cada instancia gestiona tareas y exámenes mediante su configuración y sus propios datos.
  - CA-065: Los estudiantes solo consultan sus asignaturas, actividades, entregas y calificaciones autorizadas.
  - CA-066: Los docentes solo administran las asignaciones y grupos autorizados.
  - CA-067: Los datos de una instancia no se mezclan con los de otra.
  - CA-068: Se conservan las relaciones entre tareas, exámenes, entregas, estudiantes, docentes y asignaturas.
  - CA-069: Los cambios de configuración no modifican automáticamente los registros históricos.
  - CA-070: Las funciones existentes de tareas y exámenes continúan operativas.
  - CA-151: Las coordinaciones se pueden configurar sin modificar el código.
  - CA-152: Una coordinación puede relacionar asignaturas, docentes, grados, secciones y períodos según su alcance autorizado.
  - CA-153: Un coordinador puede tener otros roles institucionales sin duplicar su cuenta ni ampliar automáticamente sus permisos.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-032] Implementar el despliegue configurable de nuevos microservicios académicos
- **Origen del Hallazgo:** F6-010 / Automatización de despliegues
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Automatización de despliegues)
- **Archivos Involucrados:** Dashboard del desarrollador, plantilla académica, registro de servicios, configuración de Apps Script, almacenamiento y sistema de permisos.
- **Descripción del Alcance:**
  1. Incorporar en el dashboard del desarrollador una sección para administrar instancias académicas.
  2. Permitir registrar una instancia mediante un formulario (ID interno, nombre del área, descripción, plantilla y versión de código, proyecto/cuenta Apps Script destino, Spreadsheet asignado, carpetas Drive, permisos, asignaturas/grados/secciones iniciales, coordinaciones iniciales, estado de despliegue, responsable).
  3. Permitir agregar o modificar asignaturas, grados, secciones, docentes y coordinaciones desde la plataforma sin desplegar nueva versión cuando los cambios sean puramente configurativos.
  4. Flujo de inicialización idempotente: valida configuración, comprueba inexistencia previa, prepara recursos, crea estructuras/carpetas que falten, registra IDs, despliega/registra versión, ejecuta pruebas de conectividad y registra resultado.
  5. Control de estados explícitos: `Borrador`, `Pendiente de configuración`, `Preparando recursos`, `Desplegando`, `Validando`, `Activo`, `Con errores`, `Suspendido`, `Retirado`.
  6. Si un paso falla, registra el error y permite reanudar el proceso sin duplicar estructuras.
  7. Si requiere autorización Google OAuth manual, indica el paso pendiente sin marcar erróneamente como exitoso.
  8. Permitir actualizar una instancia sin modificar otras.
  9. Historial de versiones de plantilla asociadas a cada instancia.
  10. Permitir intervenciones del propietario de la cuenta cuando Google requiera autorización sin guardar credenciales en el código.
  11. Auditar creación, actualización, suspensión y retirada de instancias (solicitante, fecha, resultado).
- **Criterios de Aceptación:**
  - CA-071: Se puede registrar una nueva área académica desde el dashboard.
  - CA-072: La creación no requiere editar nombres de áreas o asignaturas en el código.
  - CA-073: Cada instancia recibe y registra sus propios recursos.
  - CA-074: La inicialización es idempotente.
  - CA-075: Los fallos dejan un estado y diagnóstico verificables.
  - CA-076: Una instancia incompleta no aparece como activa.
  - CA-077: Los cambios exclusivamente configurativos no requieren un nuevo despliegue.
  - CA-078: Las actualizaciones de plantilla no modifican automáticamente todas las instancias.
  - CA-079: Se registra quién solicitó una operación, cuándo se ejecutó y cuál fue el resultado.
  - CA-154: La creación de una instancia permite definir sus coordinaciones y asignaciones iniciales sin modificar la plantilla.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-033] Crear el microservicio central del desarrollador y el registro de servicios
- **Origen del Hallazgo:** F6-011 / Administración y supervisión centralizada
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Plano de control central)
- **Archivos Involucrados:** Microservicio del desarrollador, dashboard del desarrollador, registro central y todos los servicios registrados.
- **Descripción del Alcance:**
  A. Registro central de servicios:
  Mantener un registro con ID único, nombre, tipo, área, estado administrativo, último estado operativo, proyecto y despliegue asociado, versión de código y esquema, fecha de creación/actualización, último contacto, URL/referencia de conexión, recursos asociados, operaciones, roles/permisos, dependencias, responsable, configuración, último diagnóstico y último error.

  B. Contrato común de comunicación:
  Contrato común con `correlationId`, registro de origen/destino/operación/hora/resultado, diferenciación de errores, timeouts, prevención de reintentos ilimitados, separación de operaciones administrativas e imposición de catálogo de comandos autorizados.

  C. Administración de roles y responsabilidades:
  Administrar usuarios con múltiples roles simultáneos, asignaciones por área/subárea, permisos por servicio/módulo/operación, coordinadores vinculados, vigencia, activación/suspensión/revocación e historial de cambios. Validado en backend por cada servicio.

  D. Independencia del plano de control:
  El microservicio del desarrollador administra el registro y supervisa despliegues. Si queda fuera de línea, los servicios operativos independientes continúan operando.
- **Criterios de Aceptación:**
  - CA-080: El dashboard presenta los servicios registrados y sus configuraciones.
  - CA-081: Cada servicio se identifica mediante un identificador estable.
  - CA-082: Se diferencia el estado administrativo del último estado operativo.
  - CA-083: Se identifica cuándo un estado está desactualizado.
  - CA-084: Las solicitudes de diagnóstico incluyen identificador de correlación y resultado.
  - CA-085: Se diferencian los errores de ejecución de los errores de comunicación.
  - CA-086: La indisponibilidad del servicio central no detiene automáticamente las operaciones independientes.
  - CA-087: No se permite ejecutar código arbitrario mediante comandos administrativos.
  - CA-155: El registro permite administrar usuarios con múltiples roles y responsabilidades sin duplicar sus identidades.
  - CA-156: Los roles pueden relacionarse con áreas, subáreas, coordinaciones y servicios.
  - CA-157: Los cambios de asignaciones y permisos quedan auditados y se aplican mediante validaciones del servidor.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-034] Implementar módulos de salud, diagnóstico, tráfico y errores en cada microservicio
- **Origen del Hallazgo:** F6-012 / Observabilidad y mantenimiento preventivo
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Observabilidad y diagnóstico)
- **Archivos Involucrados:** Todos los microservicios y dashboard del desarrollador.
- **Descripción del Alcance:**
  A. Estado del servicio:
  Operaciones de diagnóstico en cada servicio que comprueben disponibilidad del endpoint, integridad de configuración, acceso a Sheets y Drive, dependencias, correspondencia de versión, errores recientes, última comprobación y operaciones pendientes.

  B. Diagnóstico funcional:
  Pruebas de lectura y pruebas controladas de escritura sin alterar datos reales, comprobación de integridad y contratos API sin revelar PII o credenciales.

  C. Métricas de tráfico y rendimiento:
  Registro de solicitudes totales, éxitos/fallos, latencia ms, errores por categoría, reintentos y consumo de ejecuciones GAS con fecha de actualización.

  D. Registro de errores:
  Enriquecimiento de errores con `eventId`, servicio, módulo, operación, timestamp, severidad, `correlationId`, versión, resultado y estado de resolución. Sanitización obligatoria.

  E. Dashboard de supervisión:
  Consulta general, filtros multi-servicio, historial de disponibilidad, diagnóstico en vivo y mapa de dependencias afectadas.
- **Criterios de Aceptación:**
  - CA-088: Todos los microservicios implementan el contrato común de diagnóstico.
  - CA-089: El desarrollador consulta el estado desde el dashboard.
  - CA-090: El diagnóstico diferencia conectividad, acceso a datos, acceso a documentos y fallos funcionales.
  - CA-091: Los errores pueden filtrarse por servicio, módulo, fecha, severidad y categoría.
  - CA-092: Cada error relevante se relaciona con su operación y versión cuando esa información esté disponible.
  - CA-093: Las métricas incluyen fecha de actualización y no inventan valores.
  - CA-094: Los registros no exponen credenciales ni documentos completos.
  - CA-095: Un error de supervisión no altera los datos operativos ni bloquea las funciones principales.

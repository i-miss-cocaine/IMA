  8. Evitar que el microservicio del desarrollador deba ejecutar directamente todas las operaciones institucionales. Su responsabilidad principal será administrar el registro, coordinar tareas autorizadas y supervisar los despliegues y servicios.

  9. Permitir que las operaciones independientes de cada servicio continúen funcionando cuando otro servicio o el plano de control esté temporalmente indisponible, siempre que la operación no requiera una dependencia esencial.

  10. Evitar duplicar datos institucionales compartidos por el simple hecho de que dos servicios o roles necesiten consultarlos. Cuando varias áreas requieran la misma entidad, debe definirse qué servicio es responsable de su creación y actualización y cómo los demás la consultan.

  Auditoría obligatoria durante la reestructuración:
  - Identificar las funciones públicas, privadas y compartidas de cada servicio antes de migrarlas.
  - Inventariar las variables globales, constantes, identificadores de hojas, nombres de columnas, estructuras de respuesta y dependencias utilizadas por cada función.
  - Identificar las llamadas entre funciones, los puntos de entrada de Apps Script y las operaciones invocadas por los dashboards.
  - Documentar los endpoints actuales y los nuevos, incluyendo sus parámetros, respuestas, permisos, errores y consumidores.
  - Verificar que cada función trasladada tenga un destino operativo y que no queden llamadas apuntando a implementaciones eliminadas o desactualizadas.
  - Comprobar que los nombres de funciones, acciones, parámetros y campos de respuesta continúen siendo compatibles o cuenten con adaptadores de compatibilidad explícitos.
  - Verificar cada etapa antes de continuar con la siguiente migración.
  - Comparar los resultados de las funciones antes y después del cambio utilizando los mismos casos de prueba y datos controlados.
- **Criterios de Aceptación:**
  - CA-046: Cada microservicio tiene un identificador único, configuración independiente y despliegue identificable.
  - CA-047: Cada servicio dispone del almacenamiento correspondiente, respetando las excepciones autorizadas.
  - CA-048: Los dashboards consumen las funciones mediante una capa de comunicación común.
  - CA-049: Un servicio puede actualizarse sin modificar los demás cuando sus contratos de comunicación no cambian.
  - CA-050: La caída de un servicio no bloquea automáticamente las funciones independientes.
  - CA-051: Las funciones migradas producen resultados equivalentes y conservan sus controles de acceso.
  - CA-052: El registro central identifica qué servicio atiende cada función y dónde está desplegado.
  - CA-145: La auditoría identifica las funciones, variables, bloques de código, endpoints y dependencias que deben conservarse durante cada migración.
  - CA-146: No quedan funciones existentes desconectadas, referencias obsoletas ni llamadas a endpoints inexistentes después de una etapa de migración.
  - CA-147: Los dashboards conservan la comunicación con los servicios que necesitan, sin depender de implementaciones internas que hayan sido trasladadas.

---

<!-- ID: TAREA-F6-032 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-007.md ; completadas.md -->
### [ ] [TAREA-F6-032] Implementar el despliegue configurable de nuevos microservicios académicos
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-071 registro desde dashboard | No cumple | no existe formulario/handler frontend. |
| CA-072 configuración sin editar nombres en código | Parcial | se puede enviar academicLevels, pero hay defaults hardcodeados y catálogo de áreas estático. |
| CA-073 recursos propios por instancia | No cumple | Spreadsheet compartido, scriptId/driveFolderId opcionales, sin proyecto ni endpoint. |
| CA-074 inicialización idempotente | Parcial | actualiza fila y busca carpetas, pero no aprovisiona recursos ni protege concurrencia. |
| CA-075 fallos con estado/diagnóstico verificable | No cumple | PASS constante y sin estado de error. |
| CA-076 instancia incompleta no aparece activa | No cumple | siempre finalState Activo. |
| CA-077 cambios configurativos sin redespliegue | Parcial | niveles se escriben en hoja global; no se enlazan a instancia ni cubren materias/coordinaciones. |
| CA-078 actualización de plantilla no afecta otras | No cumple | no hay versionado ni política de actualización optativa. |
| CA-079 auditoría solicitante/fecha/resultado | Parcial | campos/log existen, pero actor no verificado y fila se sobrescribe. |
| CA-154 coordinaciones/asignaciones iniciales | No cumple | responsibilities sin uso; coordinationType/areaId solo se registran en log. |
- **Origen del Hallazgo:** F6-010 / Automatización de despliegues
- **Prioridad:** P1
- **Estado:** Pendiente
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

---

<!-- ID: TAREA-F6-033 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-008.md ; completadas.md -->
### [ ] [TAREA-F6-033] Crear el microservicio central del desarrollador y el registro de servicios
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-080 dashboard presenta servicios/configuración | No cumple | no existe UI del registro. |
| CA-081 identificador estable | Parcial | defaults tienen IDs estables; los nuevos dependen de serviceId del cliente y no tienen lock. |
| CA-082 estado administrativo/operativo separado | No cumple | una sola columna state. |
| CA-083 detectar estado obsoleto | No cumple | no existe lastContact/lastHealthCheck. |
| CA-084 correlationId y resultado | No cumple | envelope no integrado; auditoría devuelve lista vacía. |
| CA-085 diferenciar errores de ejecución/comunicación | Parcial | cliente diferencia algunos errores; backend no tiene taxonomía común. |
| CA-086 central offline no detiene servicios | Parcial | llamadas directas, pero no se ejecutó prueba de caída. |
| CA-087 prohibir código arbitrario | Cumple | allowlist cerrada y sin eval; handler no ejecuta operación real. |
| CA-155 múltiples roles/responsabilidades | No cumple | manageUserMultiRolePermissions solo devuelve payload. |
| CA-156 roles relacionados con áreas/servicios | No cumple | scopes no se conectan a permisos de cada servicio. |
| CA-157 cambios auditados y validados | Parcial | updateServiceStatus registra historial, pero updatedBy viene del payload y no hay historial de roles/permisos. |
- **Origen del Hallazgo:** F6-011 / Administración y supervisión centralizada
- **Prioridad:** P1
- **Estado:** Pendiente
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

---

<!-- ID: TAREA-F6-034 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-009.md ; completadas.md -->
### [ ] [TAREA-F6-034] Implementar módulos de salud, diagnóstico, tráfico y errores en cada microservicio
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-088 contrato común en todos los servicios | No cumple | endpoints ausentes y respuestas heterogéneas. |
| CA-089 consulta desde dashboard | Parcial | hay panel, pero solo cuatro servicios y métricas incompletas. |
| CA-090 diferencia conectividad/datos/documentos/lógica | Parcial | ACADEMIC comprueba Sheet/Drive root; varios checks son constantes. |
| CA-091 filtrar por servicio/módulo/fecha/severidad/categoría | No cumple | backend solo severity/fecha; UI manda DTO distinto. |
| CA-092 error ligado a operación/versión | Parcial | functionName/errorCode presentes en algunos logs; falta correlationId/version/resolución. |
| CA-093 métricas con actualización y sin valores inventados | No cumple | versiones fijas y capacityUsagePct=15.5. |
| CA-094 logs sin credenciales/documentos/PII | No cumple | sanitización limitada a claves de credenciales. |
| CA-095 diagnóstico no altera/bloquea operaciones | Parcial | checks mayormente de lectura, pero no se validó comportamiento bajo fallos y logs se escriben en la misma base. |
| CA-158 identifica endpoints/contratos/dependencias que bloquean operaciones | No cumple | no existe mapa ni verificación común de contratos/dependencias. |
- **Origen del Hallazgo:** F6-012 / Observabilidad y mantenimiento preventivo
- **Prioridad:** P1
- **Estado:** Pendiente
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
  - CA-158: El diagnóstico identifica endpoints faltantes, contratos incompatibles y dependencias que impiden completar operaciones.

---

<!-- ID: TAREA-F6-035 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F6-010.md ; completadas.md -->
### [ ] [TAREA-F6-035] Incorporar administración segura de logs y comandos operativos
| Criterio | Dictamen | Motivo |
|---|---|---|
| CA-096 consulta y filtra logs desde dashboard | Parcial | hay UI, pero no es multi-servicio y muestra datos simulados/filtros rotos. |
| CA-097 limpieza con autorización y confirmación | Parcial | verifica rol, pero no solicita confirmación explícita ni token. |
| CA-098 limpieza no elimina auditoría protegida | No cumple | purgeStructuredLogs borra todas las filas de LogsSistema. |

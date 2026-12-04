- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 13 (P2 · Información Institucional)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Informes ejecutivos y exportación de datos)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `dashboard-secretaria.html`
  - `js/secretary.js`
- **Dependencias Expuestas:** `getStudentEnrollments`, `getStudentDocuments`, `ExpedientesEstudiantes`, `Matriculas`
- **Descripción del Alcance:**
  Construir un catálogo de informes administrativos sobre el estado y trayectoria de los expedientes con exportación en CSV/Excel y trazabilidad de descargas.

  Requisitos Funcionales:
  1. Generar reportes de: estado de expedientes (activos, retirados, traslados, graduados), matrículas por año/grado/sección/jornada, reincorporaciones, documentos faltantes/vencidos, inconsistencias.
  2. Incluir filtros por rango de fechas, grado, sección y estado.
  3. Exportación a CSV/Excel con minimización de datos (solo campos necesarios).
  4. Registrar en la bitácora de auditoría toda exportación masiva que contenga PII.
  5. Restringir la generación de reportes según los permisos del rol del usuario.
  6. Marcar claramente informes incompletos por fallos parciales de consulta.
- **Criterios de Aceptación:**
  - CA-134: Los reportes filtrados contienen exclusivamente registros del periodo y criterios seleccionados.
  - CA-135: La exportación CSV coincide exactamente con la grilla de datos visualizada.
  - CA-136: La descarga de información sensible queda registrada en la bitácora de trazabilidad.
  - CA-137: Usuarios sin permisos no pueden ejecutar exportaciones masivas.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-027] Fortalecer la recuperación y verificación de copias de seguridad del expediente
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 14 (P2 · Recuperación ante Incidentes)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Copias de seguridad y recuperación)
- **Archivos Involucrados:**
  - `backend/academic-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** `createSystemBackup`, `verifyBackupIntegrity`, `restoreSystemBackup`, `reconcileRestoredDataIntegrity`
- **Descripción del Alcance:**
  Reforzar los procedimientos de restauración de respaldos, validando no solo la suma Checksum SHA-256 sino la integridad referencial completa de los expedientes y sus archivos en Drive.

  Requisitos Funcionales:
  1. Validar suma SHA-256 de la copia de seguridad antes de iniciar restauración.
  2. Verificar que el respaldo contenga las tablas esenciales (`ExpedientesEstudiantes`, `Matriculas`, `DocumentosEstudiante`, `MovimientosEstudiante`, `RelacionesFamiliares`).
  3. Escanear y reportar referencias a archivos de Drive inexistentes o inaccesibles.
  4. Ofrecer vista previa del impacto antes de confirmar la sobrescritura de datos.
  5. Exigir código de confirmación (`RESTORE-CONFIRMED`) y motivo documentado.
  6. Ejecutar reconciliación post-restauración y emitir informe de consistencia referencial.
- **Criterios de Aceptación:**
  - CA-138: Copias con Checksum alterado son rechazadas inmediatamente.
  - CA-139: Respaldos con referencias rotas emiten un reporte de advertencia detallado.
  - CA-140: La restauración exitosa conserva todas las relaciones históricas entre tablas.
  - CA-141: La operación queda registrada con autor, fecha, respaldo utilizado y resultado.
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-028] Mejorar la accesibilidad y la eficiencia de uso del expediente en dispositivos móviles
- **Origen del Hallazgo:** `AUDITORIA_FASE_6_EXPEDIENTE_CICLO_VIDA.md` / Tarea 16 (P3 · Experiencia de Usuario)
- **Prioridad:** P3
- **Severidad/Clasificación:** Bajo (UX, accesibilidad WCAG y rendimiento móvil)
- **Archivos Involucrados:**
  - `dashboard-secretaria.html`
  - `teacher-dashboard.html`
  - `student-dashboard.html`
  - `css/style.css`
  - `js/secretary.js`
  - `js/teacher.js`
- **Dependencias Expuestas:** `auditAndFixAccessibility`, `#modal-student-file`
- **Descripción del Alcance:**
  Optimizar la presentación del expediente digital en pantallas táctiles y dispositivos móviles, asegurando legibilidad, atajos por teclado y cumplimiento de pautas WCAG 2.2 AA.

  Requisitos Funcionales:
  1. Garantizar legibilidad de datos clave, estado y alertas en pantallas desde 320px de ancho.
  2. Evitar desbordamientos horizontales en tablas de expediente mediante tarjetas colapsables.
  3. Permitir navegación por pestañas y modales mediante teclado (`Tab`, `Esc`, `Enter`).
  4. Asegurar contraste de color suficiente y etiquetas `aria-*` en todos los controles interactivos.
  5. Preservar datos de formularios tras fallos de validación o pérdidas temporales de conexión.
  6. Proporcionar diálogos de confirmación claros para acciones críticas de expediente.
  7. Acompañar códigos de color con iconos y texto explicativo.
- **Criterios de Aceptación:**
  - CA-142: El expediente se consulta y opera completamente desde dispositivos móviles de 320px+.
  - CA-143: Los errores de formulario conservan la información previamente ingresada.
  - CA-144: Todos los controles del expediente responden a navegación por teclado con indicadores de foco visibles.
  - CA-145: Los estados visuales incluyen icono y texto descriptivo además del color.
- **Estado:** [X] Completado

---

===============================================================================
FASE 6. EXPEDIENTE INSTITUCIONAL Y CICLO DE VIDA DEL ESTUDIANTE
SEGUNDA PARTE: REESTRUCTURACIÓN ARQUITECTÓNICA, ESCALABILIDAD Y ADMINISTRACIÓN INTEGRAL DE MICROSERVICIOS
===============================================================================

### [X] [TAREA-F6-029] Reestructurar la arquitectura en microservicios independientes
- **Origen del Hallazgo:** F6-007 / Reestructuración arquitectónica
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Reestructuración arquitectónica)
- **Archivos Involucrados:** Todos los microservicios, `js/api.js`, `js/auth.js`, dashboards, registro central de servicios, autenticación, configuración y comunicaciones internas.
- **Descripción del Alcance:**
  Distribuir las responsabilidades del sistema entre microservicios independientes, reduciendo el acoplamiento entre áreas y permitiendo mantener, desplegar, supervisar y ampliar cada servicio sin reconstruir innecesariamente los demás.

  La reestructuración debe conservar todas las funcionalidades, variables, contratos, permisos, relaciones y flujos de trabajo existentes. No se debe considerar una migración válida si el código se ha separado, pero alguna función ha quedado desconectada, inaccesible o incompatible con los dashboards y servicios que la utilizan.

  Requisitos de implementación:
  1. Establecer una arquitectura en la que cada microservicio disponga de:
     - Proyecto y despliegue de Google Apps Script propios.
     - Configuración de ejecución independiente.
     - Identificador único e inmutable del servicio.
     - URL o punto de acceso registrado.
     - Spreadsheet propio, salvo las excepciones autorizadas para servicios agrupados.
     - Carpetas de Google Drive organizadas según sus responsabilidades.
     - Módulos de validación, autorización, diagnóstico y registro de errores.
     - Estrategia de respaldo y recuperación.
     - Versión identificable del código y del esquema de datos.
     - Contratos de comunicación autenticados con los demás componentes.

  2. Separar las funciones por responsabilidades funcionales, manteniendo las relaciones entre expedientes, usuarios, matrículas, documentos, asignaturas, evaluaciones, contabilidad, cobros y demás módulos existentes.

  3. Implementar una capa común de comunicación en `js/api.js` para que los dashboards consuman las operaciones de los servicios sin dispersar sus URLs por archivos, funciones y componentes.

  4. Centralizar el descubrimiento de servicios mediante un registro de configuración que identifique:
     - Servicio y área responsable.
     - Funciones y operaciones disponibles.
     - Endpoint de cada servicio.
     - Versión desplegada y contratos compatibles.
     - Recursos de almacenamiento asociados.
     - Permisos y roles autorizados.
     - Dependencias funcionales.
     - Estado administrativo y operativo.
     - Responsable de configuración y mantenimiento.

  5. Separar el código fuente de las configuraciones de cada despliegue. Las URLs, identificadores de hojas de cálculo, carpetas, permisos, parámetros y demás variables de entorno deben poder modificarse mediante configuración cuando corresponda, sin alterar la lógica funcional.

  6. Definir contratos de entrada y salida para las operaciones expuestas por cada servicio, incluyendo parámetros obligatorios, formatos de respuesta, errores, permisos requeridos y condiciones de ejecución.

  7. Mantener compatibilidad con las funciones existentes de expedientes, usuarios, documentos, movimientos académicos, contabilidad, autenticación, tareas, exámenes y demás módulos implementados.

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
- **Estado:** [X] Completado

---

### [X] [TAREA-F6-030] Crear los microservicios administrativos y financieros con separación por responsabilidades
- **Origen del Hallazgo:** F6-008 / Reestructuración de servicios
- **Prioridad:** P1
- **Estado:** [X] Completado
- **Severidad/Clasificación:** Alta (Reestructuración de servicios)
- **Archivos Involucrados:** Dirección, Secretaría, Contabilidad, Cobros, Facturación, Recibos, Inventarios, Recursos Humanos, Planillas y módulos administrativos relacionados.
- **Descripción del Alcance:**
  A. Microservicio compartido de Dirección y Secretaría:
  Dirección y Secretaría podrán compartir un mismo microservicio y spreadsheet cuando las operaciones y los datos institucionales sean comunes, sin que esto implique conceder a ambos roles los mismos permisos.

  Requisitos funcionales:
  - Mantener un microservicio compartido para las funciones de Dirección y Secretaría.
  - Permitir que ambos roles utilicen el mismo spreadsheet cuando corresponda.
  - Crear carpetas de Drive separadas para Dirección y Secretaría.
  - Crear carpetas compartidas únicamente para documentos que deban ser accesibles a ambos roles.
  - Aplicar permisos por usuario, rol, área, módulo y operación.
  - Mantener las funciones institucionales de gestión de estudiantes, expedientes, matrículas, traslados, retiros, reingresos, graduaciones y demás procesos administrativos.
  - Evitar duplicar estudiantes, expedientes o matrículas por el hecho de que diferentes usuarios consulten o actualicen los mismos datos.
  - Permitir que una persona autorizada desempeñe simultáneamente funciones de Secretaría, Dirección u otras áreas, sin duplicar su identidad institucional.
  - Permitir que las operaciones autorizadas de Secretaría se extiendan a otras áreas, como Cobros o Facturación, cuando el usuario tenga asignadas las responsabilidades correspondientes.
  - Mantener registros de auditoría que permitan identificar al usuario, el rol o contexto operativo utilizado y la operación ejecutada.

  B. Microservicio financiero-administrativo:
  Contabilidad, Cobros, Facturación, Recibos, Inventarios, Recursos Humanos y Planillas podrán compartir un mismo microservicio, con módulos internos independientes y permisos específicos.

  Requisitos funcionales:
  1. Crear un microservicio financiero-administrativo que pueda gestionar: Contabilidad, Cobros y cuentas por cobrar, Facturación, Recibos, Cuentas por pagar, Inventarios, Bancos y conciliaciones, Recursos Humanos, Planillas y nómina, Acciones de personal, Contratos, permisos, ausencias y evaluaciones laborales, y Nuevas subáreas que se incorporen posteriormente.
  2. Organizar los módulos mediante componentes independientes, cada uno con sus operaciones, validaciones, permisos y registros.
  3. Permitir el intercambio de información cuando exista una relación funcional legítima. Por ejemplo, un cobro debe poder asociarse con su factura y recibo sin generar copias independientes e inconsistentes de la misma transacción.
  4. Mantener controles de acceso específicos por rol, área, módulo y operación. Tener acceso al microservicio no debe conceder automáticamente acceso a toda la información financiera o laboral.
  5. Separar los documentos de Recursos Humanos de los documentos contables y financieros.
  6. Evitar que los documentos laborales, las planillas y los datos financieros queden expuestos mediante carpetas raíz o permisos excesivamente amplios.
  7. Permitir que un usuario tenga responsabilidades en varias subáreas. Por ejemplo, una persona puede ser docente, contador y encargado de cafetería, con permisos diferenciados para cada función.

  1. Mantener una jerarquía clara entre acciones principales y secundarias.
  2. Unificar los estilos de controles equivalentes.
  3. Normalizar los estados de éxito, error, advertencia, carga y ausencia de datos.
- **Criterios de Aceptación:**
  - Los botones equivalentes mantienen una jerarquía y apariencia coherentes.
  - Los estados equivalentes se representan de manera consistente.
- **Estado:** Pendiente

---

<!-- ID: T-UX-27 | Fuentes: completadas.md -->
### [ ] [T-UX-27] Optimizar el rendimiento percibido y la respuesta de las interfaces
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 27)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `js/api.js`
- **Dependencias Expuestas:** Paneles, omnibox, tablas, filtros, modales, servicios de datos y estados de carga.
- **Descripción del Alcance:**
  1. Medir los tiempos de las operaciones más frecuentes.
  2. Mostrar estados de carga comprensibles.
  3. Evitar solicitudes repetidas que no aporten información.
- **Criterios de Aceptación:**
  - Las acciones frecuentes responden con fluidez bajo condiciones de uso representativas.
- **Estado:** Pendiente

- # REGISTRO OFICIAL DE TAREAS COMPLETADAS — FASE 4
**Plataforma Integral de Gestión Educativa — New Generation Christian Academy**

---

<!-- ID: TAREA-01 | Fuentes: completadas.md -->
### [ ] [TAREA-01] Validar y reforzar la seguridad de los servicios y la separación de permisos
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección C & I)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/task-service/Code.gs`, `backend/exam-service/Code.gs`, `js/auth.js`, `js/api.js`
- **Dependencias Expuestas:** Sistema de identidad, sesiones, RBAC, configuración de despliegues y todos los servicios que exponen datos privados.
- **Descripción del Alcance:**
  1. Verificar cómo se autentican las peticiones a los cinco servicios existentes y cómo se obtiene la identidad del usuario.
  2. No confiar en identificadores, roles, permisos o departamentos enviados directamente por el navegador. El servidor debe obtenerlos de una sesión o credencial verificable y validar su vigencia.
  3. Aplicar autorización en el servidor para cada operación, incluyendo lecturas, escrituras, descargas, modificaciones, eliminaciones, exportaciones y operaciones administrativas.
  4. Implementar una matriz de permisos que contemple, como mínimo, Administrador, Director, Secretaría, Recursos Humanos, Contabilidad, Docente, Estudiante y Responsable o Padre de familia, además de los roles adicionales existentes.
  5. Separar los permisos de acceso a la aplicación de los permisos de acceso a archivos, hojas de cálculo y otros recursos de Google.
  6. Proteger las operaciones que utilicen la identidad del desplegador, ya que podrían disponer de acceso a recursos que el usuario final no tiene autorizados.
  7. Verificar los controles de origen de las peticiones, protección contra solicitudes falsificadas, gestión de sesiones, caducidad y revocación de credenciales, según la arquitectura real.
  8. Restringir los despliegues al público cuando no sean estrictamente necesarios. Si un servicio requiere acceso público, debe contar con controles de autenticación y autorización adecuados para cada operación.
  9. Evitar que los errores expongan datos personales, identificadores sensibles, credenciales o información interna.
  10. Registrar los accesos y las operaciones sensibles, identificando al actor real, la acción, el recurso, el resultado y la fecha.
- **Criterios de Aceptación:**
  - Alterar el rol enviado desde el navegador no permite elevar privilegios.
  - Un usuario sin sesión válida no puede ejecutar operaciones privadas.
  - Un docente no puede modificar las calificaciones o entregas de cursos ajenos sin autorización.
  - Un estudiante no puede consultar entregas, exámenes o expedientes de otros estudiantes.
  - Un usuario de un departamento no puede acceder a datos confidenciales de otro departamento sin permiso.
  - Las peticiones con credenciales caducadas o revocadas son rechazadas.
  - Las operaciones sensibles se comprueban en el servidor, incluso cuando se invocan directamente sin utilizar la interfaz.
  - Los intentos no autorizados generan respuestas controladas y registros de auditoría.
  - Las pruebas de regresión confirman que los usuarios autorizados conservan sus funciones legítimas.
- **Estado:** Pendiente

---

<!-- ID: TAREA-02 | Fuentes: completadas.md -->
### [ ] [TAREA-02] Consolidar la matriz maestra de requisitos, dependencias y pruebas
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección H)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `MapaDependencias.md`, `README.md`, `AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md`
- **Dependencias Expuestas:** Inventario técnico y documentación de las fases existentes.
- **Descripción del Alcance:**
  1. Disponer de un registro único de requisitos funcionales, técnicos, de seguridad, rendimiento y mantenimiento.
  2. Asignar un identificador estable a cada requisito y subcapacidad.
  3. Relacionar cada requisito con: Fase y función, Componente implementado, Dependencias, Criterios de aceptación, Pruebas, Evidencias, Estado funcional, Prioridad, Tareas de resolución.
  4. Distinguir entre requisitos originales, capacidades existentes, defectos, funcionalidades incompletas y propuestas nuevas.
  5. Registrar las relaciones entre frontend, servicios, tablas, permisos, archivos e integraciones.
  6. Permitir detectar requisitos sin implementar, pruebas sin requisito asociado y componentes sin responsable o sin documentación suficiente.
  7. Mantener un registro de cambios para conocer cuándo se modificó un requisito y qué componentes pueden verse afectados.
  8. Incorporar las nuevas áreas curriculares y los servicios académicos especializados descritos en las tareas posteriores.
- **Criterios de Aceptación:**
  - Todo requisito incluido en el alcance tiene identificador, estado y criterio de aceptación.
  - Toda capacidad marcada como completa dispone de evidencias suficientes.
  - Las tareas pueden rastrearse hasta los requisitos que pretenden resolver.
  - Las dependencias permiten identificar el impacto potencial de un cambio.
  - Los elementos pendientes de prueba no aparecen como verificados.
  - La cobertura se calcula sobre elementos identificables, sin contabilizar los bloqueos como éxitos.
- **Estado:** Pendiente

---

<!-- ID: TAREA-03 | Fuentes: completadas.md -->
### [ ] [TAREA-03] Implementar supervisión operativa y prevención de agotamiento de cuotas
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección G)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/task-service/Code.gs`, `backend/exam-service/Code.gs`, `js/api.js`, `js/persistence.js`
- **Dependencias Expuestas:** Los cinco servicios de Apps Script, mecanismos de registro, operaciones de Sheets y Drive.
- **Descripción del Alcance:**
  1. Identificar las operaciones que consumen recursos de Apps Script, Google Sheets, Google Drive, servicios externos y mecanismos de notificación.
  2. Registrar tiempos de ejecución, errores, reintentos, volúmenes procesados y fallos por servicio.
  3. Distinguir entre cuotas diarias, límites por usuario, límites por ejecución, concurrencia y restricciones de los servicios integrados.
  4. Configurar alertas preventivas para patrones anormales, errores repetidos y aproximación a los límites conocidos cuando existan métricas disponibles.
  5. Clasificar los errores como temporales, permanentes, de autorización, de validación o de cuota.
  6. Aplicar reintentos limitados con espera progresiva para los errores temporales.
  7. Impedir que los reintentos repitan operaciones ya completadas.
  8. Permitir reanudar trabajos masivos desde el último punto confirmado.
  9. Evitar que una tarea de larga duración bloquee innecesariamente otros procesos.
  10. Agrupar lecturas y escrituras cuando resulte adecuado y utilizar paginación para conjuntos extensos.
  11. Definir límites de concurrencia para las operaciones críticas.
  12. Incorporar un mecanismo de identificación de solicitudes para evitar duplicaciones en operaciones sensibles.
  13. Exponer un resumen de salud operativa accesible a los administradores autorizados.
- **Criterios de Aceptación:**
  - Un error temporal no provoca reintentos ilimitados.
  - Una operación que se reanuda no duplica pagos, registros, notificaciones ni archivos.
  - Los errores de cuota se identifican y generan información útil para el administrador.
  - Los procesos masivos pueden continuar por lotes cuando corresponda.
  - Los indicadores distinguen los errores de cuota de los errores de permisos o de datos.
  - Las métricas permiten identificar el servicio que consume recursos de forma anormal.
  - Las pruebas de carga no causan pérdida de información ni corrupción de registros.
- **Estado:** Pendiente

---

<!-- ID: TAREA-04 | Fuentes: completadas.md -->
### [ ] [TAREA-04] Optimizar las tablas extensas y los paneles analíticos
- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección I)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/teacher.js`, `js/student.js`, `js/accounting.js`, `js/ui-common.js`
- **Dependencias Expuestas:** Frontend, controladores JavaScript, consultas de los servicios y estructuras de almacenamiento.
- **Descripción del Alcance:**
  1. Paginación en servidor para tablas y vistas con más de 10,000 registros.
  2. Filtros, búsqueda, ordenación y selección de columnas en servidor.
  3. Preservación del contexto de navegación y filtros activos al volver del detalle.
  4. Listas virtualizadas y agregados prediseñados en servidor para paneles analíticos.
  5. Indicadores visuales de carga, estados vacíos y reintentos.
  6. Medición comparativa de rendimiento en dispositivos móviles y de escritorio.
- **Criterios de Aceptación:**
  - Consultar una tabla extensa no requiere cargar todos sus registros de una vez.
  - Los filtros y la ordenación producen resultados correctos y respetan los permisos.
  - Los cambios de página no provocan duplicaciones ni pérdida del contexto.
  - Los paneles muestran resultados consistentes con los datos de origen.
  - Se registran mediciones comparables antes y después de las optimizaciones.
  - No se producen regresiones en tablas pequeñas ni en dispositivos móviles.
- **Estado:** Pendiente

---

<!-- ID: TAREA-05 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-05] Consolidar la arquitectura de servicios por departamento y la administración de cuentas
No se crea un AUD-NG nuevo. Se añaden estas precisiones a las tareas existentes, sin borrar ni reemplazar sus registros:

- AUD-NG-075/076/077: comprobar selección y aislamiento por departamento, servicio, dominio, ciclo, tipo de dato y cuenta propietaria; impedir fallback no autorizado al Spreadsheet principal.
- AUD-NG-078: registrar por servicio cuenta propietaria, identidad administradora, identidad de despliegue y principal de ejecución, proyecto/deployment/version, endpoint, recursos y permisos efectivos. Añadir sustitución del administrador, transferencia/recuperación de propiedad y renovación/revocación de autorizaciones. Evaluar y documentar Google Workspace, Shared Drives y delegación. No aceptar como despliegue una fila de catálogo con PASS fijo; exigir comprobación real. Incorporar un departamento mediante configuración/plantilla sin duplicar backend ni editar listas dispersas.
- AUD-NG-080/081/082: actor verificado en cambios de propietario/administrador y pruebas de continuidad multicuenta, revocación y recuperación.
- AUD-NG-083/084/085/086: tráfico interservicio real, secretos independientes por servicio, anti-replay correcto y autorización por emisor/receptor/acción/versión.
- AUD-NG-131/AUD-NG-144: URLs reales, versiones coherentes y estado operativo comprobado; ningún placeholder puede figurar como ACTIVE.
- TASK-064: atribuir consumo de cuotas a la identidad y servicio reales.

Hallazgo nuevo: ninguno. Las brechas de TAREA-05 se vinculan a tareas preexistentes.

- **Origen del Hallazgo:** Auditoría de la Fase 1, octubre de 2026 (AUDITORIA_FASE1_PLANIFICACION_EXPANSION.md - Sección E)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `backend/academic-service/Code.gs`, `backend/accounting-service/Code.gs`, `backend/task-service/Code.gs`, `backend/exam-service/Code.gs`, `js/config.js`
- **Dependencias Expuestas:** Autenticación y autorización, configuración, despliegues, almacenamiento y servicios departamentales.
- **Descripción del Alcance:**
  1. Definir una arquitectura institucional que distinga servicios comunes, específicos de cada departamento, bibliotecas compartidas, datos institucionales y archivos departamentales.
  2. Establecer qué cuenta o identidad administra, despliega y ejecuta cada servicio.
  3. Definir qué identidad tiene acceso a cada hoja de cálculo, carpeta y documento.
  4. Documentar los contratos de comunicación entre servicios.
  5. Establecer mecanismos seguros para autenticar las comunicaciones entre servicios.
  6. Evitar que un servicio reciba privilegios generales cuando solo necesita acceso a una parte de los datos.
  7. Mantener un registro centralizado de las URLs de despliegue, versiones, dependencias y responsables.
  8. Definir procedimientos de sustitución de administradores, recuperación de accesos y renovación de autorizaciones.
  9. Evaluar las alternativas de Google Workspace, unidades compartidas y delegación de permisos.
  10. Analizar por separado las cuotas asociadas a cada identidad y servicio, sin asumir que dividir el código distribuye automáticamente el consumo.
  11. Permitir incorporar un nuevo departamento sin tener que duplicar todo el backend.
  12. Definir cómo se gestionarán las configuraciones específicas de cada departamento sin introducir valores rígidos en el código.
- **Criterios de Aceptación:**
  - Cada servicio tiene una responsabilidad y un conjunto de permisos identificables.
  - La pérdida de acceso de una cuenta produce un fallo controlado y un procedimiento de recuperación documentado.
  - Los departamentos no obtienen acceso a los datos de otras áreas por compartir infraestructura.
  - Los servicios compartidos no duplican lógica departamental.
  - La incorporación de una nueva área puede realizarse siguiendo un procedimiento documentado.
  - Los cambios en un servicio no requieren actualizar manualmente referencias dispersas en múltiples módulos sin trazabilidad.
  - La arquitectura no depende de una cuenta personal sin un procedimiento de continuidad institucional.
- **Estado:** Pendiente

---

<!-- ID: TAREA-06 | Fuentes: Pendientes.md ; completadas.md -->
### [ ] [TAREA-06] Completar la gestión institucional de carpetas y permisos documentales
No se crea un AUD-NG nuevo. Las brechas se vinculan a tareas ya existentes y se precisan sus criterios:


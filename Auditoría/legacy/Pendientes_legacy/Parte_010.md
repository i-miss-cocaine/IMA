     - Permitir revocación inmediata de autorizaciones y registrar restricciones especiales de entrega (ej. medidas de protección legal).
  2. Protocolo de entrega y validación en parada:
     - Al registrar el descenso de un menor que requiere entrega a un adulto, la app del acompañante debe mostrar exclusivamente los adultos autorizados vigentes.
     - Registrar obligatoriamente el responsable que realiza la entrega, el adulto que recibe, fecha, hora y ubicación física.
     - Impedir la entrega ordinaria a personas que no figuren como autorizadas; ante emergencias familiares, exigir autorización formal de Dirección con registro documentado.
- **Criterios de Aceptación:**
  - Solo se muestran los adultos autorizados vigentes para el estudiante en su parada de destino.
  - Una autorización vencida o revocada bloquea la entrega ordinaria.
  - Se registra con precisión quién entregó y quién recibió al menor.
  - Las excepciones requieren autorización documentada de un perfil facultado.
  - Los documentos de identidad no son visibles para usuarios sin privilegios.
- **Estado:** [ ] Pendiente

---
---
### [TASK-033] [ ] [F21-Task05] Administración de flota vehicular, conductores, acompañantes y documentación habilitante
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-01, PT-21-03, PT-21-04), Sección C (1.1, 1.2) y Plan de Implementación TAREA 05
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Habilitación legal de transporte escolar, pólizas de seguros vigentes y licencias de conducir pesada)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `manageTransportVehicle`, `getTransportVehicles`, `manageTransportDriver`, `getTransportDrivers`)
  - Hoja `TransporteVehiculos`
  - Hoja `TransporteConductores`
  - `TransporteRutas`
- **Dependencias Expuestas:** `TransporteRutas`, `MantenimientoOrdenes`, `ROLE_PERMISSIONS`
- **Descripción del Alcance:**
  Las rutas utilizan campos de texto libre para `UnidadCodigo` y `ConductorEmpleadoId` sin una entidad independiente que administre placas, capacidad oficial de asientos, vigencia de seguros de accidentes, revisión mecánico-técnica ni licencias de conducir.
  Requerimientos Funcionales Detallados:
  1. Gestión de vehículos:
     - Registrar: código interno único, placa/matrícula, marca, modelo, año, capacidad oficial autorizada, tipo de vehículo (autobús, microbús, camioneta), características de accesibilidad, propietario/proveedor, estado operativo (`Disponible`, `Asignado`, `EnMantenimiento`, `FueraServicio`, `Retirado`), pólizas de seguro, revisión mecánica, fechas de vencimiento y kilometraje.
     - Impedir la asignación operativa de vehículos con seguro o revisión vencida.
  2. Gestión de conductores y acompañantes:
     - Conductores: vincular con expediente de personal, registrar licencia, categoría (pesada/comercial), vigencia, capacitaciones, estado de habilitación, y clasificar conductores titulares y sustitutos. Impedir asignaciones con licencia vencida.
     - Acompañantes (monitoras): registrar personal acompañante, capacitaciones y permitir asignar uno o varios acompañantes por ruta con trazabilidad de sustituciones.
- **Criterios de Aceptación:**
  - Se puede crear, editar y consultar vehículos y personal en maestros independientes.
  - La placa y el código interno no generan duplicados indebidos.
  - La capacidad se obtiene directamente del registro vehicular autorizado.
  - Un vehículo fuera de servicio o con póliza vencida no puede asignarse a una ruta activa.
  - Un conductor con licencia vencida queda bloqueado para operar recorridos.
  - Las sustituciones quedan registradas sin borrar la asignación titular histórica.
- **Estado:** [ ] Pendiente

---
---
### [TASK-034] [ ] [F21-Task06] Cierre obligatorio de recorrido, control de pasajeros y confirmación de unidad vacía
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-24), Sección C (1.9) y Plan de Implementación TAREA 06
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad infantil absoluta, prevención de niños olvidados a bordo y protocolo de fin de viaje)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `finalizeTransportTrip`)
  - Hoja `TransporteViajes`
  - Hoja `TransporteAsistenciaViajes`
- **Dependencias Expuestas:** `F21-Task03`, `TransporteRutas`, `sendMultiChannelNotification`
- **Descripción del Alcance:**
  No existe un procedimiento de cierre que compruebe que todos los estudiantes han descendido del vehículo escolar, dejando desprotegida una situación de alto riesgo infantil.
  Requerimientos Funcionales Detallados:
  1. Protocolo de fin de recorrido:
     - Incorporar estados de recorrido: `Programado`, `Iniciado`, `EnCurso`, `PendienteDeCierre`, `CerradoNormal`, `CerradoConIncidencia`.
     - Comparar la lista de pasajeros abordados contra los eventos de descenso registrados.
     - Si existen estudiantes que continúan registrados a bordo sin descenso, bloquear el cierre ordinario del viaje y disparar una alarma prioritaria en pantalla.
  2. Confirmación de inspección física (Barrido de asientos):
     - Exigir una inspección física del interior de la unidad al conductor y acompañante.
     - Registrar la confirmación explícita y obligatoria: "Inspección física realizada: 0 estudiantes a bordo".
     - Permitir cierre excepcional únicamente mediante justificación documentada con autorización directiva.
     - Registrar hora exacta, usuarios responsables y resultado de la inspección.
- **Criterios de Aceptación:**
  - El sistema detecta automáticamente pasajeros sin descenso registrado.
  - El cierre normal se bloquea taxativamente si quedan pasajeros pendientes a bordo.
  - La inspección física final queda registrada con responsable y fecha.
  - Se generan alertas inmediatas cuando se detecta un pasajero sin descenso confirmado.
  - El historial permite reconstruir con exactitud el cierre de cada recorrido escolar.
- **Estado:** [ ] Pendiente

---
---
### [TASK-035] [ ] [F21-Task07] Integración con mantenimiento y bloqueo de vehículos no disponibles
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-36), Sección C (1.13) y Plan de Implementación TAREA 07
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad vial, prevención de fallas mecánicas en ruta y coherencia con activos fijos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `TransporteVehiculos`
  - `ActivosPatrimoniales`
  - `MantenimientoOrdenes`
- **Dependencias Expuestas:** `TransporteVehiculos`, `ActivosPatrimoniales`, `MantenimientoOrdenes`, `F19-Task06`
- **Descripción del Alcance:**
  Las órdenes de mantenimiento de la Fase 19 no están relacionadas funcionalmente con los vehículos de transporte. Una unidad en taller mecánico podría continuar asignada a una ruta escolar activa.
  Requerimientos Funcionales Detallados:
  1. Vinculación con activos patrimoniales y órdenes de trabajo:
     - Relacionar cada vehículo con su registro de activo institucional en `ActivosPatrimoniales`.
     - Vincular las órdenes de mantenimiento en `MantenimientoOrdenes` con el vehículo correspondiente (`VehiculoID`).
  2. Bloqueo operativo automático:
     - Consultar el estado de mantenimiento antes de asignar o iniciar una ruta.
     - Si el vehículo tiene una orden que implique inmovilización, bloquear su asignación y marcarlo como `FueraServicio / EnMantenimiento`.
     - Si ya tiene recorridos programados, advertir el conflicto y facilitar la asignación de un vehículo sustituto.
     - La reincorporación al servicio activo exige que la orden de mantenimiento haya sido formalmente cerrada y verificada.
- **Criterios de Aceptación:**
  - Un vehículo con orden de mantenimiento abierta no puede asignarse a rutas activas.
  - La disponibilidad cambia automáticamente al abrir y cerrar órdenes de trabajo.
  - Se conserva el historial de reparaciones y costos por unidad vehicular.
  - La sustitución vehicular queda asociada al recorrido afectado sin duplicar activos patrimoniales.
- **Estado:** [ ] Pendiente

---
---
### [TASK-036] [ ] [F21-Task08] Auditoría de integridad de datos y transición de las estructuras actuales de transporte
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E, Sección G y Plan de Implementación TAREA 34
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Migración segura de datos, preservación de rutas existentes y prevención de relaciones huérfanas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `TransporteRutas`
  - `TransporteAsignaciones`
  - `TransporteVehiculos`
  - `TransporteConductores`
- **Dependencias Expuestas:** `TransporteRutas`, `TransporteAsignaciones`, `F21-Task01`, `F21-Task05`
- **Descripción del Alcance:**
  Las estructuras existentes almacenan rutas y asignaciones con información limitada (paradas en JSON, choferes como texto libre). La ampliación del sistema requiere migrar esos datos sin perder registros ni producir relaciones ficticias.
  Requerimientos Funcionales Detallados:
  1. Diagnóstico y migración controlada:
     - Identificar todos los registros existentes en `TransporteRutas` y `TransporteAsignaciones`.
     - Identificar rutas que utilizan códigos de unidad sin vehículo asociado y choferes almacenados como texto.
     - Extraer las paradas embebidas en JSON y migrarlas a la nueva estructura relacional de paradas.
     - Conservar identificadores existentes (`RutaID`, `AsignacionTranspID`) garantizando compatibilidad retrospectiva.
     - Los registros ambiguos deben quedar identificados en un reporte de inconsistencias para revisión manual, sin inventar entidades ficticias.
     - Validar que no se pierda ninguna asignación activa de estudiantes tras la migración.
- **Criterios de Aceptación:**
  - Se identifican y migran todos los registros existentes sin pérdida de información.
  - Las consultas antiguas continúan funcionando mientras se activa la nueva estructura.
  - No se generan duplicados de rutas ni asignaciones huérfanas.
  - Se genera un reporte claro de registros que requieran conciliación manual.
- **Estado:** [ ] Pendiente

---

## BLOQUE 2: OPERACIÓN DIARIA, PORTALES, SEGUIMIENTO GPS Y GESTIÓN DE INCIDENCIAS (P1)

---
---
### [TASK-037] [ ] [F21-Task34] Suite automatizada de pruebas y regresión integral de transporte y servicios complementarios
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E, Sección G (P0) y Plan de Implementación TAREA 33
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Aseguramiento continuo de integridad en movilidad escolar, cupos, seguridad infantil y cobros)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/developer-service/Code.gs`
  - `tests/regression/academic-grading-suite.js`
- **Dependencias Expuestas:** Todas las tareas de la Fase 21 (`F21-Task01` a `F21-Task33`), suites de pruebas del ecosistema institucional
- **Descripción del Alcance:**
  Implementar la suite integral automatizada `runPhase21TransportAndServicesRegressionSuite` que valide de manera continua el ciclo de transporte y servicios complementarios, certificando todas las operaciones críticas y la no regresión del sistema.
  Requerimientos Funcionales Detallados:
  1. Batería obligatoria de pruebas automatizadas:
     - Capacidad y cupos: rechazo estricto de asignación al superar el límite de asientos de la unidad.
     - Privacidad RBAC: verificación de que un rol Padre solo recibe datos de sus hijos y se bloquean accesos cruzados.
     - Abordaje y descenso: registro de eventos QR, prevención de abordajes duplicados y bloqueo de cierre de viaje con alumnos a bordo.
     - Entregas autorizadas: verificación de que solo adultos vigentes en expediente familiar son aceptados al entregar menores.
     - Habilitación de flota: bloqueo de autobuses con revisión mecánica o seguro caducado y choferes con licencia vencida.
     - Rutas asimétricas: asignación independiente mañana/tarde y control por días lectivos.
     - Facturación de transporte: generación del cargo en `CargosEstudiante` con tarifa adecuada y prevención de duplicados.
     - Cafetería, tienda y extracurriculares: cobros con crédito familiar, consolidación de consumos y asistencia a clubes.
  2. No regresión del ecosistema:
     - Garantizar que la suite opere en entorno controlado sin alterar registros de producción ni las 53 pruebas de regresión previas de las Fases 9, 10, 11, 15, 16, 17, 18, 19 y 20.
- **Criterios de Aceptación:**
  - La suite de regresión ejecuta todas las pruebas de transporte y servicios complementarios con el 100% de éxito (`PASS`).
  - Se valida el bloqueo efectivo de sobrecupos y la protección de datos de menores.
  - Las suites de regresión previas (53/53 pruebas) se mantienen aprobadas al 100%.
- **Estado:** [ ] Pendiente

---

# PENDIENTES - FASE 22: GESTIÓN DOCUMENTAL, FORMULARIOS, FIRMA ELECTRÓNICA E INTEGRACIÓN CON CUADROS DE SACE

## TAREAS CRÍTICAS (P0 - SEGURIDAD BINARIA, HASH CRIPTOGRÁFICO, EXPEDIENTE PROBATORIO Y FIRMA AVANZADA)

---
---
### [TASK-038] [ ] [F22-Task01] Validación binaria, seguridad e integridad de archivos adjuntos
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-11), Sección G (Defecto 1) y Plan de Trabajo TAREA 22-01
- **Prioridad:** P0
- **Severidad/Clasificación:** Crítica (Seguridad perimetral, prevención de inyección de código malicioso y validación de tipos binarios reales)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs` (`submitInstitutionalFormRequest`)
  - Google Drive API
- **Dependencias Expuestas:** Google Drive, servicios de recepción de archivos, formularios institucionales, solicitudes y trámites, expedientes estudiantiles y laborales.
- **Descripción del Alcance:**
  La plataforma valida principalmente la extensión declarada en el nombre del archivo. Esto permite que un archivo ejecutable, corrupto o con contenido distinto al formato anunciado pueda presentarse como PDF o imagen y llegar al almacenamiento institucional en Google Drive.
  Requerimientos Funcionales Detallados:
  1. Validación del contenido binario real:
     - Centralizar la validación de archivos para que todos los módulos que reciben adjuntos utilicen los mismos controles de seguridad.
     - Implementar validación del contenido binario real del archivo, sin confiar exclusivamente en el nombre, la extensión, el MIME declarado por el navegador ni el tipo de archivo seleccionado en el formulario.
     - Reconocer y validar las firmas binarias (Magic Bytes) de los formatos permitidos, como mínimo:
       * PDF: debe comenzar obligatoriamente con `%PDF-` (`0x25, 0x50, 0x44, 0x46, 0x2D`).
       * JPEG/JPG: debe comenzar con `0xFF, 0xD8, 0xFF`.
       * PNG: debe comenzar con `0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A`.
       * WEBP: contenedor RIFF con firma `WEBP`.
       * DOCX / XLSX: contenedores PKZip (`0x50, 0x4B, 0x03, 0x04`) con validación de estructura de paquete OpenXML interna.
  2. Comprobación estructural y rechazos preventivos:
     - Comprobar que la estructura interna del archivo sea coherente con el formato detectado.
     - Rechazar: ejecutables renombrados como documentos (`.exe`, `.sh`, `.bat`), archivos con extensión y contenido incompatibles, archivos corruptos o incompletos, archivos vacíos (0 bytes), formatos no autorizados y archivos que excedan los límites establecidos configurables (ej. 10 MB).
     - Evitar que se acepten archivos con contenido activo o potencialmente peligroso cuando el formato o el contexto no lo requieran.
     - Incorporar análisis antimalware mediante un mecanismo o servicio compatible cuando esté disponible.

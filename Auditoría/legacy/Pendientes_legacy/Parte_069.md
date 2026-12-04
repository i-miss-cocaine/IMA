  Existe duplicidad conceptual entre los bienes de biblioteca y el inventario general. Las enciclopedias costosas, colecciones históricas o dispositivos de lectura digital (kindles/tablets) deben integrarse con el inventario patrimonial sin crear dos sistemas independientes de control.
  Requerimientos Funcionales Detallados:
  1. Vinculación opcional con código patrimonial:
     - Permitir que un ejemplar de biblioteca almacene un campo `ActivoPatrimonialID` cuando corresponda a un bien capitalizable institucional.
     - Las bajas por pérdida o daño irreparable en biblioteca deben actualizar de forma coordinada el estado en `ActivosPatrimoniales` y registrar el acta en `BajasBienes`.
- **Criterios de Aceptación:**
  - Un ejemplar marcado como activo patrimonial conserva su vínculo con la ficha de activos.
  - La baja formal en biblioteca actualiza el registro patrimonial sin generar inconsistencias contables.
- **Estado:** [ ] Pendiente

---
---
### [TASK-382] [ ] [F20-Task12] Identificación y escaneo de ejemplares mediante códigos QR y códigos de barras
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.2) y Plan de Trabajo P2
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Agilidad en mostrador de préstamo, reducción de errores de digitación y etiquetado físico)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `BibliotecaEjemplares`
  - `dashboard-contabilidad.html`
  - `js/accounting.js`
- **Dependencias Expuestas:** `BibliotecaEjemplares`, `F20-Task01`
- **Descripción del Alcance:**
  Los préstamos y devoluciones requieren teclear manualmente los identificadores de los libros (`LIB-...`), lo que retrasa la atención en horas punta de recreo y propicia errores de captura.
  Requerimientos Funcionales Detallados:
  1. Generación e impresión de etiquetas con código de barras/QR:
     - Generar dinámicamente etiquetas para lomo o portada con el código del ejemplar, título resumido, signatura de estantería y código QR/barra legible.
     - Permitir utilizar lectores ópticos USB o cámaras móviles en el mostrador para escanear el libro y el carné del estudiante, completando el préstamo en menos de 5 segundos.
- **Criterios de Aceptación:**
  - Se pueden imprimir etiquetas adhesivas individuales o por pliego para los ejemplares físicos.
  - El escaneo del código QR en el formulario de préstamo rellena automáticamente el ejemplar y abre la ficha del libro.
- **Estado:** [ ] Pendiente

---
---
### [TASK-383] [ ] [F20-Task13] Solicitudes de adquisición bibliográfica y sugerencias de compra escolar
- **Origen del Hallazgo:** `AUDITORIA_FASE_20_BIBLIOTECA_RECURSOS_EDUCATIVOS.md` / Sección E, Sección C (2.12) y Plan de Trabajo P2
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Desarrollo de colecciones, detección de necesidades pedagógicas e integración con compras)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `submitBookPurchaseSuggestion`, `getPurchaseSuggestions`)
  - Hoja `BibliotecaSugerenciasCompra`
  - `SolicitudesCompra`
- **Dependencias Expuestas:** `SolicitudesCompra`, `F18-Task03`
- **Descripción del Alcance:**
  No existe un canal para que docentes o bibliotecarios registren sugerencias formales de adquisición de libros agotados o títulos necesarios para nuevos cursos, ni su integración con las solicitudes de compra institucionales.
  Requerimientos Funcionales Detallados:
  1. Buzón digital de sugerencias bibliográficas:
     - Formulario para registrar: título, autor, editorial, ISBN referencial, cantidad solicitada, justificación pedagógica y docente solicitante.
     - Verificar si el libro ya existe en el catálogo y su demanda histórica antes de autorizar.
     - Al ser aprobada por Dirección, permitir convertir la sugerencia en una solicitud interna de compra (`createPurchaseRequest`) de la Fase 18.
- **Criterios de Aceptación:**
  - Los profesores pueden enviar sugerencias de libros justificando la necesidad para su clase.
  - Dirección puede aprobar o rechazar la solicitud, y las aprobadas se enlazan con el módulo de compras.
- **Estado:** [ ] Pendiente

---

## TAREAS DE ASEGURAMIENTO Y CALIDAD (P0 - SUITE INTEGRAL DE REGRESIÓN DE BIBLIOTECA)

---
---
### [TASK-384] [ ] [F21-Task23] Gestión de transporte extraordinario, excursiones y eventos deportivos
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección E (PT-21-38), Sección C (3.8) y Plan de Implementación TAREA 22
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Movilidad fuera de sede, visitas pedagógicas, torneos y autorizaciones firmadas)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `createExtraordinaryTrip`, `getExtraordinaryTrips`)
  - Hoja `TransporteViajesEspeciales`
  - `ActividadesExtracurriculares`
  - `SolicitudesAutorizacion`
- **Dependencias Expuestas:** `TransporteVehiculos`, `TransporteConductores`, `ActividadesExtracurriculares`
- **Descripción del Alcance:**
  No existe un módulo para organizar viajes fuera de las rutas regulares (visitas culturales, torneos intercolegiales).
  Requerimientos Funcionales Detallados:
  1. Viajes extraordinarios y autorizaciones:
     - Registrar destino, fecha/hora de ida y vuelta, docente responsable, vehículo y chofer habilitados.
     - Padrón de estudiantes participantes con verificación obligatoria de autorización firmada por los padres en el portal familiar (`SolicitudesAutorizacion`) antes de permitir el abordaje.
     - Lista de abordaje y regreso exclusiva con confirmación de cierre seguro de viaje.
- **Criterios de Aceptación:**
  - Se pueden crear viajes especiales sin desconfigurar las rutas regulares.
  - Se bloquea el abordaje de alumnos que no tengan autorización firmada de sus tutores.
  - Se genera el listado oficial de pasajeros para fines de seguro y logística.
- **Estado:** [ ] Pendiente

---
---
### [TASK-385] [ ] [F21-Task24] Planificación anual de transporte y renovación de asignaciones
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (3.7) y Plan de Implementación TAREA 23
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Planificación del ciclo lectivo siguiente, renovación masiva y transición académica)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `cloneTransportSetupForNextYear`)
  - `TransporteRutas`
  - `TransporteAsignaciones`
- **Dependencias Expuestas:** `TransporteRutas`, `TransporteAsignaciones`, Matrícula escolar
- **Descripción del Alcance:**
  No se pueden preparar las rutas y asignaciones del siguiente año escolar sin alterar la operación activa del ciclo en curso.
  Requerimientos Funcionales Detallados:
  1. Entorno de planificación anual:
     - Crear un borrador de rutas y asignaciones para el próximo año lectivo basado en el ciclo anterior.
     - Excluir automáticamente a los estudiantes graduados o retirados.
     - Permitir ajustar paradas y unidades antes de publicarlas de forma definitiva en la fecha de inicio del nuevo ciclo escolar.
- **Criterios de Aceptación:**
  - Se prepara la planificación futura sin alterar la operación vigente.
  - Los alumnos retirados se excluyen de la renovación automática.
  - Los ciclos lectivos conservan historiales de asignación independientes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-386] [ ] [F21-Task25] Gestión de proveedores externos y servicios de transporte contratados
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (3.11) y Plan de Implementación TAREA 24
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Microbuses subcontratados, control de proveedores y homologación de requisitos)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `ProveedoresActivos`
  - `TransporteVehiculos`
  - `TransporteConductores`
- **Dependencias Expuestas:** `ProveedoresActivos`, `TransporteVehiculos`, `F18-Task09`
- **Descripción del Alcance:**
  Cuando la institución subcontrata microbuses o camionetas externas, no se controlan bajo los mismos estándares de seguridad que las unidades propias.
  Requerimientos Funcionales Detallados:
  1. Proveedores y unidades externas:
     - Vincular vehículos y conductores externos con su respectivo proveedor en `ProveedoresActivos`.
     - Exigir los mismos controles de seguro obligatorio, revisión mecánica y licencias de chofer antes de habilitarlos para transportar alumnos.
- **Criterios de Aceptación:**
  - Las unidades externas se sujetan a las mismas validaciones de seguridad que las propias.
  - Se auditan pólizas y contratos de proveedores de transporte.
- **Estado:** [ ] Pendiente

---
---
### [TASK-387] [ ] [F21-Task26] Control de combustible, kilometraje y costos operativos de la flota
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.1, 1.21) y Plan de Implementación TAREA 25
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Eficiencia energética, bitácora de consumo de combustible y costos por kilómetro)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `recordFuelLog`, `getFleetOperatingCosts`)
  - Hoja `TransporteCombustible`
  - `TransporteVehiculos`
- **Dependencias Expuestas:** `TransporteVehiculos`, `MantenimientoOrdenes`, `CuentasPorPagarGastos`
- **Descripción del Alcance:**
  No existe una bitácora para registrar kilometrajes y compras de combustible por unidad escolar para medir el rendimiento de la flota.
  Requerimientos Funcionales Detallados:
  1. Bitácora de combustible y kilometraje:
     - Registrar cargas de combustible (galones, costo total, fecha, kilometraje actual del odómetro, factura y vehículo).
     - Calcular rendimiento promedio (km por galón) y alertar ante consumos anómalos o lecturas de odómetro inconsistentes.
     - Reportar costos operativos de combustible y mantenimiento por unidad vehicular.
- **Criterios de Aceptación:**
  - Se registran cargas de combustible vinculadas al vehículo y factura.
  - Se detectan inconsistencias en lecturas de kilometraje.
  - Se generan reportes de costo operativo por unidad y por ruta.
- **Estado:** [ ] Pendiente

---
---
### [TASK-388] [ ] [F21-Task27] Reportes operativos, administrativos y financieros de transporte
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.19) y Plan de Implementación TAREA 26
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Reportería consolidada, auditoría de puntualidad, ocupación de flota y cobranza)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `getTransportOperationalReports`)
  - `TransporteRutas`
  - `TransporteAsignaciones`
  - `TransporteViajes`
  - `js/accounting.js`
- **Dependencias Expuestas:** `TransporteRutas`, `TransporteAsignaciones`, `F21-Task01`, `F21-Task13`
- **Descripción del Alcance:**
  Existen contadores aislados pero no una suite de reportes consolidados para evaluar la operación de transporte.
  Requerimientos Funcionales Detallados:
  1. Suite de reportes de movilidad escolar:
     - Reporte de ocupación y cupos por ruta y unidad vehicular.
     - Reporte de puntualidad y retrasos comparando horario planificado vs horario real de viaje.
     - Reporte de asistencia y estudiantes que no abordaron.
     - Reporte de recaudación y saldos pendientes por concepto de transporte.
     - Exportación estructurada a formatos Excel y PDF.
- **Criterios de Aceptación:**
  - Los reportes totalizan con exactitud los datos del padrón y de los viajes.
  - Se exportan archivos con formateo legible y filtros por período y ruta.
- **Estado:** [ ] Pendiente

---
---
### [TASK-389] [ ] [F21-Task28] Importación y exportación de datos de rutas, paradas y padrón de transporte
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.21) y Plan de Implementación TAREA 27
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Productividad administrativa, carga masiva de inicio de ciclo y migración segura)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nuevas funciones `importTransportAssignmentsCSV`, `exportTransportRoster`)
  - `TransporteAsignaciones`
  - `TransporteParadas`
- **Dependencias Expuestas:** `TransporteAsignaciones`, `F21-Task01`
- **Descripción del Alcance:**
  No se pueden cargar ni descargar masivamente las asignaciones de transporte al inicio de ciclo, obligando a digitación manual individual.
  Requerimientos Funcionales Detallados:
  1. Importación estructurada por CSV/Excel:
     - Validar previamente identificadores de alumnos, rutas y cupos disponibles antes de procesar el archivo.
     - Mostrar vista previa con resumen de filas válidas y reporte de errores por fila.
     - Exportar el padrón oficial de pasajeros con datos de contacto y paradas.
- **Criterios de Aceptación:**
  - Se importan asignaciones masivas con validación previa de cupos.
  - Se reportan y bloquean filas con identificadores erróneos o rutas inexistentes.
- **Estado:** [ ] Pendiente

---
---
### [TASK-390] [ ] [F21-Task29] Integración con calendario académico y suspensión en días no lectivos
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.21) y Plan de Implementación TAREA 28
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Coherencia operativa, suspensión automática en feriados y avisos familiares)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `CalendarioInstitucional`
  - `TransporteRutas`
- **Dependencias Expuestas:** `CalendarioInstitucional`, `F11-Task06`, `sendMultiChannelNotification`
- **Descripción del Alcance:**
  Las rutas no están vinculadas con los días no lectivos del calendario escolar, generando avisos innecesarios en feriados o vacaciones.
  Requerimientos Funcionales Detallados:
  1. Sincronización con calendario escolar:
     - Consultar días lectivos y feriados en `CalendarioInstitucional`.
     - Suspender automáticamente la programación de rutas ordinarias en días no lectivos.
     - Notificar con anticipación a las familias ante suspensiones de servicio por asuetos o jornadas pedagógicas.
- **Criterios de Aceptación:**
  - No se programan recorridos ordinarios en días marcados como feriado o no lectivo.
  - Se despachan avisos oportunos a las familias sobre la suspensión del servicio.
- **Estado:** [ ] Pendiente

---
---
### [TASK-391] [ ] [F21-Task30] Indicadores de eficiencia operativa y análisis de demanda de transporte
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (3.12) y Plan de Implementación TAREA 29
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Analítica gerencial, toma de decisiones de rutas y costos por alumno)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs` (nueva función `getTransportEfficiencyMetrics`)
  - `TransporteRutas`
  - `TransporteAsignaciones`
  - `TransporteViajes`
- **Dependencias Expuestas:** `TransporteRutas`, `TransporteViajes`, `F21-Task27`
- **Descripción del Alcance:**
  Dirección no cuenta con indicadores para evaluar si una ruta es rentable, si está sobreocupada o si existen zonas residenciales con demanda insatisfecha.
  Requerimientos Funcionales Detallados:
  1. Indicadores de eficiencia:
     - Tasa de ocupación promedio de la flota por ruta y jornada.
     - Índice de puntualidad y duración promedio de recorridos.
     - Costo operativo promedio por estudiante transportado.
     - Identificación de zonas geográficas con alta demanda de transporte sin cobertura.
- **Criterios de Aceptación:**
  - Se calculan métricas fundamentadas en datos reales de viajes y asignaciones.
  - Dirección visualiza gráficos de rendimiento de la flota vehicular.

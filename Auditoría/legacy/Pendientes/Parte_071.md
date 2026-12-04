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
- **Estado:** [ ] Pendiente

---
---
### [TASK-392] [ ] [F21-Task33] Configuración centralizada de servicios complementarios institucionales
- **Origen del Hallazgo:** `AUDITORIA_FASE_21_TRANSPORTE_SERVICIOS_COMPLEMENTARIOS.md` / Sección C (1.14) y Plan de Implementación TAREA 32
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Arquitectura reutilizable de servicios escolares, parametrización y escalabilidad)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - Hoja `ServiciosCatalogoInstitucional`
- **Dependencias Expuestas:** `CafeteriaMenu`, `TiendaProductos`, `ActividadesExtracurriculares`
- **Descripción del Alcance:**
  Los servicios escolares se crearon como funciones aisladas, dificultando la incorporación de nuevas ofertas (tutorías, club de robótica, seguro médico opcional) sin reescribir código.
  Requerimientos Funcionales Detallados:
  1. Catálogo maestro de servicios complementarios:
     - Configurar servicios con categoría, modalidad (recurrente, por consumo, por evento), cupos, responsables, tarifas y reglas de autorización familiar.
     - Permitir habilitar o pausar servicios por período lectivo conservando la información histórica.
- **Criterios de Aceptación:**
  - Se pueden parametrizar nuevos servicios complementarios desde la plataforma.
  - Los servicios existentes continúan funcionando con plena compatibilidad.
- **Estado:** [ ] Pendiente

---

## BLOQUE 4: ASEGURAMIENTO Y CALIDAD (P0)

---
---
### [TASK-393] [ ] [F22-Task11] OCR y extracción asistida de información documental
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-30), Sección C (2.22) y Plan de Trabajo TAREA 22-11
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Productividad en secretaría, digitalización ágil y extracción de datos en partidas de nacimiento)
- **Archivos Involucrados:**
  - `backend/user-service/Code.gs` (nueva función `extractDocumentDataOCR`)
  - Google Drive OCR API
- **Dependencias Expuestas:** Repositorio documental, validación de archivos, expedientes y servicio OCR.
- **Descripción del Alcance:**
  La plataforma no dispone de reconocimiento óptico de caracteres para extraer información de documentos escaneados, obligando a transcribir manualmente datos de certificados y partidas de nacimiento.
  Requerimientos Funcionales Detallados:
  1. Extracción óptica asistida (OCR):
     - Incorporar OCR para documentos PDF escaneados e imágenes de uso frecuente: Partidas de nacimiento, Certificados de estudio, Identificaciones (DNI), Constancias y Documentos de admisión.
     - Extraer campos configurables: Nombre, Apellidos, Fecha de nacimiento, Número de identidad, Lugar de nacimiento, Nombres de tutores, Fechas de emisión e Institución emisora.
  2. Revisión humana obligatoria:
     - Mostrar los datos extraídos en una interfaz de revisión indicando nivel de confianza o campos dudosos.
     - Permitir corregir manualmente la información.
     - Conservar el documento original y registrar quién confirmó los datos.
     - Prohibir taxativamente sobrescribir información institucional existente sin autorización y confirmación humana.
- **Criterios de Aceptación:**
  - [ ] Se puede procesar un PDF escaneado o imagen de documento oficial.
  - [ ] Los datos extraídos se presentan en pantalla para revisión previa.
  - [ ] Los campos dudosos se identifican visualmente.
  - [ ] La persona autorizada puede corregir los resultados antes de guardar.
  - [ ] No se modifican registros institucionales sin confirmación humana explícita.
  - [ ] El documento original permanece íntegro y disponible.
- **Estado:** [ ] Pendiente

---
---
### [TASK-394] [ ] [F22-Task12] Importación y exportación masiva de documentos y metadatos
- **Origen del Hallazgo:** `AUDITORIA_FASE_22_GESTION_DOCUMENTAL_FORMULARIOS_FIRMA_ELECTRONICA.md` / Sección E (F22-32), Sección C (2.24) y Plan de Trabajo TAREA 22-12
- **Prioridad:** P2
- **Severidad/Clasificación:** Media (Migración de archivos históricos, respaldo masivo y exportación estructurada)
- **Archivos Involucrados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
  - Google Drive API
- **Dependencias Expuestas:** Repositorio documental, expedientes, permisos y almacenamiento de Drive.
- **Descripción del Alcance:**
  La importación y exportación documental está parcialmente implementada y no proporciona un mecanismo completo para migrar, consultar o administrar grandes volúmenes de documentos institucionales.
  Requerimientos Funcionales Detallados:
  1. Importación masiva con metadatos:
     - Permitir importar documentos acompañados de sus metadatos desde archivos estructurados (CSV y XLSX): Identificador del estudiante/empleado, Tipo documental, Categoría, Fecha, Descripción, Estado y Relación con expediente.
     - Asociar los archivos físicos con los registros importados validando relaciones e identificadores.
     - Detectar duplicados por hash SHA-256 e identificadores.
     - Mostrar vista previa de los registros antes de confirmar.
  2. Exportación masiva y respaldos:
     - Permitir exportar listados de metadatos según filtros y permisos RBAC.
     - Descargar documentos seleccionados individualmente o en archivo comprimido ZIP.
     - Registrar el resultado de cada importación y permitir reanudar procesos interrumpidos sin duplicar registros.
- **Criterios de Aceptación:**
  - [ ] Se pueden importar metadatos desde archivos CSV o XLSX.
  - [ ] Los archivos físicos se asocian con los registros correspondientes.
  - [ ] Se detectan y alertan registros duplicados por hash.
  - [ ] Los errores se muestran claramente antes de confirmar la importación.
  - [ ] Se exporta información filtrada respetando estrictamente los permisos.
  - [ ] Las operaciones interrumpidas pueden recuperarse sin duplicar información.
- **Estado:** [ ] Pendiente

---

## TAREAS DE ASEGURAMIENTO Y CALIDAD (P0 - SUITE INTEGRAL DE REGRESIÓN DE GESTIÓN DOCUMENTAL Y SACE)

---
---
### [TASK-395] P2 — PRIORIDAD MEDIA

---
### [TASK-396] [F23-Task19] [P2] [Distribución de Carga - Asignación Automática y Reparto Equilibrado de Trabajo]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task09`, `F23-Task11`.
- **Capacidades Relacionadas:** F23-022, F23-030, F23-004.
- **Problema Detectado:**
  La asignación de responsables depende de mecanismos manuales y no existe un sistema de distribución equilibrada de tareas.
- **Requisitos Funcionales:**
  1. Permitir definir grupos de responsables elegibles por departamento o rol.
  2. Distribuir tareas automáticamente mediante algoritmo Round-Robin.
  3. Incorporar criterios de carga de trabajo basados en tareas activas por usuario.
  4. Considerar tareas pendientes, vencidas y niveles de prioridad al balancear.
  5. Permitir establecer límites de tareas activas concurrentes por responsable.
  6. Excluir automáticamente a usuarios ausentes, con licencias, inactivos o sin permisos vigentes.
  7. Permitir establecer especialidades o áreas de competencia dentro del grupo.
  8. Permitir ponderar la carga según la complejidad del tipo de trámite.
  9. Registrar el criterio y algoritmo que determinó cada asignación en la bitácora.
  10. Permitir reasignaciones autorizadas por supervisores.
  11. Evitar que dos asignaciones simultáneas excedan los límites máximos de carga.
  12. Permitir que un supervisor modifique la asignación cuando exista una causa justificada.
- **Comportamiento Esperado:**

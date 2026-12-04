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
  Las tareas podrán asignarse automáticamente al responsable elegible con menor carga o siguiendo el criterio de distribución configurado.
- **Criterios de Aceptación:**
  - [ ] Distribuir varias tareas consecutivas mediante Round-Robin y verificar rotación equitativa.
  - [ ] Distribuir tareas considerando la carga actual de trabajo de los revisores.
  - [ ] Excluir de la asignación a un usuario marcado con licencia o inactivo.
  - [ ] Comprobar que se respetan los límites máximos de asignación concurrente.
  - [ ] Ejecutar asignaciones concurrentes y verificar que no se produzcan sobrecargas.
  - [ ] Consultar el registro de auditoría de asignación automática.
- **Estado:** [ ] Pendiente

---
---
### [TASK-397] [F23-Task20] [P2] [Analítica - Métricas, Analítica y Supervisión del Rendimiento de Procesos]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task11`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-027, F23-030, F23-012.
- **Problema Detectado:**
  No existe una herramienta suficientemente desarrollada para identificar cuellos de botella, medir tiempos de resolución y supervisar el rendimiento de los departamentos.
- **Requisitos Funcionales:**
  1. Calcular tiempo total de resolución de inicio a fin del trámite.
  2. Calcular tiempo promedio de atención por etapa.
  3. Calcular tiempos de espera en cola antes de ser tomado por el revisor.
  4. Calcular tiempos efectivos de atención activa.
  5. Medir porcentajes de cumplimiento de SLA por departamento y trámite.
  6. Identificar etapas y transiciones que concentran los mayores retrasos (cuellos de botella).
  7. Identificar responsables o departamentos con cargas excesivas o demoras recurrentes.
  8. Medir volúmenes de solicitudes recibidas, aprobadas, rechazadas, devueltas y pendientes.
  9. Permitir filtrar métricas por departamento, ciclo lectivo, tipo de operación y revisor.
  10. Mostrar tendencias históricas y evolución de tiempos de respuesta.
  11. Permitir comparar periodos académicos o meses de gestión.
  12. Identificar procesos que permanecen estancados o bloqueados por dependencias externas.
  13. Exportar resultados en formatos estructurados (CSV/JSON/PDF).
  14. Separar las métricas operativas de datos personales innecesarios para privacidad.
  15. Permitir configurar umbrales de alerta temprana por acumulación de trabajo.
- **Comportamiento Esperado:**
  La dirección y los responsables departamentales podrán identificar qué procesos tardan más, dónde se acumulan las tareas y qué áreas necesitan redistribución de responsabilidades.
- **Criterios de Aceptación:**
  - [ ] Generar procesos de prueba con diferentes tiempos de resolución.
  - [ ] Consultar el cuadro de mando de analítica de procesos y verificar la exactitud de los tiempos calculados.
  - [ ] Comparar rendimiento entre departamentos o etapas.
  - [ ] Filtrar indicadores por ciclo lectivo y tipo de trámite.
  - [ ] Identificar correctamente una etapa con cuello de botella simulado.
  - [ ] Exportar las métricas y comprobar su consistencia con los datos reales.
  - [ ] Verificar los controles RBAC sobre la visualización de analíticas departamentales.
- **Estado:** [ ] Pendiente

---
---
### [TASK-398] [F23-Task21] [P2] [Gestión Documental - Administración Avanzada del Archivo y Conservación de Trámites]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task06`, `F23-Task13`.
- **Capacidades Relacionadas:** F23-020.
- **Problema Detectado:**
  El archivo de trámites está implementado parcialmente y su depuración es principalmente manual.
- **Requisitos Funcionales:**
  1. Establecer políticas de conservación y retención por tipo de trámite según directrices institucionales.
  2. Archivar automáticamente los procesos finalizados cuando expire su periodo activo.
  3. Diferenciar formalmente el estado de archivo histórico de la eliminación física de registros.
  4. Mantener acceso de sólo lectura autorizado a los expedientes archivados.
  5. Conservar documentos, firmas digitales y referencias asociadas en almacenamiento seguro.
  6. Permitir búsquedas históricas sobre el archivo pasivo por CUV, fecha o solicitante.
  7. Establecer restricciones estrictas de eliminación física según las leyes de retención aplicables.
  8. Permitir la exportación íntegra de expedientes archivados en paquetes estructurados.
  9. Registrar todas las operaciones de archivo, desarchivo y consulta en la bitácora de seguridad.
  10. Evitar que las tareas de depuración eliminen registros requeridos por otros módulos contables o académicos.
- **Comportamiento Esperado:**
  Los procesos resueltos podrán pasar a un almacenamiento histórico organizado, sin perder su trazabilidad ni sus relaciones institucionales.
- **Criterios de Aceptación:**
  - [ ] Archivar un trámite finalizado y verificar su traslado a la partición o estado de archivo.
  - [ ] Consultar el trámite archivado mediante búsqueda por identificador y verificar lectura correcta.
  - [ ] Comprobar que conserva intactos los documentos adjuntos y las firmas registradas.
  - [ ] Intentar archivar un proceso activo y comprobar que la operación es rechazada.
  - [ ] Ejecutar una política de retención automática y verificar la integridad de las referencias vinculadas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-399] [F23-Task22] [P2] [Monitoreo y Salud - Supervisión de Disponibilidad y Salud de Servicios Distribuidos]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `CatalogoServicios`, `F23-Task04`, `F23-Task05`.
- **Capacidades Relacionadas:** F23-024, F23-026.
- **Problema Detectado:**
  Existe una herramienta de supervisión parcial, pero no ofrece una visión completa de la disponibilidad de todas las cuentas y servicios registrados.
- **Requisitos Funcionales:**
  1. Consultar periódicamente la disponibilidad y latencia de cada microservicio registrado (Health Check).
  2. Verificar la comunicación bidireccional con cada endpoint Apps Script.
  3. Comprobar la validez de la autenticación HMAC y autorizaciones de acceso.
  4. Identificar fallos de acceso o errores de permisos hacia los Spreadsheets subyacentes.
  5. Registrar tiempos de respuesta y latencia de red.
  6. Clasificar el estado del servicio en: `Disponible`, `Degradado`, `Desconectado`, `ErrorAutenticacion`.
  7. Registrar fecha y hora de la última comunicación exitosa con cada nodo.
  8. Identificar patrones de fallos continuos o intermitentes.
  9. Notificar inmediatamente a los administradores ante caídas de servicios críticos.
  10. Mostrar un panel centralizado de salud de infraestructura distribuida en tiempo real.
  11. Permitir consultar el historial cronológico de incidentes por servicio.
  12. Detectar servicios que dejaron de responder tras un nuevo despliegue o rotación de credenciales.
- **Comportamiento Esperado:**
  El administrador podrá identificar qué servicios funcionan, cuáles tienen problemas de autorización y cuáles están completamente desconectados.
- **Criterios de Aceptación:**
  - [ ] Supervisar dos servicios pertenecientes a cuentas de Google diferentes.
  - [ ] Simular la desconexión de uno de ellos y verificar su detección y marcación como `Desconectado`.
  - [ ] Restablecer el servicio y verificar la actualización automática a `Disponible`.
  - [ ] Simular un error de clave HMAC y verificar que se distingue de una caída física de red.
  - [ ] Consultar el panel central de salud y el historial de eventos de disponibilidad.
- **Estado:** [ ] Pendiente

---
---
### [TASK-400] [F23-Task23] [P2] [Rendimiento y Cuotas - Optimización del Motor de Flujos y Consumo de Cuotas de Google Apps Script]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `backend/developer-service/Code.gs`
- **Dependencias Expuestas:** `F23-Task03`, `F23-Task12`, `F23-Task14`.
- **Capacidades Relacionadas:** F23-011, F23-009, F23-014.
- **Problema Detectado:**
  Las operaciones sincrónicas, las consultas repetidas y el almacenamiento centralizado pueden generar contención, consumo elevado de cuotas y fallos por límites de ejecución.
- **Requisitos Funcionales:**
  1. Medir y supervisar el consumo de recursos por servicio y cuenta propietaria (llamadas `UrlFetchApp`, operaciones `SpreadsheetApp`, triggers).
  2. Registrar tiempos de ejecución de cada endpoint Apps Script.

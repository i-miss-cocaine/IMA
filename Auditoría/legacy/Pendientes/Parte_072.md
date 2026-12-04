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
  3. Reducir lecturas y escrituras redundantes utilizando arreglos en memoria y operaciones por lotes.
  4. Agrupar operaciones compatibles en una única llamada de almacenamiento.
  5. Utilizar caché en memoria (`CacheService`) exclusivamente para datos cuya consistencia eventual sea admisible.
  6. Implementar paginación obligatoria en consultas extensas de trámites y bandejas de trabajo.
  7. Evitar recuperar todas las filas de la hoja para renderizar vistas de pendientes.
  8. Procesar lotes con límites de tamaño adaptativos.
  9. Supervisar bloqueos de concurrencia y tiempos de espera en `LockService`.
  10. Distribuir la carga de I/O entre múltiples particiones de Spreadsheets según el catálogo institucional.
  11. Incorporar indicadores de consumo y alertas tempranas por proximidad al 80% de las cuotas diarias de Google.
  12. Permitir configurar umbrales de advertencia personalizados por servicio.
  13. Diferenciar límites por usuario, por proyecto Apps Script y por cuenta de Google Workspace.
  14. Evitar que la distribución de cuentas se utilice indebidamente para evadir políticas o restricciones de Google.
- **Comportamiento Esperado:**
  El sistema deberá mantener un rendimiento estable, identificar los servicios sobrecargados y distribuir operaciones cuando la arquitectura y las autorizaciones lo permitan.
- **Criterios de Aceptación:**
  - [ ] Ejecutar pruebas de carga sintéticas y medir tiempos de respuesta y llamadas a Google APIs.
  - [ ] Comprobar que las consultas paginadas reducen drásticamente la transferencia de datos innecesarios.
  - [ ] Simular límites de ejecución de 6 minutos y comprobar que los trabajos extensos se fraccionan de forma reanudable.
  - [ ] Comparar métricas de consumo de celdas y tiempo de ejecución antes y después de la optimización.
  - [ ] Verificar que el uso de caché no genera inconsistencias en estados de decisiones críticas.
- **Ampliación C1.26 / FASE2-T19:** La regla de utilizar `CacheService` solo para datos que admiten consistencia eventual debe aplicarse expresamente a decisiones de autorización, estado de cuenta, delegaciones, permisos y datos financieros. Las cachés de seguridad requieren identidad, TTL acotado e invalidación verificable; los fallos de la fuente de verdad deben distinguirse de la ausencia legítima de datos. La caché local IndexedDB debe exponer antigüedad y estado de sincronización, no presentar contenido vencido como confirmado.
- **Criterios adicionales:** Ninguna decisión crítica puede conceder permisos basándose en una entrada vencida ni en un fallback estático tras fallo de fuente. Los datos personales y respuestas idempotentes deben permanecer aislados por usuario. Las pruebas deben cubrir fuente caída, caché caliente/fría, expiración, mutación e identidad cruzada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-401] [F23-Task24] [P2] [Gobernanza - Mejora del Versionamiento y Compatibilidad de Definiciones de Workflow]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `FlujosAprobacion`, `F23-Task08`.
- **Capacidades Relacionadas:** F23-001, F23-031.
- **Problema Detectado:**
  El versionamiento secuencial de definiciones ya está implementado y verificado, pero necesita una administración más completa para soportar modificaciones estructurales y procesos en ejecución.
- **Requisitos Funcionales:**
  1. Conservar todas las versiones históricas publicadas de las definiciones de flujo.
  2. Permitir la comparación visual y estructural entre dos versiones de un mismo flujo (Diff de etapas y reglas).
  3. Identificar claramente adiciones, modificaciones y eliminaciones de etapas, responsables y compuertas.
  4. Permitir crear borradores de trabajo (`Borrador`) sin alterar el flujo activo en producción (`Publicado`).
  5. Ejecutar validaciones estructurales completas antes de autorizar la publicación de una nueva versión.
  6. Definir qué versión rige para las nuevas solicitudes iniciadas.
  7. Mantener vinculadas las instancias de trámites en curso a la versión exacta con la que fueron creadas.
  8. Permitir migraciones controladas de instancias activas hacia la nueva versión mediante procedimiento administrativo explícito.
  9. Registrar autor, fecha, hora y justificación de cada cambio de versión.
  10. Impedir que una actualización de configuración altere silenciosamente las reglas de trámites activos.
- **Comportamiento Esperado:**
  Las definiciones podrán evolucionar sin alterar las reglas que gobiernan las instancias que ya están en ejecución.
- **Criterios de Aceptación:**
  - [ ] Publicar una versión 1.0 de un flujo institucional.
  - [ ] Crear un borrador, modificar etapas y publicar la versión 2.0.
  - [ ] Comparar estructuralmente la versión 1.0 con la 2.0 e identificar diferencias.
  - [ ] Iniciar un trámite en v1.0 y otro en v2.0 y verificar que cada uno sigue su propia definición.
  - [ ] Comprobar que los trámites en curso en v1.0 no se ven afectados por la publicación de v2.0.
  - [ ] Ejecutar una migración controlada de prueba con autorización y verificar la actualización del puntero de versión.
- **Estado:** [ ] Pendiente

---
---
### [TASK-402] [F24-Task09] [P2] [Informes Personalizados - Constructor de Informes Personalizados y Plantillas Reutilizables]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Catálogo de informes (`F24-Task01`), diccionario semántico (`F24-Task02`), filtros normalizados (`F24-Task03`), exportador (`F24-Task08`).
- **Capacidades Relacionadas:** F24-020, F24-001.
- **Problema Detectado:**
  No existe una interfaz que permita a los usuarios autorizados adaptar informes seleccionando columnas, agrupaciones y criterios de consulta.
- **Requisitos Funcionales:**
  1. Incorporar un constructor visual de informes para usuarios con privilegios analíticos.
  2. Permitir seleccionar:
     - Informe o fuente de datos de origen.
     - Columnas visibles disponibles.
     - Orden de las columnas en la tabla.
     - Filtros aplicables por defecto.
     - Criterios de agrupación (por grado, por departamento, por cuenta).
     - Criterios de ordenamiento ascendente o descendente.
     - Cálculo de totales y subtotales.
     - Campos de resumen e indicadores clave.
     - Formato de visualización tabular o gráfica.
  3. Permitir guardar configuraciones como informes personalizados persistentes.
  4. Permitir duplicar una configuración existente como punto de partida.
  5. Permitir editar, renombrar y eliminar configuraciones propias.
  6. Permitir compartir informes configurados con otros usuarios o roles autorizados.
  7. Diferenciar:
     - Informes personales (visibles solo al creador).
     - Informes compartidos departamentales.
     - Plantillas institucionales oficiales.
  8. Permitir configurar permisos específicos de consulta, edición, exportación y programación.
  9. Restringir los campos disponibles en el constructor según el perfil del usuario autenticado.
  10. Utilizar el diccionario semántico para seleccionar indicadores existentes, evitando duplicar fórmulas.
  11. Incorporar vista previa interactiva antes de guardar la plantilla.
  12. Permitir que una plantilla guardada vuelva a ejecutarse en cualquier momento con datos actualizados.
- **Cambios Necesarios:**
  - Incorporar una estructura persistente para guardar configuraciones de informes en hoja `InformesPersonalizadosConfig`.
  - Crear la interfaz de construcción y edición de informes en el frontend.

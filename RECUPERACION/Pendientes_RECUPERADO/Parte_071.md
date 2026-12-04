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
  - Implementar validación de campos y combinaciones permitidas en el servidor.
  - Integrar el constructor con el catálogo general y las definiciones de indicadores.
  - Incorporar permisos específicos para administración de informes personalizados.
- **Comportamiento Esperado:**
  Un usuario autorizado podrá adaptar un informe a sus necesidades sin solicitar una modificación del código. Podrá guardar su configuración y volver a utilizarla con nuevos períodos o filtros.
  El constructor no deberá permitir ejecutar consultas arbitrarias ni acceder a campos restringidos.
- **Criterios de Aceptación:**
  - [ ] Un usuario autorizado puede crear y guardar una configuración personalizada de informe.
  - [ ] La configuración se conserva íntegra al cerrar sesión y volver a abrir el informe.
  - [ ] Los filtros y columnas guardados se aplican correctamente en la consulta.
  - [ ] Los usuarios sin permisos de edición no pueden modificar plantillas institucionales oficiales.
  - [ ] Los campos restringidos o confidenciales no aparecen disponibles en el constructor.
  - [ ] Una configuración personalizada utiliza estrictamente las fórmulas centrales de los indicadores.
  - [ ] Duplicar un informe crea una copia independiente sin alterar el original.
  - [ ] Eliminar una configuración personal no afecta los datos fuente ni otros informes institucionales.
  - [ ] Los informes compartidos respetan los permisos de acceso asignados.
- **Estado:** [ ] Pendiente

---
---
### [TASK-403] [F24-Task12] [P2] [Gobierno Institucional - Sistema Institucional de Metas, Objetivos y Cumplimiento de Indicadores]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `backend/academic-service/Code.gs`
  - `js/ui-common.js`
- **Dependencias Expuestas:** Diccionario semántico (`F24-Task02`), series históricas (`F24-Task07`), paneles por rol (`F24-Task13`).
- **Capacidades Relacionadas:** F24-021, F24-008.
- **Problema Detectado:**
  No existe una estructura para registrar metas institucionales y comparar los resultados reales con los objetivos establecidos.
- **Requisitos Funcionales:**
  1. Incorporar un registro central de metas institucionales en hoja `MetasIndicadoresInstitucionales`.
  2. Permitir asociar cada meta con un indicador del diccionario semántico centralizado.
  3. Configurar en cada meta:
     - Nombre de la meta.
     - Descripción y justificación estratégica.
     - Indicador asociado (`indicadorId`).
     - Valor objetivo cuantitativo.
     - Unidad de medida correspondiente.
     - Período de evaluación (año lectivo, semestre, mes).
     - Área responsable (Académica, Financiera, Administrativa).
     - Departamento específico.
     - Usuario responsable asignado.
     - Fecha de inicio.
     - Fecha de finalización.
     - Estado (`Planificada`, `EnSeguimiento`, `Cumplida`, `NoCumplida`, `Cancelada`).
  4. Permitir definir metas institucionales globales, departamentales y académicas por grado/sección.
  5. Incorporar metas financieras cuando existan datos presupuestarios compatibles.
  6. Permitir consultar en tiempo real:
     - Valor objetivo planeado.
     - Valor actual alcanzado.
     - Diferencia absoluta y desvío.
     - Porcentaje de cumplimiento alcanzado.
     - Evolución del cumplimiento a lo largo del período.
  7. Mantener historial de modificaciones de metas y reajustes aprobados.
  8. Permitir establecer metas sucesivas por períodos continuos.
  9. Diferenciar formalmente metas alcanzadas, en curso, vencidas y aquellas sin datos suficientes.
  10. Restringir la creación, reajuste y eliminación de metas exclusivamente a perfiles autorizados (Dirección y Administrador).
- **Cambios Necesarios:**
  - Incorporar almacenamiento de metas en base de datos persistente.
  - Integrar las metas con las fórmulas del diccionario de indicadores.
  - Crear interfaz de configuración y seguimiento visual de metas (barras de avance y porcentajes).
  - Integrar resultados de cumplimiento en los paneles de control por rol.
  - Incorporar historial de auditoría para modificaciones de objetivos.
- **Comportamiento Esperado:**
  Dirección podrá definir objetivos institucionales y consultar su cumplimiento. Los responsables de cada área podrán consultar las metas correspondientes a sus departamentos.
  Los resultados se calcularán utilizando el indicador asociado, sin crear fórmulas paralelas.
- **Criterios de Aceptación:**
  - [ ] Una meta tiene un indicador, período y responsable claramente identificables.
  - [ ] El valor actual alcanzado coincide exactamente con el cálculo del indicador correspondiente.
  - [ ] El porcentaje de cumplimiento se calcula correctamente en base al objetivo.
  - [ ] Las metas vencidas se identifican y clasifican automáticamente.
  - [ ] Los cambios en los objetivos de una meta conservan su trazabilidad histórica de modificaciones.
  - [ ] Los usuarios sin permisos no pueden crear, alterar ni eliminar metas institucionales.
  - [ ] Los períodos sin datos operativos no generan porcentajes de cumplimiento ficticios.
  - [ ] Los cuadros de mando muestran de forma clara y fidedigna el progreso de las metas.
- **Estado:** [ ] Pendiente

---
---
### [TASK-404] [F24-Task14] [P2] [Alertas y Monitoreo - Ampliación de Alertas Tempranas a Indicadores Financieros y Operativos]
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs`
  - `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Diccionario de indicadores (`F24-Task02`), metas (`F24-Task12`), paneles (`F24-Task13`).
- **Capacidades Relacionadas:** F24-022, F24-006, F24-007.
- **Problema Detectado:**
  Existe un mecanismo de alertas tempranas para riesgo académico, pero no se dispone de una cobertura equivalente para detectar situaciones relevantes en morosidad, gastos y otros indicadores financieros u operativos.
- **Requisitos Funcionales:**
  1. Ampliar el evaluador de alertas tempranas para procesar condiciones sobre indicadores institucionales financieros y operativos.
  2. Incorporar reglas configurables para:
     - Incremento anormal de la morosidad institucional (ej. mora > 15% de cartera activa).
     - Disminución crítica en la recuperación de cobros mensuales.
     - Sobrecostos en órdenes de compra y requisiciones de almacén.
     - Desviaciones presupuestarias superiores a umbrales configurados por partida.
     - Incrementos inusuales de gastos imprevistos en caja chica o cuentas por pagar.
     - Caídas abruptas en la proyección de ingresos por mensualidades.
     - Acumulación excesiva de trámites administrativos pendientes en secretaría u orientación.
     - Aumento injustificado en los tiempos promedio de resolución de trámites.
  3. Permitir configurar umbrales de activación por período y área responsable.
  4. Definir usuarios y roles destinatarios de las alertas según el departamento afectado.
  5. Incorporar niveles de severidad (`Baja`, `Media`, `Alta`, `Crítica`).
  6. Evitar el despacho repetitivo de alertas ante una misma condición persistente.
  7. Mantener un historial completo de alertas emitidas en hoja `AlertasInstitucionalesLogs`.
  8. Permitir reconocer, documentar revisión y cerrar formalmente una alerta activa.
  9. Identificar con precisión el indicador, período y condición cuantitativa que originaron la alerta.
  10. Mantener estricta separación de acceso entre alertas académicas, financieras y operativas.
  11. Restringir la visualización y gestión de alertas según el perfil y permisos del usuario.
- **Cambios Necesarios:**
  - Extender el evaluador de alertas existente en el backend (`evaluateAndDispatchInstitutionalAlerts`).
  - Integrar las reglas de evaluación con el diccionario centralizado de indicadores.
  - Incorporar interfaz de configuración de umbrales para administradores.
  - Integrar las alertas en los paneles de control y en el centro de notificaciones multicanal.
  - Incorporar máquina de estados para el seguimiento de alertas (`Activa`, `EnRevision`, `Mitigada`, `Cerrada`).
- **Comportamiento Esperado:**
  Cuando un indicador alcance una condición configurada, el sistema generará una alerta para los responsables correspondientes.
  Las alertas deben ser señales de revisión, no conclusiones automáticas de fraude, negligencia o incumplimiento.
- **Criterios de Aceptación:**
  - [ ] Una condición que supera el umbral configurado genera una alerta institucional estructurada.
  - [ ] Una condición que permanece dentro de los rangos normales no genera alertas espurias.
  - [ ] La alerta identifica claramente el indicador, período, valor observado y umbral límite.
  - [ ] Los destinatarios de la notificación corresponden exclusivamente a los roles autorizados para el área.
  - [ ] Una misma condición no resuelta no produce notificaciones duplicadas ilimitadas.
  - [ ] Los responsables autorizados pueden reconocer y cerrar formalmente la alerta.
  - [ ] El historial de alertas conserva todos los cambios de estado y notas de revisión.
  - [ ] Las alertas académicas preexistentes siguen funcionando correctamente sin regresiones.
- **Estado:** [ ] Pendiente

---
---
### [TASK-405] [F24-Task15] [P2] [Eficiencia Operativa - Indicadores de Tiempos de Resolución y Eficiencia Administrativa]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`

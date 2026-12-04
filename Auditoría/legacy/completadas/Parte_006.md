  8. Existe un procedimiento claro para detectar y resolver inconsistencias posteriores a la restauración.
- **Estado:** [X] Completada

### [X] [FASE2-T12] Establecer criterios medibles para evolucionar hacia almacenamiento transaccional
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Métricas operativas, contratos de comunicación, identificadores institucionales y estrategia de respaldo.
- **Descripción del Alcance:**
  1. Inventariar las entidades y operaciones que dependen de hojas de cálculo.
  2. Identificar las operaciones que requieren actualizaciones coordinadas de varias entidades.
  3. Medir volúmenes, crecimiento, concurrencia, latencia, errores y tiempo de ejecución.
  4. Identificar las consultas que se degradan con el crecimiento de los datos.
  5. Establecer umbrales de evaluación basados en pruebas y límites documentados.
  6. Definir criterios para determinar si las hojas de cálculo siguen siendo adecuadas para cada tipo de operación.
  7. Evaluar las alternativas de almacenamiento según transacciones, integridad referencial, consultas, costes, mantenimiento y recuperación.
  8. Diseñar una migración que preserve identificadores, relaciones, historial y permisos.
  9. Definir cómo se sincronizarían los datos durante una migración gradual, si fuera necesaria.
  10. Incluir validación de integridad, pruebas de aceptación y plan de reversión.
  11. Evitar mantener dos fuentes de verdad editables sin una política explícita de sincronización.
- **Criterios de Aceptación:**
  1. Cada conjunto de datos crítico tiene documentado su almacenamiento y sus principales operaciones.
  2. Las decisiones de escalabilidad se apoyan en métricas o pruebas reproducibles.
  3. Los umbrales de migración tienen un criterio de activación verificable.
  4. La evaluación compara requisitos transaccionales, integridad, capacidad, mantenimiento y recuperación.
  5. El plan de migración contempla identificadores, relaciones, historial, permisos, validación y reversión.
  6. La estrategia evita escrituras contradictorias en fuentes paralelas.
  7. No se ejecuta una migración únicamente por superar un número arbitrario de filas.
- **Estado:** [X] Completada

### [X] [FASE2-T13] Documentar el mapa de dependencias y las responsabilidades de los servicios
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 1)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `MapaDependencias.md`, `js/config.js`
- **Dependencias Expuestas:** Inventario real de servicios, contratos API y pruebas de integración.
- **Descripción del Alcance:**
  1. Mantener un inventario de servicios, módulos, funciones públicas, consumidores y fuentes de datos.
  2. Identificar qué servicio es responsable de cada operación y entidad.
  3. Documentar dependencias síncronas y procesos automáticos.
  4. Identificar ciclos, duplicaciones de responsabilidad y llamadas directas que eviten los contratos establecidos.
  5. Registrar las configuraciones y permisos necesarios para ejecutar cada servicio.
  6. Relacionar cada operación crítica con sus pruebas de integración y de regresión.
  7. Documentar los límites de responsabilidad entre departamentos sin impedir las dependencias legítimas.
  8. Facilitar la detección del impacto de un cambio de contrato, catálogo o identificador.
- **Criterios de Aceptación:**
  1. Cada servicio relevante tiene una responsabilidad documentada.
  2. Sus operaciones públicas y consumidores pueden identificarse.
  3. Las dependencias entre servicios pueden seguirse desde el código o las pruebas.
  4. Los ciclos y las responsabilidades duplicadas están identificados y tienen una decisión documentada.
  5. Cada cambio crítico puede relacionarse con los componentes y pruebas que podrían verse afectados.
  6. El mapa coincide con la implementación inspeccionada y no se limita a reproducir la arquitectura prevista.
- **Estado:** [X] Completada

### [X] [FASE2-T14] Incorporar pruebas de integración y regresión para las operaciones interdepartamentales
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 1-7)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Contratos API, identificadores, idempotencia, concurrencia y eventos.
- **Descripción del Alcance:**
  1. Crear un conjunto de pruebas de integración para las operaciones que atraviesan varios servicios.
  2. Incluir casos de éxito, validación, autorización, fallos de red, tiempos de espera y recuperación.
  3. Verificar la consistencia de los datos persistidos, no solo el contenido de las respuestas.
  4. Incorporar casos de solicitudes repetidas y operaciones concurrentes.
  5. Comprobar las relaciones entre identificadores y referencias compartidas.
  6. Incluir pruebas de procesos automáticos y eventos.
  7. Mantener los datos de prueba aislados de la información real de la institución.
  8. Permitir repetir las pruebas con resultados comparables.
  9. Registrar qué casos se ejecutaron, cuáles pasaron y cuáles fallaron.
  10. Establecer qué pruebas son obligatorias antes de liberar modificaciones en contratos o mecanismos de interoperabilidad.
- **Criterios de Aceptación:**
  1. Las operaciones interdepartamentales críticas tienen pruebas reproducibles.
  2. Las pruebas verifican tanto las respuestas como los cambios persistidos.
  3. Los fallos de autorización, cuota y dependencia se detectan de forma explícita.
  4. Los casos de concurrencia y repetición no producen duplicaciones ni pérdida de integridad.
  5. Las pruebas no modifican información real de producción.
  6. Los resultados identifican el caso ejecutado, el resultado esperado y el observado.
  7. Un cambio incompatible provoca el fallo de las pruebas correspondientes.
  8. La cobertura informada distingue pruebas existentes, pruebas ejecutadas y criterios realmente satisfechos.
- **Estado:** [X] Completada

### [X] [FASE2-T15] Establecer procedimientos de reconciliación para datos y operaciones inconsistentes
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 5)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `backend/accounting-service/Code.gs`, `backend/academic-service/Code.gs`
- **Dependencias Expuestas:** Identificadores institucionales, trazabilidad, almacenamiento y estrategia de recuperación.
- **Descripción del Alcance:**
  1. Identificar las entidades y operaciones que mantienen información relacionada en más de un componente.
  2. Definir qué servicio es responsable de resolver cada discrepancia.
  3. Detectar referencias huérfanas, registros duplicados, estados incompatibles y operaciones pendientes.
  4. Registrar la causa, la fecha y las entidades afectadas.
  5. Diferenciar la corrección automática segura de los casos que requieren revisión autorizada.
  6. Evitar eliminar o sobrescribir información sin conservar la trazabilidad necesaria.
  7. Permitir ejecutar reconciliaciones de forma controlada y repetible.
  8. Establecer reglas para priorizar datos, resolver conflictos y preservar historiales.
  9. Evitar que la reconciliación repita pagos, notificaciones o documentos ya emitidos.
- **Criterios de Aceptación:**
  1. Las pruebas pueden introducir inconsistencias controladas y comprobar que se detectan.
  2. Los reportes identifican los registros afectados y el tipo de discrepancia.
  3. Una reconciliación no altera registros ajenos al caso evaluado.
  4. Las operaciones repetidas de reconciliación no crean nuevas discrepancias ni duplican efectos secundarios.
  5. Los casos que no puedan resolverse automáticamente quedan pendientes de revisión y no se marcan como corregidos.
  6. Las correcciones mantienen las relaciones e historiales que deban preservarse.
  7. Cada modificación resultante puede rastrearse hasta la incidencia que la originó.
- **Estado:** [X] Completada

### [X] [FASE2-T16] Optimizar la recuperación de errores y el comportamiento de los servicios degradados
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 2)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/api.js`, `js/ui-common.js`
- **Dependencias Expuestas:** `js/api.js`, contratos API, idempotencia y componentes que muestran resultados de solicitudes.
- **Descripción del Alcance:**
  1. Clasificar los fallos según su causa y posibilidad de recuperación.
  2. Diferenciar los datos almacenados en caché, las respuestas de respaldo y los resultados confirmados por el servidor.
  3. Impedir que una respuesta de fallback se interprete como confirmación de una escritura.
  4. Definir qué operaciones de lectura pueden mostrar datos antiguos y cómo se informa de su antigüedad.
  5. Definir qué operaciones deben bloquearse cuando no puede verificarse el estado actual.
  6. Evitar reintentos automáticos de operaciones no idempotentes.
  7. Permitir recuperar la sesión de trabajo cuando una solicitud falla temporalmente.
  8. Presentar mensajes comprensibles y accionables sin exponer detalles técnicos sensibles.
  9. Registrar el error original y el resultado del mecanismo de recuperación.
  10. Evitar que una respuesta parcial elimine o sobrescriba datos válidos en la interfaz.
- **Criterios de Aceptación:**
  1. Una lectura fallida puede mostrar datos de respaldo únicamente cuando la política de esa función lo permita.
  2. Los datos antiguos se identifican como tales cuando sea relevante.
  3. Una escritura fallida nunca se presenta como completada sin confirmación válida.
  4. La interfaz permite distinguir entre error, resultado confirmado y dato de respaldo.
  5. Los reintentos respetan las reglas de idempotencia.
  6. La recuperación de una solicitud no sobrescribe cambios válidos realizados por otra operación.
  7. Los mensajes de error indican qué acción puede realizar el usuario sin afirmar resultados no confirmados.
- **Estado:** [X] Completada

### [X] [T-UX-04] Indicador e Badge de Frescura de Datos Sincronizados con Trigger Manual
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 9)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Vistas de lista y datos dinámicos.
- **Descripción del Alcance:**
  1. `window.renderDataFreshnessBadge(containerId, lastSyncTimestamp)` muestra frescura de datos.
- **Criterios de Aceptación:**
  - Badge visible notificando tiempo transcurrido desde la última sincronización.
- **Estado:** [X] Completada

### [X] [T-UX-07] Indicador Discreto de Estado de Conexión En Línea / Offline
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 10)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** `#online-status-badge`.
- **Descripción del Alcance:**
  1. Indicador discreto de estado en línea `#online-status-badge`.
- **Criterios de Aceptación:**
  - Badge discreto en esquina inferior izquierda sin tapar contenido principal.
- **Estado:** [X] Completada

### [X] [T-UX-08] Botón y Flujo Discreto de Reporte de Problemas Técnicos
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 10)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `#btn-global-report-issue`, `#modal-report-issue`.
- **Descripción del Alcance:**
  1. Botón flotante discreto e interactivo para reporte de problemas.
- **Criterios de Aceptación:**
  - Formulario discreto con validación y confirmación al usuario.
- **Estado:** [X] Completada

### [X] [T-UX-21] Completar el indicador de frescura de datos y los estados de sincronización
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 9)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** `window.renderDataFreshnessBadge`, listas, paneles y operaciones de actualización de datos.
- **Descripción del Alcance:**
  1. Mostrar la última actualización efectiva cuando el dato esté disponible.
  2. Diferenciar datos actualizados, desactualizados, pendientes y con error de sincronización.
  3. Proporcionar una acción de actualización manual cuando sea aplicable.
  4. Actualizar el indicador después de una sincronización confirmada.
- **Criterios de Aceptación:**
  - La fecha y hora mostradas corresponden a una actualización efectiva.
  - Una actualización fallida no renueva la marca de tiempo.
- **Estado:** [X] Completada

### [X] [T-UX-22] Corregir el significado y el comportamiento del indicador de estado en línea
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 18)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** `#online-status-badge` y la lógica de conectividad utilizada por la interfaz.
- **Descripción del Alcance:**
  1. Diferenciar conectividad del dispositivo, disponibilidad del servicio y presencia de un usuario cuando corresponda.
  2. Mostrar el estado únicamente con el significado que pueda verificarse.
  3. Presentar el indicador de forma discreta.
- **Criterios de Aceptación:**
  - Los estados representan hechos comprobables.
  - Se prueba la pérdida y recuperación de conexión.
- **Estado:** [X] Completada

### [X] [T-UX-23] Completar el flujo de reporte de problemas y soporte
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 19)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `js/ui-common.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** `#btn-global-report-issue`, `#modal-report-issue` y el servicio de recepción de reportes.
- **Descripción del Alcance:**
  1. Mantener un acceso discreto y fácil de encontrar.
  2. Solicitar una descripción comprensible del problema.
  3. Validar campos obligatorios y longitud significativa.
  4. Registrar el reporte en un destino real en `TicketsReporteProblemas`.
- **Criterios de Aceptación:**
  - El acceso se encuentra disponible en los contextos autorizados.
  - La descripción se valida antes del envío.
  - Los reportes válidos se registran en el destino correspondiente.
- **Estado:** [X] Completada

### [X] [T-UX-24] Normalizar las acciones, los estados y la jerarquía visual institucional
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 17)
- **Severidad/Clasificación:** Medio
- **Archivos Involucrados:** `css/style.css`, `js/ui-common.js`
- **Dependencias Expuestas:** `css/style.css`, encabezados, botones, formularios, tablas, tarjetas, modales, mensajes y menús.
- **Descripción del Alcance:**
  1. Mantener una jerarquía clara entre acciones principales y secundarias.
  2. Unificar los estilos de controles equivalentes.
  3. Normalizar los estados de éxito, error, advertencia, carga y ausencia de datos.
- **Criterios de Aceptación:**
  - Los botones equivalentes mantienen una jerarquía y apariencia coherentes.
  - Los estados equivalentes se representan de manera consistente.
- **Estado:** [X] Completada


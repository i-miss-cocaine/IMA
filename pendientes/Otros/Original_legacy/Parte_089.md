  6. Identificar operaciones parcialmente completadas que necesiten reconciliación.
  7. Definir puntos de recuperación y objetivos de tiempo de restauración acordes con las necesidades institucionales.
  8. Mantener registros de creación, validación y restauración de respaldos.
  9. Evitar que una restauración vuelva a ejecutar notificaciones, pagos u otros efectos secundarios.
  10. Determinar si los respaldos están protegidos frente a pérdida de acceso a la cuenta o al almacenamiento principal.
- **Criterios de Aceptación:**
  1. Un respaldo válido puede restaurarse en un entorno de prueba.
  2. Un respaldo incompleto o alterado se detecta antes de utilizarlo.
  3. La restauración conserva identificadores y relaciones entre entidades.
  4. La restauración no sobrescribe producción durante las pruebas.
  5. Los registros restaurados pueden compararse con el origen mediante verificaciones de integridad.
  6. Los procesos automáticos no repiten efectos secundarios únicamente por restaurar datos.
  7. Se documentan los tiempos medidos de respaldo y recuperación.
  8. Existe un procedimiento claro para detectar y resolver inconsistencias posteriores a la restauración.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T13 | Fuentes: completadas.md -->
### [ ] [FASE2-T13] Documentar el mapa de dependencias y las responsabilidades de los servicios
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
- **Estado:** Pendiente

---

<!-- ID: FASE2-T14 | Fuentes: completadas.md -->
### [ ] [FASE2-T14] Incorporar pruebas de integración y regresión para las operaciones interdepartamentales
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
- **Estado:** Pendiente

---

<!-- ID: FASE2-T15 | Fuentes: completadas.md -->
### [ ] [FASE2-T15] Establecer procedimientos de reconciliación para datos y operaciones inconsistentes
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
- **Estado:** Pendiente

---

<!-- ID: FASE2-T16 | Fuentes: completadas.md -->
### [ ] [FASE2-T16] Optimizar la recuperación de errores y el comportamiento de los servicios degradados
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
- **Estado:** Pendiente

---

<!-- ID: FASE2-T17 | Fuentes: completadas.md -->
### [ ] [FASE2-T17] Incorporar una política de versionado y evolución de configuraciones compartidas
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 3)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/config.js`, `backend/user-service/Code.gs`
- **Dependencias Expuestas:** Contratos API, fuente de verdad de catálogos y configuración central.
- **Descripción del Alcance:**
  1. Identificar las configuraciones y catálogos que requieren versionado.
  2. Registrar la versión o fecha de actualización cuando resulte necesario.
  3. Definir compatibilidad entre versiones.
  4. Permitir detectar consumidores desactualizados.
  5. Mantener la interpretación de registros históricos.
  6. Documentar cómo se retiran versiones antiguas y cómo se recupera una configuración incorrecta.
- **Criterios de Aceptación:**
  1. Las configuraciones críticas pueden identificarse por versión o mecanismo equivalente.
  2. Un consumidor incompatible detecta la incompatibilidad en lugar de utilizar datos incorrectos.
  3. Los registros históricos siguen siendo interpretables tras una actualización.
  4. Una actualización de configuración puede validarse antes de aplicarse a todos los consumidores.
  5. Existe un procedimiento de reversión para los cambios de configuración que lo requieran.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T18 | Fuentes: completadas.md -->
### [ ] [FASE2-T18] Crear un tablero de salud e interoperabilidad institucional
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 7)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `js/ui-common.js`, `js/api.js`
- **Dependencias Expuestas:** Métricas operativas, trazabilidad y mecanismos de salud de servicios.
- **Descripción del Alcance:**
  1. Mostrar el estado operativo de cada servicio relevante.
  2. Diferenciar disponibilidad, latencia, tasa de errores, cuota, procesos pendientes y eventos fallidos.
  3. Mostrar la última actualización de cada indicador.
  4. Identificar las dependencias que provocan una degradación.
  5. Permitir filtrar por servicio, periodo y tipo de incidencia.
  6. Restringir el acceso a personal autorizado.
  7. Evitar exponer datos personales, credenciales o información financiera.
  8. Enlazar los indicadores con registros de diagnóstico y acciones de recuperación, cuando existan.
- **Criterios de Aceptación:**
  1. Una caída simulada de un servicio se refleja en su estado.
  2. Los errores de una dependencia pueden distinguirse de los del servicio que la consume.
  3. Los indicadores muestran su periodo de medición y no se presentan como actuales si están desactualizados.
  4. Las incidencias pueden filtrarse y consultarse por personal autorizado.
  5. Los datos mostrados coinciden con las mediciones o registros reales disponibles.
  6. La interfaz no informa disponibilidad completa cuando existen operaciones críticas fallidas o pendientes.
- **Estado:** Pendiente

---

<!-- ID: FASE2-T19 | Fuentes: completadas.md -->
### [ ] [FASE2-T19] Optimizar la gestión de caché de datos institucionales
- **Origen del Hallazgo:** Auditoría de la Fase 2, octubre de 2026 (AUDITORIA_FASE2_ARQUITECTURA_INTEROPERABILIDAD.md - Área 1 & 3)
- **Severidad/Clasificación:** Bajo
- **Archivos Involucrados:** `backend/user-service/Code.gs`, `js/config.js`
- **Dependencias Expuestas:** Autorización, resolución de catálogos, configuración y métricas operativas.
- **Descripción del Alcance:**
  1. Inventariar las cachés existentes y los datos almacenados.
  2. Diferenciar datos relativamente estáticos de información sensible al tiempo, como permisos y estados de cuenta.
  3. Definir la vigencia apropiada para cada tipo de dato.
  4. Incorporar invalidación cuando se produzcan cambios que afecten a la validez de la caché.
  5. Evitar que una entrada obsoleta sustituya datos nuevos confirmados.
  6. Definir qué ocurre si la fuente de verdad no está disponible.
  7. Medir el impacto de la caché en latencia, consumo de cuotas y consistencia.
  8. Evitar almacenar información sensible en ámbitos compartidos sin separación por identidad.
- **Criterios de Aceptación:**
  1. Cada caché crítica tiene una política documentada de vigencia e invalidación.
  2. Los cambios de permisos se reflejan dentro del plazo definido.
  3. Los datos de diferentes usuarios no se mezclan.
  4. Los datos obsoletos no se presentan como confirmados cuando la función exige información actual.
  5. Las pruebas comparan el comportamiento con caché y sin caché.
  6. Las modificaciones conservan o mejoran el rendimiento sin debilitar la seguridad ni la integridad.
- **Estado:** Pendiente

---

<!-- ID: T-UX-01 | Fuentes: completadas.md -->
### [ ] [T-UX-01] Manejo Centralizado de Expiración de Sesión y Excepciones de Autorización
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 1)
- **Severidad/Clasificación:** Crítico
- **Archivos Involucrados:** `js/api.js`, `js/ui-common.js`, `js/auth.js`
- **Dependencias Expuestas:** `js/api.js`, `window.handleSessionExpired`, flujo de login.
- **Descripción del Alcance:**
  1. Detectar errores de sesión o permisos rechazados (`AUTH_PERMISSION_DENIED`) en `js/api.js`.
  2. Disparar el manejador `window.handleSessionExpired(reason)` limpiando almacenamiento local.
  3. Redirigir al usuario a `login.html?session_expired=...` desplegando banner informativo.
- **Criterios de Aceptación:**
  - Redirección limpia a login ante expiración de sesión sin errores no capturados.
- **Estado:** Pendiente

- **Origen del Hallazgo:** Auditoría de la Fase 3 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 1)

---

<!-- ID: T-UX-03 | Fuentes: completadas.md -->
### [ ] [T-UX-03] Módulo de Protección contra Pérdida de Cambios No Guardados en Formularios
- **Origen del Hallazgo:** Auditoría de la Fase 3, octubre de 2026 (AUDITORIA_FASE3_EXPERIENCIA_USUARIO_NAVEGACION.md - Área 6)
- **Severidad/Clasificación:** Alto
- **Archivos Involucrados:** `js/ui-common.js`
- **Dependencias Expuestas:** Formularios de edición en la app.
- **Descripción del Alcance:**
  1. `window.setupUnsavedChangesProtection(formElement)` detecta modificaciones sin guardar.
  2. Dispara confirmación `beforeunload` para evitar pérdida de datos accidental.
- **Criterios de Aceptación:**
  - Navegar fuera de un formulario sucio activa alerta de confirmación.

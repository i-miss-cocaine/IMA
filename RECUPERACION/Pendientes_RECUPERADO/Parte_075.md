  3. Incorporar control de versiones ante modificaciones estructurales.
  4. Definir respuestas consistentes con metadatos de ejecución.
  5. Incorporar paginación universal para resultados extensos.
  6. Incorporar límites adaptativos de consulta (rate limits).
  7. Relacionar cada contrato con su conector en el catálogo.
  8. Documentar ejemplos de solicitudes y respuestas para desarrolladores autorizados.
- **Comportamiento Esperado:**
  Los sistemas externos autorizados podrán interoperar con la plataforma mediante contratos claros y predecibles, garantizando seguridad, consistencia de datos y compatibilidad entre versiones.
- **Criterios de Aceptación:**
  - [ ] Consultar los contratos existentes en `CatalogoContratos` y verificar su integridad.
  - [ ] Verificar que los nuevos contratos de integración están debidamente registrados.
  - [ ] Probar solicitudes válidas e inválidas comprobando validación de esquemas.
  - [ ] Verificar que las respuestas siguen estrictamente la estructura JSON documentada.
  - [ ] Comprobar que los permisos institucionales se validan en el servidor antes de responder.
  - [ ] Probar solicitudes repetidas de operaciones de escritura y comprobar la idempotencia.
  - [ ] Verificar que los cambios de versión no rompen contratos anteriores sin un procedimiento de deprecación.
  - [ ] Comprobar que los mensajes de error no revelan información interna de infraestructura.
  - [ ] Verificar que la documentación de contratos corresponde fielmente a la implementación real.
- **Estado:** [ ] Pendiente

---
---
### [TASK-419] [F25-Task14] [P2] [Supervisión - Mejoras de Administración y Supervisión Centralizada de Integraciones]
- **Componentes Afectados:**
  - `backend/developer-service/Code.gs`
  - `backend/accounting-service/Code.gs`
  - `js/ui-common.js`
- **Estado de Partida:** Mejora sobre catálogo y trazabilidad existentes.
- **Dependencias Expuestas:** F25-001, F25-015 y F25-018.
- **Capacidades Relacionadas:** F25-018, F25-001, F25-015.
- **Problema que Resuelve:**
  La plataforma cuenta con registros de migración y eventos, pero necesita una experiencia unificada para supervisar la salud de las conexiones y detectar operaciones que requieren intervención.
- **Requisitos Funcionales:**
  1. Incorporar un panel de control y supervisión de integraciones externas con indicadores clave:
     - Total de integraciones registradas en el catálogo.
     - Cantidad de integraciones activas y en línea.
     - Cantidad de integraciones desconectadas o suspendidas.
     - Cantidad de integraciones con errores recurrentes.
     - Operaciones pendientes de procesamiento en colas.
     - Operaciones completadas satisfactoriamente en el día.
     - Operaciones fallidas que requieren atención.
     - Fecha y hora de la última ejecución global.
     - Fecha y hora de la última ejecución satisfactoria.
     - Errores más frecuentes categorizados.
     - Tiempo promedio de ejecución por conector.
     - Volumen total de registros procesados en el período.
  2. Acceso directo al detalle de cada integración y a sus bitácoras de auditoría.
  3. Alertas operativas estructuradas ante:
     - Credenciales de pasarelas o servicios a punto de vencer.
     - Autorización o token revocado por servicio externo.
     - Fallos repetidos de conexión o timeouts de red.
     - Importaciones masivas interrumpidas sin reanudar.
     - Webhooks de pago recibidos y no procesados.
     - Sincronizaciones con desfase superior al umbral configurado.
     - Plantillas o esquemas detectados como incompatibles.
     - Consumo cercano a límites de cuotas de Apps Script / Google APIs.
     - Operaciones marcadas para revisión manual obligatoria.
  4. Diferenciar alertas críticas de advertencias meramente informativas.
- **Cambios Necesarios:**
  1. Implementar servicio de métricas de integraciones en `developer-service` (`getIntegrationsHealthMetrics`).
  2. Integrar datos de `CatalogoIntegracionesExternas`, `AuditoriaMigraciones` y `RegistroEventos`.
  3. Crear vista de supervisión en el panel de administración institucional.
  4. Incorporar evaluador de alertas de salud de integraciones.
  5. Implementar filtros por conector, severidad y estado operativo.
- **Comportamiento Esperado:**
  Los administradores podrán conocer de un vistazo el estado de salud de todas las conexiones institucionales, anticiparse a caídas de servicio y atender operaciones con fallos sin demoras.
- **Criterios de Aceptación:**
  - [ ] Consultar el estado general de las integraciones en el panel de supervisión.
  - [ ] Verificar que los indicadores de salud proceden de operaciones reales registradas.
  - [ ] Identificar de forma inmediata integraciones con errores o desconectadas mediante alertas visuales.
  - [ ] Consultar el detalle de errores específicos de una conexión con un solo clic.
  - [ ] Verificar que las alertas operativas corresponden a condiciones reales y no espurias.
  - [ ] Comprobar que una integración inactiva no se presenta falsamente como operativa.
  - [ ] Verificar que los usuarios solo consultan información y métricas acordes a su perfil RBAC.
  - [ ] Comprobar que los indicadores de salud se actualizan inmediatamente después de cada ejecución.
- **Estado:** [ ] Pendiente

---
## FASE 26 — CONFIGURACIÓN INSTITUCIONAL Y PERSONALIZACIÓN
---
### [TASK-420] P2 — PRIORIDAD MEDIA

---
### [TASK-421] [F26-Task06] [P2] [Historial y Recuperación - Centro de Historial, Comparación y Restauración de Configuraciones Críticas]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - Hojas `ConfiguracionSistema`, `RegistroEventos`, `HistorialVersionesConfiguracion`
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F26-011, F26-012.
- **Estado de Partida:** Protección e historial completos y verificados; falta la herramienta de restauración identificada en el backlog.
- **Dependencias Expuestas:** Versionado actual de `ConfiguracionSistema`, `RegistroEventos`, roles y permisos, motor de precedencia (`F26-Task01`) e invalidación reactiva (`F26-Task05`).
- **Problema que Resuelve:**
  La plataforma ya restringe la modificación de configuraciones globales, mantiene versiones y registra eventos. Sin embargo, no dispone de un procedimiento funcional completo para restaurar una versión anterior de un parámetro modificado erróneamente. Se requiere ampliar la trazabilidad existente para ofrecer recuperación controlada, sin sustituir el sistema de auditoría ni eliminar su historial.
- **Requisitos Funcionales:**
  1. Consulta del historial de configuraciones:
     - Vista administrativa filtrable por parámetro, categoría, ámbito, departamento, usuario, fecha y versión.
     - Mostrar valor anterior, valor nuevo, usuario responsable, fecha/hora, motivo de cambio y versión resultante.
  2. Comparación visual y estructural de versiones (Diff):
     - Seleccionar dos versiones históricas y visualizar diferencias: valores anteriores vs nuevos, cambios de tipo, cambios de ámbito, parámetros agregados o desactivados y dependencias afectadas.
     - Proteger y enmascarar valores sensibles (claves API, credenciales).
  3. Restauración controlada de versiones (`rollbackSystemConfiguration`):
     - Restaurar una versión anterior creando una nueva versión secuencial basada en el valor histórico seleccionado.
     - Conservar la versión actual en el historial sin eliminar versiones intermedias ni reescribir la auditoría.
     - Registrar quién solicitó y ejecutó la restauración, valor anterior y restaurado, fecha y justificación.
     - Validar permisos elevados (`Administrador`/`Director`) y dependencias antes de confirmar.
     - Mostrar advertencia de impacto y solicitar confirmación explícita.
  4. Restauración selectiva:
     - Permitir restaurar parámetros individuales o conjuntos relacionados validando compatibilidad entre valores.
  5. Protección de información histórica:
     - La restauración de una configuración no debe modificar retroactivamente registros académicos, financieros o administrativos creados bajo la configuración previa.
  6. Integración con permisos y caché:
     - Invalidar reactivamente cachés tras la restauración (`F26-Task05`) y registrar eventos estructurados en `RegistroEventos`.
- **Cambios Necesarios:**
  - Incorporar almacenamiento de historial detallado en `HistorialVersionesConfiguracion`.
  - Implementar endpoint en backend `rollbackSystemConfiguration`.
  - Crear interfaz de usuario para consulta, comparación visual y botón de restauración con modal de confirmación.
  - Integrar la restauración con el motor de precedencia e invalidación de caché.
- **Comportamiento Esperado:**
  Un administrador autorizado puede consultar versiones anteriores, comparar sus diferencias y restaurar una configuración seleccionada. La restauración genera una nueva versión y deja evidencia completa, sin borrar el historial ni alterar registros académicos o financieros existentes.
- **Criterios de Aceptación:**
  - [ ] Modificar un parámetro y comprobar que se registra la versión anterior y la nueva en el historial.
  - [ ] Consultar el historial y localizar la modificación con sus metadatos completos.
  - [ ] Comparar dos versiones y verificar que se muestran sus diferencias con claridad.
  - [ ] Restaurar una versión anterior y comprobar que el valor efectivo cambia de inmediato.
  - [ ] Verificar que la restauración crea una nueva versión secuencial y no elimina las posteriores.
  - [ ] Intentar restaurar con un usuario sin permisos y comprobar que la operación se rechaza.
  - [ ] Restaurar un parámetro departamental y comprobar que no afecta a otros departamentos.
  - [ ] Restaurar varios parámetros relacionados y comprobar que se validan sus dependencias antes de aplicar.
  - [ ] Simular una restauración incompatible y comprobar que se bloquea sin dejar cambios parciales.
  - [ ] Comprobar que los registros históricos académicos y financieros no se modifican retroactivamente.
  - [ ] Verificar que la restauración invalida las cachés afectadas de forma reactiva.
  - [ ] Comprobar que el historial identifica tanto la versión de origen como la nueva versión restaurada.
- **Estado:** [ ] Pendiente

---
---
### [TASK-422] [F26-Task07] [P2] [Preferencias de Usuario - Ampliar la Administración de Preferencias Personales sin Permitir Conflictos Institucionales]
- **Componentes Afectados:**
  - `backend/user-service/Code.gs`
  - Hojas `PreferenciasNotificacion`, `ConfiguracionVisualGlobal`, `PreferenciasUsuario`
  - `js/ui-common.js`
- **Subcapacidades Relacionadas:** F26-001, F26-002, F26-014.
- **Estado de Partida:** Preferencias visuales y de notificaciones implementadas; ampliar únicamente las preferencias que estén ausentes y sean compatibles con el modelo jerárquico.
- **Dependencias Expuestas:** `PreferenciasNotificacion`, `ConfiguracionVisualGlobal`, motor de precedencia (`F26-Task01`) y formateador regional (`F26-Task02`).
- **Problema Detectado:**
  La plataforma dispone de preferencias individuales de notificaciones y visualización, pero estas deben integrarse de manera coherente con la configuración institucional y departamental. Se necesita distinguir claramente qué puede personalizar cada usuario y qué parámetros deben permanecer bajo control institucional.
- **Requisitos Funcionales:**
  1. Preferencias individuales personalizables autorizadas:
     - Idioma de la interfaz de usuario (español, inglés).
     - Formato personal de presentación de fechas (sin alterar valores en base de datos).
     - Preferencias visuales de paleta de colores y temas contrastados.
     - Disposición y orden de los widgets en el dashboard dinámico.
     - Categorías y canales de notificación activos (in-app, correo).
     - Frecuencia y agrupación de avisos opcionales.
     - No permitir personalización individual de parámetros institucionales obligatorios (moneda oficial, reglas fiscales, años lectivos).
  2. Herencia de valores predeterminados:
     - Si el usuario no tiene una preferencia explícita configurada, heredar el valor del departamento o de la institución.
     - Opción en la interfaz para restablecer preferencias individuales y recuperar valores heredados.
  3. Administración y persistencia segura:
     - Guardar preferencias en hoja `PreferenciasUsuario` vinculadas a `userId`.
     - Recuperar preferencias al iniciar sesión y aplicarlas sin afectar a otros usuarios.
     - Conservar preferencias entre sesiones y en almacenamiento local de navegador.
  4. Separación estricta de presentación y operación:
     - Una preferencia de presentación no debe modificar cálculos financieros, nombres de registros ni reglas de negocio.
- **Cambios Necesarios:**
  - Integrar `PreferenciasNotificacion` y configuraciones visuales bajo la entidad común de preferencias.
  - Crear interfaz modal amigable para personalización individual en `modal-dashboard-settings`.
  - Incorporar botón de "Restablecer a valores institucionales".
  - Implementar validación en servidor para rechazar intentos de personalizar parámetros reservados.
- **Comportamiento Esperado:**
  Cada usuario puede personalizar las opciones permitidas y conservarlas entre sesiones. Cuando no establece una preferencia, recibe el valor heredado correspondiente. Ninguna personalización individual modifica la configuración institucional.
- **Criterios de Aceptación:**
  - [ ] Cambiar una preferencia personal y comprobar que persiste al iniciar una nueva sesión.
  - [ ] Comprobar que la preferencia individual no modifica la configuración de otros usuarios concurrentes.
  - [ ] Restablecer la preferencia y comprobar que recupera automáticamente el valor institucional heredado.
  - [ ] Cambiar el valor institucional y verificar que los usuarios sin excepciones personales reciben el nuevo valor.
  - [ ] Comprobar que las preferencias personales no alteran cálculos financieros, fechas almacenadas ni permisos de acceso.
  - [ ] Intentar modificar una preferencia no permitida mediante petición directa y comprobar que el servidor la rechaza.
  - [ ] Verificar que las preferencias visuales y de notificación existentes continúan funcionando sin regresiones.
- **Estado:** [ ] Pendiente

---
## FASE 27 — PLATAFORMA TÉCNICA, CONTINUIDAD Y RECUPERACIÓN
---
### [TASK-423] P2 — PRIORIDAD MEDIA

---
### [TASK-424] [F27-Task05] [P2] [Continuidad Offline - Continuidad Operativa Fuera de Línea y Sincronización Diferida Académica]
- **Componentes Afectados:**
  - `js/api.js`
  - `js/teacher.js`
  - `backend/academic-service/Code.gs`
  - Hojas `RegistrosAsistencia`, `CalificacionesEstudiantes`
  - Almacenamiento local del navegador (`localStorage` / `IndexedDB`)
- **Subcapacidades Relacionadas:** F27-008, F27-006.
- **Estado de Partida:** Implementada parcialmente.
- **Dependencias Expuestas:** Idempotencia (`getIdempotencyPayloadSignature`), sincronización, validación académica y almacenamiento local.
- **Problema Detectado:**
  La plataforma dispone de fallback local en delegaciones interservicios, pero no cuenta con una estrategia estandarizada de funcionamiento fuera de línea para la captura de información académica crítica en el aula. La pérdida de conectividad durante la jornada de clases impide a los docentes registrar asistencias o capturar borradores de calificaciones, aun cuando los datos podrían guardarse localmente y sincronizarse de forma diferida al restablecerse la red.
- **Requisitos Funcionales:**
  1. Operaciones académicas habilitadas fuera de línea:
     - Asistencia: consultar listas descargadas, registrar presentes, ausencias, tardanzas, justificaciones y observaciones permitidas.
     - Calificaciones: consultar nóminas y asignaturas descargadas, capturar calificaciones como borradores locales (`esBorrador: true`) y editar notas locales no sincronizadas.
     - Bloquear operaciones que exijan validación en vivo del servidor (ej. cierre oficial de actas, promociones).
  2. Preparación y descarga de datos locales con conexión activa:

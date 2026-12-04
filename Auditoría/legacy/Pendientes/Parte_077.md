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
- **Ampliación de evidencia (C1.42 / FASE2-T07, 2026-11-05):** `getNotificationPreferences` (backend/user-service/Code.gs:4973-4984) devuelve valores fijos. `getUserSettings`/`saveUserSettings` sí consultan y persisten `PreferenciasNotificacion` (aprox. 7645-7715), pero `sendMultiChannelNotification` (4818-4935) no consulta esas preferencias ni aplica el parámetro `canal`. Debe definirse y probarse la precedencia entre preferencias opcionales y comunicaciones institucionales obligatorias, sin permitir que una preferencia personal suprima acciones críticas.
- **Estado:** [ ] Pendiente

- **Ampliación C1.68 / T-UX-25 (2026-11-06):**
  - **AUD-NG-216 (MEDIO/P2):** la interfaz de configuración presenta preferencias de usuario y opciones por rol, pero el contrato de persistencia no las implementa de extremo a extremo.
  - js/ui-common.js: loadUserSettingsInModal (1674-1700) llama getUserSettings; saveDashboardSettingsModal (2439-2498) solo recoge categorías de notificaciones, canal y frecuencia. No recoge ni persiste los controles creados por renderRoleSettingsInModal (2214+); dichos controles vuelven a valores hardcodeados cada vez que se renderiza el modal. No existe acción de restablecer preferencias individuales a valores institucionales.
  - backend/user-service/Code.gs: getUserSettings/saveUserSettings (7649-7735 aprox.) leen/escriben únicamente PreferenciasNotificacion (categorías, inAppEnabled, canal y frecuencia); devuelven uiTheme: light por defecto, pero no lo recuperan ni lo guardan, y no implementan preferencias de idioma, formato de fecha, paleta personal o disposición de widgets en PreferenciasUsuario.
  - ROLE_PERMISSIONS autoriza getUserSettings/saveUserSettings a Administrador, Desarrollador y Director, pero no a Profesor, Estudiante, Secretaría, Contador, Empleado, Coordinador ni demás roles que ven la pestaña personal. Además, fetchApi todavía no adjunta el token requerido (AUD-NG-001); resolver solo el token no resolverá la matriz de permisos.
  - **Criterios adicionales:** (1) separar explícitamente preferencias personales, departamentales e institucionales; (2) persistir por identidad verificada y recuperar al iniciar sesión; (3) implementar herencia de defaults institucionales y restablecimiento individual; (4) persistir solo opciones de rol permitidas y validar en servidor; (5) aplicar idioma/formato/tema/layout de widgets al panel y restaurarlos entre sesiones/dispositivos; (6) permitir a cada rol acceder a sus preferencias personales sin otorgar permisos de administración; (7) no alterar políticas institucionales obligatorias ni datos/valores de negocio.
  - **Relaciones y límites:** AUD-NG-001 cubre propagación del token; AUD-NG-202/TASK-429 cubre vistas guardadas de tablas (filtros, orden, aislamiento y ámbito); TASK-422 conserva la administración jerárquica de preferencias personales; TASK-430 cubre el sistema visual general. No crear tarea paralela para preferencias.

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
     - Descargar listas de estudiantes, asignaturas autorizadas, horarios y reglas de evaluación para la sesión de trabajo.
  3. Almacenamiento local persistente y seguro:
     - Guardar en almacenamiento estructurado del navegador (`IndexedDB` / `localStorage` cifrado) con metadatos: `operacionLocalId`, `userId`, tipo operación, timestamp de captura local, versión de datos y estado.
     - No depender de variables volátiles en memoria; resistir el cierre o recarga de la página.
  4. Estados de sincronización transparentes en UI:
     - `Guardado local`, `Pendiente de sincronización`, `En proceso`, `Sincronizado`, `Rechazado`, `En conflicto`.
     - Nunca presentar un dato guardado localmente como registrado oficialmente en el sistema hasta recibir confirmación del backend.
  5. Sincronización automática y manual:
     - Detección de recuperación de conectividad (`navigator.onLine` / eventos de red) y disparo de sincronización por lotes.
     - Botón de sincronización manual con indicador de cantidad de operaciones pendientes.
  6. Idempotencia y protección contra duplicados:
     - Cada operación local conserva su identificador único; reintentos no deben crear filas duplicadas en `RegistrosAsistencia` ni en calificaciones.
  7. Validación estricta en servidor antes de aplicar:
     - Validar permisos docentes, correspondencia de grado/sección, estados de períodos (rechazar si el período se cerró mientras estaba desconectado) y rangos numéricos.
     - Conservar por separado la fecha real de captura en aula y la fecha de recepción en servidor.
  8. Detección y resolución de conflictos:
     - Detectar colisiones si otro usuario o proceso modificó la calificación en el servidor durante la desconexión.
     - No aplicar política ciega de "el último gana"; presentar diferencias y solicitar confirmación al docente autorizado.
  9. Aislamiento y seguridad local:
     - Limpiar datos locales al cerrar sesión formal para evitar que otro usuario del mismo dispositivo acceda a información de alumnos ajenos.
- **Cambios Necesarios:**
  - Implementar módulo `OfflineSyncManager` en `js/api.js`.
  - Adaptar formularios de asistencia en `js/teacher.js` para operar en modo offline-first con indicador visual de conectividad.
  - Implementar endpoint en backend `syncOfflineAttendanceAndGrades` con validaciones de período y candados atómicos.
  - Registrar eventos de sincronización diferida en auditoría.
- **Comportamiento Esperado:**
  Un docente puede preparar sus listas y capturar asistencias o borradores de calificaciones sin conexión a internet. Al restablecerse la red, la plataforma sincroniza las operaciones válidas, detecta conflictos y actualiza los registros oficiales sin duplicaciones.
- **Criterios de Aceptación:**
  - [ ] El docente puede consultar listas de alumnos previamente descargadas estando sin conexión a internet.
  - [ ] Es posible registrar asistencias completas de un grupo en modo fuera de línea.
  - [ ] Es posible capturar calificaciones parciales como borradores locales en modo fuera de línea.
  - [ ] Las operaciones pendientes se conservan íntegras tras cerrar y volver a abrir el navegador.

     - Mostrar la orientación solo tras cargar completamente la vista, sin bloquear el dashboard ni cubrir campos que requieran interacción inmediata.
     - Permitir cerrar o descartar la guía en cualquier momento con un solo clic.
     - No iniciar varios tours simultáneamente ni acumular secuencias molestas al iniciar sesión.
  2. *Conservación de guías existentes y segmentación por rol:*
     - Conservar plenamente las guías existentes (`studentSubmission`, `teacherReview` y diseñador de plantillas).
     - Las instrucciones presentadas deben corresponder a los permisos reales verificados del rol activo.
- **Criterios de Aceptación:**
  - [ ] Un usuario nuevo recibe la orientación correspondiente al acceder por primera vez a una función.
  - [ ] Cerrar o descartar la guía permite continuar trabajando de inmediato sin bloqueos.
  - [ ] Los usuarios recurrentes no vuelven a recibir el tour automáticamente en visitas posteriores.
  - [ ] No aparecen múltiples tours simultáneos en pantalla.
  - [ ] Las guías existentes continúan disponibles desde el modal de asistencia interactiva.
- **Dependencias:** F38-Task02, F38-Task05.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12259-12290; clave TASK-331; asignación única: Estudiante -->

---

<!-- ID: TASK-331 | Fuentes: Pendientes.md ; pendientes/Estudiante/Pendientes.md -->
### [ ] [TASK-331] [P1] Administración de preferencias, reconsulta y restablecimiento de guías
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Gobernanza de preferencias y recuperación de tutoriales)
- **Componentes Afectados:**
  - `js/ui-common.js`, `js/config.js`
  - Modal de opciones de usuario (`#modal-user-settings`)
  - `backend/user-service/Code.gs` (`resetUserHelpPreferences`)
- **Subcapacidades Relacionadas:** F38-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-10) y Matriz CAR-F38-10.
- **Problema Detectado y Riesgos:**
  Si un usuario descartó una guía por prisa y posteriormente desea volver a consultarla o reactivar las orientaciones para aprender un módulo complejo, no dispone de un botón para reiniciar los tutoriales en sus opciones personales sin tener que limpiar la caché completa del navegador.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola de aprendizaje en perfil de usuario:*
     - Incorporar en el modal de configuración de usuario una sección "Ayuda y Aprendizaje".
     - Listar las guías disponibles según sus permisos con su estado (`No Consultada`, `Completada`, `Descartada`).
     - Permitir abrir cualquier guía bajo demanda con el botón "Volver a Consultar".
  2. *Restablecimiento granular o general:*
     - Permitir restablecer los consejos de una función específica o restablecer todas las guías institucionales.
     - Exigir confirmación informando claramente el alcance de la acción antes de ejecutarla.
     - Actualizar atómicamente el estado en el servidor y sincronizarlo con otros dispositivos.
     - Garantizar que el restablecimiento no altere configuraciones académicas, datos personales ni confirmaciones obligatorias de seguridad.
- **Criterios de Aceptación:**
  - [ ] El usuario puede volver a consultar una guía descartada desde su panel de preferencias.
  - [ ] Restablecer una guía individual no afecta el estado de las demás.
  - [ ] Confirmar el restablecimiento actualiza el servidor y vuelve a habilitar los disparadores de primera visita.
  - [ ] Cancelar la confirmación conserva inalteradas las preferencias de usuario.
  - [ ] Las confirmaciones críticas continúan funcionando independientemente de estas preferencias.
- **Dependencias:** F38-Task05, F38-Task06.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15349-15394; clave TASK-422; asignación única: Estudiante -->

---

<!-- ID: TASK-422 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_FASE2-T07.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-25.md ; Pendientes.md ; pendientes/Estudiante/Pendientes.md -->
### [ ] [TASK-422] [P2] [Preferencias de Usuario - Ampliar la Administración de Preferencias Personales sin Permitir Conflictos Institucionales]
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Hallazgo de origen:** FASE2-T07, sección de preferencias.
- **Severidad:** Medio.
- **Objetivo:** hacer que las preferencias persistidas gobiernen categorías, canales y frecuencia de notificación.
- **Acción ejecutable:** reemplazar valores fijos de getNotificationPreferences por la configuración del usuario; hacer que el despachador consulte preferencias y canales; definir excepciones para avisos institucionales obligatorios.
- **Archivos/módulos afectados:** backend/user-service/Code.gs y despachador de notificaciones.
- **Dependencias y riesgos:** TASK-474 y TASK-475.
- **Alcance:** preferencias y jerarquía de configuración.
- **Criterios de aceptación:** preferencias guardadas se aplican por usuario; avisos obligatorios siguen entregándose; cambios de preferencia se reflejan en el siguiente despacho.
- **Prioridad:** P2.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas por categoría, canal y excepción.
- **Tipo:** tarea existente ampliada; no crear tarea paralela.
- **Hallazgo/severidad:** AUD-NG-216, MEDIO/P2; preferencias personales/por rol no se guardan/restauran, backend parcial y permisos incompletos.
- **Objetivo:** preferencias persistentes separadas de defaults institucionales, con autorización y restablecimiento.
- **Acción:** ampliar esquema versionado por usuario; persistir opciones soportadas (idioma, formato, tema y widgets definidos); enlazar controles de rol a carga/guardado o retirarlos; implementar reset a defaults; corregir permisos; resolver token mediante AUD-NG-001.
- **Archivos:** js/ui-common.js, backend/user-service/Code.gs, ROLE_PERMISSIONS y ajustes de dashboards.
- **Dependencias:** AUD-NG-001 (token), AUD-NG-202/TASK-429 (vistas guardadas), TASK-430 (sistema visual).
- **Alcance:** preferencias personales, herencia institucional, controles por rol, persistencia y reset; no incluye vistas guardadas de tablas.
- **Criterios:** preferencias sobreviven nuevo inicio/cambio de dispositivo; personales prevalecen sin alterar defaults institucionales; reset restaura defaults; cada control visible persiste o se identifica como no configurable; matriz de roles segura; identidad deriva del token; pruebas de persistencia/herencia/reset/roles.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia:** pendiente; no se probaron sesiones reales ni persistencia en Sheets.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 15468-15501; clave TASK-426; asignación única: Estudiante -->

---

<!-- ID: TASK-255 | Fuentes: Pendientes.md ; pendientes/Estudiante/Pendientes.md -->
### [ ] [TASK-255] [F28-T02] [P1] Implementación Integral de PWA: Manifiesto, Instalación y Ciclo de Vida del Service Worker
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Tipo:** Ampliación de Infraestructura y Resiliencia Offline.
- **Componentes Afectados:**
  - `manifest.json` (nuevo archivo en raíz del proyecto)
  - `sw.js` (Service Worker en raíz para control de ámbito `/`)
  - Cabeceras HTML en vistas principales (`index.html`, `app/html/*.html`, dashboards)
  - `js/ui-common.js` (registro del Service Worker y control de instalación)
- **Subcapacidades Relacionadas:** M01, M02, O01, O03, R03.
- **Estado de Partida:** Requiere mejoras (Existe IndexedDB para datos, pero falta PWA formal y Service Worker para recursos estáticos).
- **Dependencias:** [F28-T01], arquitectura de recursos estáticos, IndexedDB, contexto HTTPS seguro.
- **Problema Detectado y Riesgos:**
  Actualmente, si un usuario pierde la conexión antes de cargar la plataforma en su navegador móvil, el navegador arroja la pantalla de error nativa ("Sin conexión a Internet") porque no existe un Service Worker que sirva los recursos estáticos (HTML, CSS, JS, fuentes e iconos). Asimismo, los usuarios móviles no disponen de una experiencia de instalación nativa (PWA instalable en pantalla de inicio con ventana propia e icono institucional).
- **Requisitos Funcionales y Técnicos Convergentes:**
  1. *Manifiesto de Aplicación Web (`manifest.json`):*
     - Definir configuración completa: `name: "Plataforma Integral de Gestión Educativa"`, `short_name: "Gestión Educativa"`, `description: "Sistema institucional de gestión académica, administrativa y financiera"`.
     - `start_url: "./index.html"`, `scope: "./"`, `display: "standalone"`, `orientation: "any"`.
     - `theme_color: "#1e3a8a"` (azul institucional PowerSchool / Moodle), `background_color: "#f8fafc"`.

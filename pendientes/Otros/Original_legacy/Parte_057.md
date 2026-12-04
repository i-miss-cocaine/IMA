- **Ampliación C1.86 / TAREA-F4-P2-02:** USER/loginUser devuelve el token en `result.sessionToken` y `result.data.sessionToken`; sin embargo, js/auth.js (138-160) construye y persiste `currentUser` sin copiar `result.data.sessionToken`. js/api.js (40-57) solo añade `requesterUserId` y `requesterRole`; no transmite `sessionToken` en el cuerpo. Se confirma que el defecto de persistencia/transmisión sigue presente. No crear hallazgo duplicado.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-169 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-169] Integrar la bandeja docente y asegurar accesibilidad funcional en los paneles académicos
- **Origen:** Auditoría de completadas.md / TAREA-14.
- **Severidad:** Medio (P2).
- **Archivos:** student-dashboard.html; teacher-dashboard.html; js/student.js; js/teacher.js; js/ui-common.js.
- **Problema:** fetchEntregasRecientes no está conectado a un contenedor ni se invoca; consulta solo tareas y ordena por fecha de entrega, no por prioridad/vencimiento. Los filtros docentes usan configuración global en vez de asignaciones verificadas. Tarjetas y filas clicables carecen de semántica/teclado; falta anuncio accesible de estados. Formulario adaptativo solo cubre parcialmente Crédito Extra, no área curricular/modalidades. El modo offline no mantiene la vista cacheada al fallar la red y la resolución de conflictos no aplica ninguna acción.
- **Criterios:** bandeja visible para tareas/exámenes con prioridad/filtros de ámbito; navegación semántica y teclado; etiquetas/estados y aria-live; formularios adaptados por tipo y área; conservar caché y mostrar estado real de sincronización; validación WCAG 2.2 AA y pruebas táctiles/lectores de pantalla.
- **Tareas relacionadas (no duplicadas):** AUD-NG-126 (orden), AUD-NG-158 (ABAC docente), TASK-065 (cola/reintentos), TASK-129/TASK-130 (ayudas contextuales).
- **Estado:** [ ] Pendiente

Hallazgo nuevo: AUD-NG-169. Progreso de auditoría: 20/183; 163 pendientes. Siguiente tarea: TAREA-15.

================================================================
ADENDA DE AUDITORÍA TAREA-15 (2026-11-05)

---

<!-- ID: AUD-NG-228 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-228] Corregir el contrato de API y los datos del directorio administrativo de usuarios
- **Origen del Hallazgo:** C1.87 / TAREA-F4-P2-03.
- **Severidad/Clasificación:** Medio (P2) · Integración frontend/backend · Administración.
- **Archivos Involucrados:** js/ui-common.js; js/api.js; js/config.js; backend/user-service/Code.gs; dashboard-direccion.html; dashboard-secretaria.html.
- **Dependencias Expuestas:** window.openUserManagementAdministrationModal, fetchApi(service, action, payload), SERVICE_URLS, getStudents, manageAccountState, Usuarios, estadoCuenta, filtros de directorio.
- **Descripción del Alcance:** El modal llama `fetchApi("getStudents", payload, "USER")` y `fetchApi("manageAccountState", payload, "USER")`, aunque la firma es `fetchApi(service, action, payload)` y SERVICE_URLS solo contiene claves de microservicio como USER/ACADEMIC/TASK. El helper busca `SERVICE_URLS.getStudents` o `SERVICE_URLS.manageAccountState`, no encuentra URL y devuelve error de configuración antes de enviar la petición. Además, getStudents ignora payload, devuelve únicamente userId/nombre/numeroLista de cuentas con rol Estudiante y excluye Desactivada; no devuelve email/rol/estadoCuenta ni aplica búsqueda por nombre/email/ID o filtro de estado. La UI espera esos campos y muestra valores por defecto (Estudiante/Activa), por lo que el estado real queda falseado y no puede administrar personal ni cuentas desactivadas. El modal interpola nombre/ID en innerHTML sin escape contextual; el nombre procede de Usuarios y debe renderizarse como texto inerte.
- **Criterios de Aceptación:**
  - Las llamadas respetan el contrato `fetchApi("USER", "getStudents", payload)` y `fetchApi("USER", "manageAccountState", payload)`, y una prueba confirma que la URL elegida es SERVICE_URLS.USER.
  - El endpoint del directorio devuelve únicamente campos autorizados y suficientes (ID, nombre, correo/rol/estado cuando corresponda), aplica filtros declarados y permite paginación o límites explícitos.
  - El directorio cubre el universo de cuentas que la administración está autorizada a gestionar, incluidos estados desactivados cuando el permiso de consulta lo permita; no confunde ausencia de campo con estado Activa.
  - La acción de cambio de estado presenta el estado real y verifica la respuesta del servidor antes de actualizar la fila.
  - Los valores de usuario se insertan mediante textContent/DOM seguro o escape contextual; pruebas con nombres/IDs maliciosos no generan nodos ni atributos ejecutables.
  - Pruebas conductuales cubren carga, URL/acción, filtros, respuesta vacía, errores, roles autorizados/denegados, cambios de estado y persistencia.
- **Relaciones y límites:** TASK-480/AUD-NG-183 conserva el registro global del modal (anidamiento dentro del renderer); AUD-NG-001 conserva la persistencia/transmisión del sessionToken; AUD-NG-219/TASK-498 conserva los flujos de delegación; AUD-NG-221/TASK-501 conserva la matriz de permisos. AUD-NG-228 se limita al contrato de carga/actualización y al DTO del directorio; no duplica esos alcances.
- **Estado:** [ ] Pendiente

---

<!-- ID: AUD-NG-229 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-229] Serializar las actualizaciones concurrentes de perfiles de usuario
- **Origen del Hallazgo:** C1.88 / TAREA-F4-P2-04.
- **Severidad/Clasificación:** Medio (P2) · Integridad de datos · Concurrencia.
- **Archivos Involucrados:** backend/user-service/Code.gs.
- **Dependencias Expuestas:** updateUserProfile, hoja Usuarios, getDataRange, setValues, recordEntityChangeLog, LockService.
- **Descripción del Alcance:** `updateUserProfile` (2654-2695) lee la fila completa de Usuarios, crea una copia local, modifica campos parciales y escribe toda la fila con setValues sin adquirir LockService ni verificar versión/estado previo. Dos actualizaciones concurrentes sobre campos distintos del mismo usuario pueden leer la misma fila inicial y la última escritura sobrescribir cambios de la primera (lost update). El registro de auditoría se ejecuta después de la escritura y no convierte la operación en atómica.
- **Criterios de Aceptación:**
  - El read-modify-write de perfil se serializa con un lock adecuado o usa control de versión/compare-and-set que detecte conflictos.
  - Dos actualizaciones concurrentes de campos distintos no pierden datos; conflictos sobre el mismo campo se resuelven con política explícita.
  - La actualización, la invalidación de caché y el registro de cambios tienen resultado coherente y verificable; no se declara éxito si la persistencia o la auditoría requerida falla.
  - El lock se libera en finally y el tiempo de espera produce un error controlado; las escrituras de Sheets se confirman antes de liberar cuando corresponda.
  - Pruebas aisladas reproducen dos actualizaciones paralelas sobre la misma cuenta y verifican todos los campos finales y la trazabilidad.
- **Relaciones y límites:** TASK-118 conserva secuencias/duplicidad de email y el generador; AUD-NG-161 conserva la suite conductual de concurrencia; AUD-NG-218 conserva el contador de intentos de login; AUD-NG-219 conserva las transiciones de delegaciones. AUD-NG-229 se limita a la actualización concurrente de perfil; no duplica esos alcances.
- **Estado:** [ ] Pendiente

---

<!-- ID: F8-TASK24 | Fuentes: completadas.md -->
### [ ] [F8-TASK24] Implementar la previsualización integrada de documentos PDF en la revisión de entregas
- **ID Anterior:** `[TAREA-F8-OPT-01]`
- **Origen del Hallazgo:** `AUDITORIA_FASE_8_AULA_VIRTUAL_APRENDIZAJE.md` / Tarea F8-OPT-01 (P2 · Previsualización PDF)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Mejora de usabilidad y eficiencia docente)
- **Archivos Involucrados:**
  - `backend/task-service/Code.gs`
  - `teacher-dashboard.html`
  - `js/teacher.js`
- **Dependencias Expuestas:** Sistema existente de entregas, almacenamiento en Google Drive, controles de acceso RBAC
- **Descripción del Alcance:**
  Incorporar un visor integrado de documentos PDF dentro del modal de revisión de entregas para permitir al docente examinar los trabajos adjuntos directamente sin necesidad de descargarlos previamente.

  Requisitos Funcionales:
  1. Abrir la previsualización de archivos PDF adjuntos desde el modal de revisión conservando el contexto del estudiante y la actividad.
  2. Ofrecer controles del visor: navegación entre páginas, indicador de página, zoom, ajuste a ancho y página completa.
  3. Detectar el tipo real del archivo PDF mediante metadatos validados.
  4. Mantener disponibles las opciones de descarga, rúbricas, comentarios cualitativos y asignación de notas.
  5. Reutilizar la autorización RBAC sin convertir recursos privados en enlaces públicos.
  6. Liberar recursos de memoria al cerrar el visor o cambiar de estudiante/archivo.
- **Criterios de Aceptación:**
  - CA-F8-013: Al abrir una entrega con un PDF válido, se muestra el visor directamente dentro del modal.
  - CA-F8-014: Un PDF dañado o no compatible produce un mensaje claro y mantiene la opción de descarga.
  - CA-F8-015: La previsualización no altera la evaluación, rúbrica ni el historial de entregas.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK26 | Fuentes: completadas.md -->
### [ ] [F8-TASK26] Garantizar accesibilidad, usabilidad y adaptación de los dashboards
- **ID Anterior:** `[TAREA-CAL-01]`
- **Origen del Hallazgo:** Anexo de Tareas: Calidad / Tarea CAL-01 (P2 · Accesibilidad y Adaptación)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Usabilidad y accesibilidad WCAG)
- **Archivos Involucrados:**
  - Todos los HTMLs de dashboards y `css/style.css`
- **Dependencias Expuestas:** Normativa WCAG 2.2 AA, diseño responsivo, navegación por teclado
- **Descripción del Alcance:**
  Garantizar que todos los dashboards dinámicos y adaptados cumplan los estándares WCAG 2.2 nivel AA en escritorio, tabletas y teléfonos móviles.

  Requisitos Funcionales:
  1. Diseñar interfaces responsivas adaptadas a diferentes resoluciones de pantalla.
  2. Operar todas las funciones mediante navegación por teclado e indicadores visibles de foco.
  3. Mantener contraste, etiquetas accesibles y estados de carga/error descriptivos.
- **Criterios de Aceptación:**
  - CA-CAL-101: Los dashboards cumplen con la pauta WCAG 2.2 AA y son navegables íntegramente con teclado y lectores de pantalla.
- **Estado:** Pendiente

---

<!-- ID: F8-TASK27 | Fuentes: completadas.md -->
### [ ] [F8-TASK27] Garantizar rendimiento y mantenimiento del sistema modular
- **ID Anterior:** `[TAREA-CAL-02]`
- **Origen del Hallazgo:** Anexo de Tareas: Calidad / Tarea CAL-02 (P2 · Rendimiento y Mantenibilidad)
- **Prioridad:** P2
- **Severidad/Clasificación:** Medio (Rendimiento y eficiencia)
- **Archivos Involucrados:**
  - `js/api.js`, `js/config.js` y motores del frontend
- **Dependencias Expuestas:** Carga bajo demanda, almacenamiento en caché, optimización de peticiones HTTP
- **Descripción del Alcance:**
  Optimizar los tiempos de carga y respuesta de los módulos dinámicos cargando únicamente los componentes autorizados y reutilizando cachés locales.

  Requisitos Funcionales:
  1. Cargar módulos bajo demanda sin descargar código no autorizado.
  2. Prevenir solicitudes HTTP duplicadas al backend y reutilizar cachés.
  3. Invalidar la configuración almacenada ante cambios de permisos o asignaciones.
- **Criterios de Aceptación:**
  - CA-CAL-102: La carga dinámica no degrada la latencia percibida y elimina llamadas duplicadas al servidor.
- **Estado:** Pendiente

---

<!-- ID: F11-TASK18 | Fuentes: AUDITORIAS/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md -->
### [ ] [F11-TASK18] Ejecutar y mantener la suite de regresión e integración de la Fase 11
- **Hallazgo de origen:** sección 17 (pruebas pendientes); se identifica expresamente `runPhase11CommunicationWelfareSupervisionAndFinanceRegressionSuite` para las 18 tareas.
- **Severidad:** Media. **Objetivo:** comprobar que las capacidades de comunicación, bienestar, supervisión y finanzas cumplen los contratos y no introducen regresiones.
- **Acción ejecutable:** revisar la cobertura real de la suite; completar casos positivos, negativos, permisos, concurrencia, idempotencia, flujos entre servicios y persistencia; ejecutar y registrar resultados reproducibles.
- **Archivos/módulos:** suite `runPhase11CommunicationWelfareSupervisionAndFinanceRegressionSuite`, pruebas de `user-service`, `academic-service`, `accounting-service` y `task-service`.
- **Dependencias/riesgos:** entorno de pruebas, datos aislados y contratos backend; riesgo de falsos positivos si la suite solo valida conteos o mocks.
- **Alcance:** regresión e integración de la Fase 11; no declarar aprobada una prueba no ejecutada ni extrapolar resultados de mocks a producción.
- **Criterios de aceptación:** cada una de las 18 tareas tiene casos vinculados; pruebas críticas de privacidad, contabilidad, autorizaciones y concurrencia fallan ante incumplimientos; ejecución registra versión, entorno, resultado y evidencia; defectos quedan asociados a su tarea de origen.
- **Prioridad:** P2. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el propio informe clasifica la suite como prueba pendiente.

---

<!-- ID: F16-TASK09 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK09] Implementar la suite integral de regresión y concurrencia de la Fase 16
- **Severidad:** Media-alta (Aseguramiento de Calidad)
- **Componentes Afectados:** `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs`.
- **Descripción:** Incorporar `runPhase16HumanResourcesRegressionSuite` para validar automáticamente los contratos, vacaciones del Art. 348, desvinculación en cascada y seguridad ABAC de la Fase 16.

- **Hallazgo de origen:** H.3 y J (F16-Suite Calidad pendiente). G.2 registra pruebas manuales, no una suite automatizada integral.
- **Severidad:** Media-alta. **Objetivo:** verificar contratos, vacaciones, offboarding y seguridad ABAC/RBAC, incluyendo concurrencia y regresiones.
- **Acción ejecutable:** incorporar `runPhase16HumanResourcesRegressionSuite` con casos positivos/negativos para contratos, Art. 348, solapamientos, offboarding en cascada, ABAC, jerarquías y persistencia; registrar entorno, versión, resultado y evidencia.
- **Archivos/módulos:** `tests/regression/academic-grading-suite.js`, `backend/developer-service/Code.gs` y suites de servicios.
- **Dependencias/riesgos:** datos aislados, Apps Script, mocks y contratos interservicio; riesgo de falsos positivos si solo se comprueba presencia de símbolos.
- **Alcance:** suite automatizada Fase 16; no sustituye verificaciones manuales ni extrapola mocks a producción.
- **Criterios de aceptación:** tareas críticas cubiertas por pruebas conductuales; casos negativos detectan permisos indebidos, ciclos y estados parciales; concurrencia prueba duplicados/colisiones; evidencia reproducible y sin PASS por conteos superficiales.
- **Prioridad:** P2 (severidad media-alta). **Estado:** Pendiente.
- **Discrepancia:** G.2 describe pruebas transversales ejecutadas, mientras J mantiene la suite automatizada pendiente; no se equiparan.
- **Evidencia de cierre:** pendiente; no se declara ejecución ni verificación.

---

<!-- ID: F16-TASK13 | Fuentes: AUDITORIAS/AUDITORIA_FASE_16_RECURSOS_HUMANOS.md -->
### [ ] [F16-TASK13] Conectar alertas push de RR. HH. al bus institucional de notificaciones
- **Hallazgo de origen:** tabla E/F16-18: notificaciones declaradas completas, pero sin alertas push directas.
- **Severidad:** Media (P2 en tabla E). **Objetivo:** distribuir avisos oportunos de eventos de RR. HH. a destinatarios autorizados.

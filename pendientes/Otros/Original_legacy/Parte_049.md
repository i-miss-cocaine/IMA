  2. No utilizar marcadores constantes como HASH_CONFIG_PROTECTED para representar cifrado o protección inexistente.
  3. Hacer que getNotificationChannelConfigs devuelva únicamente metadatos y configuraciones no sensibles; los secretos nunca deben incluirse en respuestas API.
  4. Aplicar control de acceso por operación y ámbito a la consulta y modificación de canales, sin permitir que roles de lectura obtengan credenciales.
  5. Escapar HTML en titulo, mensaje y demás campos insertados en plantillas de correo.
  6. Validar enlaceAccion mediante una política explícita de protocolos y destinos permitidos antes de insertarlo en href.
  7. Evitar que credenciales, tokens, direcciones y datos personales innecesarios aparezcan en bitácoras y errores.
  8. Mantener pruebas que comprueben que secretos y contenido HTML no confiable no se exponen ni alteran la plantilla.
- **Criterios de Aceptación:**
  - La hoja de configuración no almacena credenciales en texto claro.
  - Las respuestas de consulta nunca contienen secretos, tokens ni referencias internas que permitan recuperarlos.
  - Las operaciones de configuración y lectura aplican permisos mínimos.
  - Las cadenas con etiquetas HTML, atributos, scripts o entidades no alteran la estructura del correo.
  - Los enlaces no permitidos se rechazan antes de generar o enviar el correo.
  - Los logs y errores no incluyen credenciales ni datos sensibles completos.
  - Las pruebas de seguridad usan datos sintéticos y verifican tanto las respuestas como los valores persistidos.
- **Estado:** [ ] Pendiente

---

<!-- ID: TASK-479 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-03.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-17.md -->
### [ ] [TASK-479] Implementar protección conductual y ciclo de vida completo para cambios no guardados
- **Hallazgo de origen:** AUD-NG-182; secciones 1 a 5.
- **Severidad:** Alto.
- **Objetivo:** mostrar advertencia solo cuando el formulario difiere de su línea base y conservar protección hasta confirmar el guardado.
- **Acción ejecutable:** capturar estado inicial normalizado; comparar valores actuales con la línea base en lugar de marcar dirty por cualquier evento; limpiar dirty solo tras respuesta de guardado exitosa o reset confirmado; observar controles dinámicos; excluir submit fallido; devolver API de teardown para retirar listeners y MutationObserver.
- **Archivos/módulos afectados:** js/ui-common.js, formularios consumidores y tests/regression.
- **Dependencias y riesgos:** T-UX-17 y T-UX-10; no cambiar sus estados históricos.
- **Alcance:** helper compartido setupUnsavedChangesProtection y su integración.
- **Criterios de aceptación:** cambiar un campo y restaurarlo elimina dirty; submit fallido mantiene advertencia; guardado confirmado limpia; reset restaura línea base; controles agregados dinámicamente quedan observados; teardown elimina listeners/observer; suite UX-03 prueba comportamiento.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas DOM de cambios, guardado, error, reset, controles dinámicos y teardown.
- **Hallazgo de origen:** AUD-NG-182; T-UX-03/T-UX-17; suite UX-03 insuficiente.
- **Severidad:** Alta. **Objetivo:** advertir únicamente cuando existan cambios reales no guardados y retirar de forma segura toda protección al guardar, restablecer o desmontar el formulario.
- **Acción ejecutable:** mantener snapshot de valores iniciales y comparar estado actual; actualizar línea base solo después de guardado confirmado; tratar submit/reset cancelables y operaciones asíncronas; observar controles y formularios dinámicos, incluidos controles personalizados/contenteditable; proteger navegación interna además de `beforeunload`; conservar referencias a listeners/MutationObserver y proveer teardown idempotente; evitar listeners duplicados.
- **Archivos/módulos:** `js/ui-common.js` (`setupUnsavedChangesProtection`, `bindInputs`, `markDirty`, `markClean`, `resetProtection`); integración de formularios y navegación en `js/api.js`, `js/teacher.js`, `js/secretary.js`, `js/accounting.js` y demás consumidores confirmados; `runUXSuiteTests` / UX-03.
- **Dependencias/riesgos:** mantener compatibilidad de la API retornada; coordinar con guardado asíncrono, formularios dinámicos y navegación SPA. Riesgo de falsos negativos (pérdida de datos) y falsos positivos (advertencias innecesarias), además de fugas de listeners/observadores.
- **Alcance:** protección transversal de formularios y vistas con cambios pendientes; no limitarse a cargas de archivos ni a la presencia de la función.
- **Criterios de aceptación:** cambiar un valor y navegar advierte; restaurar exactamente el snapshot elimina el estado dirty; cancelar navegación conserva valores; guardado exitoso limpia estado solo tras confirmación; fallo de servidor mantiene advertencia; reset cancelado no limpia; reset completado actualiza línea base; controles/formularios insertados o retirados se reconcilian; teardown desconecta observer y listeners; inicializaciones repetidas no acumulan handlers; pruebas conductuales cubren todos los escenarios.
- **Prioridad:** P1 (según TASK-479). **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; la auditoría encontró booleano dirty sin snapshot, limpieza prematura en submit/reset, cobertura incompleta de controles dinámicos, ausencia de teardown e integración no demostrada. UX-03 solo comprueba que la función exista.

---

<!-- ID: TASK-480 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-04.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-21.md -->
### [ ] [TASK-480] Ampliación: indicador de frescura y sincronización efectiva
- **Hallazgo de origen:** AUD-NG-183; informe T-UX-04.
- **Severidad:** Alto.
- **Objetivo:** mostrar frescura real y permitir actualización manual verificable en las vistas correspondientes.
- **Acción ejecutable:** integrar renderDataFreshnessBadge en los consumidores; validar timestamp y estado de sincronización; conectar acción manual a la operación real; confirmar éxito solo tras respuesta válida; mover helpers administrativos fuera del renderer y corregir su ciclo de vida.
- **Archivos/módulos afectados:** js/ui-common.js, dashboards consumidores y funciones de sincronización correspondientes.
- **Dependencias y riesgos:** AUD-NG-064/AUD-NG-077 son referencias relacionadas de caché/observabilidad, no sustituyen esta integración.
- **Alcance:** indicador, actualización manual y organización de helpers.
- **Criterios de aceptación:** cada vista objetivo presenta fecha real o estado desconocido; timestamp ausente/inválido no se sustituye por fecha ficticia; el control manual refleja carga/éxito/error; no anuncia éxito sin confirmación; helpers administrativos son funciones independientes; pruebas UX-04 cubren interacción real.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de integración por dashboard y sincronización.
- **Tipo:** tarea existente ampliada; no crear ID nuevo.
- **Hallazgo:** AUD-NG-183 y ampliación T-UX-21: timestamps no verificados, estados incompletos, callback permisivo y helpers administrativos no registrados globalmente.
- **Severidad/prioridad/estado:** conservar severidad y prioridad oficiales de TASK-480; Pendiente según reconciliación.
- **Objetivo:** presentar frescura basada en datos confirmados y separar estados de sincronización.
- **Acción:** no fabricar timestamps; validar fechas ausentes/inválidas/futuras; definir actualizado/desactualizado/pendiente/error; exigir callback y éxito explícitos; preservar timestamp ante fallo/rechazo/excepción/timeout; liberar spinner; registrar helpers globalmente e integrar consumidores reales.
- **Archivos:** js/ui-common.js, js/api.js y dashboards administrativos consumidores.
- **Dependencias:** AUD-NG-001 (token), AUD-NG-144 (health checks), TASK-484 (pruebas UX).
- **Alcance:** renderer de frescura, callback, helpers y ciclo de actualización; no sustituye monitor general de microservicios.
- **Criterios:** (1) timestamp procede de sincronización confirmada; (2) fechas inválidas no se muestran frescas; (3) cuatro estados diferenciados; (4) botón solo operativo con callback; (5) solo éxito explícito renueva timestamp; (6) fallos conservan timestamp y liberan spinner; (7) helpers disponibles tras carga normal; (8) pruebas de estados/transiciones.
- **Evidencia de cierre:** pendiente; sin pruebas runtime.

---

<!-- ID: TASK-481 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-06.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-14.md ; Pendientes.md -->
### [ ] [TASK-481] Aplicar autorización contextual por entidad en la búsqueda Omnibox
- **Hallazgo de origen:** AUD-NG-184; apartado de búsqueda y autorización.
- **Severidad:** Alto.
- **Objetivo:** impedir que la búsqueda global revele entidades fuera del ámbito del usuario.
- **Acción ejecutable:** derivar identidad/rol desde contexto autenticado; aplicar autorización por tipo y entidad en servidor; limitar resultados a tipos permitidos; corregir filtros vacíos y exclusión de filtros como filterSeccion; hacer que noticias/trámites naveguen al registro autorizado; descartar respuestas asíncronas obsoletas.
- **Archivos/módulos afectados:** backend/user-service/Code.gs, js/ui-common.js y consumidores del Omnibox.
- **Dependencias y riesgos:** AUD-NG-001/002 y TASK-296 (este último cubre otro sink de renderizado, no sustituye el aislamiento del Omnibox).
- **Alcance:** autorización, filtrado, navegación y resiliencia de resultados.
- **Criterios de aceptación:** manipular IDs/filtros no amplía resultados; consulta vacía no equivale a coincidencia universal; cada tipo devuelve solo entidades autorizadas; cada resultado navega al registro correcto; respuesta antigua no reemplaza consulta nueva.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas por rol/entidad, filtros vacíos, concurrencia de consultas y navegación.
- **Hallazgos de origen:** AUD-NG-195 (Alto/P1) y AUD-NG-196 (Medio/P2); ampliación de AUD-NG-184/TASK-481.
- **Objetivo:** restringir cada resultado a la relación/ámbito real del usuario y evitar coincidencias universales por consulta vacía.
- **Acción ejecutable:** aplicar autorización por registro en servidor para expedientes/usuarios; validar asignación docente, departamento y titularidad; validar filtros de grado/sección/año/estado; incluir filterSeccion en la condición de búsqueda; impedir que query vacía coincida con noticias/trámites; aplicar filtros de audiencia/vigencia/titularidad.
- **Archivos/módulos afectados:** backend/user-service/Code.gs; searchGlobalOmnibox y consultas de expedientes/noticias/trámites.
- **Dependencias y riesgos:** AUD-NG-184; TASK-484 prueba los casos; no confundir allowlist de roles con autorización por registro.
- **Alcance:** ampliación de TASK-481.
- **Criterios de aceptación:** usuarios sin relación no reciben registros; filtros se validan en backend; query vacía no devuelve todo; filtro de sección aislado funciona; noticias/trámites respetan estado, audiencia y titularidad.
- **Evidencia de cierre:** pruebas IDOR por rol/entidad y casos de filtros vacíos/incompletos.
- **Origen del Hallazgo:** AUD-NG-184 (T-UX-06, exposición de noticias y trámites), AUD-NG-195 (T-UX-14, alcance institucional excesivo en expedientes y usuarios) y AUD-NG-196 (T-UX-14, filtros incompletos y consultas vacías).
- **Severidad/Clasificación:** Alto / P1.
- **Archivos Involucrados:** `backend/user-service/Code.gs`.
- **Dependencias Expuestas:** `searchGlobalOmnibox`, `validateRolePermission`, `getUserVerifiedRole`, `validateContextualAccess`, `getNews`, `getAdministrativeRequests`, hojas `ExpedientesEstudiantes`, `Matriculas`, `Usuarios`, `NoticiasPortal` y `SolicitudesTramites`, claims verificados, grado, sección y departamento.
- **Descripción del Alcance:**
  1. Definir y aplicar en servidor la política de acceso por entidad y tipo de registro; no conceder acceso global a noticias, trámites, expedientes o usuarios por el solo hecho de tener una sesión válida o pertenecer a una lista general de roles.
  2. Para solicitudes, limitar los resultados al titular/estudiante vinculado o al personal con permiso departamental explícito. Obtener el usuario efectivo de los claims verificados; ignorar IDs de propietario enviados libremente por el cliente.
  3. Para noticias, excluir registros retirados/inactivos/fuera de vigencia y aplicar GradoAudiencia/SeccionAudiencia al contexto verificado del usuario.
  4. Para expedientes y usuarios, comprobar el ámbito académico, institucional o departamental concreto del solicitante. Profesor, Coordinador, Consejeros, Contador y RecursosHumanos no deben recibir automáticamente todos los expedientes/usuarios por figurar en una allowlist; verificar grupos, secciones, responsabilidades y permisos efectivos antes de devolver cada registro. El enmascaramiento de DNI no sustituye el control de acceso.
  5. Corregir el contrato de filtros: incluir `filterSeccion` en la detección de filtros válidos; aplicar cada filtro únicamente a entidades con ese atributo y no devolver colecciones completas de noticias/trámites cuando la consulta esté vacía y exista otro filtro. Una combinación de filtros nunca debe ampliar el conjunto autorizado.
  6. Gestionar consultas vacías, parciales y filtros incompletos con una política explícita por entidad. No utilizar `indexOf("")` como coincidencia general para registros que no cumplen los filtros aplicables.
  7. Mantener las restricciones de acceso al combinar varias entidades y al ordenar/limitar resultados; la paginación o el límite global no debe permitir recuperar registros que no superaron la autorización.
- **Criterios de Aceptación:**
  - Un estudiante solo obtiene sus solicitudes y expedientes; un tutor/responsable solo los de estudiantes vinculados mediante una relación verificada y vigente.
  - Personal docente, coordinación, consejería, contabilidad y RR. HH. solo obtiene los registros incluidos en su ámbito y permisos efectivos; manipular grado, sección, departamento o IDs no amplía el alcance.
  - Personal administrativo conserva únicamente el acceso global expresamente autorizado para su función.
  - Noticias fuera de vigencia, retiradas o dirigidas a otra audiencia no aparecen en resultados.
  - Un usuario no puede consultar solicitudes ajenas cambiando parámetros, enviando filtros vacíos o combinando filtros parciales.
  - Una consulta vacía con `filterSeccion` u otro filtro produce el comportamiento definido para esa entidad; nunca devuelve noticias/trámites sin filtrar ni omite silenciosamente un filtro válido.
  - Los filtros de grado/sección/año/estado no se aplican a entidades que carecen de esos campos como si fueran filtros universales; el contrato declara y respeta su ámbito.
  - Pruebas negativas cubren IDs manipulados, filtros ausentes, vacíos, parciales y combinados, roles con distintos ámbitos y sesión inválida/expirada.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-482 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-06.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-14.md ; Pendientes.md -->
### [ ] [TASK-482] Renderizar resultados del Omnibox mediante salida segura por contexto
- **Hallazgo de origen:** AUD-NG-185; apartado de renderizado seguro.
- **Severidad:** Alto.
- **Objetivo:** evitar que datos persistidos o mensajes externos se interpreten como HTML/atributos ejecutables.
- **Acción ejecutable:** reemplazar concatenación insegura por textContent/DOM APIs o escape contextual; validar URLs por esquema y destino permitido; no interpolar datos en handlers inline; aplicar la misma política a resultados y mensajes de error.
- **Archivos/módulos afectados:** js/ui-common.js y renderizadores de resultados del Omnibox.
- **Dependencias y riesgos:** mantener separación respecto de TASK-296, cuyo alcance es otro componente.
- **Alcance:** sink de renderizado del Omnibox.

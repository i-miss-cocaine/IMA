  - En cada dashboard móvil aplicable, el disparador es visible y operable; el estilo de su padre no lo oculta y el botón no queda invisible en escritorio por una combinación contradictoria de clases.
  - El panel y los acordeones muestran una transición real; con movimiento reducido, la animación se desactiva sin impedir la interacción.
  - Los controles anuncian su estado expandido/contraído, la ruta activa se anuncia semánticamente y el foco se gestiona al abrir/cerrar.
  - Las acciones inmediatas son botones y las rutas de navegación son enlaces con destinos válidos.
  - Pruebas por rol y viewport verifican rutas visibles, rutas reales, ausencia de opciones ajenas y operación con teclado/táctil.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-494 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-20.md -->
### [ ] [TASK-494] Corregir jerarquía de overlays, navegación inferior y scroll de modales móviles
- **Tipo:** tarea nueva identificada en esta auditoría; se formaliza el ID existente, sin duplicarlo.
- **Hallazgos:** AUD-NG-212 (barra inferior fija por encima de modales) y AUD-NG-213 (modales de perfil/comprobante sin altura máxima ni scroll interno).
- **Severidad:** Media. **Prioridad:** P2. **Estado:** Pendiente.
- **Objetivo:** mantener los controles de diálogos móviles visibles y operables.
- **Acción:** definir política común de capas; ocultar/desactivar navegación inferior durante modal bloqueante; limitar altura de paneles de perfil/comprobante al viewport y habilitar scroll interno; revisar foco y cierre.
- **Archivos:** css/style.css, index.html, student-dashboard.html y componentes compartidos de modal/navegación.
- **Dependencias:** TASK-483 (drawer), TASK-493 (modal compartido), TASK-258 (foco/accesibilidad), TASK-484 (pruebas UX).
- **Alcance:** z-index, overlays, interacción táctil, max-height, overflow y foco; no rehacer drawer ni modal compartido.
- **Criterios:** (1) barra inferior no tapa/intercepta modales; (2) perfil/comprobante desplazan contenido internamente; (3) cierre/envío accesibles; (4) no queda scroll bloqueado ni foco perdido; (5) probar 320x568, 360x640, 390x844 y horizontal; (6) pruebas conductuales de capas/scroll.
- **Evidencia de cierre:** pendiente; auditoría estática, sin pruebas runtime.

---

<!-- ID: TASK-495 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-22.md -->
### [ ] [TASK-495] Separar conectividad local, disponibilidad de servicios y sincronización
- **Tipo:** tarea nueva identificada en esta auditoría; se formaliza TASK-495 sin duplicarlo.
- **Hallazgo:** AUD-NG-214, navigator.onLine se presenta como estabilidad del servicio y no separa conectividad, salud backend y sincronización.
- **Severidad:** Media. **Prioridad:** P2. **Estado:** Pendiente.
- **Objetivo:** mostrar estados respaldados por señales verificables sin confundir red local, backend ni cola sincronizada.
- **Acción:** representar por separado conectividad del navegador, disponibilidad backend mediante health checks y estado de sincronización; eliminar “Conexión Estable” si solo existe navigator.onLine; no inferir presencia de usuario.
- **Archivos:** js/ui-common.js, js/api.js y dashboards que muestran el indicador.
- **Dependencias:** AUD-NG-144 (health checks), AUD-NG-187/TASK-484 (pruebas UX-07), tareas existentes de persistencia/reintentos/idempotencia.
- **Alcance:** semántica, fuentes de estado, integración visual y transiciones; no implementar presencia ni duplicar monitor.
- **Criterios:** (1) navigator.onLine solo expresa conectividad local; (2) backend deriva de health checks efectivos; (3) cola solo indica sincronizada tras confirmación; (4) estados separados; (5) desconocido/disponible/no disponible cuando aplique; (6) no inferir presencia; (7) pruebas de pérdida/recuperación, backend caído y sincronización fallida/confirmada.
- **Evidencia de cierre:** pendiente; sin simulaciones de red ni pruebas runtime.

---

<!-- ID: TASK-618 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-20.md -->
### [ ] [TASK-618] Corregir el contrato de caché e invalidación de horarios después de cada escritura
- **Hallazgo de origen:** AUD-NG-258.
- **Prioridad:** P2.
- **Objetivo:** asegurar que una escritura confirmada no deje vistas de planificación mostrando datos obsoletos.
- **Acciones:** normalizar la generación de claves con todas las dimensiones de consulta; centralizar invalidación/versionado; invocar invalidación después de crear/editar, desactivar, publicar, restaurar y aplicar plantillas; definir comportamiento para fallos de caché y evitar devolver éxito si la invalidación requerida no se pudo confirmar; documentar por separado la política de caché de consultas estudiantiles y recursos.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `js/teacher.js`, `js/student.js`.
- **Criterios:** cada mutación invalida o actualiza todas las claves afectadas; una lectura posterior devuelve la versión confirmada; claves de filtros distintos no colisionan; pruebas cubren hit, miss, bypass, expiración y mutaciones concurrentes.
- **Dependencias:** TASK-234; AUD-NG-168/236. No duplicar políticas generales de caché de otros servicios.
- **Estado:** Pendiente.

---

<!-- ID: TASK-619 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-20.md -->
### [ ] [TASK-619] Incorporar pruebas comparativas y telemetría de rendimiento para planificación
- **Hallazgo de origen:** AUD-NG-260.
- **Prioridad:** P2.
- **Objetivo:** medir y demostrar el rendimiento, el comportamiento de caché y la equivalencia de resultados de las consultas de planificación.
- **Acciones:** instrumentar duración, filas/columnas leídas, tamaño de respuesta, llamadas a Sheets, cache hit/miss e invalidaciones; crear fixtures aislados de volúmenes representativos; comparar caché fría/caliente/desactivada y consulta completa frente a consulta filtrada/paginada; medir antes/después; verificar límites, errores de cuota, resultados y estados de carga UI; registrar umbrales de advertencia para operaciones lentas.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `js/teacher.js`, `js/student.js`, `tests/regression/academic-grading-suite.js`.
- **Criterios:** informe reproducible con latencia y volumen antes/después; equivalencia de resultados demostrada; cobertura de invalidación y paginación; errores de cuota diferenciados; sin escrituras en datos productivos.
- **Dependencias:** TASK-234 y TASK-252; coordinar TASK-429 para progreso/paginación UI.
- **Estado:** Pendiente.

---

<!-- ID: TASK-620 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-21.md -->
### [ ] [TASK-620] Conectar el ciclo de vida de planificación con un historial durable y correlacionado
- **Hallazgo de origen:** AUD-NG-261.
- **Prioridad:** P2.
- **Objetivo:** registrar de manera uniforme todas las operaciones de horarios y recursos desde la solicitud hasta el resultado, con actor verificado y correlationId.
- **Acciones:** integrar creación, edición, borrador, cancelación/desactivación, publicación, restauración, copia, aplicación de plantillas y cambios de recursos con el escritor canónico; persistir snapshots anteriores/nuevos y registros afectados; tomar actor/rol desde claims verificados; propagar requestId/correlationId; registrar éxitos, rechazos, fallos, conflictos y su resolución; relacionar notificaciones fallidas y reintentos; no silenciar fallos de auditoría obligatoria ni declarar éxito si se pierde evidencia crítica; minimizar PII/secretos.
- **Criterios:** cada operación relevante produce un evento recuperable; los eventos distinguen operación y estado; actor y correlación son verificables; conflictos y errores identifican el horario/recurso afectado; notificaciones se correlacionan; fallos de escritura quedan recuperables y visibles; las pruebas demuestran persistencia sin exponer datos sensibles.
- **Dependencias:** TASK-504/AUD-NG-224 para esquema y escritor canónicos; AUD-NG-145 para bitácoras estructuradas y trazabilidad central; AUD-NG-161 para regresión.
- **Estado:** Pendiente.

---

<!-- ID: TASK-621 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-21.md -->
### [ ] [TASK-621] Completar la consola de auditoría de planificación, autorización y pruebas conductuales
- **Hallazgos de origen:** AUD-NG-262, AUD-NG-263 y AUD-NG-264.
- **Prioridad:** P2.
- **Objetivo:** proporcionar una vista operativa real, accesible solo a roles autorizados, con filtros y evidencia verificable.
- **Acciones:** incorporar botón, modal, contenedor y estados de carga/vacío/error en teacher-dashboard.html o en el dashboard administrativo autorizado; conectar controlador y endpoint con token de sesión válido; definir y aplicar explícitamente los roles permitidos; implementar filtros por usuario, período/fecha, recurso, tipo de operación y estado, con paginación acotada; mostrar componente, registro afectado, conflicto/error y notificación correlacionados; renderizar datos con escape contextual; garantizar que la consulta no altere filas auditadas ni cree estructuras inesperadas; sustituir TC-F7-07 por pruebas conductuales con fixtures y permisos positivos/negativos.
- **Criterios:** la vista puede abrirse desde un control real; el endpoint recibe identidad autenticada; roles no autorizados son rechazados; cada filtro altera los resultados; los errores y conflictos se distinguen; valores hostiles se muestran como texto; la consulta no modifica registros; los tests fallan ante lista vacía cuando se esperaba un evento y validan contenido, correlación y seguridad.
- **Dependencias:** TASK-620; TASK-504/AUD-NG-224; AUD-NG-145; AUD-NG-161.
- **Estado:** Pendiente.

---

<!-- ID: TASK-625 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-22.md -->
### [ ] [TASK-625] Conectar la UI de plantillas y añadir pruebas conductuales
- **Hallazgo de origen:** AUD-NG-268 y AUD-NG-269.
- **Severidad/Prioridad:** MEDIO/P2.
- **Objetivo y acción:** incorporar botón, modal, formulario, catálogo y contenedor en teacher-dashboard.html; conectar los controladores; mostrar componentes seleccionables, preview, conflictos y referencias faltantes; permitir ajustes y confirmación; reemplazar TC-F7-06 de humo por pruebas de guardar/listar/preview/aplicar, inmutabilidad, permisos y ausencia de publicación.
- **Archivos/módulos:** teacher-dashboard.html, js/teacher.js, backend/academic-service/Code.gs, tests/regression/academic-grading-suite.js.
- **Dependencias:** TASK-622, TASK-623, TASK-624 y AUD-NG-161.
- **Criterios verificables:** el botón abre el modal real; formulario y lista tienen nodos existentes; la UI envía token y destino correcto; el preview se muestra antes de confirmar; los conflictos impiden la confirmación; los tests verifican contenido y efectos, no solo status/array.
- **Estado:** Pendiente.

---

<!-- ID: TASK-629 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_TAREA-F7-IMP-23.md -->
### [ ] [TASK-629] Completar paginación y legibilidad multipágina de horarios
- **Hallazgo de origen:** AUD-NG-273.
- **Severidad/Prioridad:** MEDIO/P2.
- **Objetivo y acción:** añadir reglas de impresión para saltos de página, filas indivisibles, encabezados/pies repetidos, márgenes y desbordamiento; calcular la numeración real de páginas y comprobar matrices extensas.
- **Archivos/módulos:** css/style.css, js/teacher.js, js/student.js.
- **Dependencias:** TASK-626, TASK-627, TASK-628, AUD-NG-161.
- **Criterios verificables:** horarios de varias páginas conservan encabezados y columnas; ninguna fila se corta de forma ilegible; la numeración coincide con las páginas generadas; la vista previa y el PDF mantienen el mismo contenido.
- **Estado:** Pendiente.

---

<!-- ID: TASK-640 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK03.md -->
### [ ] [TASK-640] Corregir referencias a recursos estáticos de páginas auxiliares
- **Hallazgo de origen:** AUD-NG-284.
- **Severidad:** Medio.
- **Objetivo:** eliminar las referencias a CSS e iconos inexistentes sin introducir cambios visuales no solicitados.
- **Acción ejecutable:** determinar el recurso correcto para `developer-dashboard.html` y el icono de `pseudocode.html`; actualizar la ruta o incorporar el recurso legítimo en la ubicación prevista.
- **Archivos/módulos afectados:** `developer-dashboard.html`, `pseudocode.html`, `css/`, `imagenes/`.
- **Dependencias y riesgos:** identidad visual, hoja de estilos y recursos PWA; no sustituir assets sin verificar su equivalencia.
- **Alcance:** rutas de recursos, no rediseño.
- **Criterios de aceptación:** cada referencia resuelve a un archivo existente con capitalización exacta; comprobación manual de carga de CSS, favicon y apple-touch-icon.
- **Prioridad:** P2.
- **Estado:** Pendiente.

---

<!-- ID: TASK-643 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK03.md -->
### [ ] [TASK-643] Completar la trazabilidad de rutas y navegación
- **Hallazgo de origen:** AUD-NG-287.
- **Severidad:** Medio.
- **Objetivo:** disponer de una referencia consistente de rutas para páginas principales, auxiliares y módulos dinámicos.
- **Acción ejecutable:** contrastar el diccionario `MODULE_ROUTING_DICTIONARY` con las páginas y destinos realmente soportados; incorporar únicamente rutas válidas y documentar los consumidores, navegación y resolución de rutas relativas. No forzar que páginas independientes se conviertan en dashboards.
- **Archivos/módulos afectados:** `js/config.js`, `docs/architecture/routing-and-paths.md`, HTML de navegación y módulos que consumen el diccionario.
- **Dependencias y riesgos:** navegación, deep links, rutas relativas, módulos dinámicos y despliegue bajo subruta.
- **Alcance:** catálogo y trazabilidad de rutas; no renombrar el punto de entrada `index.html`.
- **Criterios de aceptación:** rutas registradas corresponden a destinos existentes; consumidores y parámetros quedan documentados; rutas relativas funcionan tanto en raíz como en páginas anidadas; excepciones se documentan.
- **Prioridad:** P2.
- **Estado:** Pendiente.

---

<!-- ID: TASK-651 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK04.md -->
### [ ] [TASK-651] Propagar correctamente el resultado global de la suite backend
- Hallazgo: AUD-NG-295. Severidad: Medio.
- Objetivo: impedir status success cuando existan pruebas FAIL.
- Acción: derivar status de allPassed y propagar resultado a validateStagedMigrationProgress.
- Archivos: backend/developer-service/Code.gs; tests/regression/modular-dashboard-suite.js.
- Dependencias/riesgos: consumidores actuales del contrato de respuesta.
- Alcance: contrato de resultados de esta suite.
- Aceptación: todos PASS => success; cualquier FAIL => error y todasPruebasPasaron=false; etapa consumidora queda pendiente.
- Prioridad: P2. Estado: Pendiente.

---

<!-- ID: TASK-675 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_F8-TASK13.md -->
### [ ] [TASK-675] Configurar despliegue reproducible y exclusión de credenciales/archivos sensibles
- Origen: AUD-NG-331.
- Prioridad: P2.
- Objetivo: documentar y versionar el mecanismo real de despliegue de los servicios GAS y los controles de exclusión de archivos locales/sensibles.
- Acción ejecutable: definir rootDir/proyectos por servicio para clasp o documentar el mecanismo alternativo; agregar configuración y reglas de exclusión adecuadas (.claspignore y .gitignore, y manifest appsscript.json cuando corresponda); separar archivos locales/credenciales de los directorios públicos; validar el contenido del paquete antes de publicar sin incluir secretos.
- Criterios: despliegue reproducible por servicio; carpetas correctas sincronizadas; docs/tests/archivos locales no deseados excluidos; escaneo automatizado bloquea secretos y credenciales; pruebas de paquete demuestran que ningún secreto o archivo sensible llega a GitHub Pages o al bundle GAS.

---

<!-- ID: AUD-NG-230 | Fuentes: Pendientes.md -->
### [ ] [AUD-NG-230] Automatizar, persistir y verificar la revisión periódica de privilegios y cuentas
- **Origen del Hallazgo:** C1.90 / TAREA-F4-P3-01.

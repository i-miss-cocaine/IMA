- **Criterios de aceptación:** payloads HTML/script/atributos se muestran como texto; URLs javascript:/data: y destinos no permitidos se rechazan; pruebas de seguridad cubren todos los campos dinámicos; no quedan handlers inline con datos no confiables.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas XSS/URL con payloads sintéticos y revisión de sinks.
- **Hallazgo de origen:** AUD-NG-185, revalidado en T-UX-14.
- **Objetivo:** evitar XSS al mostrar resultados o texto de búsqueda.
- **Acción ejecutable:** usar APIs DOM/textContent y listeners; eliminar interpolación de datos en innerHTML/onclick; validar URLs y esquemas permitidos.
- **Archivos/módulos afectados:** js/ui-common.js, renderizador del Omnibox.
- **Dependencias y riesgos:** TASK-481 controla autorización, pero no sustituye la sanitización.
- **Alcance:** mismo sink identificado por AUD-NG-185, sin crear nueva tarea.
- **Criterios de aceptación:** título, categoría, subtítulo, icono, tipo, ID y query se tratan como texto; URLs no permitidas se rechazan; pruebas XSS sintéticas no ejecutan código.
- **Evidencia de cierre:** pruebas de payloads HTML, atributos y URL.
- **Origen del Hallazgo:** AUD-NG-185 en Auditoria.txt (T-UX-06, renderizado de resultados).
- **Severidad/Clasificación:** Alto / P1.
- **Archivos Involucrados:** `js/ui-common.js`; revisar el contrato de salida de `backend/user-service/Code.gs`.
- **Dependencias Expuestas:** `executeOmniboxSearch`, `handleOmniboxResultClick`, `#omnibox-results-container`, respuesta `searchGlobalOmnibox`, campos title/category/subtitle/icon/type/id y descripciones persistidas en `SolicitudesTramites`.
- **Descripción del Alcance:**
  1. Eliminar la concatenación de datos no confiables en `innerHTML` y atributos `onclick`.
  2. Construir el resultado con APIs DOM, `textContent` y `addEventListener`; si se conserva una plantilla HTML, aplicar escape específico para cada contexto.
  3. Validar `type` contra una allowlist y transportar el ID como dato, no como código ejecutable.
  4. Tratar también de forma segura la consulta reflejada en el mensaje de cero resultados.
  5. Mantener el estilo, la insignia de coincidencia exacta y el comportamiento de navegación sin introducir interpretación de marcado.
- **Criterios de Aceptación:**
  - Una descripción de trámite que contenga etiquetas HTML, atributos de evento, comillas o secuencias de cierre se muestra como texto inerte.
  - Ningún campo recibido del backend puede crear nodos ejecutables ni modificar atributos/eventos del contenedor.
  - Los identificadores y tipos malformados son rechazados o no generan manejadores ejecutables.
  - La navegación válida continúa funcionando mediante listeners registrados de forma segura.
  - Pruebas de regresión verifican XSS almacenado y manipulación de atributos en título, subtítulo, categoría, icono, tipo, ID y consulta vacía.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-484 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-10.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-19.md ; AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-23.md ; Pendientes.md -->
### [ ] [TASK-484] Implementar pruebas conductuales automatizadas para las nueve capacidades UX
- **Hallazgo de origen:** AUD-NG-187; sección Hallazgo nuevo.
- **Severidad:** Alto.
- **Objetivo:** sustituir pruebas nominales por pruebas que ejecuten los flujos UX y verifiquen resultados.
- **Acción ejecutable:** rediseñar runUXSuiteTests para UX-01..UX-09; probar expiración real y separación autenticación/autorización, Escape/foco, dirty forms, frescura, normalización, omnibox/permisos/navegación, estado en línea, soporte, menú por rol y flujos restantes; añadir estados PASS/FAIL/BLOCKED/SKIPPED con evidencia y errores; integrar ejecución en regresión y dashboards definidos.
- **Archivos/módulos afectados:** js/ui-common.js, tests/regression, cinco dashboards principales y consumidores UX.
- **Dependencias y riesgos:** AUD-NG-009 cubre el principio general de pruebas conductuales; AUD-NG-162, 181-186 y TASK-479 a TASK-483 cubren defectos funcionales de producto y no son sustituidos por esta suite.
- **Alcance:** calidad y ejecución de pruebas UX, no implementar por sí sola las correcciones de producto.
- **Criterios de aceptación:** cada grupo dispara interacción/función real y valida salida observable; no aprueba por existencia de símbolo; fallos individuales hacen fallar el resultado general; casos bloqueados/omitidos se informan separadamente; suite ejecutable en entorno aislado y conectada a regresión.
- **Prioridad:** P1.
- **Estado:** Pendiente.
- **Evidencia de cierre:** reporte de suite con casos por UX-01..UX-09 y ejecución reproducible.
- **Hallazgo de origen:** AUD-NG-211; insuficiencia de `runUXSuiteTests` y UX-02.
- **Severidad:** Alta. **Objetivo:** verificar el comportamiento real de teclado, foco, nombres accesibles, formularios y anuncios, no solo la existencia de helpers.
- **Acción ejecutable:** ampliar la suite UX con escenarios de teclado para menús y diálogos; comprobar orden/visibilidad/restauración de foco; calcular/verificar nombres accesibles de controles e iconos; validar asociaciones label/error y live regions; cubrir preferencias de contraste y movimiento; ejecutar casos sobre vistas representativas por rol y registrar resultados reproducibles.
- **Archivos/módulos:** `js/ui-common.js` (`runUXSuiteTests`); `tests/regression/` y pruebas de interfaz existentes; vistas HTML representativas.
- **Dependencias/riesgos:** TASK-258 aporta el comportamiento a validar; TASK-492/TASK-493/TASK-130 cubren componentes relacionados. Riesgo de falsos positivos si la suite solo comprueba presencia de funciones o atributos estáticos.
- **Alcance:** pruebas automatizadas/conductuales de accesibilidad; no reemplaza auditoría manual con lector de pantalla ni certificación WCAG independiente.
- **Criterios de aceptación:** pruebas fallan ante menú no operable por teclado, foco perdido/oculto, nombre accesible ausente, label/error desconectado o live region inexistente; se ejecutan sobre vistas representativas; resultados incluyen caso, vista, rol y evidencia; los casos no se limitan a `typeof function`.
- **Prioridad:** P1 (derivada de los hallazgos ALTO/P1). **Estado:** Pendiente de ejecución/revalidación.
- **Evidencia de cierre:** pendiente; UX-02 verifica presencia de `trackModalFocus` y la suite no acredita navegación completa, WCAG ni comportamiento real.
- **Tipo:** tarea existente reutilizada.
- **Hallazgo:** AUD-NG-187/TASK-484 y brechas observadas en T-UX-23.
- **Objetivo/acción:** probar validación, envío válido, confirmación, error, rechazo de red, reactivación y conservación de datos desde UI hasta respuesta.
- **Archivos:** UI/modal de soporte, cliente API, backend de tickets y suite UX.
- **Dependencias:** AUD-NG-001 y AUD-NG-128.
- **Alcance:** pruebas end-to-end; no reemplaza correcciones de seguridad.
- **Criterios:** éxito/fallo reflejados; persistencia confirmada; texto se conserva ante fallo; reintento controlado; sin acceso cruzado; suite comprueba comportamiento, no solo presencia DOM.
- **Prioridad/estado:** conservar los valores de TASK-484.
- **Evidencia:** pendiente; no se ejecutó navegador, HTTP ni Apps Script.
- **Origen del Hallazgo:** AUD-NG-187 en Auditoria.txt (T-UX-10, suite UX-01 a UX-09).
- **Severidad/Clasificación:** Alto / P1 (falsa evidencia de cumplimiento y regresiones no detectadas).
- **Archivos Involucrados:** `js/ui-common.js`, `js/student.js`, `js/teacher.js`, `js/accounting.js`, dashboards HTML y `tests/regression/`.
- **Dependencias Expuestas:** `runUXSuiteTests`, `handleSessionExpired`, `trackModalFocus`, `setupUnsavedChangesProtection`, `renderDataFreshnessBadge`, `normalizeSearchString`, Omnibox, eventos `online/offline`, `openReportIssueModal`, `submitProblemReportForm`, `openMobileHamburgerDrawer`, API `fetchApi`, permisos y rutas.
- **Descripción del Alcance:**
  1. Sustituir las comprobaciones de presencia (`typeof`) por pruebas que invoquen el comportamiento real y verifiquen efectos observables. Mantener los nueve identificadores UX-01 a UX-09 y asociar cada uno con casos reproducibles.
  2. Implementar la suite en el entorno de pruebas existente (por ejemplo, un módulo dedicado bajo `tests/regression/`) con DOM/ventana simulados o navegador aislado, dependencias controladas, datos sintéticos, limpieza de listeners/estado y sin llamadas ni escrituras productivas.
  3. UX-01: probar token ausente, inválido, expirado/revocado y permiso insuficiente; verificar limpieza de sesión, redirección/aviso y que una denegación ordinaria no cierre la sesión. Reutilizar el contrato de AUD-NG-162, sin duplicar su corrección.
  4. UX-02: disparar Escape con cada tipo de modal/overlay cubierto, verificar cierre correcto, foco devuelto al disparador y que no se cierren vistas ajenas. Relacionar AUD-NG-181.
  5. UX-03: modificar/restaurar controles, cancelar navegación, guardar con éxito/fallo, resetear y agregar/eliminar campos dinámicos; comprobar cuándo existe realmente estado dirty. Relacionar TASK-479.
  6. UX-04: probar timestamps válidos, ausentes, futuros e inválidos; estados actualizado/desactualizado/pendiente/error y callback de actualización; una operación fallida no debe renovar la hora. Relacionar TASK-480.
  7. UX-05: probar mayúsculas, tildes, ñ, puntuación, espacios, cadenas vacías/nulas y equivalencia real en filtros/búsqueda; comprobar también que términos distintos no produzcan coincidencias falsas.
  8. UX-06: probar apertura por Ctrl+K/Cmd+K, foco, resultados válidos, sin coincidencias, permiso insuficiente, error de servicio, navegación y payloads malformados. Reutilizar TASK-481/TASK-482 y las ampliaciones T-UX-14.
  9. UX-07: simular eventos offline/online y comprobar el texto/estado visible del indicador y su actualización; no considerar suficiente que `navigator.onLine` exista. Reconciliar T-UX-22.
  10. UX-08: probar validación de campos, envío válido, confirmación de ticket real simulada, error funcional, rechazo de red, reactivación del botón y conservación de datos al fallar. Reconciliar T-UX-23.
  11. UX-09: probar navegación por rol y viewport (escritorio/móvil), enlaces/rutas permitidos, acordeones, apertura/cierre y ausencia de rutas ajenas. Relacionar TASK-483 y T-UX-13/T-UX-20.
  12. Ejecutar los casos sobre fixtures representativos de Estudiante, Docente, Dirección, Recursos Humanos y Contabilidad; incluir diferencias de carga/DOM y scripts entre dashboards.
  13. El reporte debe distinguir `PASS`, `FAIL`, `SKIPPED` y `BLOCKED`, mostrar caso, resultado esperado/obtenido y error; un caso no ejecutado o bloqueado nunca cuenta como aprobado. Documentar un comando reproducible e integrarlo al mecanismo de regresión/CI disponible.
- **Criterios de Aceptación:**
  - Los nueve grupos UX-01 a UX-09 tienen casos conductuales identificables y ejecutables; ninguno se considera aprobado por la sola existencia de una función, archivo o elemento.
  - Cada grupo contiene escenarios positivos, negativos y de límite pertinentes; las aserciones comprueban estado DOM, eventos, navegación, payloads o respuestas esperadas.
  - UX-01 diferencia expiración/revocación de permiso insuficiente y prueba limpieza/redirección/aviso sin expulsión indebida.
  - UX-02 demuestra cierre por Escape y restauración correcta del foco en overlays representativos.
  - UX-03 demuestra dirty/clean real, navegación cancelada y guardado fallido/exitoso.
  - UX-04 demuestra timestamp efectivo y que el fallo de actualización no modifica la frescura.
  - UX-05 demuestra equivalencia de búsqueda y ausencia de falsos positivos.
  - UX-06 prueba éxito, vacío, autorización denegada, error de servicio y navegación sin ejecutar datos arbitrarios.
  - UX-07 demuestra cambios visibles al disparar offline/online, no solo soporte de la propiedad del navegador.
  - UX-08 demuestra validación, confirmación de recepción y recuperación ante fallo sin pérdida de campos.
  - UX-09 demuestra rutas y controles correctos en los cinco contextos/roles y en ambos viewports.
  - Las pruebas utilizan datos sintéticos y mocks controlados; no llaman servicios productivos ni generan tickets, cambios académicos o escrituras reales.
  - El resumen informa por separado aprobadas, fallidas, omitidas y bloqueadas; los errores de configuración/entorno no se convierten en PASS.
  - Existe una instrucción reproducible para ejecutar la suite y evidencia de su ejecución en el flujo de regresión/CI disponible.
  - Las pruebas se limpian tras cada caso y pueden repetirse sin depender del orden ni dejar listeners, timers, DOM o almacenamiento contaminado.
- **Relaciones y límites:** AUD-NG-009 (principio general de pruebas conductuales) es relacionado, pero esta tarea se limita a la suite UX-01..UX-09 de T-UX-10. AUD-NG-162, AUD-NG-181, TASK-479, TASK-480, TASK-481, TASK-482 y TASK-483 mantienen sus causas funcionales propias; TASK-484 debe probarlas y no reemplazarlas ni duplicarlas.
- **Estado:** [ ] Pendiente.

---

<!-- ID: TASK-491 | Fuentes: AUDITORIAS/AUDITORIA_COMPLETADAS_T-UX-14.md ; Pendientes.md -->
### [ ] [TASK-491] Completar la navegación y la resiliencia funcional del Omnibox
- **Hallazgos de origen:** AUD-NG-197 (Alto/P1), AUD-NG-198 (Medio/P2), AUD-NG-199 (Medio/P2) y AUD-NG-200 (Medio/P2).
- **Severidad:** Alto.
- **Objetivo:** asegurar que el atajo y los resultados produzcan acciones correctas sin interrumpir edición ni ocultar resultados relevantes.
- **Acción ejecutable:** no interceptar Ctrl+K en campos editables/IME; navegar al registro concreto de noticias y trámites en lugar de mostrar toast; distribuir el límite de resultados entre entidades y ordenar por relevancia global; cancelar o ignorar respuestas obsoletas; mostrar estado de error cuando fetchApi no esté disponible.
- **Archivos/módulos afectados:** js/ui-common.js, backend/user-service/Code.gs y rutas de noticias/trámites.
- **Dependencias y riesgos:** TASK-481 para autorización/filtros; TASK-482 para renderizado; TASK-484 para pruebas.
- **Alcance:** interacción, navegación y resiliencia del consumidor; no duplicar autorización ni XSS.
- **Criterios de aceptación:** Ctrl+K no altera escritura en input/textarea/contenteditable; resultados abren entidad correcta; ningún tipo monopoliza el límite; una respuesta antigua no sobrescribe la consulta vigente; ausencia/fallo de fetchApi produce error recuperable visible.
- **Prioridad:** P1 (subhallazgos P2 conservan su prioridad).
- **Estado:** Pendiente.
- **Evidencia de cierre:** pruebas de teclado, navegación, distribución multi-entidad y solicitudes fuera de orden.
- **Origen del Hallazgo:** AUD-NG-197, AUD-NG-198, AUD-NG-199 y AUD-NG-200 (T-UX-14, navegación de resultados, atajo contextual, priorización multi-entidad y control de solicitudes asíncronas).
- **Severidad/Clasificación:** Alto / P1 para la navegación incompleta; Medio / P2 para atajos, priorización y resiliencia.
- **Archivos Involucrados:** `js/ui-common.js`; revisar contratos/rutas de `backend/user-service/Code.gs`, módulos de destino y `tests/regression/`.
- **Dependencias Expuestas:** `openGlobalOmniboxModal`, `closeGlobalOmniboxModal`, `executeOmniboxSearch`, `handleOmniboxResultClick`, listener global `keydown`, `fetchApi`, `searchGlobalOmnibox`, tipos `student_file`, `user`, `news`, `request`, rutas de dashboards/módulos y contenedor `#omnibox-results-container`.
- **Descripción del Alcance:**
  1. Mantener Ctrl+K/Cmd+K sin interceptar escritura ni atajos legítimos cuando el foco esté en input, textarea, select, elementos contenteditable, composición IME u otro contexto editable. Evitar aperturas repetidas por key-repeat y no cancelar eventos ajenos al Omnibox.

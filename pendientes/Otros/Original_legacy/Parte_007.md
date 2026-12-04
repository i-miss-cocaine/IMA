- **Criterios de aceptación:** preview sin escrituras; confirmación ligada al hash del archivo/mapeo; resumen por acción; LockService; idempotencia por registro/lote; error crítico aborta o compensa según política; pruebas de doble clic, timeout, fallo intermedio y cambio de archivo tras preview.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el botón frontend llama directamente a `importDataWithColumnMapping` y el backend solo registra resumen, sin inserción real completa ni ScriptLock.

---

<!-- ID: F35-TASK05 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK05] Registrar historial y permitir reversión selectiva de lotes
- **Hallazgo de origen:** F35-15; CAR-F35-15.
- **Severidad:** Crítica / P0. **Objetivo:** revertir importaciones erróneas sin sobrescribir modificaciones posteriores ni borrar evidencia.
- **Acción ejecutable:** registrar por ejecución y registro el valor anterior/nuevo, acción, clave, timestamp y actor; implementar `revertImportBatch` con comparación de versión/estado y reversión selectiva; rechazar rollback si el registro fue modificado después.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `AuditoriaMigraciones`, historial de lotes y tablas destino.
- **Dependencias/riesgos:** F29-Task04 (rollback delta), F35-Task04 y AUD-NG-161; riesgo de eliminar datos legítimos creados después de importar.
- **Alcance:** reversión de cambios atribuibles a un lote; no borrar historial ni revertir modificaciones posteriores ajenas.
- **Criterios de aceptación:** snapshot antes/después; ejecuciónId por fila; rollback compara versión actual; conflicto queda en revisión; operación idempotente; log de reversión; pruebas de lote mixto, modificación posterior, reintento y rollback parcial.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; existe `getMigrationLogs`, pero no motor de reversión selectiva.

---

<!-- ID: F35-TASK16 | Fuentes: AUDITORIAS/AUDITORIA_FASE_35_IMPORTADOR_INTELIGENTE.md -->
### [ ] [F35-TASK16] Completar validación de campos obligatorios y reglas de negocio por entidad
- **Hallazgo de origen:** F35-07; CAR-F35-07.
- **Severidad:** Crítica / P0. **Objetivo:** validar tipo, longitud, rango, catálogo y reglas de negocio antes de aceptar registros.
- **Acción ejecutable:** crear esquemas de validación por entidad destino con required, tipo, longitud, patrón, rango, catálogo y validadores relacionales; devolver errores por fila/columna y bloquear registros inválidos según política.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `validateImportPreview`, catálogo de esquemas y módulos destino.
- **Dependencias/riesgos:** F35-Task02/03/17, F29-Task06 y F25-Task03; riesgo de validar solo en frontend o rechazar registros válidos por reglas desactualizadas.
- **Alcance:** validación de datos y reglas antes de escribir; no sustituye autorización ni reconciliación posterior.
- **Criterios de aceptación:** reglas versionadas por entidad; backend aplica todas; catálogo/relaciones comprobados; errores exportables; política parcial/todo-o-nada explícita; pruebas por entidad con tipo incorrecto, campos faltantes y límites.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; `validateImportPreview` solo comprueba la presencia del identificador clave.

---

<!-- ID: F37-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md -->
### [ ] [F37-TASK01] Implementar enrutamiento declarativo server-side de destinos de datos
- **Hallazgo de origen:** F37-01/F37-06; PT-F37-03/04/05/06; CAR-F37-01/CAR-F37-06.
- **Severidad:** Crítica / P0. **Objetivo:** resolver el destino según entidad, rol verificado y departamento, sin confiar en el destino solicitado por el frontend.
- **Acción ejecutable:** crear motor declarativo que reciba entidad/tipo de información y contexto verificado; resuelva Spreadsheet/hoja/ámbito desde catálogo; valide que esquema de columnas, rol y departamento coincidan; rechace destinos ambiguos o no autorizados.
- **Archivos/módulos:** `backend/accounting-service/Code.gs` (`importDataWithColumnMapping`, `resolveSpreadsheetSource`, `CatalogoSpreadsheets`), `backend/developer-service/Code.gs`, `js/teacher.js`, `excel-target-module`.
- **Dependencias/riesgos:** F35-Task17 (esquemas importables), F35-ID-Task02/07 (formatos/ámbitos y catálogo), F29-Task17 (roles/privacidad); riesgo de escritura cruzada o exposición de datos entre áreas.
- **Alcance:** enrutamiento y autorización de destino en backend; no aceptar `destinoModulo` como autoridad ni usar la primera hoja coincidente.
- **Criterios de aceptación:** destino derivado/validado server-side; esquema de entidad coincide; rol y departamento autorizados; destinos múltiples exigen selección explícita validada; falta de configuración falla de forma controlada; pruebas de payload manipulado, destino incompatible, módulo no autorizado y sedes.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; la auditoría confirma que `destinoModulo` llega del cliente sin cotejo semántico ni jurisdiccional.

---

<!-- ID: F37-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md -->
### [ ] [F37-TASK03] Validar estrictamente referencias foráneas interdepartamentales
- **Hallazgo de origen:** F37-07; PT-F37-12/13/20; CAR-F37-07.
- **Severidad:** Crítica / P0. **Objetivo:** impedir cargos/pagos y registros dependientes asociados a matrículas/cuentas inexistentes o fuera del ámbito.
- **Acción ejecutable:** validar existencia, estado, propietario departamental, institución y periodo de cada referencia antes de escribir; rechazar referencias ambiguas/inactivas y devolver errores no reveladores.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `recordStudentPayment`, `CargosEstudiante`, `MatriculasEstudiantes`, `CatalogoSpreadsheets`.
- **Dependencias/riesgos:** F25-Task03, F29-Task01/02/07, F30-Task02; riesgo de cargo huérfano, fraude o fuga de existencia de datos de otra sede.
- **Alcance:** validación de referencias y ámbito; no aceptar IDs arbitrarios ni depender solo de coincidencia por estudianteId.
- **Criterios de aceptación:** referencia existe y está activa; periodo/sede/propietario coinciden; autorización se verifica en backend; referencias ambiguas se bloquean; prueba cubre matrícula inexistente, ajena, vencida y válida.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; PT-F37-12/13 fallan porque el backend no valida existencia ni ámbito de matrícula.

---

<!-- ID: F37-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md -->
### [ ] [F37-TASK04] Prevenir escrituras cruzadas con idempotencia por departamento y entidad
- **Hallazgo de origen:** F37-09; PT-F37-22/23/24; CAR-F37-09.
- **Severidad:** Crítica / P0. **Objetivo:** impedir duplicados, mezcla de destinos y escrituras parciales en importaciones simultáneas.
- **Acción ejecutable:** incorporar clave compuesta departamento+entidad+operacionId, LockService/serialización por ámbito y registro durable de estado; validar destino de nuevo al confirmar; diseñar compensación para fallos parciales.
- **Archivos/módulos:** `backend/accounting-service/Code.gs`, `importDataWithColumnMapping`, `AuditoriaMigraciones`, `CatalogoSpreadsheets`, colas de importación.
- **Dependencias/riesgos:** F35-Task04/08, F25-Task05, F29-Task09, AUD-NG-006; riesgo de locks globales excesivos o idempotencia que colisione entre sedes.
- **Alcance:** persistencia cruzada y reintentos; no considerar LockService por sí solo como transacción distribuida ni como validación de destino.
- **Criterios de aceptación:** clave idempotente por operación/ámbito; destino inmutable tras preview; lock o mecanismo equivalente; reintentos no duplican; escritura parcial se detecta y compensa; pruebas de dos imports simultáneos, replay y timeout.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; PT-F37-22 muestra duplicados y PT-F37-23 admite escritura truncada en caso de interrupción.

---

<!-- ID: F38-TASK01 | Fuentes: AUDITORIAS/AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md -->
### [ ] [F38-TASK01] Implementar tooltip universal, adaptativo y accesible (WCAG 2.2 AA)
- **Hallazgo de origen:** F38-01/F38-02/F38-03; CAR-F38-01/CAR-F38-02/CAR-F38-03.
- **Severidad:** Crítica / P0. **Objetivo:** proporcionar ayuda contextual operable por mouse, teclado y tacto, con posicionamiento correcto en cualquier viewport.
- **Acción ejecutable:** crear componente reusable en `js/ui-common.js` con activación hover/focus/touch, `aria-describedby`, foco visible, cierre Escape, gestión de scroll/colisiones y posicionamiento adaptativo.
- **Archivos/módulos:** `js/ui-common.js`, componentes de formularios, dashboards y `#interactive-guide-box`.
- **Dependencias/riesgos:** F28-Task04/05 (accesibilidad/móvil), TASK-129/TASK-130; riesgo de tooltip inaccesible, bloqueo de controles o superposición fuera de pantalla.
- **Alcance:** tooltips y ayudas breves; no reemplazar modales obligatorios de confirmación ni esconder información crítica en hover.
- **Criterios de aceptación:** teclado Tab/foco; Escape cierra; touch abre/cierra explícitamente; asociación ARIA; posicionamiento sin clipping; contraste y foco; pruebas con teclado, lector de pantalla, móvil, zoom y scroll.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; los atributos title no funcionan adecuadamente con teclado ni tacto y no hay motor flotante adaptativo.

---

<!-- ID: F38-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md -->
### [ ] [F38-TASK02] Crear catálogo central de metadatos y descripciones de campos
- **Hallazgo de origen:** F38-04/F38-05/F38-07; CAR-F38-04/CAR-F38-05/CAR-F38-07.
- **Severidad:** Crítica / P0. **Objetivo:** mantener definiciones consistentes y reutilizables de etiquetas, ejemplos, formatos y límites de campos.
- **Acción ejecutable:** crear catálogo `MetadatosInterfaz` o JSON versionado con claves estables `METADATA_KEYS`; exponer `getUIMetadataCatalog`; incluir etiqueta, descripción, ejemplo válido, formato, obligatoriedad, límites y mensajes de error; sustituir textos duplicados en HTML/JS por consumo del catálogo.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `getUIMetadataCatalog`, `MetadatosInterfaz`, `js/ui-common.js`, formularios de matrícula/calificaciones/importación.
- **Dependencias/riesgos:** F26-Task01/02 (configuración/locales), F30-Task12 (manuales); riesgo de claves inestables o de mostrar reglas diferentes entre dashboards.
- **Alcance:** metadatos de interfaz y ayuda; no convertir el catálogo en fuente de autorización ni permitir HTML/JS arbitrario.
- **Criterios de aceptación:** claves estables; esquema tipado; campos equivalentes consumen misma definición; ejemplos/límites visibles; validación de referencias de claves; caché versionada; pruebas de cobertura, campo desconocido y fallback.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; no existe catálogo central y las ayudas están dispersas en HTML/JS.

---

<!-- ID: F38-TASK03 | Fuentes: AUDITORIAS/AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md -->
### [ ] [F38-TASK03] Persistir preferencias y progreso de ayuda en servidor por usuario
- **Hallazgo de origen:** F38-09; CAR-F38-09.
- **Severidad:** Crítica / P0. **Objetivo:** sincronizar progreso de guías y consejos descartados entre dispositivos sin mezclar usuarios.
- **Acción ejecutable:** crear `PreferenciasUsuario` y endpoints `saveUserHelpPreferences`/`getUserHelpPreferences`; almacenar tourKey, step, descartado, versión, timestamp y usuario derivado de sesión; resolver conflictos con versión.
- **Archivos/módulos:** `backend/user-service/Code.gs`, `PreferenciasUsuario`, `js/ui-common.js`, `startInteractiveGuide`.
- **Dependencias/riesgos:** TASK-062 (versionado/consistencia), F26-Task04 (invalidación), identidad de sesión verificada; riesgo de guardar preferencias bajo ID enviado por cliente.
- **Alcance:** preferencias de ayuda y progreso; no guardar datos sensibles ni bloquear el uso de la plataforma si el servicio de preferencias falla.
- **Criterios de aceptación:** usuario derivado del token; aislamiento server-side; sincronización multidispositivo; control de versión; fallback local no autoritativo; fallos no bloquean dashboard; pruebas dos usuarios/dispositivos, caché borrada y concurrencia.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; el progreso solo se guarda en localStorage y se pierde al cambiar de dispositivo o borrar caché.

---

<!-- ID: F38-TASK04 | Fuentes: AUDITORIAS/AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md -->
### [ ] [F38-TASK04] Añadir instrucciones permanentes y advertencias de riesgo junto a campos críticos
- **Hallazgo de origen:** F38-01/F38-04 y requisito de mantener confirmaciones independientes; CAR-F38-01/CAR-F38-04/CAR-F38-13.
- **Severidad:** Crítica / P0. **Objetivo:** explicar formatos, límites y consecuencias antes de que el usuario introduzca datos o ejecute operaciones sensibles.
- **Acción ejecutable:** añadir ayuda inline para fechas, DNI, importes, adjuntos y campos complejos; mostrar formatos válidos, tamaño/tipo máximo, ejemplos y advertencias; mantener confirmaciones destructivas/financieras en componentes independientes.
- **Archivos/módulos:** formularios de matrícula, calificaciones, importaciones, pagos, horarios y `js/ui-common.js`.
- **Dependencias/riesgos:** F38-Task02, F31-Task02/09, F35-Task02/16 del importador; riesgo de que un consejo descartado suprima una confirmación obligatoria.
- **Alcance:** información persistente y contextual; no convertir advertencias en texto opcional ni sustituir validaciones de backend.
- **Criterios de aceptación:** límites/formato junto al campo; ejemplo válido; advertencias visibles para acciones críticas; descartes de tutorial no afectan confirmaciones; pruebas de accesibilidad, formato inválido y usuario recurrente.
- **Prioridad:** P0. **Estado:** Pendiente.
- **Evidencia de cierre:** pendiente; campos extensos carecen de límites/ejemplos y la ayuda no está uniformemente asociada a controles.

---

<!-- ID: F39-TASK02 | Fuentes: AUDITORIAS/AUDITORIA_FASE_39_DIGITALIZACION_TRANSICION.md -->
### [ ] [F39-TASK02] Calcular SHA-256 y detectar duplicados exactos/sustituciones
- **Hallazgo de origen:** 3.4/3.10 y CAR-F39-04/CAR-F39-10; P11 no aprobado.
- **Severidad:** Crítica / P0. **Objetivo:** detectar archivos idénticos aunque tengan nombres diferentes y evidenciar alteraciones posteriores en Drive.
- **Acción ejecutable:** calcular SHA-256 de bytes al cargar; almacenar hash, tamaño, MIME, origen, propietario y versión; comparar contra el repositorio; verificar integridad al consultar/descargar y alertar ante cambio.
- **Archivos/módulos:** `backend/academic-service/Code.gs`, `uploadStudentDocument`, `DocumentosEstudiante`, `DocumentosEscolaresEmitidos`, Drive y servicio de integridad documental.
- **Dependencias/riesgos:** F34-Task04 (hash adjuntos), F31-Task09 (validación de adjuntos), F29-Task11/15 (integridad/transferencia); riesgo de implementar múltiples algoritmos/formatos de hash o calcular sobre metadatos en vez de bytes.
- **Alcance:** integridad y deduplicación exacta; no confundir SHA-256 con detección de documentos similares ni con antivirus.
- **Criterios de aceptación:** hash calculado sobre binario; duplicado exacto identificado; sustitución posterior detectada; política de duplicados configurable; historial de versiones preservado; pruebas mismo archivo/nombre distinto, archivo alterado y carga legítima nueva.
- **Prioridad:** P0. **Estado:** Pendiente.

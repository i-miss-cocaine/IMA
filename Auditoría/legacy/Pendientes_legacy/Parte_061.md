       * Referencias foráneas a entidades inexistentes o en ámbitos institucionales incorrectos.
       * Operaciones de importación cuyo estado no coincida con los datos persistidos.
     - Ejecutar filtros por departamento, módulo, entidad, sede y año lectivo.
  2. *Reporte estructurado y no destructivo:*
     - El diagnóstico debe ser estrictamente no destructivo (solo lectura); encontrar anomalías no debe modificar ni borrar registros automáticamente.
     - Diferenciar errores confirmados de posibles inconsistencias sujetas a revisión.
     - Mostrar totales por categoría, nivel de gravedad y detalle del registro afectado.
- **Criterios de Aceptación:**
  - [ ] Un registro de prueba en un destino incompatible es identificado de inmediato por el diagnóstico.
  - [ ] Referencias huérfanas a matrículas o estudiantes inexistentes se detectan y catalogan.
  - [ ] Ejecutar el diagnóstico no modifica ninguna celda de negocio ni expone datos confidenciales ajenos al rol.
  - [ ] Las excepciones autorizadas e identificadores históricos no se marcan falsamente como errores.
- **Dependencias:** F37-Task01, F37-Task04, F37-Task05.
- **Estado:** [ ] Pendiente

---
---
### [TASK-327] [F37-Task07] [P1] Consola administrativa de destinos, fuentes y relaciones interdepartamentales
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Gobernanza y administración de fuentes en panel de control)
- **Componentes Afectados:**
  - `dashboard-direccion.html`, `js/config.js`
  - `backend/accounting-service/Code.gs` (`getSpreadsheetCatalog`, `registerSpreadsheetSource`, `saveDepartmentalRelationship`)
  - Hoja de Cálculo: `CatalogoSpreadsheets`, `CatalogoRelacionesInterdepartamentales`, `CatalogoProyeccionesCompartidas`
- **Subcapacidades Relacionadas:** F37-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-11), Matriz CAR-F37-11 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La plataforma dispone de `CatalogoSpreadsheets`, pero no de una consola unificada para administrar qué departamentos pueden utilizar qué entidades, qué campos pueden compartir y qué relaciones están autorizadas. La gestión se realiza mediante llamadas directas o edición manual de celdas por personal técnico.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola de administración integral en panel directivo:*
     - Proveer interfaz en el dashboard de Dirección y Configuración para:
       * *Departamentos y Módulos:* Visualizar áreas registradas, estado y entidades propietarias.
       * *Destinos y Fuentes:* Supervisar hojas registradas en `CatalogoSpreadsheets`, año lectivo, sede y estado activo/inactivo.
       * *Relaciones Interdepartamentales:* Consultar y configurar qué departamentos pueden relacionar entidades ajenas y con qué propósito.
       * *Proyecciones de Datos:* Seleccionar los campos autorizados que puede recibir cada departamento consumidor.
  2. *Gobernanza y seguridad de configuración:*
     - Restringir la administración exclusivamente a roles directivos autorizados.
     - Advertir sobre dependencias operativas activas antes de desactivar una fuente o relación utilizada.
     - Registrar en bitácora cada modificación con usuario, fecha, valor anterior y nuevo.
- **Criterios de Aceptación:**
  - [ ] La consola muestra con claridad las fuentes, relaciones y proyecciones configuradas.
  - [ ] Registrar un nuevo destino válido lo deja disponible de inmediato sin alterar los existentes.
  - [ ] Desactivar un destino bloquea nuevas escrituras sin borrar los registros históricos.
  - [ ] Modificar una proyección aplica de inmediato la nueva máscara de atributos en consultas posteriores.
  - [ ] Los usuarios sin permisos administrativos no pueden acceder ni modificar las configuraciones.
- **Dependencias:** F37-Task01, F37-Task03, F37-Task04.
- **Estado:** [ ] Pendiente

---
---
### [TASK-328] [F37-Task08] [P1] Reasignación asistida y recuperación de registros almacenados en destinos incorrectos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Saneamiento asistido y reconciliación de datos mal ubicados)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`reconcileMisalignedRecord`, `executeAssistedReassignment`)
  - `backend/developer-service/Code.gs`
  - Hoja de Cálculo: `RegistroEventos`, `AuditoriaCoherenciaDepartamental`
- **Subcapacidades Relacionadas:** F37-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-12), Matriz CAR-F37-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe una herramienta para corregir de forma controlada registros que hayan terminado en una hoja o fuente incorrecta. Aunque el diagnóstico detecte el problema, se carece de un procedimiento seguro para transferir esos registros sin perder identificadores, relaciones financieras o referencias académicas.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Procedimiento de reasignación asistida:*
     - A partir de los hallazgos del diagnóstico (F37-Task06), permitir seleccionar registros mal ubicados y mostrar: ubicación actual, departamento propietario, destino correcto, ID institucional y relaciones dependientes.
     - Validar el destino mediante el mecanismo de enrutamiento central y verificar que el usuario tenga autorización.
     - Comprobar que el registro no exista ya en el destino receptor (evitar fusiones arbitrarias en caso de conflicto).
     - Conservar exactamente el identificador institucional inmutable y las relaciones con matrículas y pagos.
  2. *Previsualización y atomicidad:*
     - Exigir previsualización antes de confirmar la reasignación, permitiendo cancelar sin efectos.
     - Operación idempotente: si se interrumpe, permitir reanudación sin duplicar registros.
     - Auditar en `RegistroEventos` el movimiento con ubicación previa, nueva, responsable y justificación.
- **Criterios de Aceptación:**
  - [ ] Seleccionar un registro mal ubicado muestra su destino actual y el esperado con sus dependencias.
  - [ ] La reasignación traslada el registro a la hoja correcta conservando intacto su identificador institucional.
  - [ ] Las relaciones con pagos o matrículas permanecen válidas y consultables tras el traslado.
  - [ ] Si existe colisión o duplicado en el destino, la operación se detiene y solicita resolución explícita.
  - [ ] Toda reasignación asistida queda registrada con trazabilidad completa en la bitácora central.
- **Dependencias:** F37-Task01, F37-Task04, F37-Task05, F37-Task06.
- **Estado:** [ ] Pendiente

---

## FASE 38: AYUDA CONTEXTUAL, METADATOS Y APRENDIZAJE DE LA INTERFAZ

---
---
### [TASK-329] [F38-Task03] [P1] Versionado, traducciones y compatibilidad de metadatos
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 5 (Internacionalización, versionado y compatibilidad evolutiva)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getUIMetadataCatalog`)
  - `js/ui-common.js`, `js/config.js`
  - Hoja de Cálculo: `MetadatosInterfaz`
- **Subcapacidades Relacionadas:** F38-06, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-06) y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe versionado de textos de ayuda ni soporte estructurado de idiomas. Las descripciones están cableadas en español sin estrategia para actualizar instrucciones sin perder compatibilidad con las preferencias de los usuarios ni para admitir futuras traducciones institucionales.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Versionado semántico de contenidos:*
     - Asociar a cada metadato un número de versión (`versionContenido`) y tipo de cambio: corrección editorial (ortografía, redacción) vs. cambio sustancial (nueva regla, formato modificado, consecuencia crítica).
     - Una modificación editorial no debe reiniciar los consejos de primera visita ya descartados por los usuarios.
     - Un cambio sustancial debe permitir emitir una alerta u orientación específica dirigida exclusivamente a la función modificada.
  2. *Arquitectura de idiomas y reserva controlada:*
     - Separar las claves estables de los textos por idioma (`es_HN`, `en_US`, etc.).
     - Mantener el español como idioma predeterminado y de reserva (*fallback*).
     - Si falta una traducción en un idioma solicitado, resolver automáticamente en el idioma de reserva sin mostrar claves técnicas vacías.
- **Criterios de Aceptación:**
  - [ ] Un metadato puede disponer de descripciones en más de un idioma bajo la misma clave funcional.
  - [ ] La ausencia de una traducción utiliza el idioma de reserva definido sin dejar la ayuda vacía.
  - [ ] Actualizar la redacción de una ayuda no reinicia las preferencias de lectura del usuario.
  - [ ] Un cambio sustancial en una función permite presentar una orientación nueva específica de esa versión.
- **Dependencias:** F38-Task02.
- **Estado:** [ ] Pendiente

---
---
### [TASK-330] [F38-Task06] [P1] Orientación automática de primera visita y aprendizaje progresivo por función
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Onboarding contextual y adopción progresiva)
- **Componentes Afectados:**
  - `js/ui-common.js` (`startInteractiveGuide`, `checkAndTriggerOnboardingGuide`)
  - Dashboards: `teacher-dashboard.html`, `student-dashboard.html`, `dashboard-direccion.html`
- **Subcapacidades Relacionadas:** F38-08, F38-11.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-08, F38-11) y Matriz CAR-F38-08, CAR-F38-11.
- **Problema Detectado y Riesgos:**
  Las guías interactivas actuales solo se inician si el usuario abre manualmente el modal de soporte y presiona "Iniciar Guía Paso a Paso". Nuevos docentes o estudiantes que ingresan por primera vez no son orientados de forma proactiva, derivando en desorientación y consultas repetitivas a soporte.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Detección y presentación progresiva no invasiva:*
     - Al cargar un módulo o panel por primera vez, consultar el estado de aprendizaje en el servidor; si la guía está en estado `Pendiente`, desplegar el tour paso a paso de forma discreta en la esquina inferior.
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

---
---
### [TASK-331] [F38-Task07] [P1] Administración de preferencias, reconsulta y restablecimiento de guías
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

---
---
### [TASK-332] [F38-Task08] [P1] Guía interactiva especializada para conciliación bancaria
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 8 (Orientación guiada en procesos contables de alta complejidad)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getHelpGuidesCatalog`)
  - `js/ui-common.js`, `js/accounting.js`
  - Dashboard: `dashboard-contabilidad.html`
- **Subcapacidades Relacionadas:** F38-12, F38-14.
- **Origen del Hallazgo:** `AUDITORIA_FASE_38_AYUDA_CONTEXTUAL_METADATOS_APRENDIZAJE.md` / Sección C (F38-12), Matriz CAR-F38-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  La conciliación bancaria asistida es una operación crítica que requiere comprender la correspondencia entre extractos bancarios externos y asientos contables internos (`MovimientosCajaBancos`). La falta de una guía paso a paso incrementa el riesgo de conciliaciones erróneas, duplicación de movimientos o cuadres forzados.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Estructura secuencial de la guía (`GUIDE-ACCOUNTING-RECONCILIATION`):*
     - *Paso 1: Preparación:* Selección de cuenta bancaria, período, identificación de saldos iniciales/finales y fecha de corte.
     - *Paso 2: Comprensión de Movimientos:* Diferenciar cargos, abonos, referencias, fechas e importes.
     - *Paso 3: Coincidencias:* Explicar coincidencia exacta vs sugerida por referencia y monto (dentro de tolerancia 0.01).
     - *Paso 4: Movimientos sin Coincidencia:* Procedimiento ante comisiones bancarias o transferencias no registradas en libros.
     - *Paso 5: Duplicados y Diferencias:* Identificación del saldo pendiente de conciliar y advertencias ante discrepancias no resueltas.
     - *Paso 6: Finalización y Consecuencias:* Explicar el impacto de cerrar la conciliación en el libro banco y advertir que modificar movimientos conciliados afecta saldos históricos.
  2. *Integración con el catálogo y permisos:*

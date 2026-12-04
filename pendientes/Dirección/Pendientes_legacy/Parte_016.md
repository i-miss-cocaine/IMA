<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 11792-11830; clave TASK-317; asignación única: Dirección -->

---

<!-- ID: TASK-317 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-317] [P1] Delimitación del alcance de las firmas institucionales y requisitos para mecanismos de firma legal
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta)
- **Orden de Ejecución:** 8 (Seguridad jurídica y cumplimiento del Decreto 149-2013)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`registerDocumentSignature`, `getWorkflowHistory`, `verifyDocumentSignature`)
  - `docs/architecture/`
  - Certificados digitales emitidos y visualizadores de firmas
  - Hoja de Cálculo: `FirmasConformidades`
- **Subcapacidades Relacionadas:** F34-06, F34-10.
- **Origen del Hallazgo:** `AUDITORIA_FASE_34_BANDEJAS_REVISION_FIRMAS.md` / Sección C (F34-06), Matriz CAR-F34-06 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  El sistema registra conformidades autenticadas mediante `registerDocumentSignature` con tokens pseudo-aleatorios `VERIF-XXXXXXXX`. Sin embargo, estos mecanismos son aprobaciones internas basadas en sesión y no equivalen a una Firma Electrónica Avanzada bajo la Ley sobre Firmas Electrónicas de Honduras (Decreto 149-2013 y Acuerdo 041-2014). Presentarlos erróneamente como "firmas digitales certificadas" expone a la institución a impugnaciones legales de nulidad en contratos laborales, títulos oficiales o actos disciplinarios graves.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Diferenciación conceptual y advertencia legal expresa:*
     - Diferenciar inequívocamente en la base de datos, en la interfaz y en los documentos generados:
       * `Aprobación Administrativa`: Aprobación operativa de paso en el flujo.
       * `Conformidad Digital Institucional`: Consentimiento autenticado en plataforma mediante sesión y token interno `VERIF-`.
       * `Constancia de Conocimiento`: Toma de razón (ej. docente enterado de inasistencia).
       * `Firma Electrónica Avanzada / Certificada`: Firma criptográfica con certificado digital emitido por prestador acreditado.
     - Mostrar una advertencia legal clara en el visor, constancias y documentos generados indicando que la conformidad registrada tiene valor institucional interno conforme al reglamento escolar.
     - Prohibir terminantemente el uso de expresiones engañosas como "Certificado por Autoridad Certificadora" en sellos internos.
  2. *Requisitos de firma según nivel de riesgo y preparación para integración externa:*
     - Catalogar por tipo documental el nivel de firma exigido.
     - Cuando se vincule un mecanismo de firma avanzada externa, registrar: identidad del firmante, documento y versión firmada, evidencia de autenticación PKI, referencia del certificado, resultado de validación CRL/OCSP y hash del documento firmado.
     - Asegurar que la introducción de firmas externas no invalide ni borre el historial de conformidades institucionales previas.
  3. *Parametrización configurable en plataforma:*
     - Configuración institucional en `ConfiguracionInstitucional`: `NIVEL_FIRMA_REQUERIDO_POR_TIPO_TRAMITE`: Mapeo JSON de trámites a niveles (`CONFORMIDAD_SESION`, `CONFORMIDAD_TOKEN_VERIF`, `FIRMA_AVANZADA_CERTIFICADA`).
- **Criterios de Aceptación:**
  - [ ] Registrar una conformidad y verificar que los comprobantes la identifican explícitamente como aprobación interna institucional.
  - [ ] Comprobar que los tokens `VERIF-` no se presenten como certificados digitales emitidos por una autoridad de certificación acreditada.
  - [ ] Modificar el documento con posterioridad y comprobar que la firma previa no se traslada a la nueva versión.
  - [ ] Comprobar que un trámite configurado para requerir firma externa no pueda completarse únicamente con una conformidad simple de sesión.
  - [ ] Consultar el historial de firmas y verificar la conservación inalterable de los registros previos.
  - [ ] Revisar la advertencia legal en comprobantes y validar que describe con precisión técnica su alcance jurídico.
- **Dependencias:** F34-Task04 (integridad criptográfica de documentos), generación de documentos y CUV.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12058-12090; clave TASK-325; asignación única: Dirección -->

---

<!-- ID: TASK-325 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-325] [F35-ID-Task07] [P1] Consola administrativa de gestión de series, versionado y control de permisos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 7 (Gobernanza administrativa y control de acceso)
- **Componentes Afectados:**
  - `backend/user-service/Code.gs` (`getSequenceDefinitions`, `updateSequenceDefinition`)
  - `teacher-dashboard.html`, `dashboard-direccion.html`, `js/config.js`
  - Hoja de Cálculo: `DefinicionesNumeracion`, `AuditoriaSecuencias`
- **Subcapacidades Relacionadas:** F35-ID-11, F35-ID-13, F35-ID-14, F35-ID-18.
- **Origen del Hallazgo:** `AUDITORIA_FASE_35_REGISTRO_CENTRAL_IDENTIFICADORES_NUMERACION.md` / Sección E, G y Matriz CAR-ID-13, CAR-ID-15, CAR-ID-18.
- **Problema Detectado y Riesgos:**
  La administración de secuencias se realiza mediante edición directa de celdas en Google Sheets por parte de técnicos. No existe una interfaz con permisos segregados donde Dirección o Secretaría puedan consultar el último número emitido, ver el estado de las series o solicitar un cambio de prefijo con aprobación auditada.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Consola de supervisión y control de series:*
     - Proveer interfaz en el panel de Dirección y Configuración para visualizar:
       * Tipo de entidad y ámbito institucional.
       * Formato oficial activo y patrón generado.
       * Último número emitido y siguiente código previsto.
       * Total de registros que utilizan la definición.
       * Historial de cambios con usuario, fecha y justificación.
  2. *Segregación de permisos y versionado:*
     - Exigir roles `Director` o `Administrador` para modificar o crear definiciones de numeración.
     - Prohibir eliminar definiciones que ya cuenten con registros asociados; permitir únicamente marcar como `Inactiva` o `Sustituida`.
     - Exigir confirmación reforzada (con ingreso de contraseña o token) si se intenta adelantar o modificar manualmente un contador.
- **Criterios de Aceptación:**
  - [ ] Solo usuarios autorizados pueden consultar y administrar la configuración de numeración.
  - [ ] Los usuarios ordinarios no tienen acceso a modificar contadores ni formatos.
  - [ ] Todo cambio en una definición queda asentado en bitácora con trazabilidad completa.
  - [ ] No es posible eliminar una serie que tenga identificadores emitidos en uso.
- **Dependencias:** F35-ID-Task02, F35-ID-Task06.
- **Estado:** [ ] Pendiente

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12095-12129; clave TASK-326; asignación única: Dirección -->

---

<!-- ID: TASK-326 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-326] [P1] Diagnóstico de coherencia departamental y detección de registros desalineados
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
- **Prioridad:** P1 (Alta / Importante)
- **Orden de Ejecución:** 6 (Supervisión proactiva e integridad interdepartamental)
- **Componentes Afectados:**
  - `backend/accounting-service/Code.gs` (`diagnoseCrossDepartmentalCoherence`)
  - `backend/developer-service/Code.gs`
  - Hoja de Cálculo: `AuditoriaCoherenciaDepartamental`
- **Subcapacidades Relacionadas:** F37-11, F37-12.
- **Origen del Hallazgo:** `AUDITORIA_FASE_37_AISLAMIENTO_DATOS_ASIGNACION_DEPARTAMENTOS.md` / Sección C (F37-12), Matriz CAR-F37-12 y Especificación Técnica ChatGPT/Jules.
- **Problema Detectado y Riesgos:**
  No existe una herramienta que permita detectar sistemáticamente registros guardados en destinos incorrectos, relaciones huérfanas o inconsistencias entre el departamento propietario de una entidad y su ubicación real. La detección depende de hallazgos manuales fortuitos.
- **Requerimientos Funcionales y Técnicos Convergentes:**
  1. *Motor automatizado de diagnóstico de coherencia:*
     - Implementar `diagnoseCrossDepartmentalCoherence(payload)` que compare las asignaciones declaradas con la ubicación real de los registros:
       * Registros ubicados en un departamento o módulo diferente al propietario.
       * Registros almacenados en destinos no registrados o inactivos.
       * Entidades duplicadas entre fuentes supuestamente independientes.
       * Registros sin identificadores institucionales válidos.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12130-12162; clave TASK-327; asignación única: Dirección -->

---

<!-- ID: TASK-327 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-327] [P1] Consola administrativa de destinos, fuentes y relaciones interdepartamentales
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 12163-12194; clave TASK-328; asignación única: Dirección -->

---

<!-- ID: TASK-328 | Fuentes: Pendientes.md ; pendientes/Dirección/Pendientes.md -->
### [ ] [TASK-328] [P1] Reasignación asistida y recuperación de registros almacenados en destinos incorrectos
- **Requisito transversal C2:** aplica `IMA-REQ-20261123-PORTAL-SERVICES-ROLES-01` (Plan Maestro §1.1); conservar íntegros todos los requisitos originales.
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

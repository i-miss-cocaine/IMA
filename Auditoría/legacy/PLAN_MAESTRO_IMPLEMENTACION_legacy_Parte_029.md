<!-- Plan Maestro original; parte 029/071; offsets Unicode [462805,478274); contenido original contiguo. -->

### Resolución PM-00
- La fila `TASK-682` del cuadro de selección no tiene requisito original: `pendientes/Otros/Pendientes.md` estaba vacío en C1.316 y el blob histórico recuperado `ef47d232db3ed46317dc14f22b1cdf8f938e8405` no contiene el ID ni el título atribuido.
- Se clasifica como artefacto sintético de planificación, no como tarea ejecutable. Se conserva la fila histórica, pero queda excluida de la cola. PM-00 no mantiene este bloqueo.

### Siguiente tarea elegible
- **TASK-153 — PM-01 — P0 — orden local 1.**
- Riesgo prioritario: la auditoría F41-08/E2E-41-09 documenta acceso a datos de otro departamento mediante manipulación de identificadores.
- Prerrequisitos verificados: usuarios, catálogo de departamentos, asignaciones de ámbitos/roles, permisos por servicio, helper de propiedad y campos departamentales existentes. Las estructuras documentales ausentes indicadas en el requisito forman parte del alcance de TASK-153, no una dependencia externa.
- Requisito original: `pendientes/Dirección/Pendientes.md`, bloque TASK-153; `RECUPERACION/Pendientes_RECUPERADO.md`, líneas 6506–6548.
- Informe de origen ya existente: `Auditoría/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md`, sección B/F41-08 y sección E/E2E-41-09. Se reutilizará; no se crea auditoría duplicada.
- F17-TASK02 permanece en cola para revaluación posterior; su tabla de recargos 25/50/75 requiere resolver la política aplicable antes de implementar importes.


## 10.69 TASK-153 — auditoría y primer incremento de alcance — IMA-EXEC-20261110-0042Z-01

- **Fase/prioridad:** PM-01 / P0 / orden local 1.
- **Requisito original:** `pendientes/Dirección/Pendientes.md`, bloque TASK-153; fuente recuperada `RECUPERACION/Pendientes_RECUPERADO.md`, líneas 6506–6548.
- **Informe de origen:** `Auditoría/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md`, F41-08 y E2E-41-09. Se reutiliza este informe conforme al protocolo de auditoría única.
- **Auditoría del HEAD C1.384:** helper académico basado en payload no verificado; roles administrativos con bypass global; `assertRecordOwnership` no valida departamento para roles internos; endpoints de expedientes/documentos no aplican una barrera común; USER no exponía contexto de ámbito autenticado.
- **Incremento C1.385:** nuevo `getUserContextScope` basado en sesión firmada, usuario/rol verificados, asignaciones activas y vigencia; alcance institucional explícito; `validateRoleScopeAccess` usa contexto verificado; `assignRoleScope` exige actor verificado y asignación ligada al rol; contrato de pruebas y workflow de CI dedicados.
- **Verificación:** CI del commit C1.385 pendiente. No se declara PASS anticipado.
- **Criterios:** solo se considera implementada la base de resolución de contexto. La protección de endpoints Academic/Accounting, propiedad documental, operaciones granulares, referencias compartidas, filtros/importaciones y auditoría completa siguen pendientes. TASK-153 permanece En ejecución.
- **Siguiente acción:** integrar el contexto de ámbito en `assertRecordOwnership`, `validateAcademicResponsibilityAndScopeAccess`, `getStudentFile`, `getStudentDocuments` y las rutas de descarga; continuar después con ACCOUNTING y referencias compartidas.

## 10.70 TASK-153 — integración parcial de controles por ámbito — C1.386–C1.388

- **Estado:** Pendiente.
- **Cambios:** Academic valida claims firmados, ámbito de asignatura, asignación docente y propiedad de expedientes/documentos; Accounting filtra DocumentosLaborales mediante ExpedientesLaborales.Departamento, aplica ámbito en validateRolePermission y crea archivos laborales privados.
- **Evidencia CI:** identity mapping 42737873813 success; department scope 42737873883 success; task-service local contracts 42737665503 success.
- **Brechas estructurales:** ExpedientesEstudiantes y DocumentosEstudiante no tienen DepartamentoID; ExpedientesInstitucionales y SolicitudesFirmas no están implementados/encontrados; CatalogoDepartamentos no existe con ese nombre (se dispone de DepartamentosAcademicos).
- **Riesgos residuales:** uploadPaymentVoucher sigue usando enlace público y payload.userId; los archivos laborales existentes requieren revisar/revocar permisos anteriores; evidencia fuera de DocumentosEstudiante falla cerrada.
- **Criterios todavía pendientes:** propiedad departamental y migración de datos; referencias compartidas con revocación; operaciones granulares; filtros de búsqueda/importación; política configurable; pruebas integrales remotas.
- **Siguiente acción:** mantener TASK-153 como tarea activa y resolver primero la propiedad documental y las rutas de carga que aún exponen enlaces públicos.

## 10.71 TASK-153 — control de comprobantes de pago — C1.390–C1.391

- **Estado:** Pendiente.
- uploadPaymentVoucher valida sesión firmada y propiedad del usuario destino: estudiante propio, tutor con relación activa o personal con ámbito departamental/institucional. Nuevas cargas privadas.
- getPaymentVouchers filtra por usuario/relación/ámbito; reviewPaymentVoucher comprueba identidad, rol y propiedad antes de mutar.
- validateRolePermission exige contexto de ámbito para las acciones administrativas de comprobantes y documentos laborales; self-service pasa a validación de recurso en el endpoint.
- **CI:** identity mapping 42738762937 success; department scope 42738862173 success.
- **Brechas:** expediente estudiantil sin DepartamentoID; no hay preview/stream seguro para archivos privados; permisos de archivos antiguos pendientes de revocación; siguen pendientes estructuras institucionales/firmas, referencias compartidas, operaciones granulares, búsquedas/importaciones y política configurable.



## 10.72 TASK-153 — endpoint autenticado para comprobantes privados — C1.393

- **Estado:** Pendiente.
- **Implementación:** ACCOUNTING expone getPaymentVoucherFile por doPost; la fila de ComprobantesPago es la única fuente del file ID. El cliente no puede seleccionar un archivo arbitrario.
- **Autorización:** sesión firmada y assertPaymentVoucherOwnerAccess_ para estudiante propio, tutor vinculado con portal activo, personal de ámbito departamental y rol institucional explícito.
- **Respuesta:** contenido Base64 con MIME, nombre y tamaño; rechaza archivo ausente/en papelera/vacío, mayor de 10 MiB o extensión/MIME no permitidos.
- **RBAC:** nuevo permiso limitado a roles que ya tienen getPaymentVouchers; validateRolePermission aplica las mismas barreras de ámbito para la nueva acción.
- **Pruebas/CI:** contrato Accounting ampliado; identity mapping 42739904392 y Department Scope 42739904420 — completed/success. El segundo workflow ejecutó también contratos Academic y Accounting.
- **Límites:** integración UI aún pendiente; archivos históricos pueden conservar permisos públicos; no se probó runtime real Apps Script/Drive. Expedientes estudiantiles siguen sin DepartamentoID; referencias compartidas, operaciones granulares, filtros/importaciones y política configurable siguen abiertos.
- **Siguiente acción:** integrar el endpoint en la UI y validar preview/descarga end-to-end con archivo privado de prueba; luego inventariar/revocar enlaces públicos históricos de forma controlada.


## 10.73 TASK-153 — vista estudiantil de comprobantes privados — C1.395

- **Estado:** Pendiente.
- **Implementación cliente:** se habilita Matrícula y Finanzas en student-dashboard; consulta getPaymentVouchers y muestra fecha, referencia, importe, estado y disponibilidad del archivo.
- **Lectura privada:** Ver comprobante solicita getPaymentVoucherFile usando comprobanteId. La UI convierte Base64 a Blob URL para PDF/imagen, ofrece descarga y revoca el objeto URL al cerrar; no abre comprobanteUrl de Drive.
- **Seguridad de presentación:** datos del comprobante se insertan mediante textContent/nodos DOM; la autorización final permanece en ACCOUNTING.
- **CI:** Department Scope run 42740584865 success; incluye contratos de ámbito, Academic, Accounting, contrato cliente y node --check js/student.js.
- **Límites:** contrato cliente estático, sin browser automation ni prueba Apps Script/Drive real. Solo portal estudiante/alumno; UI para tutores/personal y limpieza de archivos históricos pendientes.
- **Siguiente acción:** validar extremo a extremo en despliegue de prueba con archivo privado real y sesión autenticada; inventariar y revocar enlaces públicos históricos de forma controlada.


## 10.74 TASK-153 — ocultación de enlaces legacy y no enumeración de comprobantes — C1.397–C1.398

- **Estado:** Pendiente.
- **Respuesta de listado:** getPaymentVouchers no devuelve la URL de Drive; expone comprobanteUrl vacío y tieneComprobante booleano.
- **Respuesta de lectura:** getPaymentVoucherFile normaliza recurso no existente y recurso no autorizado a RESOURCE_NOT_FOUND con mensaje genérico.
- **UI:** el portal usa tieneComprobante y solicita el contenido por el endpoint autenticado; no consume la URL legacy.
- **Pruebas negativas:** referencia inyectada, IDOR de estudiante, acceso interdepartamental, archivo en papelera, archivo vacío y extensión/MIME no permitido.
- **CI:** Department Scope run 42741228237 completed/success; incluye suites de ámbito, Academic, Accounting, cliente y node --check. Los runs 42741028029 y 42741142611 fallaron por fixtures/expectativas, corregidos antes del PASS final.
- **Límites:** no se revocan enlaces ya públicos en Drive; falta prueba real Apps Script/Drive y browser; no existe aún UI tutor/personal. Esquema departamental estudiantil y demás controles globales pendientes.
- **Siguiente acción:** determinar la fuente autoritativa para DepartamentoID y plan de migración fail-closed de expedientes/documentos estudiantiles; preparar deployment/fixtures de integración para Drive.


## 10.75 Corrección de clasificación TASK-682 y revalidación de continuidad — IMA-EXEC-20261110-0253Z-01

### Corrección documental AUD-NG-382
- La decisión de la sección 10.68 que excluyó TASK-682 por supuesta ausencia del requisito no es válida. En el baseline lógico C1.316, el archivo canónico pendientes/Otros/Pendientes.md tiene blob 35cbd51f1e0b2f91f18b46c94d38223338d5ccdf, 1.649.288 bytes, y contiene TASK-682 en líneas 8891–8902.
- En el HEAD de esta sesión, el mismo backlog canónico conserva el requisito en blob 24347c3776521c930391f89e0430910554bf233b, línea 8909. Incluye origen AUD-NG-341, prioridad ALTO/P1, objetivo, módulos afectados, dependencias y criterios de aceptación.
- El blob ef47d232db3ed46317dc14f22b1cdf8f938e8405 corresponde a RECUPERACION/Pendientes_RECUPERADO.md, no al backlog canónico de Otros. Su ausencia de TASK-682 no justifica excluir el registro que sí está en el backlog departamental.
- Se corrige la fila maestra de TASK-682: PM-00 → PM-01; prioridad P1; subflujo Identidad, seguridad y gobierno de acceso. La tarea permanece Pendiente; no se marca En ejecución ni Completada.
- Los cuadros 2.2 y 2.3 conservan sus recuentos como distribución inicial histórica; no se reescriben retroactivamente por esta reclasificación puntual.
- No se identifica TASK-682 como dependencia obligatoria explícita de TASK-153: el requisito original de TASK-153 declara una dependencia general del sistema de usuarios/departamentos/roles/propiedad, pero no referencia TASK-682. El catálogo de roles, ROLE_PERMISSIONS, AsignacionesAmbitosRoles y la bitácora ya existen. TASK-682 es una capacidad P1 relacionada, no una puerta obligatoria demostrada para el control perimetral P0 de TASK-153.
- TASK-153 conserva prioridad P0 y permanece como tarea activa. TASK-682 queda en PM-01 como tarea P1 pendiente. Esta corrección supersede únicamente la exclusión de TASK-682 registrada en 10.68; no declara cerrado todo el triage PM-00.

### Auditoría de la iteración anterior — TASK-153 / C1.397–C1.398
- Se revisaron los commits C1.397 e382c9a614f2c77bc5107bc17598bc1ac4694360 y C1.398 3996c0bfacaea278647a657e0c4c0dcf6fe60464.
- C1.397 retira la URL de Drive de getPaymentVouchers, expone solo tieneComprobante y normaliza el acceso no autorizado a RESOURCE_NOT_FOUND; el cliente estudiantil deja de consumir comprobanteUrl.
- C1.398 corrige la expectativa del contrato para que el acceso interdepartamental también devuelva RESOURCE_NOT_FOUND. CI Department Scope run 42741228237 terminó completed/success sobre C1.398.
- Dictamen de continuidad: el incremento publicado cumple su alcance local; no se encontró defecto accionable que requiera reabrirlo. Los límites de Drive/Apps Script real y browser automation siguen correctamente declarados como no ejecutados. No se activa el flujo excepcional 19.2.1 de dos commits.

### Auditoría preimplementación — continuación TASK-153
- Alcance inmediato heredado de C1.399: determinar la fuente autoritativa de DepartamentoID para expedientes/documentos estudiantiles y diseñar una migración fail-closed.
- ExpedientesEstudiantes contiene 11 campos y no declara DepartamentoID.
- DocumentosEstudiante contiene 13 campos, con ExpedienteID/SolicitudID, y no declara DepartamentoID.
- SolicitudesAdmision tampoco declara DepartamentoID. Matriculas se escribe con once campos (MatriculaID, Fecha, UserId, Alumno, Grado, Seccion, Periodo, Tipo, Estado, BecaDescuento y Observaciones), sin DepartamentoID.
- getStudentPersonIdForUser_ resuelve PersonaID desde Usuarios; no determina el departamento propietario del expediente. getVerifiedAcademicDepartmentScope_ devuelve los departamentos autorizados al actor, no la propiedad del recurso.
- assertStudentExpedienteScopeAccess_ exige una columna DepartamentoID para personal departamental y devuelve RESOURCE_DEPARTMENT_UNRESOLVED cuando falta. assertStudentDocumentScopeAccess_ hereda el propietario del expediente vinculado o exige DepartamentoID directo; también falla cerrado si no puede resolverlo.
- El Mapa de Dependencias documenta dos catálogos no reconciliados: USER usa CatalogoDepartamentos y ACADEMIC usa DepartamentosAcademicos. No se encontró relación autoritativa entre grado/sección/matrícula y departamento propietario.
- Dictamen: no hay fuente de verdad suficiente para asignar DepartamentoID a los registros históricos sin inferencia. No se debe copiar el departamento del actor ni deducirlo de grado/sección. La siguiente implementación de TASK-153 queda detenida hasta definir una fuente institucional verificable o una asignación explícita aprobada y auditable. Los registros no resueltos deben continuar fallando cerrados.
- No se modificó código ni datos. No se ejecutaron pruebas nuevas de producto en esta sesión.

### Estado y siguiente acción
- Única corrección ejecutada en esta iteración: reclasificación documental de TASK-682 y rectificación de su exclusión en la selección PM-00.
- TASK-153 permanece En ejecución, sin nuevo incremento funcional en este commit.
- Próxima acción: obtener/confirmar la fuente institucional autoritativa del departamento propietario de expedientes estudiantiles; después diseñar el mapeo histórico verificable y continuar TASK-153 en una iteración/commit independiente.
- Informe principal reutilizado: Auditoría/AUDITORIA_FASE_41_PRUEBAS_INTEGRALES_DIGITALIZACION.md. No se crea un informe completo duplicado.
- Checkpoint: C1.400; índice central Auditoría/INDICE_CHECKPOINTS.md.
- HEAD de partida: 88f9163b47a18cd464d13bf5c827ac4b114768d0. Rama base: 44d9891132332e692dbe2ba8602b41f50a508a59; sin cambios.
- Commit de cierre: este commit; SHA a confirmar consultando HEAD después de publicar.

## 10.76 Continuidad C1.401 — dependencia de propiedad departamental y hallazgo F11


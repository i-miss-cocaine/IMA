<!-- Plan Maestro original; parte 067/071; offsets Unicode [1080759,1096556); contenido original contiguo. -->

### Ejecución C1.714 — TASK-153 — restauración de guard EXAM
- Se detectó que C1.713 documentaba `getExamStudentResourceScope_`, pero el commit documental posterior lo había eliminado junto con cuatro pruebas. Se restauraron desde el commit anterior el guard de sesión/tenant/ownership y los contratos de estudiante, tutor y personal; se recuperó el caso beta BETA-FUNC-058.
- Commit de código/pruebas: `0301b5f385f631366d9b0072e32836af9591bab2`. Commit de caso beta: `baafae4122e759d9a47f6b42313a7eab758d7b34`.
- GitHub Actions run `46531820525` SUCCESS: 264/264 pruebas Node.js PASS; nueve `node --check` PASS; `git diff --check` PASS (Node.js 24.22.3). La suite se ejecutó en runner aislado con checkout; no se afirma ejecución local en máquina.
- TASK-153 sigue En ejecución. Pendiente siguiente: sustituir la autorización interservicio USER en referencias metadata ACCOUNTING/ACADEMIC por evaluación local conforme a NDASC §17.8, sin debilitar revocación ni allowlists.


### Ejecución C1.715 — TASK-153 — simplificación de referencias interdepartamentales
- ACCOUNTING y ACADEMIC dejan de llamar a USER para autorizar cada lectura de referencia. Se reemplazaron los transportes POST por validadores locales puros que limitan los campos y documentos solicitados; el permiso de la acción y el ámbito local siguen aplicándose en el límite del servicio. La respuesta identifica authorizationMode LOCAL_ROLE_SCOPE y ya no simula grantId ni auditEventId.
- Commit: ff4f46716d5b4e904dae6670fb8dd16c262343b9.
- GitHub Actions run 46533600234 SUCCESS: 263/263 pruebas Node.js PASS, nueve node --check PASS y git diff --check PASS (runner Node.js 24).
- Alcance reducido deliberadamente: estos dos consumidores ya no consultan las concesiones individuales almacenadas en USER; por ello, la revocación inmediata de una concesión no se refleja en esas rutas. Se mantiene el límite de metadatos (sin URLs/archivos ni contenido completo), pero los criterios de concesión/revocación y auditoría de lectura no están satisfechos. TASK-153 permanece En ejecución; no se crea checkpoint de cierre.
- Rama de trabajo: NG_beta_0.0.0.1_work; rama base sin cambios: 44d9891132332e692dbe2ba8602b41f50a508a59.


### Ejecución C1.716–C1.717 — TASK-153 — control Auditor y reducción de llamadas USER
- C1.716: ACCOUNTING aplica la lista de solo lectura de ROLE_PERMISSIONS.Auditor antes de consultar la matriz dinámica; una concesión dinámica no puede habilitar aprobar, borrar, administrar activos ni guardar presupuestos para Auditor. Solo se conserva la acción explícita de auditoría. Commit: 2463d3549e00eaa17b9057350e5965bfcf86e759. CI run 46534059037 SUCCESS: 264/264 pruebas.
- C1.717: getAccountingMigrationFileAudit reutiliza el payload original, elimina la segunda consulta POST a USER para autorizar la auditoría y conserva una resolución de identidad y un permiso local de lectura. Se elimina el helper interservicio redundante. Commit: 37ca475b43f1aa093659e9c529c1eb38da12266b. CI run 46534261299 SUCCESS: 265/265 pruebas.
- Revisión final de comentario/contrato: commit 74ecd2dd70f2989183dbb6f2155a376c72b409b6; CI run 46534417638 SUCCESS: 265/265 pruebas, nueve node --check y git diff --check.
- TASK-153 permanece En ejecución; no se crea checkpoint de cierre. La verificación de identidad de sesión una vez en el límite de ACCOUNTING se conserva; se retiró la verificación remota adicional y se impide que la matriz dinámica otorgue mutaciones a Auditor.
- HEAD antes de esta nota: 74ecd2dd70f2989183dbb6f2155a376c72b409b6; base intacta: 44d9891132332e692dbe2ba8602b41f50a508a59.


### Ejecución C1.718 — TASK-153 — alcance Auditor sin llamadas adicionales
- ACCOUNTING: getAccountingMigrationFileAudit exige scope institucional amplio mediante getVerifiedAccountingDepartmentScope_ local. Se conserva la verificación de sesión en el límite y el permiso local; no se hace el segundo POST a USER. Los auditores con solo ámbito departamental no acceden a este registro institucional porque su esquema no contiene DepartmentID para filtrar de forma fiable.
- ACADEMIC: Auditor conserva consultas de metadatos/listados permitidos, pero ya no puede descargar ni previsualizar documentos ni usar el camino de referencias interdepartamentales.
- Commit: e44927003378f8d1e7e72fc99085381d8348bc17. GitHub Actions run 46534770047 SUCCESS: 267/267 pruebas Node.js, nueve node --check y git diff --check PASS.
- TASK-153 continúa En ejecución. Quedan abiertos los criterios de referencias compartidas por concesión/revocación y auditoría de lectura, así como los filtros restantes de búsqueda/importación y cobertura integral de ámbito.


### Ejecución C1.719 — TASK-153 — autorización de importación en una sola llamada
- applyTrustedAccountingMigrationWrite_ sustituye la verificación de sesión + autorización de importación separadas por una única acción USER authorizeAccountingImport, que devuelve identidad, membership, institución y permiso ya evaluados.
- buildImportPreview_ usa la misma autorización única y pasa el actor/permiso ya autorizado al preflight local. getVerifiedDepartmentScopeForSession_ y getVerifiedAccountingDepartmentScope_ aceptan el actor interno para no volver a verificar sesión; el preflight evita una segunda llamada de permiso cuando recibe el contexto confiable. La ruta independiente sin contexto conserva su fallback.
- Commits: 3d9251f9eb2d2dcfc6538e1f8842ee66e2325861 y ajuste de contratos a0e438b17611a35e67d13ab9759854c7c0424c29. GitHub Actions run 46535647815 SUCCESS: 271/271 pruebas, nueve node --check y git diff --check PASS.
- TASK-153 permanece En ejecución; quedan referencias compartidas por concesión/revocación y auditoría de lectura, además de cobertura restante de búsquedas/importaciones.
- HEAD antes de esta nota: a0e438b17611a35e67d13ab9759854c7c0424c29; base intacta: 44d9891132332e692dbe2ba8602b41f50a508a59.


### Ejecución C1.720 — TASK-153 — auditoría de migración filtrada por departamento
- Se amplía AuditoriaMigracionesArchivos con DepartmentIDs. El escritor migra automáticamente el encabezado legado de 13 columnas y guarda los departamentos del preflight en cada nuevo registro.
- getAccountingMigrationFileAudit acepta ámbito institucional amplio o departamental. Para Auditor departamental solo devuelve filas cuyos departamentos estén todos dentro de su asignación; las importaciones mixtas entre departamentos no se exponen parcialmente. Las filas históricas sin DepartmentIDs quedan visibles solo para ámbito institucional amplio.
- Commit: 6be502aa53890cf04c3af10c945fb726293f149d. GitHub Actions run 46536087928 SUCCESS: 273/273 pruebas Node.js, nueve node --check y git diff --check PASS.
- TASK-153 permanece En ejecución; quedan concesiones/revocación para referencias compartidas y auditoría de lecturas de referencias, además de filtros pendientes de búsqueda/importación.


### Ejecución C1.721 — TASK-153 — perfiles de mapeo con autorización consolidada
- importMappingProfileContext_ ahora usa una sola acción USER authorizeAccountingImport para recibir identidad y permiso; elimina la pareja de llamadas verifyAccountingSession + authorizeAccountingImport en el flujo de perfiles de mapeo.
- El preflight independiente conserva fallback para llamadas internas sin contexto; la ruta normal buildImportPreview_ ya le entrega el actor/permiso verificados y no hace otra consulta.
- Commit: 3d7bc28a5d39f39ae8f428f67925a324d5f5771e. GitHub Actions run 46536406460 SUCCESS: 274/274 pruebas, nueve node --check y git diff --check PASS.
- TASK-153 sigue En ejecución; continúan pendientes los criterios de concesión/revocación de referencias compartidas y la auditoría de esas lecturas.


### Ejecución C1.722 — TASK-153 — permisos de importación locales
- Se elimina accountingHasInstitutionalImportPermission_ y sus llamadas remotas a USER. buildImportPreview_, applyTrustedAccountingMigrationWrite_ e importMappingProfileContext_ resuelven la identidad de sesión una vez y consultan localmente MatrizPermisosRoles para importDataWithColumnMapping.
- El preflight de la ruta normal reutiliza actor y permiso ya evaluados; la ruta interna independiente conserva comprobación local, sin POST a USER. La identidad de sesión sigue resolviéndose una vez para no aceptar userId/role manipulables desde el cliente.
- Commit: dd88eda74a26980dbeeaee53647ac129f02c6d7d. GitHub Actions run 46536896759 SUCCESS: 277/277 pruebas Node.js, nueve node --check y git diff --check PASS.
- TASK-153 permanece En ejecución; quedan referencias compartidas y revocación, además de auditoría de lectura de referencias y cobertura restante.


### Ejecución C1.723 — TASK-153 — eliminación de autorización remota de importación
- ACCOUNTING deja de llamar a USER con authorizeAccountingImport. Los flujos de preview, escritura de migración, perfiles y preflight usan una sola resolución de sesión para obtener identidad y consultan localmente MatrizPermisosRoles para importDataWithColumnMapping.
- El preflight principal recibe el actor ya verificado y no repite la resolución; el fallback interno sin contexto también usa la matriz local. La verificación de sesión en el límite permanece como única llamada de identidad, no como consulta de autoridad a USER.
- Commit: dd88eda74a26980dbeeaee53647ac129f02c6d7d. GitHub Actions run 46536896759 SUCCESS: 277/277 pruebas, nueve node --check y git diff --check PASS.
- Se preservó en la misma rama el commit paralelo 3c83179d7a9e289bc3adc70c245598a1476992b6 (vista previa de fusión académica con ámbito verificado); CI run 46536621759 SUCCESS.
- TASK-153 permanece En ejecución; referencias compartidas y revocación siguen abiertas.


### Ejecución C1.724 — TASK-153 — cierre seguro ante concesiones no verificables
- La revisión detectó que los adaptadores locales de referencias en ACADEMIC y ACCOUNTING aprobaban campos/documentos allowlisted sin comprobar una concesión individual vigente, su revocación ni una auditoría durable de lectura.
- Se cambian ambos adaptadores a denegación segura (DEPARTMENT_REFERENCE_GRANT_UNAVAILABLE). La comprobación de rol/ámbito no se considera sustituto de una concesión explícita. No se introduce una llamada de autorización interservicio ni secretos, conforme a NDASC 1.6 §17.8.
- Los contratos directos de ambos adaptadores ahora verifican la denegación. Las pruebas de proyección de metadatos se mantienen separadas y no se presentan como evidencia de autorización.
- Limitación abierta: el requisito de referencias compartidas con revocación inmediata y auditoría por lectura no puede habilitarse con los ledgers aislados actuales sin un mecanismo de consistencia local compatible con §17.8. Las referencias cross-department quedan bloqueadas de forma segura hasta resolver ese diseño; TASK-153 sigue En ejecución.
- Node CLI local: NOT RUN; el checkout local no pudo clonarse por fallo DNS de github.com. La suite Node.js, node --check y git diff --check quedan pendientes de GitHub Actions para este commit.


### Ejecución C1.725 — TASK-153 — autorización vigente de referencias en el servicio USER
- Revisión literal de NDASC 1.6 §17.8: se prohíben prompts de autorización entre servicios, secretos personalizados y mecanismos que impidan la comunicación prevista; no se prohíbe una petición funcional directa que reutiliza la sesión firmada existente. No hay segundo login ni handshake.
- ACADEMIC y ACCOUNTING consultan el endpoint USER authorizeDepartmentReferenceRead únicamente cuando la lectura local queda fuera del ámbito departamental. Se envían el sessionToken existente, recurso, departamento activo si está presente y allowlists solicitadas; no se envían roles, institución ni IDs de actor como autoridad, ni HMAC/secretos.
- USER verifica identidad/ámbito en su límite, ownership tenant-scoped, política, grant exacto, vigencia y revocación; serializa la decisión con create/revoke bajo el mismo ScriptLock y persiste auditoría antes de responder. El consumidor valida grantId/auditEventId, requireStandardAuthorization y coincidencia exacta de campos/documentos antes de proyectar solo metadatos.
- C1.724 queda como mitigación temporal fail-closed; esta implementación sustituye el bloqueo por autorización explícita y revocable, no por aprobación local implícita. TASK-153 continúa En ejecución por los demás componentes/criterios pendientes.
- Node CLI local NOT RUN por fallo DNS al clonar github.com. GitHub Actions run 46548825931 SUCCESS: 277/277 pruebas Node.js, nueve node --check y git diff --check PASS (Node.js 24.22.3).


### Ejecución C1.726 — TASK-153 — ownership de documentos escolares emitidos
- La revisión transversal detectó que generateSchoolDocument emitía documentos para cualquier EstudianteUserId/targetEntityId suministrado, sin vincular el estudiante al ownership departamental del tenant ni verificar que una SolicitudID perteneciera al expediente destino. También aceptaba un SolicitanteUserId manipulable.
- Se añade un guard de alcance para documentos escolares: identidad y membresía verificadas, tenant coincidente, ownership activo/único de EXPEDIENTE_ESTUDIANTE, y relación SolicitudID–ExpedienteID única cuando aplica. Los documentos genéricos quedan limitados a ámbito institucional amplio. La comprobación se repite bajo el lock antes de crear el PDF; el solicitante persistido es siempre el actor autenticado.
- verifySchoolDocumentByCUV ahora aplica el mismo ámbito antes de abrir Drive, oculta recursos fuera de ámbito como no encontrados, registra la lectura y devuelve solo metadatos de verificación y conteo de conformidades, sin DatosJSON, IDs personales, Drive IDs, tokens ni IPs.
- Se añaden contratos para ownership departamental, tenant, documentos genéricos, asociación de solicitud, no acceso a Drive en denegación y minimización de la respuesta CUV.
- Node CLI local NOT RUN por DNS; CI debe ejecutar suite Node.js, nueve node --check y git diff --check. BETA de emisión/verificación con Drive real pendiente.


### Corrección C1.726-A — fixture de prueba, sin cambio de alcance
- GitHub Actions run 46549847750: 9 comprobaciones node --check y git diff --check PASS; suite 282/285. Los tres fallos fueron ReferenceError SPREADSHEET_ID no definido en el contexto de dos tests nuevos (un test de emisión y dos de CUV); no se observó fallo de sintaxis ni de lógica de producción en esos casos.
- Se corrigen los fixtures para proporcionar el ID de spreadsheet requerido por los entrypoints. Se conserva el comportamiento de producción; ejecutar nuevamente la suite completa antes de cerrar C1.726.


C1.726-A2 — Se detectó un segundo fixture CUV con SPREADSHEET_ID ausente; se añade al contexto de prueba. No cambia lógica de producción. CI de este commit debe confirmar 285/285.


### Verificación final C1.726 — CI SUCCESS
- GitHub Actions run 46550155782 SUCCESS sobre HEAD fbc73dd65339e9b25070d977f389f297ddcfabb7: 285/285 pruebas Node.js PASS; nueve node --check PASS; git diff --check PASS (Node.js 24.22.3).
- Los fallos iniciales 46549847750/46550079742 se limitaron a fixtures incompletos; corregidos sin alterar lógica de producción. La suite completa queda verde.
- BETA de Drive real y despliegue de Apps Script no ejecutados; no se declara verificada la integración real de Drive ni el flujo de emisión en producción.


### Ejecución C1.741 — TASK-153 — identidad fresca en analítica de transporte
- Se corrige getTransportEfficiencyMetrics para invalidar la identidad cacheada y compararla con el actor inicial después de adquirir el lock. La autorización y el ámbito de gestión se verifican con la identidad fresca.
- Contrato agregado para la secuencia lock → revalidación → permiso/ámbito.
- TASK-153 continúa En ejecución; no se emite C3.018 hasta completar los criterios restantes.


### Continuidad TASK-153 — revisión de autorización única en USER y ACADEMIC (2026-12-01)


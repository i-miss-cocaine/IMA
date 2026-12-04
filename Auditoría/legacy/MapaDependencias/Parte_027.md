### Hallazgos y tareas
- AUD-NG-307 catálogo duplicado → TASK-661.
- AUD-NG-308 referencias huérfanas y validación ausente → TASK-662.
- AUD-NG-309 falta de relaciones persistentes e independencia de permisos → TASK-663.
- AUD-NG-310 trazabilidad parcial → TASK-664.
- AUD-NG-311 fallback de responsabilidades tras desactivación total → TASK-661/TASK-662; no crear tarea separada.
- Dependencias: TASK-488, TASK-501, TASK-505 y TASK-636.
### Dictamen
- CA-AD-104: NO CUMPLE.
- CA-AD-105: NO CUMPLE.
- CA-AD-106: NO CUMPLE.


---

## F8-Task09 / TAREA-AD-03 — Gestión del ámbito de actuación de los roles (C1.269)

### Componentes y relaciones inspeccionados
- USER Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: validateContextualAccess 1213–1251 no aplica ámbitos a roles generales; assignRoleScope 9116–9181 escribe 12 valores con 8 encabezados y actualiza por userId+scopeType; getUserScopeConfig 9183–9220 ignora roleId y vigencia; validateRoleScopeAccess 9222–9252 no se integra como guard transversal.
- ACADEMIC Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5: validateContextualAccess 465–522 solo valida scopeType+requestedValue opcionales y absorbe errores; validateAcademicResponsibilityAndScopeAccess 13244–13420 es una acción independiente, confía en userId/role de payload y no protege transversalmente las operaciones.
- ui-common.js SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67: 5790–5820; filterDataByScope permite registros sin atributo de ámbito y validateUserScopeContext depende de configuración cliente.
- api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: 45–59 no propaga token de sesión; dependencia TASK-636.
- tests/regression/modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683: 1–61, pruebas estáticas sin casos de aislamiento contextual.
- completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676: F8-Task09, líneas 4970–4990 [X].
- Pendientes.md: blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee (1.786.011 caracteres, 20.224 líneas, 515 IDs únicos, máximo TASK-636); blob histórico 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c (1.782.094 caracteres, 20.182 líneas, 511 IDs únicos, máximo TASK-511). Ambos recuperados desde commits alcanzables de la rama; no se restauró la versión histórica.

### Hallazgos y tareas derivadas
- AUD-NG-312 CRÍTICO/P0: enforcement backend opcional/fail-open → TASK-666; ampliar TASK-501 y TASK-636.
- AUD-NG-313 CRÍTICO/P0: esquema y upsert colisionan entre roles → TASK-667; ampliar TASK-663/TASK-664.
- AUD-NG-314 ALTO/P1: falta resolver rol, vigencia y jerarquía → TASK-668; ampliar TASK-663.
- AUD-NG-315 ALTO/P1: filtro frontend admite atributo ausente → TASK-669; ampliar TASK-665.
- TASK-665 incorpora pruebas de alcance, fechas, jerarquía, roles múltiples, omisiones y fallos de fuente de autorización.

### Dictamen
- CA-AD-107: NO CUMPLE.
- CA-AD-108: NO CUMPLE.
- No se ejecutaron pruebas runtime ni se modificó código fuente.


---

## F8-Task10 / TAREA-AD-04 — Dashboard de coordinador académico (C1.270)

### Componentes y dependencias inspeccionados
- dashboard-coordinacion.html SHA 08de8e4eb150ee9f6aad536ca08e8f76f2e0e896: ámbito general estático, filtros de nivel/departamento sin evidencia de conexión, cuatro métricas y dos listas; carga secretary.js, no teacher.js.
- js/secretary.js SHA 08a81266957b4c18cc25f8ba6749eac30a8f2c2c: initCoordinatorDashboard/loadCoordinatorDashboardData 517–583; invoca getCoordinatorOverview con payload vacío, fija pendientes a cero, interpreta offers.length como secciones y no utiliza horarios ni filtros.
- js/teacher.js SHA c475fce5afcd28fca23e7b64398ad32b17773746: capacidades y navegación 133–220; no contiene initCoordinatorDashboard.
- ACADEMIC Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5:
  - ROLE_PERMISSIONS 222–223; getCoordinatorOverview no está en la lista estática de Coordinador, aunque existe en dispatcher 741. Una concesión dinámica de MatrizPermisosRoles no pudo verificarse.
  - validateContextualAccess 465–522: el control de área solo se ejecuta si payload.areaId está presente.
  - getAcademicAreaTemplateCatalog/getAcademicAreaCoordinationScope 4280–4355: modelo por areaId y AmbitoJSON; no contrato tipado nivel/departamento/carrera ni evaluación de vigencia.
  - savePedagogicalPlanning/getPedagogicalPlannings/submitPlanningForReview/reviewPedagogicalPlanning/getPlanningReviewHistory 5445–5840.
  - getCoordinatorOverview 6301–6332: retorna todas las ofertas, asignaciones y horarios sin filtrar por ámbito.
  - assignTeacherToAcademicArea 14186–14315: registra actor desde authorizedBy de payload o Sistema.
- completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676: F8-Task10 [X], líneas 4995–5017.
- Pendientes.md blob 676a3f798715f0cdd7d4bc75768472545b8465ee: recuperado (1.786.011 caracteres, 20.224 líneas, 0 U+FFFD, 515 IDs hasta TASK-636); lectura normal 0 caracteres; sin F8-Task10 ni TASK-670.
- Reconciliación histórica: AUD-NG-191/TASK-488 (dashboard estático); AUD-NG-225/TASK-505 (catálogo/asignaciones no integrados); AUD-NG-221/TASK-501 (matriz rol/acción); AUD-NG-312/TASK-666 y AUD-NG-314/TASK-668 (ABAC y vigencia); AUD-NG-145/AUD-NG-224/TASK-664 (auditoría y trazabilidad).

### Hallazgos y tareas derivadas
- AUD-NG-316 ALTO/P1: overview global sin filtro por ámbito → TASK-670 y ampliación TASK-501/TASK-666/TASK-668.
- AUD-NG-317 ALTO/P1: indicadores falsos/placeholder y módulos ausentes → TASK-670; ampliar TASK-488.
- AUD-NG-318 ALTO/P1: asignación centrada en areaId, no nivel/departamento/carrera → ampliar TASK-505/TASK-663/TASK-667/TASK-668.
- AUD-NG-319 ALTO/P1: trazabilidad parcial, revisión no integrada y actor no verificado en asignación → TASK-670; ampliar TASK-664/TASK-665.

### Dictamen
- CA-AD-109: NO CUMPLE.
- CA-AD-110: NO CUMPLE.
- CA-AD-111: NO CUMPLE (hay registro parcial en reviewPedagogicalPlanning, insuficiente para todo el flujo requerido).


---

## F8-Task11 / TAREA-AD-05 — Integración de dashboards dinámicos (C1.271)

### Componentes y dependencias inspeccionados
- js/api.js SHA 6b24f666db30a811a8e9b38d466fc6001cf6dfa9: fetchApi 11–199 añade requesterUserId/requesterRole desde localStorage pero no propaga token; el fallback 142–198 convierte errores de consultas get en status success/data[]; checkAllMicroservicesHealth 245–250 omite ACCOUNTING.
- js/config.js SHA 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc: 13 módulos (13–27), endpoints/registro (224–315), 6 contratos (747–803).
- app/html/dashboards/dynamic-dashboard.html SHA 765a45e5666c24c430e841cb70c3d71d03cf9074: carga config/persistence/api/ui-common; no incluye executor de módulos.
- js/ui-common.js SHA 986938b8a311a41ed4cb3d135b66b6aaea4bed67: loadDynamicDashboard 5818–5871 obtiene una configuración global y renderiza tarjetas sin acciones, navegación o ejecución de contratos.
- USER Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f: PUBLIC_ACTIONS 922 aprox.; getUserVerifiedRole 1145–1158 requiere token; validateRolePermission 1253–1295; getUserDynamicDashboardConfig 9254–9300 usa userId de payload y módulos hardcodeados por rol.
- ACADEMIC Code.gs SHA df87a2eea9f0ef79d0b966d03fd5bbe432003df5; TASK Code.gs SHA 1437756a3c3d3d97e06bc1ff21c8e2ca2b2dccbe; EXAM Code.gs SHA 1d93296628fae31f680004f637897e2b1314a64c; ACCOUNTING Code.gs SHA 38b979d41596b85e888b4a7060b37bbac0840a28: comparación de acciones del contrato contra dispatchers.
- developer-service Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412: suite REG-01..05 2040–2100 aprox.; REG-05 solo verifica objeto contracts.
- tests/regression/modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683: presencia de archivos/cadenas, sin prueba conductual; aserción de MapaDependencias apunta a raíz, pero archivo está en AUDITORIAS/.
- completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676: F8-Task11 [X], líneas 5021–5042.
- Pendientes.md blob SHA 676a3f798715f0cdd7d4bc75768472545b8465ee: 1.786.011 caracteres, 20.224 líneas, 0 U+FFFD, 515 IDs únicos hasta TASK-636; lectura normal 0 caracteres.
- Dependencias previas: AUD-NG-191/TASK-488; AUD-NG-221/TASK-501; AUD-NG-307..311/TASK-661..665; AUD-NG-312/TASK-666; AUD-NG-316..319/TASK-670.

### Hallazgos y tareas derivadas
- AUD-NG-320 ALTO/P1: token no propagado por fetchApi; endpoint protegido no recibe credencial → ampliar TASK-636/TASK-501/TASK-666.
- AUD-NG-321 ALTO/P1: 6 contratos para 13 módulos, no executor, tarjetas inertes, acción EXAM incorrecta → TASK-671; ampliar TASK-488/TASK-662/TASK-663/TASK-670.
- AUD-NG-322 ALTO/P1: sin aislamiento por módulo; fallback de get aparenta éxito vacío y errores no se persisten → TASK-672; ampliar TASK-665/TASK-664/TASK-488/TASK-670.
- AUD-NG-323 MEDIO/P2: URL ACCOUNTING con apariencia de placeholder y health check agregado la omite → ampliar TASK-662/TASK-665.
- AUD-NG-324 ALTO/P1: pruebas validan metadatos, no ejecución; ruta de mapa en test incorrecta → ampliar TASK-665/TASK-662.

### Dictamen
- CA-AD-112: NO CUMPLE.
- CA-AD-113: NO CUMPLE.


---

## F8-Task12 / TAREA-AD-07 — Consola administrativa de roles y responsabilidades (C1.272)

### Componentes y dependencias inspeccionados
- dashboard-direccion.html SHA fefaa3bf7884288aef563cfb8aaf244e6cea8b7c: botón btn-role-config-admin 45–55; modal-role-responsibility-config 420–439, con contenedor vacío de carga y sin formulario/preview.
- dashboard-secretaria.html SHA fa0d8c23aace24a6acab2d4956398a7f5e1309b8: encabezado 28–40 y scripts/modales; no contiene botón ni modal de configuración de roles.
- js/secretary.js SHA 08a81266957b4c18cc25f8ba6749eac30a8f2c2c: listener y controlador 455–515; obtiene catálogos y presenta listas, no ejecuta mutaciones ni vista previa.
- USER Code.gs SHA 12079dd410aa6d8afbce55a4bc62a79dea605f9f:
  - getCentralCapabilitiesCatalog y getInstitutionalResponsibilitiesCatalog 8850–9032; el segundo devuelve tres defaults activos si no hay responsabilidades activas.
  - saveInstitutionalResponsibility 9034–9114: valida solo nombre; acepta módulos/capacidades vacíos o arbitrarios y estado no restringido; al editar reemplaza la misma fila.
  - assignRoleScope 9116–9160: operación separada; upsert no incluye roleId en la clave userId+scopeType.
  - getUserDynamicDashboardConfig 9254–9300 mantiene módulos hardcodeados por rol.
  - doPost/validateRolePermission 1351–1373 valida autorización antes del dispatcher; la validación de negocio de configuración sigue incompleta.
- completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676: F8-Task12 [X], líneas 5046–5067.
- Pendientes.md blob actual 676a3f798715f0cdd7d4bc75768472545b8465ee: 1.786.011 caracteres, 20.224 líneas, 515 IDs únicos hasta TASK-636; blob histórico 631b4c2dbf0e86d5704b63625382d73ccb8ceb3c: 1.782.094 caracteres, 20.182 líneas, 511 IDs únicos. Lectura convencional 0; se conserva el blob actual.
- Reconciliación: AUD-NG-309/TASK-663 (relación rol-responsabilidad); AUD-NG-311/TASK-661 (fallback de defaults); AUD-NG-313/TASK-667 (colisión de ámbitos); AUD-NG-321/TASK-662/TASK-663 (contratos no consumidos).

### Hallazgos y tareas derivadas
- AUD-NG-325 ALTO/P1: UI solo lectura, sin CRUD ni asignación; amplía TASK-505/TASK-663/TASK-665.
- AUD-NG-326 ALTO/P1: falta vista previa aislada; amplía TASK-505/TASK-488/TASK-665.
- AUD-NG-327 ALTO/P1: validación server-side insuficiente antes de guardar como Activa; amplía TASK-662/TASK-661/TASK-665.
- AUD-NG-328 ALTO/P1: edición destructiva, sin versionado/rollback; amplía TASK-505/TASK-661/TASK-664/TASK-665.
- No se crean TASK-NNN nuevos; se amplían TASK-505, TASK-661, TASK-662, TASK-663, TASK-664, TASK-667, TASK-668, TASK-665, TASK-501, TASK-666, TASK-636 y TASK-488.

### Dictamen
- CA-AD-116: NO CUMPLE.
- CA-AD-117: NO CUMPLE.
- No se ejecutaron pruebas runtime ni se modificó código fuente.


---

## F8-Task13 / TAREA-MOD-02 — Estructura modular de carpetas (C1.273)

### Estructura y dependencias comprobadas
- completadas.md SHA f57f1aef832e81e44fc4f7ec36a852d50e464676: F8-Task13 [X], líneas 5071–5093.
- folder-structure.md SHA ca44aea0abaf80bab58adb4b7bf51935f404bf96: declara app/html, app/js, app/css, app/assets, backend, tests y docs; nota que la estructura es recomendada, no obligatoria.
- app/html/dashboards/dynamic-dashboard.html SHA 765a45e5666c24c430e841cb70c3d71d03cf9074: único dashboard modular inspeccionado; sigue cargando ../../../css, ../../../imagenes y ../../../js.
- Archivos core aún en raíz: index.html cd742047cdc4948259dd721119429b04f78330ca; js/config.js 49ef90807e5b9dfe1379f76d66efdb4ccd2b6cdc; css/style.css f1ff84312ce70949a58eaa099b2aad0ff0a59cb6; dashboards HTML raíz, incluyendo dashboard-coordinacion.html 08de8e4eb150ee9f6aad536ca08e8f76f2e0e896.
- No existen app/js/ui-common.js, app/css/style.css, app/assets/logo.png, app/html/dashboard-coordinacion.html ni app/html/dashboard-direccion.html.
- README.md SHA 1d76341a6a286ebd0115e319f77b8c33b727dbba, repository-inventory.md SHA eeed10fd8da0db3cd119c5a9778e9cb8b2233808 y routing-and-paths.md SHA c64e6a952c1ce12a47cb00a2d324f39cd6581a47 siguen documentando root/js/css/imagenes.
- index.htm no existe; index.html existe en raíz. El HTML referencia CSS/JS/assets en rutas raíz.
- No existen .clasp.json, .claspignore, appsscript.json ni .gitignore en la raíz. El repo tiene visibilidad public.
- developer-service Code.gs SHA 8aa4bac67cfe5c8c54da51a0784a56fef633e412:
  - getArchitectureAndDependencyMapReport 1747–1795 devuelve una lista de rutas estática.
  - validateModularFolderStructure 1895–1964 compara subcadenas contra esa lista, agrega index.htm/index.html en rootFiles por defecto y establece publicExposingRisk=false por defecto.
  - validateStagedMigrationProgress 1966–1999 usa esa respuesta para marcar STAGE-3-FOLDER-STRUCTURE.
- tests/regression/modular-dashboard-suite.js SHA 0495e1d526a872c33310935a003a83d924d34683, líneas 22–50, comprueba presencia parcial y cadenas; no valida app/js, app/css, app/assets, index.htm, clasp o secretos.

### Hallazgos y tareas derivadas
- AUD-NG-329 ALTO/P1: migración física frontend incompleta. CA-MOD-103 NO CUMPLE. TASK-673.
- AUD-NG-330 ALTO/P1: validador programático falso positivo por manifiesto/defaults; Stage 3 puede aprobar sin árbol real. TASK-674.
- AUD-NG-331 MEDIO/P2: despliegue y exclusión de secretos sin configuración verificable en repo público; no se confirmó secreto filtrado. TASK-675.
- AUD-NG-332 MEDIO/P2: index.htm ausente, index.html presente; contradicción entre criterio y documento. CA-MOD-104 PARCIAL/NO ACREDITADO.
- CA-MOD-103: NO CUMPLE. CA-MOD-104: PARCIAL/NO ACREDITADO.
- Tareas derivadas: TASK-673 (migración frontend y punto de entrada), TASK-674 (verificación real y regresión), TASK-675 (despliegue y exclusión de secretos).
- Reconciliación: TASK-665, TASK-488 y TASK-636 se amplían; AUD-NG-324 no se duplica.

### Dictamen
La estructura backend/tests/docs existe, pero el frontend continúa mayoritariamente en raíz/js/css/imagenes. El validador usa un manifiesto estático y defaults que producen falsos positivos. No hay configuración clasp ni exclusión verificable. No se ejecutaron pruebas runtime ni se modificó código fuente.


---

## F8-Task14 / TAREA-MOD-03 — Descomposición de archivos monolíticos (C1.274)


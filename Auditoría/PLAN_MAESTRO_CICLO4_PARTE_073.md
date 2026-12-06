# Plan Maestro IMA — Ciclo 4, parte activa 073
**Tarea matriz:** C4-002 / TASK-153 · Criterios 1, 3 y 6 · **Fecha:** 2026-12-06 · **Norma:** NDASC 1.12.

## Alcance
Continuar el aislamiento multiinstitucional del módulo de comunicados. Preservar la lectura anónima de comunicados generales publicados y vigentes, pero impedir que audiencias, confirmaciones o mutaciones de una institución sean visibles o modificables desde otra.

## A. Lectura pública y contexto de tenant
Archivo: `backend/user-service/Code.gs`.
- `getInstitutionalAnnouncements` conserva autenticación opcional mediante `getSignedUserRequestContext_`; sin sesión o con token inválido solo usa filtros públicos y audiencia General.
- El tenant anónimo se obtiene de la configuración institucional del servidor, nunca de marcadores del cliente. Para usuarios autenticados se exige que el claim de institución coincida con la institución configurada.
- Los comunicados con `InstitutionID` deben coincidir con el tenant actual. Los registros legacy sin tenant solo se conservan si su audiencia es General; los legacy dirigidos a roles/departamentos se ocultan porque no es posible atribuirlos de forma segura.

## B. Persistencia y mutaciones
- `ComunicadosInstitucionales` incorpora `InstitutionID` en la columna 14. La migración añade el encabezado cuando el esquema existente tiene las 13 columnas esperadas; esquemas inesperados fallan cerrados.
- `createInstitutionalAnnouncement` usa contexto firmado y permiso de acción, exige scope institucional completo, revalida la sesión dentro del lock y escribe el tenant verificado. Una actualización solo procede si el registro existente pertenece al mismo tenant.
- Los IDs nuevos de comunicado usan UUID para reducir colisiones. Los IDs duplicados o ambiguos no se actualizan.
- `submitAnnouncementReceiptConfirmation` usa contexto firmado, valida el tenant del comunicado, su vigencia y la audiencia del usuario objetivo. La hoja de confirmaciones incorpora `InstitutionID` en la columna 7 y los nuevos IDs usan UUID.
- `getAnnouncementReadReport` exige permiso/scope institucional y filtra tanto el comunicado como las confirmaciones por tenant.

## C. Propuestas de paletas visuales
- `saveVisualPaletteProposal` y `approveVisualPaletteProposal` reconstruyen identidad y permiso desde sesión firmada; el autor/aprobador se toma del ID verificado, nunca de `payload.userId` ni de `currentUser`.

## D. Validación de audiencia
- `parseInstitutionalAnnouncementAudience_` rechaza audiencias que declaran Departamento sin IDs, Grado sin grado o Sección sin sección; evita que una audiencia incompleta se interprete como abierta a todos.
- El acceso anónimo sigue limitado a `audience.isGeneral === true`; las audiencias dirigidas requieren identidad/contexto verificado.

## E. Noticias y roles familiares
- `getNews` conserva acceso anónimo limitado a noticias públicas, sin reutilizar marcadores de identidad enviados por el cliente. Las sesiones válidas reconstruyen identidad y permisos desde token firmado.
- `createNews` y `updateNewsStatus` exigen permiso de acción y contexto firmado.
- Los roles familiares `Madre`, `ResponsableFamiliar` y `PadreTutor` se incorporan de forma consistente a los permisos de lectura/envío de formularios.

## F. Compatibilidad y migración fail-closed
- Los comunicados legacy sin columna `InstitutionID` solo se muestran si son General; no se infiere el tenant de anuncios dirigidos.
- Los comunicados legacy sin tenant no pueden editarse mediante el nuevo upsert; requieren revisión/migración administrativa.
- Las confirmaciones legacy sin tenant no aparecen en el reporte nuevo; las confirmaciones nuevas quedan tenant-scoped.
- Si la hoja tiene columnas adicionales inesperadas o una columna de tenant en posición no soportada, la operación falla cerrada en lugar de sobrescribir datos.

## Mapa requisito → cambio → evidencia
| Requisito | Cambio | Evidencia |
|---|---|---|
| Mantener anuncios generales públicos sin confiar en marcadores cliente | Tenant server-side y fallback anónimo limitado a General | `b2a7c7ef87f5dadc3afcf0390faede2867d3fe21` |
| Noticias públicas seguras y mutaciones autenticadas | Acceso anónimo público; create/update con token firmado | `c28d0e41aed2cc4421177596f966dcd57553cfd7` |
| Compatibilidad de roles familiares en formularios | Añade Madre, ResponsableFamiliar y PadreTutor a permisos | `87b8ce1ce5c0f1acfac5aba5c037f4df6c5cdc63` |
| Proteger propuesta/aprobación de paletas | Contexto firmado y actor desde identidad verificada | `6fa6c0a23f11a0d04a8d6df727dab9957849b4e8` |
| Aislar comunicados por institución | Columna InstitutionID, filtro por tenant y upsert del mismo tenant | `b2a7c7e...` |
| Proteger mutaciones y confirmaciones | Contexto firmado, revalidación bajo lock y audiencia del usuario | `b2a7c7e...` |
| No ampliar audiencias incompletas | Validación de departamento/grado/sección obligatorios | `b2a7c7e...` |
| Mantener coincidencia de scope y tenant en administradores | Fallback al tenant verificado cuando el helper de Administrador no incluye institutionId | `6d793b77c1505cc1f36b440b0cfe6af6d98dc125` |

## Revisión de lógica y regresión
- La lectura anónima no usa `_verifiedUserId`, `__identityVerified` ni `_verifiedInstitutionId` enviados por el cliente.
- La lectura autenticada compara claim, tenant configurado y scope; el estado de publicación/vigencia sigue aplicándose antes de devolver el registro.
- Las confirmaciones se limitan al tenant del comunicado y a usuarios que cumplen la audiencia; los administradores solo pueden confirmar por terceros con scope institucional.
- La actualización de comunicados legacy sin tenant se rechaza; no se adivina a qué institución pertenecían.
- Se detectó y corrigió una incompatibilidad: `getInstitutionalDepartmentScope_` devuelve `institutionWide` para Administrador sin `institutionId`; el cotejo usa el tenant verificado como fallback, sin debilitar el scope.

## Verificación y límites
- Revisión manual de diffs, flujo de identidad opcional, tenant, locks, columnas y audiencias: realizada; es revisión estática, no PASS funcional.
- **BLOCKED:** recorrido beta anónimo, token inválido/válido, tenants distintos, comunicados legacy, duplicados, audiencia por departamento/grado/sección y confirmaciones no disponible.
- **NOT RUN:** Node.js, CLI, suites automatizadas y GitHub Actions, conforme a NDASC 1.12 §2.3.
- No se declara PASS funcional ni cierre de TASK-153.

## Estado y siguiente tarea
C4-002 / TASK-153 permanece EN EJECUCIÓN. Siguiente tarea elegible: continuar la matriz positiva/negativa de handlers USER y routers, priorizando `registerUser`, `updateUserProfile`, búsquedas/listados y lectores que aún confíen en marcadores internos; después ejecutar pruebas beta multiinstitucional.
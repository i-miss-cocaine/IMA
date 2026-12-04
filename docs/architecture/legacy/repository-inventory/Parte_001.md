# Inventario integral del repositorio IMA

**Tarea:** TASK-637 — Inventario integral de archivos (reconciliación vigente C1.418).
**HEAD de partida:** `9ad4b2ed33ea07fa0f63e5fe90f1d01cee8d9be1`; tree recursivo SHA `11bacc34a3fd58dfb963e974bca7c09a7493f3a6`, no truncado, con 1.051 blobs.
**Cobertura:** 1.051 rutas versionadas únicas, una fila por blob del tree de partida.
**Autorreferencia:** SHA `SELF`; tamaño UTF-8 exacto. El SHA real del inventario se conserva en el commit de cierre.
**Integridad:** tamaños y SHA de todos los archivos distintos del inventario se obtienen del tree Git; los archivos modificados en este mismo commit usan los SHA de sus blobs preparados.
**Historial:** los snapshots C1.299 y anteriores se conservan en el historial Git; esta tabla representa la reconciliación C1.418.

## Resumen por área
| Área | Archivos |
|---|---:|
| Auditoría / gobierno | 256 |
| Auditoría / legado | 6 |
| Automatización / CI | 4 |
| Backend / Spreadsheet | 2 |
| Backend / academic-service | 1 |
| Backend / accounting-service | 1 |
| Backend / developer-service | 1 |
| Backend / exam-service | 1 |
| Backend / task-service | 1 |
| Backend / user-service | 1 |
| Backlog / Contabilidad | 1 |
| Backlog / Dirección | 1 |
| Backlog / Docente | 1 |
| Backlog / Estudiante | 1 |
| Backlog / Otros | 1 |
| Backlog / Padre | 1 |
| Backlog / README.md | 1 |
| Backlog / Secretaria | 1 |
| Contenido académico | 348 |
| Documentación institucional | 6 |
| Documentación técnica | 14 |
| Frontend / JavaScript | 47 |
| Frontend / estilos | 1 |
| Frontend / estructura modular | 1 |
| PWA / ciclo de vida | 1 |
| Portal / páginas web | 27 |
| Pruebas automatizadas | 10 |
| Pruebas y calidad | 2 |
| Raíz / soporte del proyecto | 14 |
| Recuperación | 2 |
| Recursos gráficos / evidencia | 295 |
| Resultados de pruebas | 1 |

## Inventario completo
| Ruta exacta | Tipo | Tamaño (bytes) | Blob SHA | Área funcional | Propósito | Condición de uso |
|---|---|---:|---|---|---|---|
| `.github/workflows/department-scope-contract.yml` | YAML | 1448 | `5eaf785178b2301b53993705c6911b16dd0c0f70` | Automatización / CI | Workflow de CI para validar el contrato indicado por department-scope-contract.yml. | Validación automatizada del repositorio; no operación productiva. |
| `.github/workflows/identity-mapping-contract.yml` | YAML | 946 | `dbea16177a4a60c64285dfe560e26cef248a28ec` | Automatización / CI | Workflow de CI para validar el contrato indicado por identity-mapping-contract.yml. | Validación automatizada del repositorio; no operación productiva. |
| `.github/workflows/task-service-backup-restore-contract.yml` | YAML | 832 | `843f7fa4b0f3f0d43b720c5f281940811506e556` | Automatización / CI | Workflow de CI para validar el contrato indicado por task-service-backup-restore-contract.yml. | Validación automatizada del repositorio; no operación productiva. |
| `.github/workflows/task-service-security-contract.yml` | YAML | 1003 | `2bb3008a3d58862877e2fea5ea8d5805a6881689` | Automatización / CI | Workflow de CI para validar el contrato indicado por task-service-security-contract.yml. | Validación automatizada del repositorio; no operación productiva. |
| `Auditoria.txt` | Texto | 90258 | `cd4311c2dcc7210e54cb84b8a5e9607c1e28e961` | Raíz / soporte del proyecto | Registro o instrucciones de texto: Auditoria.txt. | Gobierno/evidencia; uso documental. |
| `Auditoría/ARQUITECTURA_UNIVERSAL_MULTIINSTITUCIONAL_INVESTIGACION.md` | Markdown | 20023 | `f3166a16e38278e5aa9c7e748db222e29108df01` | Documentación técnica | Investigación arquitectónica sobre una plataforma educativa multiinstitucional. | Referencia de diseño; no configura instituciones reales. |
| `Auditoría/AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md` | Markdown | 43632 | `48d65080f5e7576c92d12844fbde60fa637f8379` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA-FASE-11-COMUNICACION-BIENESTAR-SUPERVISION-FINANZAS.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md` | Markdown | 42410 | `f0cdda638ceb2c2e0d60f8556527348f0ec347d1` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA-FASE-18-COMPRAS-PROVEEDORES-CONTRATACION.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA-FASE-28-ACCESIBILIDAD-MOVILIDAD-CONTINUIDAD.md` | Markdown | 25105 | `bb0517f8edae9b489d83eac16803683cb908c24e` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA-FASE-28-ACCESIBILIDAD-MOVILIDAD-CONTINUIDAD.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK02.md` | Markdown | 13155 | `5478d9f86a2251f0d236ee6dce65b21b38a52ef1` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK02.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK03.md` | Markdown | 17924 | `1e8d4518303d53f6f19ae73b4b818a22961cb9ca` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK03.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK04.md` | Markdown | 16108 | `0dee49145b37b82941dd60f85c13743845278fa3` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK04.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK05.md` | Markdown | 19083 | `181efd0d6a8436fd1a214f5c013ec240b22896bd` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK05.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK06.md` | Markdown | 27890 | `3ad808dba045c3841a1ef631f90a0e425f55a3b1` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK06.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK07.md` | Markdown | 19898 | `956cd7ba9c69c897244ba60b034736ff801cfe4f` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK07.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK08.md` | Markdown | 22916 | `0a12442575591b54fba59c67962aa64b682d9f80` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK08.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK09.md` | Markdown | 23995 | `495ee369507d0b2816a18592e0a3ed9975dc26f0` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK09.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK10.md` | Markdown | 25587 | `5dc2db74e53d0f7cd1982cfb383d0d79df835436` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK10.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK11.md` | Markdown | 27726 | `81b2b9c3047cf249a8c96535f33f7647b0d2635d` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK11.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK12.md` | Markdown | 20764 | `17251d5e821e6bb1e886ecd2108a200cb2c784c8` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK12.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK13.md` | Markdown | 19561 | `6d9badb9e3a0e997a4b91dfa5cab6cd38e401f00` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK13.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK14.md` | Markdown | 15475 | `2f9c450643066831abead0f0dff0ef7e5b00ada7` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK14.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK15.md` | Markdown | 16872 | `e5e44961f1a41d04093ec2bea2847b51558ae9b3` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK15.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_F8-TASK16.md` | Markdown | 19941 | `99421b99b34abfa22aee1d703234a5c14ef22d7d` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_F8-TASK16.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-01.md` | Markdown | 11679 | `714546ab8cabed3eaffff41240845a134ebb96ee` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-01.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-02.md` | Markdown | 7597 | `d97842533421e392fc8820c660ebcd3e684191fa` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-02.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-03.md` | Markdown | 9664 | `1871cfea977267a72707d3da9eb6878ed61fc59f` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-03.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-04.md` | Markdown | 10260 | `cdbe47c2be001d2073cda44e1fefe81536c84712` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-04.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-05.md` | Markdown | 8248 | `a0f0dab8a7fd668dc01b144c13dc84ca8329133b` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-05.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-06.md` | Markdown | 8185 | `d4dbc8532f6c0235c1d6e1580037e55f2ca6d7ec` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-06.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-07.md` | Markdown | 11912 | `b71be3f9ec5bdfb9fb2903563699c86edce23e9b` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-07.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T03.md` | Markdown | 6946 | `b5268596d3a1919d2d29b98edf50740baaed4510` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T03.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T04.md` | Markdown | 14838 | `b35e2bb03c384a20ac27071370140440d4ec14ec` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T04.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T05.md` | Markdown | 22282 | `00764246a821d251c3d9072bdc55efd35fbc6b82` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T05.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T06.md` | Markdown | 19150 | `bf82f5518210a78c7e694682a915cc52c14db60b` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T06.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T07.md` | Markdown | 19356 | `68d319b1c7fedc175b4a5988b2c17f38f4a19e8d` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T07.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T08.md` | Markdown | 18377 | `3bb4d60e0f69ec294616fe7532805f938d91ed52` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T08.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T17.md` | Markdown | 7353 | `ebe0f61892dbb8c12f8a18296658f352c47b0053` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T17.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T18.md` | Markdown | 14585 | `1d09133a186124900f51904e06f2984e2342cc92` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T18.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2-T19.md` | Markdown | 19214 | `bada849486e384611069f1367a929de2ce6062d2` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2-T19.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2_T01.md` | Markdown | 9258 | `249a797efb1bd1e4193161c9610050153f37bc28` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2_T01.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_FASE2_T02.md` | Markdown | 14061 | `17d0ac1fe777f87d494302d4984e7241e1a0687d` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_FASE2_T02.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_LEGACY_PLAN.md` | Markdown | 22498 | `f1cc728a8f15afdd565e1fb41c78e9e52f33cec0` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_LEGACY_PLAN.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_LOTE_C0.md` | Markdown | 2427 | `cc9e47200c475368c130aeb258ff418a1498c4fb` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_LOTE_C0.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_LOTE_C1.md` | Markdown | 5659 | `b1bb1834fdf7c723cd4c9feb553fb0d155dc9ac6` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_LOTE_C1.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_PLAN.md` | Markdown | 322410 | `48508ebc1e6a337a07b0ee79d738241b07a23a52` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_PLAN.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_T-UX-01.md` | Markdown | 6723 | `2ec0b900fc476c2cee3405dfcc84871ad4ffc8fa` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_T-UX-01.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_T-UX-02.md` | Markdown | 10414 | `895a362b81f14b7c858c0f3ddedf1f2334005b0b` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_T-UX-02.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_T-UX-03.md` | Markdown | 7369 | `2f57f79e25f1b9b33d3731e0f94900bf0edb9f35` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_T-UX-03.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_T-UX-04.md` | Markdown | 7876 | `466996baa34d3dff3de004497f1332f1a72487c8` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_T-UX-04.md. | Gobierno/evidencia; uso documental. |
| `Auditoría/AUDITORIA_COMPLETADAS_T-UX-05.md` | Markdown | 7844 | `b984426481cf9ba9bcf7c094bc6c3a09f5af85e7` | Auditoría / gobierno | Evidencia, informe o documento de gobierno del proyecto: AUDITORIA_COMPLETADAS_T-UX-05.md. | Gobierno/evidencia; uso documental. |

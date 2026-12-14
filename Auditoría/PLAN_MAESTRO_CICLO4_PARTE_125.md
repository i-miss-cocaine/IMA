# Plan Maestro IMA — Ciclo 4, parte activa 125

**Fecha:** 2026-12-14  
**Sesión:** IMA-RESTART-20261214-001  
**Rama:** NG_beta_0.0.0.1_work  
**HEAD de entrada:** b1254f84eddd9a21671471e2e81f299ecc44b947  
**Autoridad normativa:** Normas_Desarollo.md 1.13  
**Estado:** REESTRUCTURA DEL MÉTODO REGISTRADA; cola previa preservada.

## 1. Propósito del reinicio

Se reinicia el método y la secuencia de implementación para reducir el tiempo improductivo consumido por Codespaces, CLI, Node.js y GitHub Actions. No se reinicia el repositorio ni se descarta trabajo anterior. No se hace reset, force-push, rebase destructivo, borrado masivo, renumeración ni cambio de estado de tareas por inferencia.

El Plan Maestro, las partes 001–124, los 104 checkpoints históricos/operativos existentes, IDs, aliases, commits y evidencias se conservan como procedencia. Los resultados antiguos de ejecución se mantienen como evidencia histórica y no se presentan como validación del HEAD actual.

## 2. Nueva regla operativa de verificación

La revisión ordinaria es local y estática, por inspección de fuente y diff. No ejecutar suites, CLI, Node.js, npm/npx, compiladores, linters, scripts ni GitHub Actions por rutina.

Por cada unidad se revisa y registra:
1. Sintaxis visible y estructura de bloques/declaraciones/referencias.
2. Diff completo; toda línea eliminada y su justificación.
3. Protección del código ajeno a la tarea y contratos/consumidores.
4. Lógica, condiciones, estados, límites, nulos, errores, retornos y reintentos.
5. Posibles carreras: read-modify-write, doble envío/clic, callbacks tardíos, temporizadores, eventos fuera de orden, locks, idempotencia, revocación/expiración y efectos externos.
6. Seguridad, identidad, permisos, aislamiento institucional/departamental y privacidad.
7. Riesgos de regresión limitados a consumidores relacionados.
8. Registro de archivos/símbolos revisados, hallazgos, correcciones y limitaciones.

Resultado estático: STATIC_REVIEW_PASS / STATIC_REVIEW_FAIL / STATIC_REVIEW_BLOCKED. Runtime no ejecutado: RUNTIME_NOT_RUN. Dependencia beta real: PENDIENTE_BETA o BLOCKED. Una revisión estática nunca se denomina prueba funcional ni runtime PASS.

## 3. Límites estrictos de herramientas y consumo

- Codespaces: cero creación/inicio/reanudación/rebuild para revisión rutinaria. Solo una sesión por unidad funcional si es indispensable para prueba visual/manual real; un único intento. Ante fallo, capturar el error y continuar sin reintentos.
- GitHub Actions: no despachar, ejecutar manualmente ni reintentar workflows para cada commit/tarea. No crear suites/workflows nuevos como rutina. Las ejecuciones automáticas preexistentes se registran, no se provocan.
- Node.js/CLI/npm/npx: no ejecutar pruebas, scripts, linters, compiladores o instalaciones por rutina.
- Excepción: solo defecto crítico y ambiguo que no pueda resolverse por inspección; exige justificar hipótesis, comando mínimo, alcance y costo, y autorización explícita del usuario. La autorización es única y focalizada.
- No borrar ni reescribir pruebas/workflows existentes por no ejecutarlos.
- La ausencia de entorno no bloquea implementación local independiente.

## 4. Orden de reinicio y cola de trabajo

La cola conserva IDs y estados existentes. La prioridad no significa cerrar ni reabrir tareas automáticamente.

| Orden | ID | Prioridad | Estado heredado | Acción al reiniciar |
|---:|---|---|---|---|
| 0 | RESTART-001 | P0 proceso | Preparación | Fijar rama/HEAD, registrar nueva norma, índice, checkpoint y registro tabular. Esta preparación se registra aquí. |
| 1 | C4-002 / TASK-153 | P0 seguridad/integridad | PENDIENTE DE REINICIO / EN EJECUCIÓN según subalcance | Retomar el siguiente criterio incompleto de entrega documental USER y efectos externos; preservar los criterios originales y revisar carreras/locks/idempotencia. |
| 2 | C4-001 | P1 habilitador documental | EN EJECUCIÓN | Continuar inventario/migración de auditorías y reglamentos; no borrar fuentes antes de mapearlas y verificar integridad. Puede avanzar sin bloquear C4-002. |
| 3 | C4-003 | P1 habilitador de inventario | EN EJECUCIÓN | Deduplicar semánticamente Plan Maestro, siete backlogs y hallazgos; mantener aliases, procedencia y tareas relacionadas independientes. |
| 4 | C4-004 | P1 normalización | PENDIENTE | Normalizar campos, criterios, estados y referencias después de reconciliar IDs; no inventar conteos. |
| 5 | C4-005 | P2 / beta | ABIERTA | Mantener la migración de 14 presentaciones ya realizada; beta manual queda pendiente. No consumir Codespaces hasta que exista una sesión visual realmente necesaria y autorizada. |

**Regla de prioridad:** C4-002 conserva prioridad P0 por seguridad, autorización, aislamiento e integridad de efectos externos. C4-001 y C4-003 pueden continuar como trabajo documental/local independiente; no deben convertirse en una auditoría repetida que detenga la tarea P0. C4-004 depende de que exista inventario reconciliado suficiente. C4-005 no bloquea módulos independientes.

## 5. Unidad de trabajo obligatoria

Cada tarea se procesa una sola vez por ciclo:
1. Leer requisitos originales, criterios y dependencias.
2. Confirmar rama, HEAD y archivos consumidores.
3. Hacer una sola auditoría integrada focalizada.
4. Registrar hallazgos accionables en la tarea canónica.
5. Implementar inmediatamente.
6. Hacer revisión estática local según NDASC 1.13 §2.3.
7. Corregir hallazgos; no repetir auditoría general.
8. Actualizar Plan Maestro, hoja de cálculo/CSV y checkpoint.
9. Crear commit coherente y verificar HEAD.
10. Iniciar la siguiente tarea elegible.

No se exige investigación comparativa extensa para cambios internos de mantenimiento cuando no aporta una decisión funcional nueva. Se consulta referencia oficial solo si el comportamiento externo, API, protocolo o requisito lo necesita.

## 6. Registro tabular de la reestructura

Se crea el archivo compatible con hojas de cálculo:
Auditoría/REGISTRO_REESTRUCTURA_IMPLEMENTACION.csv

Es un registro auxiliar versionado del estado macro, no sustituye el Plan Maestro ni afirma que se haya actualizado un XLSX/Google Sheet. El repositorio contiene un libro llamado backend/Spreadsheet/AREA DE INFORMATICA IMA.xlsx, que por su nombre/ruta es un libro académico; no se modifica como backlog de desarrollo sin confirmación de que sea la hoja oficial. Si el usuario proporciona la ruta y pestaña correctas del tracker, se sincroniza sin alterar otros libros.

Columnas mínimas: ID, aliases, título, módulo, prioridad, estado anterior, estado actual, dependencias, siguiente acción, alcance, archivos, revisión estática, runtime, riesgos, HEAD entrada/salida, commit, checkpoint, fecha y referencia Plan Maestro.

## 7. Criterios de cierre y continuidad

- La implementación se cierra solo si requisitos de código y revisión estática pasan; no se exige runtime rutinario.
- Toda limitación de navegador/Apps Script/Sheets/Drive/servicio externo queda PENDIENTE_BETA/BLOCKED, sin convertirla en PASS.
- No se declara completada una tarea global si quedan criterios funcionales o de seguridad de código sin implementar.
- Se conserva evidencia histórica; el nuevo método gobierna el trabajo desde este checkpoint.
- Siguiente tarea elegible: C4-002 / TASK-153, revisar la matriz de seis criterios y retomar el primer criterio de código incompleto sin ejecutar CLI/Node/Actions.

## 8. Límite de alcance de esta preparación

Esta parte registra la reestructura metodológica y la cola macro. No afirma haber implementado requisitos funcionales de TASK-153, cerrado C4-001/C4-003/C4-004/C4-005, ejecutado verificaciones runtime ni actualizado el libro académico AREA DE INFORMATICA IMA.xlsx.

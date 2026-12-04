# Auditoría focalizada — TASK-153 / F41-08 — Inventario institucional

**Registro:** C3.039 · 2026-12-04  
**Rama:** `NG_beta_0.0.0.1_work`  
**Alcance:** ubicaciones, Kardex, reportes valorizados/exportaciones, conteos físicos, movimientos/transferencias y reposición.  
**Tipo:** auditoría de estado existente; no se modificó código durante esta fase.

## 1. Requisitos conservados
- Aislamiento institucional y autorización por acción.
- No atribuir departamento a una ubicación usando `SedeCod` ni datos enviados por el cliente.
- Reutilizar identidad/autorización en el límite de la operación; no repetirlas en helpers internos ni dentro del lock sin requisito técnico demostrable.
- Lecturas sin migraciones/escrituras implícitas; compatibilidad con filas legacy.
- Mutaciones serializadas donde exista riesgo de concurrencia y autorización/ámbito antes de adquirir el lock.
- Exportaciones protegidas y privadas.

## 2. Hallazgos verificados
1. **Modelo sin propiedad departamental:** el esquema `AlmacenesUbicaciones` contiene `UbicacionID, SedeCod, NombreUbicacion, TipoArea, ResponsableUserId, Estado, Observaciones`; no contiene `DepartamentoID` ni una relación canónica de ownership departamental. Inferir departamento desde `SedeCod`, nombre o responsable sería inseguro y no está sustentado.
2. **Clasificación correcta para el modelo actual:** las operaciones de inventario revisadas usan ámbito institucional verificado mediante `inventoryAssertInstitutionWideScope_`. El filtro `activeDepartmentId` no concede ni reduce acceso a este recurso institucional. No se agrega un campo departamental ni se inventa una asignación.
3. **Cobertura de rutas:** los puntos de entrada de ubicaciones, Kardex, conteos, movimientos, transferencias, valorización/exportaciones y reposición contienen comprobaciones de permiso y ámbito institucional. Las mutaciones validan antes del lock y los helpers internos reutilizan el actor/Spreadsheet recibido.
4. **Lecturas y compatibilidad:** los contratos existentes comprueban que las lecturas no crean/migran hojas y preservan filas legacy sin encabezados.
5. **Economía de llamadas:** las lecturas de valoración pasan por un helper común, pero `withInventoryValuationReadAccess_` abre el Spreadsheet y `getValuatedInventoryReportLocked_` vuelve a abrirlo. Es una apertura duplicada evitable; se corregirá pasando el mismo objeto Spreadsheet al cálculo y a las exportaciones.
6. **Verificación CI:** la ejecución del workflow Developer Service Registry en HEAD `b2fafc7` detectó dos defectos de harness (expresión regular inválida y stub de identidad desalineado con el accessor del handler). Los commits posteriores corrigieron parcialmente el harness/handler; la suite debe volver a ejecutarse en el HEAD actual. No se considera evidencia PASS una ejecución fallida.

## 3. Severidad
- Hallazgo 1: informativo/decisión de modelo; no crear ownership departamental sin requisito y fuente de verdad.
- Hallazgo 5: MEDIO/P2, llamada local redundante a SpreadsheetApp.
- Hallazgo 6: MEDIO/P2, contratos no ejecutables/alineados; bloquea el cierre hasta PASS.
- No se observó evidencia para afirmar que el modelo de ubicación sea departamental ni para modificarlo.

## 4. Conclusión de auditoría
La decisión técnica adecuada para el esquema vigente es **inventario institucional**, con autorización institucional explícita. La base funcional de los guards ya existe; no se debe reescribir. El alcance pendiente se limita a corregir el harness de pruebas, eliminar la apertura redundante de Spreadsheet y ejecutar los contratos afectados. TASK-153 permanece abierta para los demás recursos institucionales aún no auditados.


## 5. Resultado de implementación y verificación — C3.039
- Reutilización del mismo objeto Spreadsheet: `withInventoryValuationReadAccess_` ahora pasa el objeto ya abierto y validado al callback; `getValuatedInventoryReportLocked_` lo reutiliza. Consulta, CSV y PDF no abren un segundo Spreadsheet.
- La lectura de reposición conserva una sola identidad/autorización y un único ámbito institucional, sin lock.
- Contrato de ámbito institucional: expresión regular reparada; contratos de valoración ampliados para comprobar identidad del objeto Spreadsheet y ausencia de apertura duplicada.
- **Workflow:** Developer Service Registry Contract, ejecución `47438815736`, HEAD `95f14a9c80d31da6b61b75054a39d4e1c5f02ce2`, resultado **PASS**, 1,421 pruebas aprobadas y 0 fallidas. Las pruebas de ubicaciones, Kardex, conteos, valorización, reposición, CSV y PDF figuran PASS.
- **Runtime focalizado adicional:** PASS; reporte, CSV y reposición usaron una apertura de Spreadsheet por operación, una identidad, una autorización y un scope; la lectura de reposición no adquirió lock.
- Se verificó sintaxis de los archivos de servicio y contratos afectados. No se realizó despliegue Apps Script ni prueba contra hojas/Drive reales; la aceptación beta sigue pendiente.

## 6. Estado
**Cerrado este subalcance de inventario.** TASK-153 / F41-08 continúa abierta para los recursos institucionales restantes. No se marca la tarea global como terminada.
**Siguiente tarea registrada:** PROC-IMA-001 — límite documental/checkpoint de 20,000 caracteres y rollover/legacy; requiere auditoría y plan propios antes de modificar documentación normativa.

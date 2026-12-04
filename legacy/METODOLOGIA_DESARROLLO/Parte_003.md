# 4. FLUJO DE TRABAJO ESTRICTO Y SECUENCIAL (8 FASES)
El flujo de trabajo se ejecutará de forma lineal, síncrona y obligatoria. Violar la secuencia o avanzar de fase sin completar los entregables documentales exigidos invalidará el proceso en su totalidad.
```
  FASE 0: Auditoría Previa Obligatoria (Rol Auditor)
    │
    ▼
  FASE 1: Registro Formal de Hallazgos
    │
    ▼
  FASE 2: Conversión de hallazgos en tareas ejecutables en tareas_auditoria.txt
    │
    ▼
  FASE 3: Respaldo Íntegro de Seguridad
    │
    ▼
  FASE 4: Ejecución y Desarrollo Controlado (Rol Desarrollador)
    │
    ▼
  FASE 5: Autoauditoría Posterior (Rol Auditor - Desdoblamiento)
    │
    ▼
  FASE 6: Revisión de Código Externa (Code Review)
    │
    ▼
  FASE 7: Cierre Operativo y Limpieza de Entorno

```
### FASE 0 — Auditoría Previa Obligatoria
 * **Acción:** Análisis visual y manual, línea por línea, del archivo o estructura origen de la tarea. El operador asume el rol estricto de *Auditor* y debe de cumplir todas las normas descritas en el apartado 3.6. 'Reglas Fundamentales del Auditor'
   
 * **Restricción:** **PROHIBIDO** realizar modificaciones, limpiezas de estilo o correcciones de código en esta etapa. Su meta es mapear el estado actual, riesgos latentes y efectos colaterales.
### FASE 1 — Registro Formal de Hallazgos
 * **Acción:** Toda anomalía, desviación estándar o vulnerabilidad observada debe asentarse de inmediato en Auditoria.txt.
 * **Manejo de Hallazgos Fuera de Alcance:** Si durante la inspección de la tarea asignada se detectan fallas críticas o desviaciones ajenas al objetivo actual, se procederá de la siguiente forma:
   1. Durante la auditoría está prohibido corregir, incluso si el ajuste parece simple. Toda anomalía se documenta y se convierte en tarea ejecutable en `tareas_auditoria.txt` cuando sea accionable.
   2. La corrección se ejecutará después, como tarea seleccionada según el Plan Maestro, con su propio respaldo, alcance, pruebas y revisión. Solo se admite una excepción documental de bajo riesgo si el usuario la autoriza expresamente y queda delimitada.
   3. Todo auditor debe asumir el rol y cumplir las reglas del apartado 3.5.
### FASE 2 — Planificación de Implementación
 * **Acción:** Se registran en `tareas_auditoria.txt` las tareas ejecutables derivadas de los hallazgos de la auditoría de la tarea objetivo o de la auditoría de continuidad de la tarea anterior. El estado de la tarea de producto seleccionada se actualiza en su backlog departamental y en el Plan Maestro; solo se actualiza también en `tareas_auditoria.txt` cuando esa tarea tenga origen en un hallazgo de auditoría. Se preserva el historial de estados y se delimitan alcance e impactos sobre `Auditoría/MapaDependencias.md`.
### FASE 3 — Respaldo Íntegro de Seguridad
 * **Acción:** Antes de modificar un solo bit, se creará una copia de seguridad exacta y manual del archivo o archivos a editar.
 * **Requisitos:** El respaldo conservará el nombre de origen y su contenido íntegro, y se almacenará localmente de forma temporal. Si no puede generarse localmente, se aplicará obligatoriamente el respaldo alternativo verificable de §3.14.1; no se permite editar sin uno de los dos mecanismos íntegros.
### FASE 4 — Ejecución y Desarrollo Controlado
 * **Acción:** El operador adopta el rol de *Desarrollador*. Se procede a codificar e implementar **ÚNICAMENTE** lo explícitamente solicitado en los criterios de aceptación de la tarea registrada en `tareas_auditoria.txt` y vinculada al informe de auditoría de origen.
 * **Restricciones:** Queda estrictamente **PROHIBIDO**:
   * Alterar estilos tipográficos, clases visuales o propiedades CSS no relacionadas con la tarea.
   * Modificar o alterar flujos lógicos existentes que funcionen de manera correcta.
   * Introducir optimizaciones prematuras, refactorizaciones cosméticas o limpieza de "código muerto" que no formen parte del requerimiento original.
### FASE 5 — Autoauditoría Posterior (Desdoblamiento Crítico)
 * **Acción:** Finalizada la codificación, el operador se despoja del rol de desarrollador y asume nuevamente el rol de *Auditor Técnico*.
 * **Subfase 5.1 - Comparación Post-Edición (Diff Manual):** Se confronta de forma manual el archivo modificado contra la copia de respaldo generada en la Fase 3. Se deben aislar visualmente todas las líneas eliminadas, modificadas y los bloques sobrescritos. Si se detecta un solo cambio ajeno, accidental o cosmético no solicitado por la tarea, se **REVERTIRÁ** inmediatamente esa sección y se reiniciará la comparación.
 * **Subfase 5.2 - Verificación técnica interna de la implementación:** revisión del diff, rutas críticas, pruebas unitarias/componentes/contratos disponibles, tipos/esquemas, seguridad local, persistencia aislada y verificaciones técnicas reproducibles para detectar defectos del cambio. No equivale a certificar funcionalmente toda la plataforma.
 * Las pruebas E2E, escenarios completos por rol y regresión transversal se consolidan en `docs/testing/PRUEBAS_FUNCIONALES_BETA.md` y se ejecutan cuando IMA entre formalmente en beta. No retrasar Completada por pruebas beta aún no iniciadas.
   - **Verificación técnica de persistencia:** en entorno aislado, comprobar que la operación escribe y recupera el formato esperado, sin duplicados ni corrupción. No sustituye escenarios beta; no usar datos reales de producción.
   - **Integridad técnica:** pruebas acotadas para comprobar que el cambio no introduce duplicados, huérfanos ni inconsistencias estructurales. Los recorridos completos y conciliaciones entre módulos se registran para beta.
   - **Reconstrucción técnica de estado:** si la tarea modifica persistencia o estado de interfaz, realizar comprobación acotada de lectura/recarga cuando el entorno lo permita. Los recorridos completos de sesión y reconstrucción por perfil se planifican en beta.
   - **Regresión del alcance:** comprobar que el cambio no rompe rutas directamente afectadas y ejecutar pruebas automatizadas disponibles. La certificación de regresión de todo el portal se difiere a beta.
   - **Prohibición de Supuestos:** Ningún cambio se considera correcto sin evidencia empírica de su efectividad funcional.
### FASE 6 — Revisión de Código Externa (Code Review)
 * **Acción:** El código y los registros son sometidos al escrutinio del *Revisor de Código*.
 * **Protocolo ante Observaciones (Reinicio del Ciclo):** Si el informe de Code Review detecta la más mínima falla, riesgo, omisión o comportamiento inesperado, se aplicará la regla de **Extensión Obligatoria**:
   * Toda observación constructiva **REINICIA EL CICLO COMPLETO** desde la Fase 0 (Auditoría Inicial).
   * Deberá aplicarse el procedimiento completo nuevamente, inclusive si implica volver a alterar archivos que ya habían sido editados. No se admiten parches calientes ni correcciones parciales fuera del flujo.
### FASE 7 — Cierre Operativo y Limpieza
 * **Acción:** Cuando todos los requisitos de implementación estén satisfechos, la autoauditoría concluida y el Code Review interno aprobado, actualizar changueslogs.txt, checkpoint, informe, backlog y Plan Maestro a Completada con evidencia. No se requiere aprobación adicional del usuario ni ejecutar la campaña beta para cerrar la implementación. Registrar las pruebas beta pendientes en `docs/testing/PRUEBAS_FUNCIONALES_BETA.md`.
 * **Limpieza de Entorno:** Los archivos temporales de respaldo se eliminarán de forma definitiva únicamente **DESPUÉS** del Code Review interno aprobado. Asimismo, cualquier captura de pantalla, log volátil o ejecutable auxiliar generado para la verificación visual deberá ser purgado del directorio de forma obligatoria en el pre-commit.
# 5. CLASIFICACIÓN TÉCNICA DE HALLAZGOS
Todo defecto, desviación o vulnerabilidad identificada en las Fases 0 o 5 debe ser catalogada obligatoriamente bajo la siguiente escala de severidad:
| Clasificación | Impacto Operativo y Técnico | Acción Requerida |
|---|---|---|
| **CRÍTICO** | Provoca pérdida de persistencia de datos, introduce vulnerabilidades de seguridad, regresiones graves, bloqueos del hilo principal o corrupción del flujo pedagógico del estudiante. | Bloqueo total del flujo. Corrección obligatoria e inmediata. |
| **ALTO** | Quiebra una funcionalidad principal del módulo, destruye la integridad lógica o compromete la estabilidad general de la interfaz o el canvas. | Prioridad máxima en el siguiente ciclo de desarrollo. |
| **MEDIO** | Degrada la mantenibilidad del código, impacta negativamente el rendimiento de carga o rompe la consistencia del diseño institucional. | Planificación y resolución sistemática. |
| **BAJO** | No altera en absoluto la experiencia de usuario ni la lógica matemática, pero representa desviaciones de la guía de estilos o requiere limpieza técnica menor. | Subsanación supeditada a disponibilidad de tiempos. |
| **OBSERVACIÓN** | Hallazgo que no requiere una acción correctiva a corto plazo, pero se documenta formalmente para tareas futuras de arquitectura. | Registro histórico preventivo. |

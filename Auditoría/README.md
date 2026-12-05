# Archivo histórico de auditorías — IMA

**Estado:** solo consulta/migración; ya no es un registro operativo ni una fuente de tareas.

## Fuente operativa única
- Normativa de desarrollo: [Normas_Desarollo.md](../Normas_Desarollo.md).
- Plan y tareas oficiales: [Plan Maestro de Implementación](PLAN_MAESTRO_IMPLEMENTACION.md).
- Investigación comparativa: [Plataformas de referencia](../docs/research/PLATAFORMAS_REFERENCIA_FUNCIONAL.md).

## Reglas de transición
- No crear nuevas tareas ejecutables únicamente aquí.
- No abrir cadenas de auditorías ni informes repetidos. Por tarea se permite una auditoría integrada, seguida de implementación inmediata.
- Todo hallazgo accionable debe migrarse a la tarea correspondiente del Plan Maestro, conservando ID, evidencia, requisitos, criterios y procedencia.
- Antes de eliminar un informe, comprobar que todos sus hallazgos/tareas estén migrados o enlazados y que no contenga evidencia única, contratos, decisiones o datos históricos necesarios.
- No eliminar índices, contratos, checkpoints ni archivos históricos como si fueran informes duplicados.
- La historia Git conserva la procedencia. Se retiraron 50 informes AUDITORIA_* y 7 shards de tareas tras migrar su contenido accionable; quedan planes, checkpoints, contratos, índices y contexto histórico. El árbol contiene 542 archivos bajo Auditoría y cero informes AUDITORIA_* activos. No eliminar los artefactos restantes hasta clasificarlos y comprobar su destino en el Plan Maestro.

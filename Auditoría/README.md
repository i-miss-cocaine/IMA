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
- La historia Git conserva la procedencia. Se retiraron 50 informes AUDITORIA_*, 51 planes de auditoría/proceso, 7 shards de tareas y 1 matriz después de migrar y verificar su contenido en el Plan Maestro Ciclo 4, partes 001–020. Quedan checkpoints, contratos, índices, fuentes históricas y punteros; son artefactos oficiales/históricos que requieren clasificación antes de cualquier eliminación. El árbol contiene 542 archivos bajo Auditoría y cero informes AUDITORIA_* activos. No eliminar los artefactos restantes hasta clasificarlos y comprobar su destino en el Plan Maestro.

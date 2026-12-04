# Plan — PROC-IMA-001 / Fase B-2.1 — Contexto histórico, parte 01

**Auditoría:** `Auditoría/AUDITORIA_PROC-IMA-001_CONTEXTO_PARTE01_C3.044.md`  
**Rama:** `NG_beta_0.0.0.1_work`

## Secuencia
1. Leer el original desde la rama de trabajo.
2. Particionar en diez segmentos contiguos de hasta 16,000 caracteres.
3. Crear los diez segmentos en `legacy/Parte_01/`.
4. Leer de vuelta cada segmento y compararlo con el fragmento de origen.
5. Sustituir el archivo original por un índice con enlaces y longitudes.
6. Registrar auditoría, checkpoint e índices operativos.

## Aceptación
- Diez segmentos bajo 20,000 caracteres.
- Ruta original como índice bajo 20,000 caracteres.
- Comparación exacta segmento por segmento, preservando el total de 149,999 caracteres.
- Sin cambios en el contenido o estado de otras partes históricas.

## Resultado
**CERRADA — C3.044.** Diez segmentos (máximo 15,981 caracteres); índice de 1,052 caracteres. Siguiente: parte histórica 02.

### UNI-U17 — ERP, compras e inventario
**Requisitos:** centros de costo, presupuesto, requisiciones/aprobaciones, órdenes/recepciones/facturas, kardex, activos, segregación de funciones y asientos.  
**Aceptación:** conciliación de tres vías antes del pago; segregación aprobar/pagar; movimientos idempotentes; stock negativo solo por regla; asientos cerrados no se sobrescriben.  
**Dependencias/tareas:** U01/U02/U15/U20; TASK-017/019/072/073/080/086/179/180/181/182/184/185/186/188/189/190, F18/F19, AUD-NG-046…054. Reutilizar/ampliar aislamiento tenant.

### UNI-U18 — Biblioteca
**Requisitos:** obra separada de ejemplar/licencia; catalogación, préstamos, renovaciones, reservas, multas, adquisiciones, OPAC y recursos digitales.  
**Aceptación:** concurrencia impide doble préstamo; renovación respeta reservas; migración conserva IDs/metadatos; usuario ve su historial; bajas auditadas.  
**Dependencias/tareas:** U01/U05/U06/U20; TASK-023/024/025/026/027/193/195/382, F20-TASK02/06/09/10/13. Reutilizar; añadir portabilidad ILS.

### UNI-U19 — Transporte y servicios
**Requisitos:** rutas/días/turnos, capacidad, horarios realistas, buffers, geografía, accesibilidad, abordaje/descenso, incidentes, autorizados y cobros.  
**Aceptación:** no sobrecupo; tiempos configurables; menores conciliados al salir; rutas simuladas/aprobadas; avisos solo a responsables relacionados.  
**Dependencias/tareas:** U04/U05/U08/U13/U14/U15; TASK-029…036/196/197/199/201/202/204/206/208/209/384/385/391, F21. Reutilizar.

### UNI-U20 — Documentos y trámites
**Requisitos:** catálogo, clasificación/sensibilidad, plantillas versionadas, borradores, validación condicional, firmas, acuses, retención, archivo y exportación.  
**Aceptación:** documento conserva versión/hash; original inmutable; firma atribuida a identidad verificada; permiso por expediente/operación; exportación filtrada y auditada.  
**Dependencias/tareas:** U01/U05/U12/U13/U15; TASK-091…108/132…156/212…215/288…318, F22/F31/F33/F40. Reutilizar.

### UNI-U21 — Analítica
**Requisitos:** diccionario semántico, fuente oficial, fórmula/versionado, dimensiones temporales/académicas, cohortes, calidad, filtros y privacidad.  
**Aceptación:** indicador muestra fuente/fórmula/período; huecos no son cero; cohortes no comparables separadas; filtros autorizados; resultados históricos reproducibles.  
**Dependencias/tareas:** U05/U06/U09/U11/U15/U17; TASK-051/235/285/391/397/406/407/408/488, TAREA-17, F11-TASK17, F24-TASK06/07. Ampliar P-20W.

### UNI-U22 — Interoperabilidad
**Requisitos:** modelo canónico, adaptadores versionados, mappings, OAuth/credenciales, sync incremental, idempotencia, cola de errores, conciliación, import/export y trazabilidad.  
**Aceptación:** OneRoster/Edu-API/LTI no alteran modelo canónico; reintentos no duplican; conflictos en cuarentena; mapping reproducible; pruebas de conformidad para endpoints soportados.  
**Dependencias/tareas:** U01/U05/U06/U10/U11/U15; FASE2-T04, F25-TASK03/05, F29-TASK07/09/13, F35-TASK01/03/06/07, TASK-077/269/390/394/412/415/424. **Brecha parcial:** adaptadores estándar no acreditados por importación SACE/sync genérico.

### UNI-U23 — Configuración, localización y perfiles
**Requisitos:** catálogo de claves/ámbitos, precedencia, versionado, idioma, zona, moneda, formatos, calendario, escalas/unidades y perfiles combinables EarlyYears/K12/TVET/HigherEducation/AdultLearning.  
**Aceptación:** resolver devuelve valor/procedencia; override prohibido se rechaza; seguridad/privacidad no se debilitan; cambios con vigencia; perfil no concede permisos.  
**Dependencias/tareas:** U01/U02/U06/U07; TASK-060, F26-TASK01, TASK-084/161/176/422. Ampliar precedencia a tenant/institución/sede/programa; Honduras no es estándar global.

### UNI-U24 — Gobierno de datos y migración
**Requisitos:** inventario, clasificación, calidad, deduplicación, mappings, staging, simulación, lotes reanudables, conciliación, respaldo, rollback, retención, privacidad, accesibilidad y aprobación.  
**Aceptación:** lote no publica sin aprobación; conteos/relaciones concilian; rollback restaura datos/relaciones; reanudación idempotente; excepciones auditadas.  
**Dependencias/tareas:** U01–U23, especialmente U05/U20/U22; TASK-072/077/080/275/276/344/345/432/438, F29-TASK07/09/11/13/14/16, TASK-151/152, F25-TASK05. Reutilizar.


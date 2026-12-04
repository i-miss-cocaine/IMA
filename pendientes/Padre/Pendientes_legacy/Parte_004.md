- **Integridad:** ScriptLock serializa alta/edición/pausa con creación de pedidos de tienda y cafetería. La validación de disponibilidad se realiza dentro del lock; el cambio de año crea una versión nueva y conserva el registro histórico; se rechazan IDs inexistentes y duplicados por servicio/año.
- **Seguridad:** acciones de escritura restringidas a Administrador/Director/Subdirector/Contador con identidad verificada; consulta familiar limitada al período actual; lectura histórica restringida a perfiles administrativos.
- **Pruebas:** `tests/security/accounting-complementary-services.test.js` cubre compatibilidad heredada, alta/upsert, versionado por año, duplicados, estados por período, permisos y orden de exclusión mutua antes de consultar/modificar existencias. Node.js 24.22.2 y sintaxis Apps Script/JS PASS en GitHub Actions.
- **Estado:** Pendiente.

<!-- Fuente: RECUPERACION/Pendientes_RECUPERADO.md, líneas 14173-14205; clave TASK-396; asignación única: Dirección -->

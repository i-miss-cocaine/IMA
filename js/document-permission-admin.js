/* TASK-139: gestión institucional de permisos documentales. El backend valida cada operación. */
document.addEventListener('DOMContentLoaded', function () {
    let currentUser = null;
    try {
        const rawUser = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
        if (rawUser) currentUser = JSON.parse(rawUser);
    } catch (error) {
        console.error('[DocumentPermissionAdmin] No fue posible leer la sesión:', error);
    }
    const userRole = currentUser ? String(currentUser.rol || currentUser.role || '').trim() : '';
    const isAllowed = !!currentUser && !!currentUser.sessionToken && ['Administrador','Director'].indexOf(userRole) !== -1;
    const section = document.getElementById('document-permission-matrix-section');
    if (!section) return;
    if (!isAllowed) {
        section.remove();
        const nav = document.querySelector('[data-document-permission-nav]');
        if (nav) nav.remove();
        return;
    }
// TASK-139: matriz de permisos documentales. El servidor vuelve a validar cada operación.
    const documentPermissionSection = document.getElementById('document-permission-matrix-section');
    if (documentPermissionSection) {
        const documentPermissionAdmin = ['Administrador','Director'].indexOf(userRole) !== -1;
        const documentPermissionManagement = document.getElementById('document-permission-management');
        if (!documentPermissionAdmin && documentPermissionManagement) documentPermissionManagement.classList.add('hidden');
        const docPermStatus = document.getElementById('document-permission-status');
        const docPermPolicyStatus = document.getElementById('document-permission-policy-status');
        const docPermMigrationStatus = document.getElementById('document-permission-migration-status');
        const docPermRows = document.getElementById('document-permission-rows');
        const docPermSummaryHead = document.getElementById('document-permission-summary-head');
        const docPermSummaryRows = document.getElementById('document-permission-summary-rows');
        const docPermSimRows = document.getElementById('document-permission-sim-rows');
        const docPermReload = document.getElementById('btn-document-permission-reload');
        const docPermSave = document.getElementById('btn-document-permission-save');
        const docPermReset = document.getElementById('btn-document-permission-reset');
        const docPermPolicySave = document.getElementById('btn-document-permission-policy-save');
        const docPermSimulate = document.getElementById('btn-document-permission-simulate');
        const docPermRuleId = document.getElementById('document-permission-rule-id');
        let documentPermissionState = null;
        const docPermSetStatus = (element, message, error) => {
            if (!element) return;
            element.textContent = message;
            element.className = 'text-xs ' + (error ? 'text-rose-300' : 'text-slate-400');
        };
        const docPermFill = (select, values, placeholder) => {
            if (!select) return;
            select.replaceChildren();
            if (placeholder) {
                const first = document.createElement('option');
                first.value = '';
                first.textContent = placeholder;
                select.appendChild(first);
            }
            (values || []).forEach(value => {
                const option = document.createElement('option');
                option.value = String(value);
                option.textContent = String(value);
                select.appendChild(option);
            });
        };
        const docPermValue = id => {
            const element = document.getElementById(id);
            return element ? String(element.value || '').trim() : '';
        };
        const docPermIso = id => {
            const value = docPermValue(id);
            if (!value) return '';
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) throw new Error('Fecha inválida: ' + id);
            return date.toISOString();
        };
        const docPermLocalDate = value => {
            if (!value) return '';
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) return '';
            return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16);
        };
        const docPermScopeLabel = rule => [
            'cat=' + (rule.Category || '*'), 'sens=' + (rule.Sensitivity || '*'),
            'dept=' + (rule.DepartmentID || '*'), 'rel=' + (rule.Relationship || '*'),
            'doc=' + (rule.DocumentID || '*')
        ].join(' · ');
        const renderDocumentPermissionSummary = (services,roles,operations,rules) => {
            if(!docPermSummaryHead||!docPermSummaryRows)return;
            docPermSummaryHead.replaceChildren();docPermSummaryRows.replaceChildren();
            const header=document.createElement('tr');
            const first=document.createElement('th');first.className='p-2 sticky left-0 bg-slate-900';first.textContent='Servicio / rol';header.appendChild(first);
            operations.forEach(operation=>{const th=document.createElement('th');th.className='p-2 whitespace-nowrap';th.textContent=operation;header.appendChild(th);});
            docPermSummaryHead.appendChild(header);
            const counts=new Map();
            (rules||[]).forEach(rule=>{
                if(!['ACTIVA','ACTIVE'].includes(String(rule.Status||'').toUpperCase()))return;
                const key=[rule.Service,rule.Role,rule.Operation].join('|');
                const item=counts.get(key)||{allow:0,deny:0};
                if(String(rule.Effect||'').toUpperCase()==='ALLOW')item.allow++;
                else if(String(rule.Effect||'').toUpperCase()==='DENY')item.deny++;
                counts.set(key,item);
            });
            services.forEach(service=>roles.forEach(role=>{
                const tr=document.createElement('tr'),label=document.createElement('th');
                label.className='p-2 text-left text-slate-200 sticky left-0 bg-slate-950 whitespace-nowrap';label.textContent=service+' / '+role;tr.appendChild(label);
                operations.forEach(operation=>{
                    const item=counts.get([service,role,operation].join('|'))||{allow:0,deny:0};
                    const td=document.createElement('td');td.className='p-2 text-center whitespace-nowrap '+(item.deny?'text-rose-300':item.allow?'text-emerald-300':'text-slate-600');
                    td.textContent=item.allow||item.deny?'A '+item.allow+' / D '+item.deny:'—';
                    td.title='Reglas activas por ámbito; use la simulación para evaluar el documento concreto.';tr.appendChild(td);
                });
                docPermSummaryRows.appendChild(tr);
            }));
        };
        async function loadDocumentPermissionMatrix() {
            if (!documentPermissionAdmin) return;
            if (docPermReload) docPermReload.disabled = true;
            docPermSetStatus(docPermStatus, 'Consultando matriz documental…', false);
            try {
                const response = await window.fetchApi('USER','getDocumentPermissionMatrix',{});
                if (!response || response.status !== 'success' || !Array.isArray(response.rules)) {
                    throw new Error(response && (response.code || response.message) || 'Respuesta de matriz documental inválida.');
                }
                documentPermissionState = response;
                const services = response.services || ['USER','ACADEMIC','ACCOUNTING'];
                const roles = response.roles || [];
                const operations = response.operations || [];
                renderDocumentPermissionSummary(services,roles,operations,response.rules);
                ['document-permission-service','document-permission-sim-service'].forEach(id => docPermFill(document.getElementById(id), services));
                ['document-permission-role','document-permission-sim-role'].forEach(id => docPermFill(document.getElementById(id), roles, 'Seleccione rol'));
                docPermFill(document.getElementById('document-permission-operation'), operations, 'Seleccione operación');
                docPermFill(document.getElementById('document-permission-inherited-operations'), operations);
                const policySelect = document.getElementById('document-permission-policy');
                if (policySelect) policySelect.value = response.inheritancePolicy || 'ESTRICTA_SIN_HERENCIA';
                if (docPermPolicyStatus) docPermPolicyStatus.textContent = 'Política actual: ' + (response.inheritancePolicy || 'ESTRICTA_SIN_HERENCIA');
                const migration = response.migrationStatus || {};
                docPermMigrationStatus.textContent = services.map(service => service + ': ' + (migration[service] && migration[service].completed ? 'completada' : (migration[service] && migration[service].error ? 'error' : 'pendiente'))).join(' · ');
                docPermRows.replaceChildren();
                if (!response.rules.length) {
                    const tr = document.createElement('tr'), td = document.createElement('td');
                    td.colSpan = 8; td.className = 'p-4 text-slate-500'; td.textContent = 'No hay reglas documentales registradas.';
                    tr.appendChild(td); docPermRows.appendChild(tr);
                }
                response.rules.forEach(rule => {
                    const tr = document.createElement('tr');
                    const values = [
                        String(rule.Role || '') + ' / ' + String(rule.UserID || '*'),
                        rule.Service || '', rule.Operation || '', rule.Effect || '',
                        docPermScopeLabel(rule),
                        String(rule.RuleType || '') + (rule.ExpiresAt ? ' · vence ' + new Date(rule.ExpiresAt).toLocaleString() : ''),
                        rule.Status || ''
                    ];
                    values.forEach((value,index) => {
                        const td = document.createElement('td');
                        td.className = 'p-3 ' + (index === 3 ? (rule.Effect === 'ALLOW' ? 'text-emerald-300' : 'text-rose-300') : 'text-slate-300');
                        td.textContent = String(value);
                        tr.appendChild(td);
                    });
                    const actionCell = document.createElement('td');
                    const edit = document.createElement('button');
                    edit.type = 'button'; edit.textContent = 'Editar';
                    edit.className = 'px-2.5 py-1 mr-1 rounded-lg bg-sky-500/15 text-sky-200 border border-sky-500/30';
                    edit.disabled = !['ACTIVA','ACTIVE'].includes(String(rule.Status || '').toUpperCase());
                    edit.addEventListener('click', () => {
                        const setValue = (id,value) => { const element=document.getElementById(id); if(element)element.value=String(value==null?'':value); };
                        setValue('document-permission-rule-id',rule.RuleID);
                        setValue('document-permission-service',rule.Service);
                        setValue('document-permission-role',rule.Role);
                        setValue('document-permission-operation',rule.Operation);
                        setValue('document-permission-effect',rule.Effect);
                        setValue('document-permission-user',rule.UserID||'*');
                        setValue('document-permission-category',rule.Category||'*');
                        setValue('document-permission-sensitivity',rule.Sensitivity||'*');
                        setValue('document-permission-department',rule.DepartmentID||'*');
                        setValue('document-permission-relationship',rule.Relationship||'*');
                        setValue('document-permission-document',rule.DocumentID||'*');
                        setValue('document-permission-type',rule.RuleType||'STANDARD');
                        setValue('document-permission-starts',docPermLocalDate(rule.StartsAt));
                        setValue('document-permission-expires',docPermLocalDate(rule.ExpiresAt));
                        setValue('document-permission-reason',rule.Reason||'');
                        const inheritance=document.getElementById('document-permission-inheritance');
                        if(inheritance)inheritance.checked=rule.AllowInheritance===true||String(rule.AllowInheritance).toLowerCase()==='true';
                        let inherited=[];try{inherited=Array.isArray(rule.InheritedOperations)?rule.InheritedOperations:JSON.parse(rule.InheritedOperationsJSON||'[]');}catch(_){inherited=[];}
                        const inheritedSelect=document.getElementById('document-permission-inherited-operations');
                        if(inheritedSelect)Array.from(inheritedSelect.options).forEach(option=>{option.selected=inherited.indexOf(option.value)!==-1;});
                        docPermSetStatus(docPermStatus,'Editando regla '+String(rule.RuleID)+'. Guardar aplicará la actualización.',false);
                    });
                    actionCell.appendChild(edit);
                    const revoke = document.createElement('button');
                    revoke.type = 'button'; revoke.textContent = 'Revocar';
                    revoke.className = 'px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30';
                    revoke.disabled = !['ACTIVA','ACTIVE'].includes(String(rule.Status || '').toUpperCase());
                    revoke.addEventListener('click', async () => {
                        if (!window.confirm('¿Revocar la regla ' + String(rule.RuleID) + '?')) return;
                        revoke.disabled = true;
                        try {
                            const result = await window.fetchApi('USER','revokeDocumentPermissionRule',{ruleId:rule.RuleID,reason:'Revocación desde la matriz documental'});
                            if (!result || result.status !== 'success') throw new Error(result && (result.code || result.message) || 'No se pudo revocar la regla.');
                            docPermSetStatus(docPermStatus,'Regla revocada y auditada.',false);
                            await loadDocumentPermissionMatrix();
                        } catch (error) {
                            docPermSetStatus(docPermStatus,error.message || 'Error al revocar.',true);
                            revoke.disabled = false;
                        }
                    });
                    actionCell.appendChild(revoke); tr.appendChild(actionCell); docPermRows.appendChild(tr);
                });
                docPermSetStatus(docPermStatus,'Matriz cargada: ' + response.rules.length + ' reglas.',false);
            } catch (error) {
                docPermSetStatus(docPermStatus,error.message || 'No fue posible cargar la matriz.',true);
                if (docPermRows) {
                    docPermRows.replaceChildren();
                    const tr=document.createElement('tr'),td=document.createElement('td');
                    td.colSpan=8;td.className='p-4 text-rose-300';td.textContent=error.message||'Error de consulta';
                    tr.appendChild(td);docPermRows.appendChild(tr);
                }
            } finally {
                if (docPermReload) docPermReload.disabled = false;
            }
        }
        if (docPermReload) docPermReload.addEventListener('click',loadDocumentPermissionMatrix);
        if (docPermReset) docPermReset.addEventListener('click',() => {
            if(docPermRuleId)docPermRuleId.value='';
            ['document-permission-user','document-permission-category','document-permission-sensitivity','document-permission-department','document-permission-relationship','document-permission-document','document-permission-reason','document-permission-starts','document-permission-expires'].forEach(id => { const el=document.getElementById(id); if(el)el.value=''; });
            ['document-permission-user','document-permission-category','document-permission-sensitivity','document-permission-department','document-permission-relationship','document-permission-document'].forEach(id => { const el=document.getElementById(id); if(el)el.value='*'; });
            const inheritance=document.getElementById('document-permission-inheritance');if(inheritance)inheritance.checked=false;
            const inherited=document.getElementById('document-permission-inherited-operations');if(inherited)Array.from(inherited.options).forEach(option=>option.selected=false);
            const effect=document.getElementById('document-permission-effect');if(effect)effect.value='ALLOW';
            const type=document.getElementById('document-permission-type');if(type)type.value='STANDARD';
        });
        if (docPermPolicySave) docPermPolicySave.addEventListener('click',async() => {
            const policy = docPermValue('document-permission-policy');
            docPermPolicySave.disabled = true;
            try {
                const result = await window.fetchApi('USER','setDocumentPermissionInheritancePolicy',{value:policy});
                if (!result || result.status !== 'success') throw new Error(result && (result.code || result.message) || 'No se pudo guardar la política.');
                docPermSetStatus(docPermPolicyStatus,'Política actualizada: ' + result.value,false);
                await loadDocumentPermissionMatrix();
            } catch(error) { docPermSetStatus(docPermPolicyStatus,error.message || 'Error al guardar política.',true); }
            finally { docPermPolicySave.disabled = false; }
        });
        if (docPermSave) docPermSave.addEventListener('click',async() => {
            const rule = {
                ruleId:docPermValue('document-permission-rule-id'),
                service:docPermValue('document-permission-service'), role:docPermValue('document-permission-role'),
                operation:docPermValue('document-permission-operation'), effect:docPermValue('document-permission-effect'),
                userId:docPermValue('document-permission-user') || '*', category:docPermValue('document-permission-category') || '*',
                sensitivity:docPermValue('document-permission-sensitivity') || '*', departmentId:docPermValue('document-permission-department') || '*',
                relationship:docPermValue('document-permission-relationship') || '*', documentId:docPermValue('document-permission-document') || '*',
                ruleType:docPermValue('document-permission-type') || 'STANDARD', startsAt:docPermIso('document-permission-starts'),
                expiresAt:docPermIso('document-permission-expires'), reason:docPermValue('document-permission-reason'),
                allowInheritance:!!(document.getElementById('document-permission-inheritance')||{}).checked,
                inheritedOperations:Array.from((document.getElementById('document-permission-inherited-operations')||{}).selectedOptions||[]).map(option=>option.value)
            };
            if (!rule.service || !rule.role || !rule.operation) { docPermSetStatus(docPermStatus,'Seleccione servicio, rol y operación.',true); return; }
            docPermSave.disabled = true;
            try {
                const result = await window.fetchApi('USER','saveDocumentPermissionRule',rule);
                if (!result || result.status !== 'success') throw new Error(result && (result.code || result.message) || 'No se pudo guardar la regla.');
                docPermSetStatus(docPermStatus,(rule.ruleId?'Regla actualizada y auditada: ':'Regla guardada y auditada: ') + result.ruleId,false);
                if(docPermReset)docPermReset.click();
                await loadDocumentPermissionMatrix();
            } catch(error) { docPermSetStatus(docPermStatus,error.message || 'Error al guardar regla.',true); }
            finally { docPermSave.disabled = false; }
        });
        document.querySelectorAll('.document-permission-migrate').forEach(button => button.addEventListener('click',async() => {
            const service = String(button.dataset.documentPermissionMigrate || '');
            if (!service || !window.confirm('Migrar los permisos heredados de ' + service + ' a reglas documentales explícitas?')) return;
            button.disabled = true;
            try {
                const result = await window.fetchApi(service,'migrateLegacyDocumentPermissionMatrix',{});
                if (!result || result.status !== 'success') throw new Error(result && (result.code || result.message) || 'Migración no completada.');
                docPermSetStatus(docPermStatus,service + ': migración completada; reglas creadas: ' + (result.created || 0),false);
                await loadDocumentPermissionMatrix();
            } catch(error) { docPermSetStatus(docPermStatus,service + ': ' + (error.message || 'error de migración'),true); }
            finally { button.disabled = false; }
        }));
        if (docPermSimulate) docPermSimulate.addEventListener('click',async() => {
            const query = {
                service:docPermValue('document-permission-sim-service'), userId:docPermValue('document-permission-sim-user'),
                role:docPermValue('document-permission-sim-role'), documentId:docPermValue('document-permission-sim-document'),
                category:docPermValue('document-permission-sim-category') || '*', sensitivity:docPermValue('document-permission-sim-sensitivity') || '*',
                departmentId:docPermValue('document-permission-sim-department') || '*', relationship:docPermValue('document-permission-sim-relationship') || '*'
            };
            if (!query.service || !query.userId || !query.role || !query.documentId) { docPermSetStatus(document.getElementById('document-permission-sim-status'),'Complete servicio, usuario, rol y documento.',true); return; }
            docPermSimulate.disabled = true;
            try {
                const result = await window.fetchApi('USER','getEffectiveDocumentPermissions',query);
                if (!result || result.status !== 'success' || !Array.isArray(result.permissions)) throw new Error(result && (result.code || result.message) || 'No se pudo simular el permiso.');
                docPermSimRows.replaceChildren();
                result.permissions.forEach(permission => {
                    const tr=document.createElement('tr');
                    [permission.operation,permission.allowed===null?'LEGACY_FALLBACK':(permission.allowed?'Sí':'No'),permission.source,permission.ruleId||'—',
                     [permission.expiresAt||'',permission.reason||''].filter(Boolean).join(' · ')||'—'].forEach(value=>{const td=document.createElement('td');td.className='p-2 text-slate-300';td.textContent=String(value);tr.appendChild(td);});
                    docPermSimRows.appendChild(tr);
                });
                docPermSetStatus(document.getElementById('document-permission-sim-status'),'Simulación completada. Política: '+result.inheritancePolicy,false);
            } catch(error) { docPermSetStatus(document.getElementById('document-permission-sim-status'),error.message||'Error de simulación.',true); }
            finally { docPermSimulate.disabled = false; }
        });
        if (documentPermissionAdmin) loadDocumentPermissionMatrix();
    }

    
});

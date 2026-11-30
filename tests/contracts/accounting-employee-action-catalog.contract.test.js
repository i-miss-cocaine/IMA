"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../../backend/user-service/Code.gs"),"utf8");
test("el catálogo central permite configurar las acciones ACCOUNTING usadas por el backend",()=>{
  const marker="PERMISSION_MATRIX_ACTION_CATALOG_=";
  const start=source.indexOf(marker);
  const end=source.indexOf(";\nconst PERMISSION_MATRIX_AUDIT_HEADERS_",start);
  assert.notEqual(start,-1,"Falta el catálogo central");
  assert.notEqual(end,-1,"Fin del catálogo no encontrado");
  const catalog=JSON.parse(source.slice(start+marker.length,end));
  const required=["getEmployeeDocuments","getEmployeeDocumentFile","getEmployeeContracts","getEmployeeContractAlerts","getEmployeeTrainingHistory","uploadEmployeeDocument","getLaborIncidentsHistory","getWorkShiftsAndSubstitutionsHistory","revokeLegacyPaymentVoucherPublicLinks","assignAssetCustody","createPhysicalInventoryCount","getAssetAssignments","getAssetCustodyActPDF","getPhysicalInventoryCounts","getWarehouseLocations","manageWarehouseLocation","reconcilePhysicalCount","returnAssetCustody","savePurchaseInvoiceTolerance","adjustPurchaseOrderCommitment","approveAccountsPayableInvoice","approveInventoryTransfer","approvePurchaseOrder","cancelInventoryTransfer","getAccountsPayablePortfolio","getPurchaseActionCapabilities","getPurchaseInvoiceTolerances","getPurchaseOrders","getPurchaseReceipts","getPurchaseRequests","recordAccountsPayableCreditNote","recordAccountsPayableExpense","recordAccountsPayablePayment"];
  for(const action of required) assert.ok(catalog.ACCOUNTING.includes(action),"Acción ausente: "+action);
  assert.equal(new Set(catalog.ACCOUNTING).size,catalog.ACCOUNTING.length,"Acciones duplicadas en ACCOUNTING");
});

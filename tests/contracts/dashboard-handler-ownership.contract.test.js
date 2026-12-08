const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (relative) => fs.readFileSync(path.join(__dirname, '..', '..', relative), 'utf8');
const ownerMap = {
  openUserManagementAdministrationModal: 'js/ui-common.js',
  openSecurityAndComplianceDashboardModal: 'js/ui-common.js',
  initCoordinatorDashboard: 'js/secretary.js',
  openAdmissionAnalyticsModal: 'js/teacher.js',
  loadAdmissionAnalyticsData: 'js/teacher.js',
  openAcademicAnalyticsModal: 'js/secretary.js',
  loadAcademicAnalyticsData: 'js/secretary.js',
  openAcademicLoadPlanningModal: 'js/secretary.js',
  refreshAcademicPlanningData: 'js/secretary.js',
  openClassroomManagerModal: 'js/secretary.js',
  loadClassroomResourcesTable: 'js/secretary.js',
  openClassroomMaintenanceModal: 'js/secretary.js'
};

function localScripts(pagePath) {
  const html = read(pagePath);
  return [...html.matchAll(/<script\b[^>]*src=["']([^"']+)["'][^>]*>/gi)]
    .map(match => match[1].split('?')[0])
    .filter(src => !/^https?:\/\//i.test(src) && !src.startsWith('//'));
}

function globalFunctionAssignments(source) {
  const names = [];
  const expression = /window\.([A-Za-z_$][\w$]*)\s*=(?!=)\s*(?:(?:async\s+)?function\b|(?:async\s*)?\([^)]*\)\s*=>)/g;
  let match;
  while ((match = expression.exec(source)) !== null) names.push(match[1]);
  return names;
}

test('dashboard pages have one global handler owner per loaded module set', () => {
  const pages = ['dashboard-direccion.html', 'dashboard-secretaria.html', 'dashboard-coordinacion.html'];
  for (const page of pages) {
    const sources = [page, ...localScripts(page)];
    const owners = new Map();
    for (const sourcePath of sources) {
      const source = read(sourcePath);
      for (const name of globalFunctionAssignments(source)) {
        assert.ok(!owners.has(name), page + ' defines global handler ' + name + ' in both ' + owners.get(name) + ' and ' + sourcePath);
        owners.set(name, sourcePath);
      }
    }
  }
});

test('shared handler ownership is explicit and stable', () => {
  const common = read('js/ui-common.js');
  const secretary = read('js/secretary.js');
  const teacher = read('js/teacher.js');
  for (const [name, owner] of Object.entries(ownerMap)) {
    assert.ok(common.includes(name + ': "' + owner + '"'), 'owner map missing ' + name);
    const source = read(owner);
    assert.match(source, new RegExp('window\\.' + name + '\\s*=(?!=)'));
  }
  for (const name of ['openAcademicAnalyticsModal', 'openAcademicLoadPlanningModal', 'refreshAcademicPlanningData', 'openClassroomManagerModal']) {
    assert.doesNotMatch(teacher, new RegExp('window\\.' + name + '\\s*=(?!=)'));
  }
  assert.match(secretary, /formClassroomResource\.dataset\.imaBound/);
  assert.match(secretary, /formAssignDeptHead\.dataset\.imaBound/);
  assert.match(secretary, /__academicPlanningLoadToken/);
  assert.match(secretary, /__classroomResourcesLoadToken/);
  assert.doesNotMatch(teacher, /btnRefreshAcademicPlanning\.addEventListener/);
});

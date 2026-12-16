import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export type AuditEvidenceReadLane = 'management' | 'controlled-system-enforcement';
export type AuditEvidenceReadClassification = 'sensitive evidence-metadata, non-credential';

export type AuditEvidenceReadRegistration = {
  id: string;
  file: string;
  functionName: string;
  requestPaths: string[];
  lane: AuditEvidenceReadLane;
  classification: AuditEvidenceReadClassification;
  selectedColumnsOrAggregateShape: string;
  sqlShapeEvidence: string[];
  organizationScopingPredicateEvidence: string[];
  organizationParameterEvidence: string;
  laneEvidence: string;
};

export const auditEvidenceReadRegistrations: AuditEvidenceReadRegistration[] = [
  {
    id: 'reports-audit-event-search',
    file: 'app/(authenticated)/reports/page.tsx',
    functionName: 'ReportsPage',
    requestPaths: ['GET /reports'],
    lane: 'management',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'created_at event_time,actor_type,action,entity_type,entity_id,approval_reference,application_version,business_config_version_id,request_id',
    sqlShapeEvidence: ["audit_events where organization_id=$3 and ($1='' or action"],
    organizationScopingPredicateEvidence: ['organization_id=$3'],
    organizationParameterEvidence: '$3 is context.organizationId returned by requireManagementContext(\'audit.read_scoped\') and also supplied to withDbContext.',
    laneEvidence: 'requireManagementContext(\'audit.read_scoped\') and withDbContext actorType management organizationId context.organizationId.'
  },
  {
    id: 'uat-audit-evidence-count',
    file: 'app/(authenticated)/uat/page.tsx',
    functionName: 'UatPage',
    requestPaths: ['GET /uat'],
    lane: 'management',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'count(*)::text audit_events',
    sqlShapeEvidence: ['audit_events where organization_id=$1)::text audit_events'],
    organizationScopingPredicateEvidence: ['organization_id=$1'],
    organizationParameterEvidence: '$1 is context.organizationId returned by requireManagementContext(\'dashboard.executive.read\') and also supplied to withDbContext.',
    laneEvidence: 'requireManagementContext(\'dashboard.executive.read\') and withDbContext actorType management organizationId context.organizationId.'
  },
  {
    id: 'audit-evidence-export',
    file: 'app/api/audit/export/route.ts',
    functionName: 'GET',
    requestPaths: ['GET /api/audit/export'],
    lane: 'management',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'created_at event_time,actor_type,action,entity_type,entity_id,approval_reference,application_version,business_config_version_id,contract_instance_id,request_id,previous_chain_hash,chain_hash',
    sqlShapeEvidence: ["audit_events where organization_id=$3 and ($1='' or action"],
    organizationScopingPredicateEvidence: ['organization_id=$3'],
    organizationParameterEvidence: '$3 is the session-selected context.organizationId after audit.read_scoped and reports.export_scoped permission checks.',
    laneEvidence: 'withDbContext actorType management organizationId context.organizationId after session/MFA/permission checks.'
  },
  {
    id: 'datatruck-process-uploader-lineage',
    file: 'lib/integrations/datatruck-import.ts',
    functionName: 'processDatatruckImportBatchInternal',
    requestPaths: ['POST /integrations through processDatatruckImportAction'],
    lane: 'management',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'ae.actor_user_id::text',
    sqlShapeEvidence: ["audit_events ae where ae.organization_id=b.organization_id and ae.action='integration.csv_import_previewed'"],
    organizationScopingPredicateEvidence: ['ae.organization_id=b.organization_id', 'b.organization_id=$2'],
    organizationParameterEvidence: '$2 is input.organizationId supplied by processDatatruckImportAction from the management context; the audit subquery is additionally correlated to the batch organization.',
    laneEvidence: 'processDatatruckImportAction executes inside withDbContext actorType management organizationId context.organizationId.'
  },
  {
    id: 'datatruck-process-audit-idempotency',
    file: 'lib/integrations/datatruck-import.ts',
    functionName: 'processDatatruckImportBatchInternal',
    requestPaths: ['POST /integrations through processDatatruckImportAction'],
    lane: 'management',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'id',
    sqlShapeEvidence: ["audit_events where organization_id=$1 and action='integration.csv_import_processed'"],
    organizationScopingPredicateEvidence: ['organization_id=$1'],
    organizationParameterEvidence: '$1 is input.organizationId supplied by processDatatruckImportAction from the management context.',
    laneEvidence: 'processDatatruckImportAction executes inside withDbContext actorType management organizationId context.organizationId.'
  },
  {
    id: 'datatruck-batch-context-uploader-lineage',
    file: 'lib/integrations/datatruck-import.ts',
    functionName: 'batchContext',
    requestPaths: ['POST /integrations through reviewDatatruckImportAction', 'POST /integrations through approveDatatruckImportAction'],
    lane: 'management',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'ae.actor_user_id::text',
    sqlShapeEvidence: ["audit_events ae where ae.organization_id=b.organization_id and ae.action='integration.csv_import_previewed'"],
    organizationScopingPredicateEvidence: ['ae.organization_id=b.organization_id', 'b.organization_id=$2'],
    organizationParameterEvidence: '$2 is the organizationId supplied by reviewDatatruckImportAction or approveDatatruckImportAction from the management context; the audit subquery is additionally correlated to the batch organization.',
    laneEvidence: 'reviewDatatruckImportAction and approveDatatruckImportAction execute inside withDbContext actorType management organizationId context.organizationId.'
  },
  {
    id: 'datatruck-batch-audit-idempotency',
    file: 'lib/integrations/datatruck-import.ts',
    functionName: 'auditBatchOnce',
    requestPaths: ['POST /integrations through reviewDatatruckImportAction', 'POST /integrations through approveDatatruckImportAction'],
    lane: 'management',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'id',
    sqlShapeEvidence: ['audit_events where organization_id=$1 and action=$2'],
    organizationScopingPredicateEvidence: ['organization_id=$1'],
    organizationParameterEvidence: '$1 is input.organizationId supplied by reviewDatatruckImportAction or approveDatatruckImportAction from the management context.',
    laneEvidence: 'reviewDatatruckImportAction and approveDatatruckImportAction execute inside withDbContext actorType management organizationId context.organizationId.'
  },
  {
    id: 'datatruck-approval-reviewer-lineage',
    file: 'lib/integrations/datatruck-import.ts',
    functionName: 'approveDatatruckImportBatch',
    requestPaths: ['POST /integrations through approveDatatruckImportAction'],
    lane: 'management',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'actor_user_id::text',
    sqlShapeEvidence: ["audit_events where organization_id=$1 and action='integration.csv_import_reviewed'"],
    organizationScopingPredicateEvidence: ['organization_id=$1'],
    organizationParameterEvidence: '$1 is input.organizationId supplied by approveDatatruckImportAction from the management context.',
    laneEvidence: 'approveDatatruckImportAction executes inside withDbContext actorType management organizationId context.organizationId.'
  },
  {
    id: 'controlled-export-evidence-rate-count',
    file: 'lib/audit.ts',
    functionName: 'countActorControlledExportEvents',
    requestPaths: ['GET /portal/statement.csv', 'GET /api/finance/general-ledger.csv', 'GET /api/audit/export', 'GET /api/reports/ancillary', 'GET /api/legal-workflows/[report]/[format]', 'POST /api/finance/profitability-pdf'],
    lane: 'controlled-system-enforcement',
    classification: 'sensitive evidence-metadata, non-credential',
    selectedColumnsOrAggregateShape: 'count(*)::text aggregate cardinality only; no event content, chain material, or row data',
    sqlShapeEvidence: ["audit_events where organization_id=$1 and actor_user_id=$2 and actor_type=$3 and entity_type='controlled_export'"],
    organizationScopingPredicateEvidence: ['organization_id=$1'],
    organizationParameterEvidence: '$1 is input.organizationId supplied by enforceControlledExportGuard in lib/export-governance.ts from the requesting lane context; the count is further pinned to the requesting actor_user_id and actor_type.',
    laneEvidence: 'controlled-system-enforcement helper inside lib/audit.ts, the single approved systemDb module; serves management and contractor export-governance guards uniformly because contractors are denied audit-history SELECT by migration 0036 policy.'
  }
];

export type AuditEvidenceReadFinding = {
  file: string;
  functionName: string;
  line: number;
  sql: string | null;
  normalizedSql: string | null;
};

function sourceFileKind(file: string) {
  return file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
}

function staticSqlText(node: ts.Node | undefined) {
  if (!node) return null;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return null;
}

export function normalizeSql(sql: string) {
  return sql.toLowerCase().replace(/\s+/g, ' ').trim();
}

function enclosingRuntimeFunctionName(node: ts.Node): string {
  let current: ts.Node | undefined = node.parent;
  while (current) {
    if ((ts.isFunctionDeclaration(current) || ts.isMethodDeclaration(current)) && current.name && ts.isIdentifier(current.name)) return current.name.text;
    if ((ts.isArrowFunction(current) || ts.isFunctionExpression(current)) && ts.isVariableDeclaration(current.parent) && ts.isIdentifier(current.parent.name)) return current.parent.name.text;
    current = current.parent;
  }
  return '<module>';
}

export function scanAuditEvidenceReadsInFile(file: string, text: string): AuditEvidenceReadFinding[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, sourceFileKind(file));
  const findings: AuditEvidenceReadFinding[] = [];
  const visit = (node: ts.Node) => {
    const isStaticLiteral = ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
    const isDynamicTemplate = ts.isTemplateExpression(node) && /\baudit_events\b/i.test(node.getText(source));
    const sql = isStaticLiteral ? staticSqlText(node) : null;
    if ((sql && /\b(?:from|join)\s+(?:public\.)?audit_events\b/i.test(sql)) || isDynamicTemplate) {
      const position = source.getLineAndCharacterOfPosition(node.getStart(source));
      findings.push({
        file,
        functionName: enclosingRuntimeFunctionName(node),
        line: position.line + 1,
        sql: isDynamicTemplate ? null : sql,
        normalizedSql: sql && !isDynamicTemplate ? normalizeSql(sql) : null
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return findings;
}

export function runtimeSourceFiles(root = process.cwd()) {
  const files: string[] = [];
  for (const base of ['app', 'lib']) {
    const walk = (directory: string) => {
      for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
        const fullPath = path.join(directory, item.name);
        if (item.isDirectory()) walk(fullPath);
        else if (/\.tsx?$/.test(item.name)) files.push(path.relative(root, fullPath).replace(/\\/g, '/'));
      }
    };
    walk(path.join(root, base));
  }
  return files.sort();
}

export function scanRuntimeAuditEvidenceReads(files = runtimeSourceFiles(), root = process.cwd()) {
  return files.flatMap((file) => scanAuditEvidenceReadsInFile(file, fs.readFileSync(path.join(root, file), 'utf8')));
}

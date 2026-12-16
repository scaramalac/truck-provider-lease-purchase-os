import Link from 'next/link';
import type { ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, ClipboardCheck, FileWarning, GaugeCircle, ShieldAlert, Truck, Wrench } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { buttonClass, Card, DataTable, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { updatePerformanceComplaintAction, updatePerformanceComplianceRecordAction, updatePerformanceEquipmentIncidentAction, updatePerformanceLoadOutcomeAction, updatePerformanceViolationAction } from '@/lib/actions/performance-operations';
import { formatCents } from '@/lib/lifecycle';

const money = (cents: number | null | undefined) => cents === null || cents === undefined ? '—' : formatCents(cents);
const percent = (value: number | null | undefined) => value === null || value === undefined ? '—' : `${value.toFixed(1)}%`;
const inputCompact = 'input-compact min-w-32';

function hiddenReturn(path: string) {
  return <input type="hidden" name="returnPath" value={path} />;
}

function smallSubmit(label = 'Review') {
  return <button className={`${buttonClass} !px-3 !py-1.5 text-xs`} type="submit">{label}</button>;
}

export default async function PerformanceOperationsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('performance.read');
  const canManage = context.permissions.has('performance.manage');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const violations = await db.query<{
      id: string; inspection_number: string; inspection_date: string; inspection_level: string; state_code: string | null; legal_name: string | null; driver_name: string | null; violation_code: string; regulatory_citation: string | null; description: string; violation_category: string; internal_severity: string; internal_severity_weight: string; record_disposition: string; responsible_party_type: string; dataqs_status: string; final_disposition: string | null; corrective_action: string | null; row_version: number; driver_oos: boolean; vehicle_oos: boolean; clean_inspection: boolean;
    }>(
      `select v.id,i.inspection_number,i.inspection_date::text,i.inspection_level,i.state_code,c.legal_name,d.display_name driver_name,v.violation_code,v.regulatory_citation,v.description,v.violation_category,v.internal_severity,v.internal_severity_weight::text,v.record_disposition,v.responsible_party_type,v.dataqs_status,v.final_disposition,v.corrective_action,v.row_version,i.driver_oos,i.vehicle_oos,i.clean_inspection
       from performance_violations v
       join performance_roadside_inspections i on i.id=v.inspection_id and i.organization_id=v.organization_id
       left join contractors c on c.id=v.contractor_id and c.organization_id=v.organization_id
       left join performance_drivers d on d.id=i.driver_id and d.organization_id=i.organization_id
       where v.organization_id=$1 order by i.inspection_date desc,v.created_at desc limit 80`,
      [context.organizationId]
    );
    const telematics = await db.query<{ id: string; occurred_at: string; provider: string; source_identifier: string; event_type: string; severity: string; operational_status: string; data_quality_status: string; speed_limit_confidence: string; posted_speed_mph: string | null; observed_speed_mph: string | null; legal_name: string | null; driver_name: string | null; canonical_event_id: string | null }>(
      `select t.id,t.occurred_at::text,t.provider,t.source_identifier,t.event_type,t.severity,t.operational_status,t.data_quality_status,t.speed_limit_confidence,t.posted_speed_mph::text,t.observed_speed_mph::text,c.legal_name,d.display_name driver_name,t.canonical_event_id
       from performance_telematics_events t left join contractors c on c.id=t.contractor_id and c.organization_id=t.organization_id left join performance_drivers d on d.id=t.driver_id and d.organization_id=t.organization_id
       where t.organization_id=$1 order by t.occurred_at desc limit 80`, [context.organizationId]
    );
    const loads = await db.query<{ id: string; external_load_reference: string; offered_at: string; legal_name: string | null; driver_name: string | null; freight_rate_cents: string | null; loaded_miles: string | null; estimated_deadhead_miles: string | null; commodity: string | null; response_status: string; outcome_status: string; responsibility_type: string; noncompletion_reason: string | null; protected_reason: string | null; row_version: number }>(
      `select l.id,l.external_load_reference,l.offered_at::text,c.legal_name,d.display_name driver_name,l.freight_rate_cents::text,l.loaded_miles::text,l.estimated_deadhead_miles::text,l.commodity,l.response_status,l.outcome_status,l.responsibility_type,l.noncompletion_reason,l.protected_reason,l.row_version
       from performance_load_offers l left join contractors c on c.id=l.contractor_id and c.organization_id=l.organization_id left join performance_drivers d on d.id=l.driver_id and d.organization_id=l.organization_id
       where l.organization_id=$1 order by l.offered_at desc limit 100`, [context.organizationId]
    );
    const availability = await db.query<{ status: string; scoring_treatment: string; days: string; contractors: string }>(
      `select status,scoring_treatment,count(*)::text days,count(distinct contractor_id)::text contractors from performance_availability_records where organization_id=$1 group by status,scoring_treatment order by status`, [context.organizationId]
    );
    const equipment = await db.query<{ id: string; incident_date: string; legal_name: string | null; driver_name: string | null; unit_number: string; equipment_area: string; damage_category: string; internal_severity: string; internal_severity_weight: string; responsible_party_type: string; preventability_status: string; investigation_status: string; scoring_excluded: boolean; repair_estimate_cents: string | null; final_repair_cost_cents: string | null; insurance_recovery_cents: string; row_version: number; normal_wear: boolean; prior_documented_damage: boolean }>(
      `select ei.id,ei.incident_date::text,c.legal_name,d.display_name driver_name,eu.unit_number,ei.equipment_area,ei.damage_category,ei.internal_severity,ei.internal_severity_weight::text,ei.responsible_party_type,ei.preventability_status,ei.investigation_status,ei.scoring_excluded,ei.repair_estimate_cents::text,ei.final_repair_cost_cents::text,ei.insurance_recovery_cents::text,ei.row_version,ei.normal_wear,ei.prior_documented_damage
       from performance_equipment_incidents ei join equipment_units eu on eu.id=ei.equipment_unit_id and eu.organization_id=ei.organization_id left join contractors c on c.id=ei.contractor_id and c.organization_id=ei.organization_id left join performance_drivers d on d.id=ei.driver_id and d.organization_id=ei.organization_id
       where ei.organization_id=$1 order by ei.incident_date desc limit 80`, [context.organizationId]
    );
    const complaints = await db.query<{ id: string; complaint_date: string; legal_name: string | null; driver_name: string | null; complaint_direction: string; complaint_source: string; category: string; allegation: string; investigation_status: string; severity: string; responsible_party_type: string; scoring_included: boolean; resolution: string | null; corrective_action: string | null; row_version: number }>(
      `select pc.id,pc.complaint_date::text,c.legal_name,d.display_name driver_name,pc.complaint_direction,pc.complaint_source,pc.category,pc.allegation,pc.investigation_status,pc.severity,pc.responsible_party_type,pc.scoring_included,pc.resolution,pc.corrective_action,pc.row_version
       from performance_complaints pc left join contractors c on c.id=pc.contractor_id and c.organization_id=pc.organization_id left join performance_drivers d on d.id=pc.driver_id and d.organization_id=pc.organization_id
       where pc.organization_id=$1 order by pc.complaint_date desc limit 80`, [context.organizationId]
    );
    const compliance = await db.query<{ id: string; title: string; category: string; legal_name: string | null; driver_name: string | null; due_at: string | null; completed_at: string | null; status: string; verification_status: string; system_availability_status: string; scoring_included: boolean; evidence_summary: string | null; exemption_reason: string | null; row_version: number }>(
      `select cr.id,r.title,r.category,c.legal_name,d.display_name driver_name,cr.due_at::text,cr.completed_at::text,cr.status,cr.verification_status,cr.system_availability_status,cr.scoring_included,cr.evidence_summary,cr.exemption_reason,cr.row_version
       from performance_compliance_records cr join performance_compliance_requirements r on r.id=cr.requirement_id and r.organization_id=cr.organization_id left join contractors c on c.id=cr.contractor_id and c.organization_id=cr.organization_id left join performance_drivers d on d.id=cr.driver_id and d.organization_id=cr.organization_id
       where cr.organization_id=$1 order by cr.due_at desc nulls last limit 100`, [context.organizationId]
    );
    const obligations = await db.query<{ id: string; legal_name: string | null; obligation_type: string; due_date: string; amount_due_cents: string; amount_paid_cents: string; status: string; exclusion_reason: string | null; attributable_to_contractor: boolean; scoring_included: boolean }>(
      `select fo.id,c.legal_name,fo.obligation_type,fo.due_date::text,fo.amount_due_cents::text,fo.amount_paid_cents::text,fo.status,fo.exclusion_reason,fo.attributable_to_contractor,fo.scoring_included
       from performance_financial_obligations fo left join contractors c on c.id=fo.contractor_id and c.organization_id=fo.organization_id
       where fo.organization_id=$1 order by fo.due_date desc limit 100`, [context.organizationId]
    );
    const counts = await db.query<{ open_dataqs: string; open_complaints: string; open_equipment: string; missed_compliance: string; protected_events: string; outage_records: string; overdue_obligations: string }>(
      `select
        (select count(*) from performance_violations where organization_id=$1 and dataqs_status in ('filed','under_review'))::text open_dataqs,
        (select count(*) from performance_complaints where organization_id=$1 and investigation_status in ('open','disputed'))::text open_complaints,
        (select count(*) from performance_equipment_incidents where organization_id=$1 and investigation_status in ('open','disputed'))::text open_equipment,
        (select count(*) from performance_compliance_records where organization_id=$1 and status='missed')::text missed_compliance,
        (select count(*) from performance_canonical_events where organization_id=$1 and attribution_status='protected_or_excluded')::text protected_events,
        (select count(*) from performance_exposure_records where organization_id=$1 and confidence_status in ('outage','missing_source_data'))::text outage_records,
        (select count(*) from performance_financial_obligations where organization_id=$1 and status='overdue' and scoring_included=true)::text overdue_obligations`,
      [context.organizationId]
    );
    return { violations: violations.rows, telematics: telematics.rows, loads: loads.rows, availability: availability.rows, equipment: equipment.rows, complaints: complaints.rows, compliance: compliance.rows, obligations: obligations.rows, counts: counts.rows[0]! };
  });

  const violationRows: ReactNode[][] = data.violations.map((row, index) => [
    <span key={`${row.id}-insp`}><span className="font-semibold">{row.inspection_number}</span><span className="block text-xs text-muted">{row.inspection_date} · Level {row.inspection_level} · {row.state_code ?? '—'}</span></span>,
    <span key={`${row.id}-subject`}>{row.driver_name ?? '—'}<span className="block text-xs text-muted">{row.legal_name ?? '—'}</span></span>,
    <span key={`${row.id}-violation`}><span className="font-semibold">{row.violation_code}</span> {row.description}<span className="block text-xs text-muted">{row.regulatory_citation ?? 'no citation'} · {row.violation_category}</span></span>,
    <span key={`${row.id}-severity`}><Pill tone={row.internal_severity === 'critical' ? 'red' : row.internal_severity === 'serious' ? 'amber' : 'blue'}>{row.internal_severity} · weight {row.internal_severity_weight}</Pill>{row.driver_oos || row.vehicle_oos ? <span className="mt-1 block text-xs text-danger">OOS: {[row.driver_oos ? 'driver' : '', row.vehicle_oos ? 'vehicle' : ''].filter(Boolean).join(' + ')}</span> : null}</span>,
    `${row.record_disposition.replaceAll('_',' ')} / ${row.responsible_party_type.replaceAll('_',' ')}`,
    row.dataqs_status.replaceAll('_',' '),
    canManage && index < 8 ? <form key={`${row.id}-form`} action={updatePerformanceViolationAction} className="flex min-w-96 flex-wrap items-center gap-2">
      <input type="hidden" name="violationId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} />{hiddenReturn('/performance/operations#violations')}
      <select name="dataqsStatus" defaultValue={row.dataqs_status} className={inputCompact} aria-label="DataQs status">{['not_filed','filed','under_review','upheld','corrected','dismissed'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <select name="recordDisposition" defaultValue={row.record_disposition} className={inputCompact} aria-label="Record disposition">{['roadside_violation','traffic_citation','adjudicated','conviction','dismissed','corrected'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <input name="correctiveAction" className={`${inputCompact} flex-1`} placeholder="corrective action / disposition" aria-label="Corrective action" />{smallSubmit()}
    </form> : <span key={`${row.id}-review`} className="text-xs text-muted">{row.corrective_action ?? row.final_disposition ?? 'No action entered'}</span>
  ]);

  const loadRows: ReactNode[][] = data.loads.map((row, index) => [
    <span key={`${row.id}-load`}><span className="font-semibold">{row.external_load_reference}</span><span className="block text-xs text-muted">{row.offered_at.slice(0,10)} · {row.commodity ?? 'flatbed freight'}</span></span>,
    <span key={`${row.id}-subject`}>{row.legal_name ?? '—'}<span className="block text-xs text-muted">{row.driver_name ?? 'business-level'}</span></span>,
    `${money(row.freight_rate_cents === null ? null : Number(row.freight_rate_cents))} · ${row.loaded_miles ?? '—'} mi`,
    <span key={`${row.id}-response`}><Pill tone={['safety_refusal','protected_refusal'].includes(row.response_status) ? 'green' : row.response_status === 'accepted' ? 'blue' : 'gray'}>{row.response_status.replaceAll('_',' ')}</Pill>{row.protected_reason ? <span className="block text-xs text-success">protected: {row.protected_reason}</span> : null}</span>,
    `${row.outcome_status.replaceAll('_',' ')} / ${row.responsibility_type.replaceAll('_',' ')}`,
    canManage && index < 8 ? <form key={`${row.id}-form`} action={updatePerformanceLoadOutcomeAction} className="flex min-w-96 flex-wrap items-center gap-2">
      <input type="hidden" name="loadOfferId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} />{hiddenReturn('/performance/operations#loads')}
      <select name="outcomeStatus" defaultValue={row.outcome_status} className={inputCompact} aria-label="Load outcome">{['pending','completed','failed_attributable','failed_not_attributable','cancelled','excluded'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <select name="responsibilityType" defaultValue={row.responsibility_type} className={inputCompact} aria-label="Responsibility">{['driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved','not_applicable'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <input name="noncompletionReason" className={`${inputCompact} flex-1`} placeholder="reason / evidence" aria-label="Noncompletion reason" />{smallSubmit()}
    </form> : <span key={`${row.id}-reason`} className="text-xs text-muted">{row.noncompletion_reason ?? 'No outcome note'}</span>
  ]);

  const equipmentRows: ReactNode[][] = data.equipment.map((row, index) => [
    <span key={`${row.id}-incident`}><span className="font-semibold">{row.unit_number}</span> · {row.equipment_area}<span className="block text-xs text-muted">{row.incident_date} · {row.damage_category}</span></span>,
    <span key={`${row.id}-subject`}>{row.legal_name ?? '—'}<span className="block text-xs text-muted">{row.driver_name ?? 'business-level'}</span></span>,
    `${money(Number(row.repair_estimate_cents ?? 0))} est / ${money(row.final_repair_cost_cents === null ? null : Number(row.final_repair_cost_cents))} final`,
    <span key={`${row.id}-status`}><Pill tone={row.scoring_excluded ? 'gray' : row.investigation_status.includes('verified') ? 'red' : row.investigation_status === 'open' ? 'amber' : 'green'}>{row.investigation_status.replaceAll('_',' ')}</Pill><span className="block text-xs text-muted">{row.preventability_status.replaceAll('_',' ')} · {row.scoring_excluded ? 'excluded' : 'potentially score-relevant'}</span></span>,
    `${row.responsible_party_type.replaceAll('_',' ')} · ${row.internal_severity} weight ${row.internal_severity_weight}`,
    canManage && index < 8 ? <form key={`${row.id}-form`} action={updatePerformanceEquipmentIncidentAction} className="flex min-w-104 flex-wrap items-center gap-2">
      <input type="hidden" name="incidentId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} />{hiddenReturn('/performance/operations#equipment')}
      <select name="investigationStatus" defaultValue={row.investigation_status} className={inputCompact} aria-label="Investigation status">{['open','verified_attributable','verified_partially_attributable','not_attributable','non_preventable','disputed','dismissed','closed'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <select name="preventabilityStatus" defaultValue={row.preventability_status} className={inputCompact} aria-label="Preventability">{['unresolved','preventable','partially_preventable','non_preventable','not_applicable'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <select name="responsiblePartyType" defaultValue={row.responsible_party_type} className={inputCompact} aria-label="Responsible party">{['driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <label className="flex items-center gap-1 text-xs text-muted"><input type="checkbox" name="scoringExcluded" defaultChecked={row.scoring_excluded} />excluded</label>{smallSubmit('Adjudicate')}
    </form> : <span key={`${row.id}-excluded`} className="text-xs text-muted">{row.normal_wear ? 'normal wear' : row.prior_documented_damage ? 'prior documented damage' : row.scoring_excluded ? 'excluded from scoring' : 'review complete or pending'}</span>
  ]);

  const complaintRows: ReactNode[][] = data.complaints.map((row, index) => [
    <span key={`${row.id}-complaint`}><span className="font-semibold">{row.category.replaceAll('_',' ')}</span><span className="block max-w-md text-xs text-muted">{row.allegation}</span></span>,
    <span key={`${row.id}-subject`}>{row.legal_name ?? '—'}<span className="block text-xs text-muted">{row.driver_name ?? 'business-level'} · {row.complaint_direction.replaceAll('_',' ')}</span></span>,
    `${row.complaint_date} · ${row.complaint_source}`,
    <span key={`${row.id}-status`}><Pill tone={row.investigation_status === 'substantiated' ? 'red' : row.investigation_status === 'open' ? 'amber' : 'green'}>{row.investigation_status.replaceAll('_',' ')}</Pill><span className="block text-xs text-muted">{row.severity} · {row.scoring_included ? 'score-included' : 'not scoring'}</span></span>,
    canManage && index < 8 ? <form key={`${row.id}-form`} action={updatePerformanceComplaintAction} className="flex min-w-104 flex-wrap items-center gap-2">
      <input type="hidden" name="complaintId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} />{hiddenReturn('/performance/operations#complaints')}
      <select name="investigationStatus" defaultValue={row.investigation_status} className={inputCompact} aria-label="Complaint investigation status">{['open','substantiated','partially_substantiated','unsubstantiated','disputed','dismissed','resolved'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <select name="severity" defaultValue={row.severity} className={inputCompact} aria-label="Complaint severity">{['minor','moderate','serious','critical'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
      <select name="responsiblePartyType" defaultValue={row.responsible_party_type} className={inputCompact} aria-label="Responsible party">{['driver','contractor','truck_provider','equipment_group','gfs','broker_customer','other','unresolved','not_applicable'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <label className="flex items-center gap-1 text-xs text-muted"><input type="checkbox" name="scoringIncluded" defaultChecked={row.scoring_included} />score</label>
      <input name="resolution" className={`${inputCompact} flex-1`} placeholder="resolution / evidence" aria-label="Complaint resolution" />{smallSubmit()}
    </form> : <span key={`${row.id}-resolution`} className="text-xs text-muted">{row.resolution ?? 'No resolution entered'}</span>
  ]);

  const complianceRows: ReactNode[][] = data.compliance.map((row, index) => [
    <span key={`${row.id}-requirement`}><span className="font-semibold">{row.title}</span><span className="block text-xs text-muted">{row.category.replaceAll('_',' ')}</span></span>,
    <span key={`${row.id}-subject`}>{row.legal_name ?? '—'}<span className="block text-xs text-muted">{row.driver_name ?? 'business-level'}</span></span>,
    `${row.due_at?.slice(0,10) ?? 'event-triggered'} / ${row.completed_at?.slice(0,10) ?? 'not complete'}`,
    <span key={`${row.id}-status`}><Pill tone={row.status === 'missed' ? 'red' : ['system_outage','exempt','not_applicable'].includes(row.status) ? 'gray' : row.status === 'completed_on_time' ? 'green' : 'amber'}>{row.status.replaceAll('_',' ')}</Pill><span className="block text-xs text-muted">{row.verification_status} · {row.system_availability_status}</span></span>,
    canManage && index < 8 ? <form key={`${row.id}-form`} action={updatePerformanceComplianceRecordAction} className="flex min-w-104 flex-wrap items-center gap-2">
      <input type="hidden" name="complianceRecordId" value={row.id} /><input type="hidden" name="expectedRowVersion" value={row.row_version} />{hiddenReturn('/performance/operations#compliance')}
      <select name="status" defaultValue={row.status} className={inputCompact} aria-label="Compliance status">{['pending','completed_on_time','completed_late','missed','exempt','system_outage','not_applicable','under_review'].map((value) => <option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select>
      <select name="verificationStatus" defaultValue={row.verification_status} className={inputCompact} aria-label="Verification status">{['unverified','verified','rejected','corrected'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
      <input name="evidenceSummary" className={`${inputCompact} flex-1`} placeholder="evidence / exemption reason" aria-label="Compliance evidence" />{smallSubmit('Verify')}
    </form> : <span key={`${row.id}-evidence`} className="text-xs text-muted">{row.evidence_summary ?? row.exemption_reason ?? 'No evidence entered'}</span>
  ]);

  return <div className="space-y-7">
    <PageHeader
      eyebrow={<><Pill tone="amber">Synthetic operational evidence</Pill><Pill tone="cyan">No automatic punishment</Pill></>}
      title="Performance operations center"
      description="Roadside, telematics, flatbed compliance, availability, load commitments, equipment stewardship, complaints and financial-obligation workflows. Operational review updates future evidence only; immutable score snapshots are never silently edited."
      actions={<Link className={secondaryButtonClass} href="/performance"><ArrowLeft className="h-4 w-4" />Fleet command center</Link>}
    />

    <div className="rounded-2xl border border-danger/25 bg-danger/10 p-4 text-sm text-muted"><span className="font-semibold text-foreground">Protected conduct boundary:</span> safety refusals, legally required rest, protected complaints, DataQs challenges, legitimate disputes, carrier-caused delays and company-system outages must not be converted into adverse scoring or retaliation.</div>
    {params.error ? <div className="rounded-2xl border border-danger/25 bg-danger/10 p-4 text-sm text-danger">Review update rejected: {params.error.replaceAll('-', ' ')}. Refresh the row and retry if another reviewer saved first.</div> : null}


    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Open DataQs" value={data.counts.open_dataqs} detail="roadside challenges requiring evidence review" tone="amber" icon={<FileWarning className="h-5 w-5" />} />
      <MetricCard label="Open complaint/equipment" value={`${data.counts.open_complaints}/${data.counts.open_equipment}`} detail="investigation queues, not automatic score penalties" tone="red" icon={<AlertTriangle className="h-5 w-5" />} />
      <MetricCard label="Protected exclusions" value={data.counts.protected_events} detail="documented protected or excluded events" tone="green" icon={<ShieldAlert className="h-5 w-5" />} />
      <MetricCard label="System outage exposure" value={data.counts.outage_records} detail="missing data reduces confidence; it is not a violation" tone="cyan" icon={<GaugeCircle className="h-5 w-5" />} />
    </section>

    <nav className="flex flex-wrap gap-2 text-sm">{['violations','telematics','loads','availability','equipment','complaints','compliance','financial'].map((id) => <a key={id} href={`#${id}`} className="rounded-full border border-border bg-panel/60 px-3 py-1.5 text-muted transition hover:text-foreground">{id}</a>)}</nav>

    <Card title="FMCSA roadside inspections and violations" subtitle="Official methodology remains distinct from the proprietary internal model; citations, violations, adjudication and convictions are not automatically triple-counted." className="scroll-mt-24" >
      <div id="violations"><DataTable caption="Roadside violation management" tableKey="performance-violations" headers={['Inspection','Driver / contractor','Violation','Severity','Disposition / responsibility','DataQs','Review action']} rows={violationRows.length ? violationRows : [['No violations','—','—','—','—','—','clean synthetic inspection evidence only']]} /></div>
    </Card>

    <section id="telematics" className="grid scroll-mt-24 gap-5 xl:grid-cols-[1.2fr_.8fr]">
      <Card title="Telematics normalization evidence" subtitle="Continuous episodes and duplicate cross-provider evidence link to canonical events. Missing or invalid data is a confidence limitation, not fabricated performance.">
        <DataTable caption="Telematics events" tableKey="performance-telematics" headers={['Occurred','Event','Severity','Speed evidence','Quality','Subject']} rows={data.telematics.map((row) => [
          row.occurred_at.slice(0,16).replace('T',' '),
          `${row.event_type.replaceAll('_',' ')} · ${row.provider}`,
          row.severity,
          row.observed_speed_mph ? `${row.observed_speed_mph}/${row.posted_speed_mph ?? '—'} mph` : 'not speed-related',
          <span key={`${row.id}-quality`}><Pill tone={row.data_quality_status === 'complete' ? 'green' : row.data_quality_status === 'outage' ? 'red' : 'amber'}>{row.data_quality_status.replaceAll('_',' ')}</Pill><span className="block text-xs text-muted">speed-limit confidence {row.speed_limit_confidence}</span></span>,
          `${row.driver_name ?? '—'} · ${row.legal_name ?? '—'}`
        ])} />
      </Card>
      <Card title="Availability and utilization" subtitle="Informational utilization remains separate from accepted-commitment reliability. Protected time and legitimate downtime are visibly excluded.">
        <DataTable caption="Availability status totals" headers={['Status','Scoring treatment','Days','Contractors']} rows={data.availability.map((row) => [row.status.replaceAll('_',' '), row.scoring_treatment.replaceAll('_',' '), row.days, row.contractors])} />
      </Card>
    </section>

    <Card title="Load offers and commitment outcomes" subtitle="Ordinary declines are informational. Only verified failures of applicable accepted commitments may affect reliability; protected refusals cannot be marked attributable failures." className="scroll-mt-24">
      <div id="loads"><DataTable caption="Load commitment workflow" tableKey="performance-loads" headers={['Load','Contractor','Economics','Response','Outcome / responsibility','Review action']} rows={loadRows.length ? loadRows : [['No load offers','—','—','—','—','—']]} /></div>
    </Card>

    <Card title="Equipment stewardship adjudication" subtitle="Normal wear, preexisting damage, manufacturer defects, maintenance failures, outside-control damage and unresolved allegations are excluded; no automatic repair charge or deduction is generated." className="scroll-mt-24">
      <div id="equipment"><DataTable caption="Equipment incident adjudication" tableKey="performance-equipment-incidents" headers={['Equipment incident','Subject','Cost evidence','Investigation','Responsibility / severity','Adjudication']} rows={equipmentRows.length ? equipmentRows : [['No equipment incidents','—','—','—','—','—']]} /></div>
    </Card>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Complaint investigation" subtitle="Complaints by contractors are protected inputs, not misconduct. Only substantiated material attributable complaints can become score-relevant." className="scroll-mt-24">
        <div id="complaints"><DataTable caption="Complaint investigation workflow" tableKey="performance-complaints" headers={['Complaint','Subject','Date / source','Status','Review action']} rows={complaintRows.length ? complaintRows : [['No complaints','—','—','—','—']]} /></div>
      </Card>
      <Card title="Mobile and flatbed compliance evidence" subtitle="Only applicable required obligations count. Exemptions and outages require reasons; mobile interaction is never required while driving." className="scroll-mt-24">
        <div id="compliance"><DataTable caption="Compliance verification workflow" tableKey="performance-compliance" headers={['Requirement','Subject','Due / complete','Status','Verification action']} rows={complianceRows.length ? complianceRows : [['No compliance records','—','—','—','—']]} /></div>
      </Card>
    </section>

    <Card title="Financial obligation evidence" subtitle="Read-only reconciliation evidence. Deferrals, disputes, carrier errors, improper charges and amounts not contractually due are excluded; negative settlements are health indicators rather than automatic score penalties." className="scroll-mt-24">
      <div id="financial"><DataTable caption="Financial obligation evidence" tableKey="performance-financial-obligations" headers={['Contractor','Obligation','Due','Amount due / paid','Status','Scoring treatment']} rows={data.obligations.map((row) => [
        row.legal_name ?? '—',
        row.obligation_type.replaceAll('_',' '),
        row.due_date,
        `${money(Number(row.amount_due_cents))} / ${money(Number(row.amount_paid_cents))}`,
        row.status.replaceAll('_',' '),
        row.scoring_included ? 'eligible when verified attributable' : `excluded${row.exclusion_reason ? `: ${row.exclusion_reason}` : ''}`
      ])} /></div>
    </Card>
  </div>;
}

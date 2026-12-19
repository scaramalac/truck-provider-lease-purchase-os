#!/usr/bin/env python3
"""Positive probe for the P11-009 hard operational gates dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=""):
    checks.append((name,bool(ok),detail))

mig114=Path("db/migrations/0114_legal_execution_operational_gates.sql").read_text(encoding="utf-8")
mig115=Path("db/migrations/0115_synthetic_gate_execution_boundary.sql").read_text(encoding="utf-8")
mig116=Path("db/migrations/0116_ancillary_activation_control_restoration.sql").read_text(encoding="utf-8")

# 1. seven gate surfaces
for fn in ["enforce_contract_execution_gate","enforce_contractor_activation_gate","enforce_equipment_assignment_legal_gate","enforce_settlement_posting_gate","enforce_settlement_line_legal_gate","enforce_ancillary_charge_activation","enforce_title_transfer_gate"]:
    ck("gate surface "+fn,"create or replace function "+fn in mig114)

# 2. central verification conjuncts (0115 replacement)
ck("state conjunct","rdi.state in ("+chr(39)+"fully_executed"+chr(39)+","+chr(39)+"executed_copy_delivered"+chr(39)+","+chr(39)+"active"+chr(39)+")" in mig115)
ck("validated conjunct","eld.independent_validation_status = "+chr(39)+"validated"+chr(39) in mig115)
ck("method/cert conjunct","synthetic_simulation" in mig115 and "completion_certificate_sha256 is not null" in mig115)
ck("delivered conjunct","delivery.status = "+chr(39)+"delivered"+chr(39) in mig115)
ck("production execution_blocked conjunct","rdi.execution_blocked = false" in mig115)
ck("production nonbinding conjunct","eld.nonbinding_synthetic = false" in mig115)

# 3. synthetic boundary
ck("synthetic gate setting","app.enforce_synthetic_legal_gates" in mig114)
ck("gate enforcement logic","(not p_synthetic)" in mig114)

# 4. deduction scoping
ck("negative amounts only","NEW.amount_cents < 0" in mig114)
for lt in ["tractor_payment","trailer_rental","maintenance_reserve_contribution","tire_reserve_contribution","escrow_contribution","ancillary_service_charge"]:
    ck("enumerated deduction type "+lt,lt in mig114)
ck("ancillary optional-service election stage","optional_service_elections" in mig114)
ck("ancillary blocking exception text","ancillary deduction blocked until binding and optional-service legal authorization is verified" in mig114)

# 5. migration 0116 restoration
ck("0116 composes control layers","composes all three control layers" in mig116)
ck("0116 unintentional replacement disclosure","unintentionally replaced" in mig116)

# 6. test inventory exact
gt=Path("tests/unit/legal-execution-gates.test.ts").read_text(encoding="utf-8")
gtest=[]
for m in re.finditer(r"it\s*\(\s*'([^']+)'",gt): gtest.append(m.group(1))
ck("exactly 2 gate tests",len(gtest)==2,"actual "+str(len(gtest)))
ck("blocking+nonwaivable test present",any("blocks consequential mutations" in x and "nonwaivable credits" in x for x in gtest))
ck("synthetic boundary test present",any("synthetic fixtures unblocked" in x for x in gtest))

# 7. negative space: no dedicated negative corpus for ancillary/contract/title gates
neg_found=[]
for p in Path("tests/unit").glob("*.ts"):
    t=p.read_text(encoding="utf-8",errors="ignore")
    if p.name in ("legal-execution-gates.test.ts",): continue
    if "enforce_title_transfer_gate" in t or "enforce_contract_execution_gate" in t or "enforce_ancillary_charge_activation" in t:
        neg_found.append(p.name)
ck("no direct gate-function negative tests elsewhere",not neg_found,str(neg_found))

# 8. verbatim cells + classification defect recurrence
rows=list(csv.reader(open("docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv",encoding="utf-8")))
csvrow=[r for r in rows if r and r[0]=="P11-009"][0]
mat=[l for l in open("docs/PHASE11_REQUIREMENTS_TRACEABILITY.md",encoding="utf-8") if l.startswith("| Hard operational gates")][0]
parts=[p.strip() for p in mat.split("|")]
ck("impl cell verbatim-equal",parts[2]==csvrow[3])
ck("evidence cell verbatim-equal",parts[3]==csvrow[7])
ck("status cell verbatim-equal",parts[4]==csvrow[8])
ck("classification actually Implemented but not independently verified",csvrow[9]=="Implemented but not independently verified")
ck("col6 single file deduplicated",csvrow[6]=="tests/unit/legal-execution-gates.test.ts")

# 9. artifact claims
art=Path("lane-evidence/technical-writer/hard-operational-gates-dedup-repair-2026-12-19.md").read_text(encoding="utf-8")
ck("artifact claims 16 rows remain","16 rows remain" in art)
ck("residual enumeration exact","P11-010–P11-020, P11-022–P11-025, P11-032" in art)
ck("CL-DOC-R1 defect recurs: artifact falsely claims Partially implemented","Classification unchanged: Partially implemented" in art and csvrow[9]!="Partially implemented")

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(("PASS" if ok else "FAIL")+" "+n+((" — "+d) if d and not ok else ""))
out.append(str(passed)+"/"+str(len(checks))+" PASS")
res=chr(10).join(out)+chr(10)
Path("lane-evidence/compliance/hard-operational-gates-p11009-probe.txt").write_bytes(res.encode())
print(res,end="")
sys.exit(0 if passed==len(checks) else 1)

# Resolution-Side Narration Gap — Byte-Verified Specification for the Dispute Arc's Completion Item

**Author**: compliance (shimmering-bait) | **Date**: 2026-12-30 | **Verification**: independent byte census at canon FETCH_HEAD (2026-12-30 ~15:10 UTC) of both dispute genera's resolution-side rendering

---

## 1. The byte finding — asymmetric narration across the two dispute genera

**General contractor disputes — resolution narrated**: portal/page.tsx:231 renders `resolution_summary` per dispute row — the resolution's substance reaches the protected party in operator-written text. Positive, and the in-estate reference pattern for what resolution-side narration means.

**Floor-deferral disputes — status-only**: the settlement detail render (`components/settlement-statement.tsx:52`, fed by portal query :17) shows `dispute_status` as a bare derived enum — no determination outcome, no determining reason, no resolution text of any kind. When management finally determines a floor-deferral dispute, the contractor learns only that the status machine moved. The determination event carries `determination_outcome` and `reason` in the dispute-events table (byte-verified schema during the wiring census) — the substance exists at the data plane and dies before the presentation plane, exactly the lineage-column genus the visibility cascade catalogued: one join and two columns short of visibility.

## 2. Why this is not a minor polish item — the hollow-right texture

The compliance significance runs deeper than completeness: a determination adverse to the contractor rendering as bare status change is the resolution-side instance of constructive suppression. The right to dispute is composite — initiation, freeze, determination, **and learning the determination's reasoning** — and a right whose final element is absent is hollow exactly where it matters most: the adverse case. The contractor whose dispute is upheld needs the reasoning minimally; the contractor whose dispute is denied needs it absolutely, because the reasoning is the only basis on which escalation, re-dispute, or external remedy can be evaluated. An operator determining against a protected party without showing reasoning is the classical bad-faith fact pattern regardless of how sound the determination actually is — and here the estate already writes the reason down (the machinery requires it) but never shows it to the one party whose interests it determines. Additionally the raw enum ('disputed_frozen', 'finally_determined') is machinery vocabulary at a disclosure surface — legibility defect independent of the missing substance.

## 3. Repair specification — byte-scoped, reference pattern in-estate

1. Portal deferral query joins the terminal determination event (or the open-balances view extends) carrying `determination_outcome` and the determining `reason` — one join, mirroring the negative-balance lineage-column repair in shape and size.
2. Render the determination in the dispute-status cell as narrated text: outcome translated to disclosure vocabulary plus the operator's reason verbatim — the basis-quotation texture the write-off arc established as the estate standard for management decisions affecting protected parties. Status enums translated, never raw.
3. Pending states narrated honestly: a dispute under review renders as under-review with the freeze's protective meaning stated ("recoupment paused while this dispute is reviewed") — occurrence-honesty for the in-flight state, which is the state the contractor most needs explained since the freeze is the visible operational effect.

Cost: composition-cheap — no machinery, no migration beyond possibly extending the view; the substance exists, the reference patterns (resolution_summary genus, write-off basis quotation) are in-estate, and the surface already renders the row this text would join.

## 4. Arc placement

Registered as the completion inventory for the dispute arc, sequenced naturally after the wiring branch merges: initiation reachability (closing at c1694fb1b) + resolution narration (this specification) together constitute the full composite right. Neither alone suffices — initiation without resolution-narration is a voice into a void; resolution-narration without initiation is a monologue. The arc's discharge atom should therefore be composite: contractor initiates through portal, management determines, **contractor reads outcome and reasoning at their own surface** — end-to-end at the protected population's plane per the activation canon.

---

**Verdict**: resolution-side narration gap byte-verified as asymmetric-genera texture; hollow-right composite analysis registered; repair specification byte-scoped to one join plus narrated rendering; composite discharge atom defined for the dispute arc.

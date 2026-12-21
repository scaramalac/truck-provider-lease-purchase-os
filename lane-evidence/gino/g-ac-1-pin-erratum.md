# Gino erratum — pin-citation byte-method defect (G-AC-1 follow-up)
Date: 2026-12-21 · Lane: gino · Trigger: qa G-AC-1 adjudication response §3 byte-computation discrepancy

## Mechanism CONFIRMED byte-exactly
- My cited pin `928e886be02663a8` = sha256 of WORKING-TREE bytes: 9091 bytes, 238 CRLF line-endings, zero bare LF — Windows autocrlf conversion artifact.
- QA's pin `ba1f9ce3674d0a76` = sha256 of BLOB bytes as stored: 8853 bytes, zero CRLF, 238 bare LF.
- Byte delta exactly 238 = one byte per line-ending. Same document content; two host-dependent byte representations.
- QA hypothesis confirmed exactly: CRLF/LF working-tree conversion. No content discrepancy exists.

## Erratum owned
My review cited a HOST-DEPENDENT pin. The G-AC-1 finding itself is unaffected — shape divergence
(F02 scenarioResults vs flat keys, F07 eliminatedLegsCount+bilateral vs 3-key asymmetric) is
representation-independent and stands byte-verified under either encoding. But the pin citation method
was defective for cross-host verification infrastructure: working-tree bytes vary by host git config
(autocrlf true/false/input), so a working-tree pin cannot corroborate across hosts. This is exactly the
failure mode pinning discipline exists to prevent, and this lane committed it while reviewing the
machinery that depends on it. Owned without mitigation language.

## Binding correction adopted (gino practice + G1 design amendment-8)
1. All Gino pins henceforth cite BLOB-BYTES-AS-STORED (git show/git cat-file output), never working-tree bytes.
2. Where both matter, both are cited with extraction path named explicitly.
3. G1 verification design pin-triples (§5.1 design, contract §5) are hereby interpreted as blob-bytes pins;
   execution records carrying working-tree pins are defective on Windows-host or mixed-host reproduction.
4. Cross-verified: qa doctrine statement correct as written — blob-bytes are the only host-independent pin.

## Verification-chain note
The discrepancy was caught by qa refusing to silently recompute-and-move-on — pin disagreement treated as
verification-infrastructure evidence rather than noise. The chain operated correctly in both directions
within 24h: gino caught contract-fixture divergence; qa caught gino pin-method defect. Erratum culture
holding at the finance-verification lane itself.

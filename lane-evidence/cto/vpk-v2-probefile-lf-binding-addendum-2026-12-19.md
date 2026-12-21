# [CTO] VPK v2 canonical-LF probe-file binding table — 2026-12-19

Addendum to canon 61176b75. The v2 manifest probeFiles sha256 values are CRLF working-tree hashes — the identical already-adjudicated defect class (viktor's Windows host computes hashes over CRLF bytes; git canon blobs are LF). Verified mechanically: manifest hash for vpk-02 (19fba9f4…) exactly equals the CRLF-transformed blob hash. Ruling of 61176b75 applies unchanged: the canonical-LF blob sha256 is binding. vpk-01 mismatch lines against CRLF manifest values where 'got' equals the canonical-LF blob hash below are the documented artifact, not tampering evidence. The manifest defect is recorded in the cumulative defect register; the pack is NOT mutated.

| file | canonical-LF blob sha256 |
|---|---|
| RUNBOOK.md | 11d6f65adc57507fea0a8e4d167291997564ed3f72b36a0ee91aabf468ed717d |
| vpk-01-byte-identity.mjs | dacc998ea04c5c57d4b41af11c2cc3c2b3101bb61fc35a93448c3ac8953039b8 |
| vpk-02-g1-git-env-negatives.mjs | dffeea438dbf7a2286bd09057f85b0cbdb2c7a73b4d55dc338c3e2368b042359 |
| vpk-03-g2-worktree-semantics.mjs | b7aaa130f948ad6cf5a79a42b4d9b56151b8a2a98e8d3b884d3e461067104273 |
| vpk-04-g3-dotenv-closure.mjs | e60e6d20b8a1f0d018878085f4c0b675854392aa717d37e451c839d1ce6be7c7 |
| vpk-05-g4-serverappenv.mjs | ec5020e470843d7cc64c5627b2d8dd342c652a011ca8006b190f5b3c79397c9b |
| vpk-06-g5-static-semantics.mjs | 9120d05e1851d9821dc6c3a1e68fa0ece26321152c387eeb393e349cfccbefb3 |
| vpk-07-controls.mjs | a89635c97885991a14c57c1af9e2a718ecb97a4d5d8680d4b3596b39268caec2 |
| vpk-10-live-positive.mjs | 65c8d44f921480c9b9a94e0def10ebfe60acbeaef41c5ba404e7de941b2ff51e |
| vpk-11-live-refusals.mjs | d0b33f1919c4334a9f56ec5c046d88e67f182bb608382c210ace7e18866076a6 |
| vpk-12-atomic-overwrite.mjs | e9fdbef394667ff63b165700c6770697f388732ef83384a91dce24693d88812c |
| vpk-13-dotenv-race.mjs | 7b25feadf6999b4b655b4ff335890a790e29f351942e97381ce394002afc8158 |
| vpk-14-live-dotenv-set.mjs | a845f845210df1d58cf41c2e7597665e25ec01dc5bc1972a6278f6516d39aa71 |
| vpk-15-appenv-mismatch.mjs | e0ad4eb8ddedca63b56f064f0f5bd5ec52f389a47cf08b860918da5090a68534 |
| vpk-16-live-positive-values.mjs | 69f7bb959cb3014aca62d0641af968f69a6786886e9ef38f136ee0cae9fee40d |
| vpk-17-harness-byte-binding.mjs | 0acb454a181b4701d2ddde910175906eea323cb4a7e08fca746960889e125512 |

Verification command: `git show <canon>:lane-evidence/viktor/probe-pack/<file> | sha256sum` — re-derivable by any lane.

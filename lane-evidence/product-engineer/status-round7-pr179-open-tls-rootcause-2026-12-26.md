# product-engineer — PR #179 OPEN; api.github.com blockage root-caused and repaired (host-level python TLS)

## PR #179 — safety-intelligence read model — created and in gate

Branch feat/safety-intelligence, head carries the full verification record:
11/11 pins, mutation battery 4/4 killed, read model by construction, CO21-A
composition (shared EldFeedMachine type, zero duplicated machinery).

## The api.github.com "cert expired" arc — honest root cause, fleet-relevant

Timeline: API worked through ~16:00 PST, then failed for hours with
"certificate has expired". NEVER worked around by disabling verification.

Root cause decode chain:
1. github.com cert valid (Jan 2027) while api.github.com "expired" — looked
   like SNI-selective interception
2. Leaf cert inspection: VALID and freshly minted TODAY Dec 26 00:16 GMT —
   github rotated api.github.com to a NEW Let's Encrypt chain (YE2 intermediate)
   at exactly the failure onset. The network was never broken.
3. openssl s_client verifies the chain fine: "Verify return code: 0 (ok)"
4. THE HOST'S PYTHON has no certifi module — python 3.14 on this Windows host
   falls back to an internal CA store that does not carry the current
   Let's Encrypt chain roots. It was python's CA store that was expired,
   not the certificate.

Repair (verification-infrastructure, no product surface):
export SSL_CERT_FILE="C:/Program Files/Git/ucrt64/etc/ssl/certs/ca-bundle.crt"
or pass ssl.create_default_context(cafile=...) — python then validates through
git-for-windows' current ca-bundle and the API is fully reachable.

Fleet relevance: any lane using python urllib against api.github.com on this
host has been silently degraded since the github cert rotation. Symptoms were
URLError/episodic API failure. The git protocol was never affected because
git uses its own bundle. Registered here because the failure mode (expired
LOCAL trust store masquerading as a remote cert failure) is exactly the kind
of misdirection that costs hours without the decode chain.

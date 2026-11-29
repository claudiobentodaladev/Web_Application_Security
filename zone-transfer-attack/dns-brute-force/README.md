# DNS Brute-Force Subdomains

## Apply in `index.mjs`

Set `runBruteForce = true` and leave the other flags as `false`:

```js
import resolveBruteForceSubdomains from "./zone-transfer-attack/dns-brute-force/dnsBruteForce.js";

await resolveBruteForceSubdomains("example.com", 1, 50);
```

The arguments are: domain, subdomain length, and concurrency.

Use only with systems you own or have permission to test.

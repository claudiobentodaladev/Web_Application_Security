# DNS Dictionary Subdomains

## Apply in `index.mjs`

Set `runDictionary = true` and leave the other flags as `false`:

```js
import resolveDictionarySubdomains from "./zone-transfer-attack/dns-dictionary-attack/dnsDictionaryAttack.js";

await resolveDictionarySubdomains("example.com", 50);
```

The arguments are: domain and concurrency. The utility loads `zone-transfer-attack/subdomains-10000.txt` internally.

Use only with systems you own or have permission to test.

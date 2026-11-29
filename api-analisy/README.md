# HTTP Verb Discovery

## Apply in `index.mjs`

Set `runHTTP = true` and leave the other flags as `false`:

```js
import discoverHTTPVerbs from "./api-analisy/discovery-http-verb-brute-fore.js";

await discoverHTTPVerbs("http://localhost:3000/api/produtos");
```

Options and request processing are handled inside the utility.

Use only with systems you own or have permission to test.

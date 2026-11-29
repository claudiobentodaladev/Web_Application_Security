async function discoverHTTPVerbs(url = '', options = {}) {
    if (!url) {
        throw new TypeError('A URL is required');
    }

    const verbs = options.verbs || ['POST', 'GET', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];
    const timeoutMs = options.timeoutMs || 5000;

    const checks = verbs.map(async (verb) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(url, {
                method: verb,
                headers: verb === 'POST' || verb === 'PUT' || verb === 'PATCH'
                    ? { 'Content-Type': 'application/x-www-form-urlencoded' }
                    : undefined,
                body: verb === 'POST' || verb === 'PUT' || verb === 'PATCH'
                    ? ''
                    : undefined,
                signal: controller.signal,
                credentials: 'omit'
            });

            return { verb, status: response.status, ok: response.ok };
        } catch (error) {
            return {
                verb,
                status: -1,
                error: error.name === 'AbortError' ? 'timeout' : error.message
            };
        } finally {
            clearTimeout(timer);
        }
    });

    const results = await Promise.all(checks);
    console.log(results);
    return results;
}

if (typeof window !== 'undefined') {
    window.discoverHTTPVerbs = discoverHTTPVerbs;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = discoverHTTPVerbs;
}
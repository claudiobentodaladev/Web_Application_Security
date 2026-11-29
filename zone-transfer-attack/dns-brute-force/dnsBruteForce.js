import dns from 'node:dns';

export function generateSubdomains(length) {
    if (!Number.isInteger(length) || length < 1) {
        throw new TypeError('Length must be a positive integer');
    }

    let subdomains = [''];

    for (let i = 0; i < length; i++) {
        subdomains = subdomains.flatMap((prefix) =>
            'abcdefghijklmnopqrstuvwxyz'.split('').map((letter) => prefix + letter)
        );
    }

    return subdomains;
}

export async function resolveBruteForceSubdomains(domain, length = 4, concurrency = 50) {
    if (!domain) throw new TypeError('A domain is required');
    if (!Number.isInteger(concurrency) || concurrency < 1) {
        throw new TypeError('Concurrency must be a positive integer');
    }

    const subdomains = generateSubdomains(length);
    const resolver = new dns.promises.Resolver();
    const results = [];

    for (let index = 0; index < subdomains.length; index += concurrency) {
        const batch = subdomains.slice(index, index + concurrency);
        const batchResults = await Promise.all(batch.map(async (subdomain) => {
            try {
                const addresses = await resolver.resolve4(`${subdomain}.${domain}`);
                return { subdomain, addresses };
            } catch (error) {
                if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
                    return null;
                }

                throw error;
            }
        }));

        results.push(...batchResults.filter(Boolean));
    }

    results.forEach((result) => console.log(`${result.subdomain}.${domain} ${result.addresses.join(', ')}`));
    return results;
}

export default resolveBruteForceSubdomains;

const dns = require('dns');

function generateSubdomains(length) {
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

async function resolveSubdomains(domain, length = 4, concurrency = 50) {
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

    return results;
}

async function main() {
    const domain = process.argv[2] || 'zonetransfer.me';
    const length = Number.parseInt(process.argv[3] || '4', 10);

    const results = await resolveSubdomains(domain, length);
    results.forEach((result) => console.log(`${result.subdomain}.${domain} ${result.addresses.join(', ')}`));
}

if (require.main === module) {
    main().catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    });
}

module.exports = { generateSubdomains, resolveSubdomains };
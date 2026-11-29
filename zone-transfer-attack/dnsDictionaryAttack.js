const dns = require('dns');
const fs = require('fs');
const readline = require('readline');

async function resolveSubdomains(domain, inputFile, concurrency = 50) {
    if (!domain) throw new TypeError('A domain is required');
    if (!inputFile) throw new TypeError('An input file is required');

    if (!Number.isInteger(concurrency) || concurrency < 1) {
        throw new TypeError('Concurrency must be a positive integer');
    }

    const resolver = new dns.promises.Resolver();
    const subdomains = [];

    const input = fs.createReadStream(inputFile, { encoding: 'utf8' });
    const lines = readline.createInterface({ input, crlfDelay: Infinity });

    for await (const line of lines) {
        const subdomain = line.trim();
        if (subdomain) {
            subdomains.push(subdomain);
        }
    }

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
    const inputFile = process.argv[3] || require('path').join(__dirname, 'subdomains-10000.txt');

    const results = await resolveSubdomains(domain, inputFile);
    results.forEach((result) => console.log(`${result.subdomain}.${domain} ${result.addresses.join(', ')}`));
}

if (require.main === module) {
    main().catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    });
}

module.exports = resolveSubdomains;

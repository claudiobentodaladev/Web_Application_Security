import dns from 'node:dns';
import fs from 'node:fs';
import readline from 'node:readline';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export async function resolveDictionarySubdomains(domain, concurrency = 50) {
    if (!domain) throw new TypeError('A domain is required');

    if (!Number.isInteger(concurrency) || concurrency < 1) {
        throw new TypeError('Concurrency must be a positive integer');
    }

    const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
    const inputFile = path.join(moduleDirectory, '..', 'subdomains-10000.txt');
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

    results.forEach((result) => console.log(`${result.subdomain}.${domain} ${result.addresses.join(', ')}`));
    return results;
}

export default resolveDictionarySubdomains;

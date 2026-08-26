import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.mjs';
import { DisclosureAssuranceService } from './domain.mjs';
import { AtomicDisclosureStore } from './store.mjs';

const port = Number(process.env.PORT || 65004);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 through 65535');
const directory = fileURLToPath(new URL('.', import.meta.url));
const service = new DisclosureAssuranceService(new AtomicDisclosureStore(join(directory, '..', 'data', 'disclosures.json')));
const server = createApp(service).listen(port, '0.0.0.0', () => console.log(`Disclosure assurance service listening on ${port}`));
const shutdown = () => server.close(() => process.exit(0));
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

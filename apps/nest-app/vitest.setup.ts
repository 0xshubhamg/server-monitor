import { mock } from 'vitest-mock-extended';

(global as typeof globalThis & { mock: typeof mock }).mock = mock;

// e2e tests drop the database, so never let them see a real one.
process.env.DB_PATH = ':memory:';
process.env.API_KEY ??= 'test-api-key';
process.env.INGEST_KEY ??= 'test-ingest-key';

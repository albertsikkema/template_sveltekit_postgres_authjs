import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterEach, describe, expect, it } from 'vitest';

const run = promisify(execFile);
let dir;

afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

describe('npm run migrate', () => {
	it('reads DATABASE_URL from a .env file', async () => {
		dir = mkdtempSync(join(tmpdir(), 'migrate-'));
		const envFile = join(dir, '.env');
		// Port 1 is unreachable: a connection error proves the URL was read.
		writeFileSync(envFile, 'DATABASE_URL=postgres://u:p@127.0.0.1:1/db\n');
		const env = { ...process.env, DOTENV_CONFIG_PATH: envFile };
		delete env.DATABASE_URL;

		const { stdout, stderr } = await run('npm', ['run', 'migrate'], { env, timeout: 20000 });
		const output = stdout + stderr;

		expect(output).not.toContain('No database url found');
		expect(output).toContain('ECONNREFUSED');
	}, 30000);
});

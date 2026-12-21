import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const cliPath = path.join(path.dirname(require.resolve('@capacitor/cli/package.json')), 'bin', 'capacitor');

const [appKey, ...capArgs] = process.argv.slice(2);

const result = spawnSync(process.execPath, [cliPath, ...capArgs], {
    stdio: 'inherit',
    env: {...process.env, PROT_APP: appKey},
});

if (result.error) throw result.error;

process.exit(result.status);

// Capacitor CLI 를 앱(user, trainer)을 골라 부른다. capacitor.config.ts 가 PROT_APP 으로 앱을 고르고, 앱 이름이 틀리면 그 설정이 안내와 함께 멈춘다
// 사용: npm run cap:user -- sync android, npm run cap:trainer -- open android
// 운영 서버로 빌드할 때는 PROT_SERVER_URL 을 같이 준다 (native/README.md)
// 셸을 거치지 않고 CLI 스크립트를 node 로 바로 불러, 공백이 든 인자도 그대로 넘긴다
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

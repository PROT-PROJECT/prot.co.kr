import type {CapacitorConfig} from '@capacitor/cli';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';

const apps = {
    user: {
        appId: 'com.prot.member',
        appName: 'PROT',
        startPath: '/',
    },
    trainer: {
        appId: 'com.prot.trainer',
        appName: 'PROT 트레이너',
        startPath: '/trainer/home',
    },
};

const appKey = process.env.PROT_APP;
if (appKey !== 'user' && appKey !== 'trainer') {
    throw new Error('PROT_APP 을 user 나 trainer 로 정해야 합니다. npm run cap:user -- sync android 처럼 부릅니다');
}
const app = apps[appKey];

const serverUrl = (process.env.PROT_SERVER_URL ?? 'http://prot.localhost:3000').replace(/\/$/, '');

const offlinePageTemplate = readFileSync(join(__dirname, 'native', 'offline.html'), 'utf8');
writeFileSync(
    join(__dirname, 'native', 'www', 'offline.html'),
    offlinePageTemplate.replace('__PROT_APP_START_URL__', JSON.stringify(serverUrl + app.startPath)),
);

if (app.startPath !== '/') {
    const appStartFilePath = join(__dirname, 'native', 'www', app.startPath);
    mkdirSync(dirname(appStartFilePath), {recursive: true});
    writeFileSync(appStartFilePath, '');
}

const config: CapacitorConfig = {
    appId: app.appId,
    appName: app.appName,
    webDir: 'native/www',
    server: {
        errorPath: 'offline.html',
        url: serverUrl,
        appStartPath: app.startPath,
        cleartext: serverUrl.startsWith('http://'),
        allowNavigation: ['map.kakao.com', '*.map.kakao.com'],
    },
    android: {
        path: `native/${appKey}/android`,
    },
    ios: {
        path: `native/${appKey}/ios`,
    },
    plugins: {
        SplashScreen: {
            launchAutoHide: true,
            launchShowDuration: 5000,
        },
        PushNotifications: {
            presentationOptions: ['badge', 'sound', 'alert'],
        },
    },
};

export default config;

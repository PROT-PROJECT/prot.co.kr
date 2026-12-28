import type {CapacitorConfig} from '@capacitor/cli';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';

// 회원앱, 트레이너앱 Capacitor 설정. 두 앱 모두 서버에 배포한 이 저장소의 Next.js 화면을 띄우는 웹뷰앱이다 (CLAUDE.md 플랫폼)
// 화면을 앱 빌드에 넣지 않는다(정적 export 하지 않는다). 웹을 고칠 때마다 스토어 재심사를 받지 않게 하려는 고객 요구다
// 이 저장소가 "type": "module" 이라 Capacitor CLI 가 .js 설정을 읽지 못해서 .ts 로 둔다 (CLI 가 TypeScript 로 바꿔 읽는다)
//
// 어느 앱인지는 PROT_APP(user, trainer)으로 고른다. 직접 넣지 말고 npm run cap:user, npm run cap:trainer 로 부른다 (native/cap.mjs, native/README.md)
// 띄울 서버 주소는 PROT_SERVER_URL 로 바꾼다. 없으면 PC 의 개발 서버(http://prot.localhost:3000, CLAUDE.md 로컬 서버)를 띄운다
//   에뮬레이터, USB 로 이은 기기에서는 adb reverse tcp:3000 tcp:3000 으로 PC 의 개발 서버에 잇는다
//   카카오 지도 SDK 는 카카오 개발자 콘솔에 등록한 도메인에서만 불러와져서 개발 서버도 등록된 prot.localhost:3000 으로 띄운다 (lib/util/kakaoMap.js)

// 앱마다 다른 값. appId 는 안드로이드 패키지명이고 Firebase 프로젝트 prot 에 등록한 값이다 (CLAUDE.md 플랫폼)
//   안드로이드, iOS 모두 스토어의 예전 앱을 이어 써서 com.prot.member, com.prot.trainer 다 (안드로이드는 사용자 지시 12-15)
//   안드로이드 패키지명은 app/build.gradle 의 applicationId, iOS 번들 ID 는 project.pbxproj 에 있다. sync 는 두 값을 바꾸지 않아서 appId 를 바꾸면 거기도 같이 바꾼다
// startPath: 앱을 켜면 처음 여는 화면
const apps = {
    user: {
        appId: 'com.prot.member',
        appName: 'PROT',
        // 회원앱 첫 화면(온보딩)이다. 로그인한 회원은 웹 스플래쉬가 홈이나 센터 선택으로 보낸다
        startPath: '/',
    },
    trainer: {
        appId: 'com.prot.trainer',
        appName: 'PROT 트레이너',
        // 트레이너앱 홈이다. 로그인하지 않았으면 서버(proxy)가 트레이너 로그인으로 보낸다
        startPath: '/trainer/home',
    },
};

const appKey = process.env.PROT_APP;
if (appKey !== 'user' && appKey !== 'trainer') {
    throw new Error('PROT_APP 을 user 나 trainer 로 정해야 합니다. npm run cap:user -- sync android 처럼 부릅니다');
}
const app = apps[appKey];

const serverUrl = (process.env.PROT_SERVER_URL ?? 'http://prot.localhost:3000').replace(/\/$/, '');

// 서버 화면을 받지 못했을 때 띄우는 앱 안의 오류 화면(server.errorPath)을 만든다. 틀(native/offline.html)에 앱 첫 화면 주소를 채워 webDir 에 쓴다 (git 제외)
// 그 화면은 앱 안의 파일이라 서버 주소를 알 수 없는데 다시 시도할 때 앱 첫 화면을 열어야 해서, 앱과 서버 주소가 정해지는 여기서 채운다
// sync, copy 가 이 설정을 읽은 뒤 webDir 을 앱에 넣으므로 그때마다 고른 앱과 서버 주소로 다시 쓴다
const offlinePageTemplate = readFileSync(join(__dirname, 'native', 'offline.html'), 'utf8');
writeFileSync(
    join(__dirname, 'native', 'www', 'offline.html'),
    offlinePageTemplate.replace('__PROT_APP_START_URL__', JSON.stringify(serverUrl + app.startPath)),
);

// 앱 첫 화면 경로(appStartPath)와 같은 경로에 빈 파일을 webDir 에 둔다 (git 제외)
// iOS Capacitor 는 첫 화면을 열기 전에 webDir 에 그 경로의 파일이 있는지 보고, 없으면 앱을 끝낸다 (@capacitor/ios CAPBridgeViewController 의 loadWebView, exit(1))
// server.url 로 서버 화면을 띄워도 이 검사를 해서 트레이너앱(/trainer/home)이 아이폰에서 켜자마자 꺼졌다. 앱이 여는 화면은 그대로 서버의 appStartPath 이고, 안드로이드는 이 검사가 없다
// webDir 을 두 앱이 같이 써서 회원앱을 sync 할 때도 이 파일이 남아 앱에 들어가지만 쓰이지 않는다
if (app.startPath !== '/') {
    const appStartFilePath = join(__dirname, 'native', 'www', app.startPath);
    mkdirSync(dirname(appStartFilePath), {recursive: true});
    writeFileSync(appStartFilePath, '');
}

const config: CapacitorConfig = {
    appId: app.appId,
    appName: app.appName,
    // server.url 을 띄워서 index.html 은 앱에서 쓰이지 않지만 Capacitor 가 webDir 을 꼭 요구해서 둔다. 오류 화면(offline.html)도 여기서 앱에 들어간다
    webDir: 'native/www',
    server: {
        // 서버 화면을 받지 못하면 웹뷰 기본 오류 화면 대신 앱 안의 오류 화면을 연다 (native/offline.html). 인터넷 없이 앱을 켜면 웹 화면이 없어 앱을 다시 켜야 했다
        //   안드로이드는 서버가 오류 상태(404, 500 등)로 답한 화면도 이 화면으로 바뀐다 (Capacitor BridgeWebViewClient.onReceivedHttpError)
        //   Next 의 화면 이동은 보통 문서를 새로 받지 않아서, 앱을 켤 때와 새로고침처럼 문서를 새로 받을 때 바뀐다. 오류 화면에서 다시 시도하면 앱 첫 화면을 연다
        //   회원앱 결제 중(결제창, 카드사 화면)에는 바꾸지 않는다 (안드로이드 PaymentWebViewClient, iOS PaymentNavigation.swift)
        errorPath: 'offline.html',
        // 서버 주소는 경로 없이 출처만 둔다. Capacitor 가 이 주소로 웹뷰와 네이티브가 주고받을 출처를 정해서, 처음 열 화면은 appStartPath 로 따로 준다
        url: serverUrl,
        appStartPath: app.startPath,
        // 개발 서버는 http 라서 허용한다. 운영 주소(https)면 꺼진다
        cleartext: serverUrl.startsWith('http://'),
        // 센터 카드의 [길찾기] 는 앱에서 지금 웹뷰를 카카오맵으로 옮긴다 (lib/util/kakaoMap.js 의 openKakaoMapLink)
        // kauth, accounts.kakao.com, appleid.apple.com 은 카카오, Apple 로그인 (lib/util/socialLogin.js)
        // 여기 없는 주소는 Capacitor 가 웹뷰 밖(외부 브라우저)으로 연다. 휴대폰은 앱 연결 페이지(applink.map.kakao.com)와 모바일웹 지도(m.map.kakao.com)를 거친다
        allowNavigation: ['map.kakao.com', '*.map.kakao.com', 'kauth.kakao.com', 'accounts.kakao.com', 'appleid.apple.com'],
    },
    // 네이티브 프로젝트는 앱마다 따로 둔다
    android: {
        path: `native/${appKey}/android`,
    },
    ios: {
        path: `native/${appKey}/ios`,
    },
    plugins: {
        // 앱을 켤 때 네이티브 스플래시를 띄우고 웹이 첫 화면을 그리면 닫는다 (lib/util/splashScreen.js)
        // 서버가 응답하지 않아도 멈춘 화면처럼 보이지 않게 최대 5초 뒤 저절로 닫는다 (정해야할것.md 회원-13)
        // 바탕색은 안드로이드 테마의 windowSplashScreenBackground(native/shared/android/res, 다크 모드 색 따로)로 정한다. 여기 backgroundColor 는 앱을 켤 때의 스플래시에 쓰이지 않아서 두지 않는다
        SplashScreen: {
            launchAutoHide: true,
            launchShowDuration: 5000,
        },
        // 앱을 보고 있는 중에 온 푸시도 알림으로 띄운다 (없으면 앱이 앞에 있을 때는 띄우지 않는다)
        PushNotifications: {
            presentationOptions: ['badge', 'sound', 'alert'],
        },
    },
};

export default config;

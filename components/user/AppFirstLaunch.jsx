'use client';

import {useEffect} from "react";
import {Capacitor} from "@capacitor/core";
import appInstallsApi from "@/lib/api/appInstallsApi";
import {getClientPlatform} from "@/lib/util/clientPlatform";
import {BACKGROUND_REQUEST_CONFIG} from "@/lib/util/constants";
import {loadNativePlugin} from "@/lib/util/nativePlugin";
import {formatDate} from "@/lib/util/utils";

const userAppId = 'com.prot.member';

const recordedStorageKey = 'prot:app-first-launch-recorded';

export default function AppFirstLaunch() {
    useEffect(() => {
        if (!Capacitor.isNativePlatform() || localStorage.getItem(recordedStorageKey) !== null) return;
        localStorage.setItem(recordedStorageKey, formatDate(new Date()));

        const recordFirstLaunch = async () => {
            const appPlugin = await loadNativePlugin('App', () => import("@capacitor/app"));
            if (appPlugin === null) return;

            const appInfo = await appPlugin.plugin.getInfo();
            if (appInfo.id !== userAppId) return;

            await appInstallsApi.store({platform: getClientPlatform()}, BACKGROUND_REQUEST_CONFIG);
        };

        recordFirstLaunch().catch(error => {
            localStorage.removeItem(recordedStorageKey);
            console.error('회원앱을 처음 켠 기록을 남기지 못했습니다.', error);
        });
    }, []);

    return null;
}

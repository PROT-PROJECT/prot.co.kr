import {labelClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import {DeviceOs} from "@/enums/types";
import {getInstallCenterId, getUserAppStoreUrl} from "@/lib/util/appInstall";
import {APP_INSTALL_CENTER_PARAM} from "@/lib/util/constants";

// 루트 layout 의 틀이 사이트 이름을 붙여 '앱 설치 - PROT' 로 나온다
export const metadata = {
    title: '앱 설치',
};

const stores = [
    {deviceOs: DeviceOs.IOS, label: 'App Store'},
    {deviceOs: DeviceOs.ANDROID, label: 'Google Play'},
];

export default async function Page({searchParams}) {
    const centerId = getInstallCenterId((await searchParams)[APP_INSTALL_CENTER_PARAM]);

    return (
        <main className="flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col items-center justify-center px-[14px]">
            <h1 className="w-full text-center font-bold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] text-[color:var(--prot-color-supporting-333333)] dark:text-[color:var(--prot-dark-text-primary)]">
                PROT 앱 설치
            </h1>
            <p className="mt-[8px] w-full text-center font-normal text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">
                사용하시는 휴대폰의 스토어를 선택해주세요
            </p>
            <div className="mt-[37px] flex flex-col gap-[12px]">
                {stores.map(store => (
                    <a key={store.deviceOs} href={getUserAppStoreUrl(store.deviceOs, centerId)} className={`${secondaryButtonClassName} ${labelClassName} h-[52px] w-[250px]`}>
                        {store.label}
                    </a>
                ))}
            </div>
        </main>
    );
}

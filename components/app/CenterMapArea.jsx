'use client';

import {Suspense, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import CenterMapView from "@/components/app/CenterMapView";
import LocationAgreementModal from "@/components/app/LocationAgreementModal";
import useDeviceLocationRequest from "@/hooks/useDeviceLocationRequest";

// 길찾기 화면의 지도 칸과 내 위치로 이동 버튼. Figma 길찾기(1:3831), 다크(31:21990) 기준 (CenterMapScreen 이 그린다)
// 지도는 CenterMapView 가 고른 센터를 가운데로 그린다. 주소를 읽어서(useSearchParams) Suspense 로 감싼다
// 내 위치로 이동(Figma Icon Button 17)은 기기 위치(getDeviceLocation, Capacitor Geolocation, 웹은 브라우저 위치)를 받아 지도 가운데를 내 위치로 옮기고 내 위치 표시를 놓는다 (사용자 지시 11-25)
//   누를 때마다 위치를 다시 묻고 옮긴다 (1분 안에 받은 위치는 기기가 다시 줄 수 있다, deviceLocation 의 maximumAge). 받는 동안은 다시 누를 수 없다. 받지 못하면 알림을 띄운다 (useDeviceLocationRequest)
const imagePath = '/images/user-sign-up-flow';

export default function CenterMapArea() {
    const [myLocation, setMyLocation] = useState(null);
    // 내 위치로 이동을 눌러 위치를 받은 횟수. 위치가 그대로여도 누를 때마다 지도 가운데를 내 위치로 다시 옮긴다 (KakaoMap centerKey)
    const [myLocationFocusCount, setMyLocationFocusCount] = useState(0);
    // 지도 가운데를 내 위치에 두는지. 내 위치로 이동을 누르면 켜지고, 지도에서 다른 센터를 고르면 꺼져 가운데가 고른 센터로 간다 (내 위치 표시는 남는다)
    const [isMyLocationCentered, setIsMyLocationCentered] = useState(false);
    const {isLocating, requestLocation, agreementModalProps} = useDeviceLocationRequest();

    const moveToMyLocation = async () => {
        const location = await requestLocation();
        if (location === null) return;

        setMyLocation(location);
        setIsMyLocationCentered(true);
        setMyLocationFocusCount(count => count + 1);
    };

    return (
        <>
            {/* 지도. Figma 는 머리줄 아래(y 76)부터 화면 끝까지 지도 칸이 있다. 지도를 받는 동안은 지도 칸 바탕이 보인다 */}
            <div aria-hidden="true" className="fixed inset-x-0 top-[calc(76px+env(safe-area-inset-top))] bottom-0 mx-auto max-w-[var(--app-max-width)] overflow-clip bg-[var(--prot-color-supporting-676767-alpha-10)] dark:bg-[var(--prot-dark-surface-selected)]">
                <Suspense fallback={null}>
                    <CenterMapView myLocation={myLocation} myLocationFocusCount={myLocationFocusCount} isMyLocationCentered={isMyLocationCentered} onCenterSelect={() => setIsMyLocationCentered(false)}/>
                </Suspense>
            </div>

            {/* 내 위치로 이동 (Figma Icon Button 17). 보이는 크기는 Figma 42px 이고 누르는 영역만 44px 로 넓힌다 */}
            <div className="pointer-events-none fixed inset-x-0 top-[calc(94px+env(safe-area-inset-top))] mx-auto flex max-w-[var(--app-max-width)] justify-end px-[14px]">
                <button type="button" aria-label="내 위치로 이동" onClick={moveToMyLocation} disabled={isLocating} className="pointer-events-auto relative flex size-[42px] cursor-pointer touch-target items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-surface-default)] p-[11px] drop-shadow-[0px_4px_6px_rgba(23,23,23,0.15)] disabled:cursor-default dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                    <ThemeImg className="flex-none" src={`${imagePath}/icon_gps_map.svg`} darkSrc={`${imagePath}/icon_gps_map_dark.svg`} width={20} height={20} alt=""/>
                </button>
            </div>

            <LocationAgreementModal {...agreementModalProps}/>
        </>
    );
}

'use client';

import {Suspense, useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import CenterMapView from "@/components/app/CenterMapView";
import LocationAgreementModal from "@/components/app/LocationAgreementModal";
import useDeviceLocationRequest from "@/hooks/useDeviceLocationRequest";

const imagePath = '/images/user-sign-up-flow';

export default function CenterMapArea() {
    const [myLocation, setMyLocation] = useState(null);
    const [myLocationFocusCount, setMyLocationFocusCount] = useState(0);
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
            <div aria-hidden="true" className="fixed inset-x-0 top-[calc(76px+env(safe-area-inset-top))] bottom-0 mx-auto max-w-[var(--app-max-width)] overflow-clip bg-[var(--prot-color-supporting-676767-alpha-10)] dark:bg-[var(--prot-dark-surface-selected)]">
                <Suspense fallback={null}>
                    <CenterMapView myLocation={myLocation} myLocationFocusCount={myLocationFocusCount} isMyLocationCentered={isMyLocationCentered} onCenterSelect={() => setIsMyLocationCentered(false)}/>
                </Suspense>
            </div>

            <div className="pointer-events-none fixed inset-x-0 top-[calc(94px+env(safe-area-inset-top))] mx-auto flex max-w-[var(--app-max-width)] justify-end px-[14px]">
                <button type="button" aria-label="내 위치로 이동" onClick={moveToMyLocation} disabled={isLocating} className="pointer-events-auto relative flex size-[42px] cursor-pointer touch-target items-center justify-center rounded-[var(--prot-shared-cornerradius-14,14px)] bg-[var(--prot-color-surface-default)] p-[11px] drop-shadow-[0px_4px_6px_rgba(23,23,23,0.15)] disabled:cursor-default dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                    <ThemeImg className="flex-none" src={`${imagePath}/icon_gps_map.svg`} darkSrc={`${imagePath}/icon_gps_map_dark.svg`} width={20} height={20} alt=""/>
                </button>
            </div>

            <LocationAgreementModal {...agreementModalProps}/>
        </>
    );
}

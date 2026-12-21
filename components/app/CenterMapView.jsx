'use client';

import {useEffect, useState} from "react";
import {usePathname, useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import KakaoMap from "@/components/app/KakaoMap";
import useMapCenterQuery from "@/hooks/useMapCenterQuery";
import centersApi from "@/lib/api/centersApi";

const imagePath = '/images/user-sign-up-flow';

const mapLevel = 5;

const otherCenterCount = 10;

function SelectedCenterMarker({name}) {
    return (
        <div className="relative flex size-[65.054px] items-center justify-center">
            <span className="flex size-[46px] flex-none -rotate-45 items-center justify-center rounded-tl-[23px] rounded-tr-[23px] rounded-br-[23px] border-2 border-[var(--prot-color-surface-default)] bg-[var(--prot-color-brand-primary)] p-[var(--prot-shared-paddingleft-0-8571408987045288,0.857px)] drop-shadow-[0px_8px_10px_rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src={`${imagePath}/icon_marker_selected.svg`} darkSrc={`${imagePath}/icon_marker_selected_dark.svg`} width={16.0018} height={16.0018} alt=""/>
            </span>
            <div className="absolute bottom-[62.53px] left-1/2 w-max -translate-x-1/2 rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[var(--prot-color-text-primary)] py-[var(--prot-shared-paddingtop-4,4px)] px-[var(--prot-shared-paddingleft-10,10px)] drop-shadow-[0px_4px_5px_rgba(18,18,18,0.3)] dark:bg-[var(--prot-dark-surface-selected)] dark:drop-shadow-none">
                <p className="max-w-[180px] truncate font-extrabold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">{name}</p>
                <span className="absolute bottom-[-4.25px] left-1/2 flex size-[8.485px] -translate-x-1/2 items-center justify-center">
                    <span className="size-[6px] flex-none rotate-45 bg-[var(--prot-color-text-primary)] dark:bg-[var(--prot-dark-text-primary)]"/>
                </span>
            </div>
        </div>
    );
}

function OtherCenterMarker({name, onSelect}) {
    return (
        <button type="button" tabIndex={-1} aria-label={name} onClick={onSelect} className="flex size-[50.912px] cursor-pointer items-center justify-center">
            <span className="flex size-[36px] flex-none -rotate-45 items-center justify-center rounded-tl-[18px] rounded-tr-[18px] rounded-br-[18px] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] p-[var(--prot-shared-paddingleft-0-7142905592918396,0.714px)] drop-shadow-[0px_4px_5px_rgba(23,23,23,0.18)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src={`${imagePath}/icon_marker_small.svg`} darkSrc={`${imagePath}/icon_marker_small_dark.svg`} width={12.9966} height={12.9966} alt=""/>
            </span>
        </button>
    );
}

function MyLocationMarker() {
    return (
        <span className="relative flex size-[80px] items-center justify-center rounded-[80px] border border-[var(--prot-color-brand-primary-alpha-20)] dark:border-[var(--prot-dark-border-default)]">
            <span className="flex size-[30px] flex-none items-center justify-center rounded-[22px] border-4 border-[var(--prot-color-surface-default)] bg-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-brand-primary)]">
                <span className="size-[22px] flex-none rounded-[var(--prot-shared-cornerradius-22,22px)] bg-[rgba(255,255,255,0)] shadow-[0px_0px_0px_8px_rgba(245,67,54,0.13),0px_4px_12px_0px_rgba(245,67,54,0.27)] dark:bg-[var(--prot-dark-text-secondary)] dark:shadow-none"/>
            </span>
        </span>
    );
}

export default function CenterMapView({myLocation, myLocationFocusCount, isMyLocationCentered, onCenterSelect}) {
    const router = useRouter();
    const pathname = usePathname();
    const {centerId, centerQuery} = useMapCenterQuery();
    const center = centerQuery.data;
    const hasLocation = center !== undefined && center.latitude !== null && center.longitude !== null;
    const otherCentersParams = hasLocation ? {latitude: center.latitude, longitude: center.longitude, per_page: otherCenterCount + 1} : null;
    const otherCentersQuery = useQuery({
        queryKey: ['centers', otherCentersParams],
        queryFn: () => centersApi.index(otherCentersParams).then(response => response.data),
        enabled: hasLocation,
    });

    const [selectedMarker, setSelectedMarker] = useState(null);
    const isSelectedMarkerCenterLoaded = selectedMarker !== null && center !== undefined && center.id === selectedMarker.centerId && !centerQuery.isPlaceholderData;

    useEffect(() => {
        if (!isSelectedMarkerCenterLoaded) return;

        setSelectedMarker(null);
        if (selectedMarker.myLocationFocusCount === myLocationFocusCount) onCenterSelect();
    }, [isSelectedMarkerCenterLoaded, selectedMarker, myLocationFocusCount, onCenterSelect]);

    const selectCenter = otherCenterId => {
        setSelectedMarker({centerId: otherCenterId, myLocationFocusCount});
        router.replace(`${pathname}?center_id=${otherCenterId}`, {scroll: false});
    };

    if (!centerId || centerQuery.isError || centerQuery.isPending) return null;

    if (!hasLocation && myLocation === null) {
        return <EmptyNotice className="flex size-full items-center justify-center pb-[160px] text-center">지도에 표시할 위치가 없어요</EmptyNotice>;
    }

    const otherCenters = otherCentersQuery.isSuccess
        ? otherCentersQuery.data.data.filter(otherCenter => otherCenter.id !== center.id && otherCenter.latitude !== null && otherCenter.longitude !== null).slice(0, otherCenterCount)
        : [];

    const markers = [
        ...otherCenters.map(otherCenter => ({key: `center-${otherCenter.id}`, latitude: otherCenter.latitude, longitude: otherCenter.longitude, zIndex: 1, isClickable: true, content: <OtherCenterMarker name={otherCenter.name} onSelect={() => selectCenter(otherCenter.id)}/>})),
        ...(hasLocation ? [{key: 'selected', latitude: center.latitude, longitude: center.longitude, zIndex: 2, content: <SelectedCenterMarker name={center.name}/>}] : []),
        ...(myLocation === null ? [] : [{key: 'my-location', latitude: myLocation.latitude, longitude: myLocation.longitude, zIndex: 3, anchor: 'center', isClickThrough: true, content: <MyLocationMarker/>}]),
    ];
    const mapCenter = myLocation !== null && (isMyLocationCentered || !hasLocation) ? myLocation : center;

    return <KakaoMap latitude={mapCenter.latitude} longitude={mapCenter.longitude} level={mapLevel} centerKey={myLocationFocusCount} markers={markers} className="size-full"/>;
}

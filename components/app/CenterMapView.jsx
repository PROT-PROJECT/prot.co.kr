'use client';

import {useEffect, useState} from "react";
import {usePathname, useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import KakaoMap from "@/components/app/KakaoMap";
import useMapCenterQuery from "@/hooks/useMapCenterQuery";
import centersApi from "@/lib/api/centersApi";

// 길찾기 지도. Figma 길찾기(1:3831), 다크(31:21990)의 지도 칸을 카카오 지도(KakaoMap)로 그린다 (사용자 지시 11-25)
// 고른 센터(주소의 center_id, GET /api/centers/{center})의 좌표를 가운데로 두고, 고른 센터 표시와 이름표, 가까운 다른 센터 표시(흰 핀)를 좌표에 놓는다
// 다른 센터는 고른 센터 좌표로 부른 센터 목록(GET /api/centers 의 latitude, longitude, 가까운 순)에서 고른 센터를 뺀 센터다. 좌표가 없는 센터는 놓지 않는다
// 고른 센터에 좌표가 없으면(대표가 위치를 넣지 않은 센터) 지도 대신 안내 한 줄을 둔다. 내 위치를 받은 뒤에는 내 위치로 지도를 그린다
// 내 위치(myLocation)를 받으면 지도 가운데를 내 위치로 옮기고 Figma 의 내 위치 표시(둘레 원 80px, 점 30px)를 놓는다. 표시의 가운데가 내 위치다 (CenterMapArea 의 내 위치로 이동)
//   내 위치 표시는 누를 것이 없어서 누름을 지나가게 두어(KakaoMap isClickThrough) 둘레 원 안의 흰 핀을 가리지 않는다
// 표시 모양은 Figma 그대로다. 핀은 45도 돌린 상자라 상자 칸의 아래 가운데가 핀 끝이고, 그 자리가 센터 좌표다
// 다른 센터 표시를 누르면 그 센터를 고른다. Figma 에 연결이 없지만 지도 앱에서 당연히 기대하는 조작이라 넣었다 (사용자 지시 11-25)
//   주소의 center_id 를 바꾸고(replace) 지도 가운데, 이름표, 아래 카드가 그 센터로 바뀐다. 기록을 쌓지 않아 뒤로가기, 리스트로 보기는 그대로 센터 고르기 목록으로 간다
//   내 위치로 이동 뒤에 골라도 지도 가운데는 고른 센터로 옮긴다 (그 센터를 받으면 onCenterSelect 로 CenterMapArea 가 내 위치 가운데를 끈다. 받기 전에 내 위치로 이동을 다시 누르면 내 위치에 둔다)
//   새 센터와 그 둘레 센터를 받는 동안은 앞 센터와 앞 표시가 그대로 보인다 (QueryProvider 기본값 keepPreviousData)
// 주소를 읽어서(useSearchParams) 쓰는 쪽(CenterMapArea)이 Suspense 로 감싼다

const imagePath = '/images/user-sign-up-flow';

// 지도 확대 단계. 고른 센터 둘레의 가까운 센터가 같이 보이는 동네 크기다 (카카오 지도 level, 작을수록 가깝다)
const mapLevel = 5;

// 다른 센터 표시 수. 고른 센터가 목록에 끼어 있어도 이만큼 놓게 한 개 더 받는다
const otherCenterCount = 10;

// 고른 센터 표시 (Figma 46px 상자를 45도 돌린 핀, 그 위 이름표). 이름표는 Figma 처럼 핀 칸 위쪽 2.5px 에 겹쳐 핀 가운데에 둔다
// 센터명은 API 값이라 이름표 폭을 고정하지 않는다. 이름이 길면 지도 밖으로 나가지 않게 180px 에서 말줄임한다
function SelectedCenterMarker({name}) {
    return (
        <div className="relative flex size-[65.054px] items-center justify-center">
            <span className="flex size-[46px] flex-none -rotate-45 items-center justify-center rounded-tl-[23px] rounded-tr-[23px] rounded-br-[23px] border-2 border-[var(--prot-color-surface-default)] bg-[var(--prot-color-brand-primary)] p-[var(--prot-shared-paddingleft-0-8571408987045288,0.857px)] drop-shadow-[0px_8px_10px_rgba(245,67,54,0.4)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-brand-primary)] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src={`${imagePath}/icon_marker_selected.svg`} darkSrc={`${imagePath}/icon_marker_selected_dark.svg`} width={16.0018} height={16.0018} alt=""/>
            </span>
            {/* Figma 이름표는 왼쪽 여백 10px 에 오른쪽 여백이 1.46px 만 남는 상자다. 오른쪽 글자가 테두리에 붙어 넘쳐 보여서 오른쪽도 10px 로 맞춘다 (사용자 지시 11-25) */}
            <div className="absolute bottom-[62.53px] left-1/2 w-max -translate-x-1/2 rounded-[var(--prot-shared-cornerradius-100,100px)] bg-[var(--prot-color-text-primary)] py-[var(--prot-shared-paddingtop-4,4px)] px-[var(--prot-shared-paddingleft-10,10px)] drop-shadow-[0px_4px_5px_rgba(18,18,18,0.3)] dark:bg-[var(--prot-dark-surface-selected)] dark:drop-shadow-none">
                <p className="max-w-[180px] truncate font-extrabold whitespace-nowrap text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:text-[color:var(--prot-dark-text-secondary)]">{name}</p>
                <span className="absolute bottom-[-4.25px] left-1/2 flex size-[8.485px] -translate-x-1/2 items-center justify-center">
                    <span className="size-[6px] flex-none rotate-45 bg-[var(--prot-color-text-primary)] dark:bg-[var(--prot-dark-text-primary)]"/>
                </span>
            </div>
        </div>
    );
}

// 다른 센터 표시 (Figma 36px 상자를 45도 돌린 흰 핀). 누르면 그 센터를 고른다
// 지도 칸은 화면 읽기 도구에 숨긴 장식이라(CenterMapArea 의 aria-hidden) 탭 키 순서에서 빼고, 키보드로는 센터 고르기 목록에서 고른다
// name: 센터명 (버튼 이름), onSelect: 눌렀을 때
function OtherCenterMarker({name, onSelect}) {
    return (
        <button type="button" tabIndex={-1} aria-label={name} onClick={onSelect} className="flex size-[50.912px] cursor-pointer items-center justify-center">
            <span className="flex size-[36px] flex-none -rotate-45 items-center justify-center rounded-tl-[18px] rounded-tr-[18px] rounded-br-[18px] border border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] p-[var(--prot-shared-paddingleft-0-7142905592918396,0.714px)] drop-shadow-[0px_4px_5px_rgba(23,23,23,0.18)] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none">
                <ThemeImg className="flex-none" src={`${imagePath}/icon_marker_small.svg`} darkSrc={`${imagePath}/icon_marker_small_dark.svg`} width={12.9966} height={12.9966} alt=""/>
            </span>
        </button>
    );
}

// 내 위치 표시 (Figma Icon Button 12 와 그 둘레 원 80px). 길찾기 지도 그림 가운데에 있던 모양이다
function MyLocationMarker() {
    return (
        <span className="relative flex size-[80px] items-center justify-center rounded-[80px] border border-[var(--prot-color-brand-primary-alpha-20)] dark:border-[var(--prot-dark-border-default)]">
            <span className="flex size-[30px] flex-none items-center justify-center rounded-[22px] border-4 border-[var(--prot-color-surface-default)] bg-[var(--prot-color-brand-primary)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-brand-primary)]">
                <span className="size-[22px] flex-none rounded-[var(--prot-shared-cornerradius-22,22px)] bg-[rgba(255,255,255,0)] shadow-[0px_0px_0px_8px_rgba(245,67,54,0.13),0px_4px_12px_0px_rgba(245,67,54,0.27)] dark:bg-[var(--prot-dark-text-secondary)] dark:shadow-none"/>
            </span>
        </span>
    );
}

// myLocation: 내 위치 {latitude, longitude} (받기 전 null), myLocationFocusCount: 내 위치로 이동으로 위치를 받은 횟수 (바뀔 때마다 지도 가운데를 내 위치로 옮긴다)
// isMyLocationCentered: 지도 가운데를 내 위치에 두는지 (내 위치로 이동 뒤 켜지고 다른 센터를 고르면 꺼진다)
// onCenterSelect: 다른 센터 표시로 고른 센터를 받았을 때 (누른 순간이 아니라 그 센터를 받은 뒤에 부른다)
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

    // 다른 센터 표시로 고른 센터 {centerId, myLocationFocusCount(고를 때의 내 위치로 이동 횟수)}. 그 센터를 받으면 비우고 지도 가운데를 그 센터로 옮기게 한다(onCenterSelect)
    //   받기 전에 옮기면 아직 보이는 앞 센터로 한 번 갔다가 다시 옮겨진다
    //   받기 전에 내 위치로 이동을 눌렀으면 마지막에 누른 내 위치를 가운데로 두고 옮기지 않는다
    const [selectedMarker, setSelectedMarker] = useState(null);
    const isSelectedMarkerCenterLoaded = selectedMarker !== null && center !== undefined && center.id === selectedMarker.centerId && !centerQuery.isPlaceholderData;

    useEffect(() => {
        if (!isSelectedMarkerCenterLoaded) return;

        setSelectedMarker(null);
        if (selectedMarker.myLocationFocusCount === myLocationFocusCount) onCenterSelect();
    }, [isSelectedMarkerCenterLoaded, selectedMarker, myLocationFocusCount, onCenterSelect]);

    // 다른 센터 표시를 눌렀을 때. 고른 센터를 주소에서 바꾼다 (기록을 쌓지 않는다)
    const selectCenter = otherCenterId => {
        setSelectedMarker({centerId: otherCenterId, myLocationFocusCount});
        router.replace(`${pathname}?center_id=${otherCenterId}`, {scroll: false});
    };

    // 고른 센터가 없으면 길찾기 카드(CenterMapCard)가 센터 고르기 화면으로 보낸다
    // 불러오지 못하면(없는 센터 404 등) axios 가 오류 화면으로 보내고 여기서는 그리지 않는다. 받는 동안은 지도 칸 바탕만 둔다
    if (!centerId || centerQuery.isError || centerQuery.isPending) return null;

    if (!hasLocation && myLocation === null) {
        return <EmptyNotice className="flex size-full items-center justify-center pb-[160px] text-center">지도에 표시할 위치가 없어요</EmptyNotice>;
    }

    // 다른 센터 표시는 목록을 받은 뒤에만 놓는다. 받는 동안은 고른 센터만 놓고, 받지 못하면 axios 가 오류 화면으로 보낸다
    const otherCenters = otherCentersQuery.isSuccess
        ? otherCentersQuery.data.data.filter(otherCenter => otherCenter.id !== center.id && otherCenter.latitude !== null && otherCenter.longitude !== null).slice(0, otherCenterCount)
        : [];

    const markers = [
        ...otherCenters.map(otherCenter => ({key: `center-${otherCenter.id}`, latitude: otherCenter.latitude, longitude: otherCenter.longitude, zIndex: 1, isClickable: true, content: <OtherCenterMarker name={otherCenter.name} onSelect={() => selectCenter(otherCenter.id)}/>})),
        ...(hasLocation ? [{key: 'selected', latitude: center.latitude, longitude: center.longitude, zIndex: 2, content: <SelectedCenterMarker name={center.name}/>}] : []),
        ...(myLocation === null ? [] : [{key: 'my-location', latitude: myLocation.latitude, longitude: myLocation.longitude, zIndex: 3, anchor: 'center', isClickThrough: true, content: <MyLocationMarker/>}]),
    ];
    // 내 위치로 이동 뒤(다른 센터를 고르기 전)에는 내 위치가, 아니면 고른 센터가 지도 가운데다. 고른 센터에 좌표가 없으면 받아둔 내 위치가 가운데다
    const mapCenter = myLocation !== null && (isMyLocationCentered || !hasLocation) ? myLocation : center;

    return <KakaoMap latitude={mapCenter.latitude} longitude={mapCenter.longitude} level={mapLevel} centerKey={myLocationFocusCount} markers={markers} className="size-full"/>;
}

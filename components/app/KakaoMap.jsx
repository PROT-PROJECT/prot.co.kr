'use client';

import {useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import EmptyNotice from "@/components/app/EmptyNotice";
import useKakaoMapSdk from "@/hooks/useKakaoMapSdk";

/*
 * 카카오 지도. 길찾기 화면의 지도(CenterMapView)와 헬스장 카드를 펼친 지도(GymCard)가 같이 쓴다
 * SDK(useKakaoMapSdk)를 불러오는 동안은 지도 칸 바탕만 두고, 불러오지 못하면 지도 칸에 안내 한 줄을 둔다
 * 표시(markers)는 카카오 CustomOverlay 의 칸에 React 로 그린다(createPortal). 그래서 Figma 표시 모양(Tailwind, 다크 모드)을 그대로 쓴다. 칸의 아래 가운데가 좌표에 놓인다
 *   카카오는 xAnchor, yAnchor 자리를 칸을 지도에 붙일 때의 크기로 한 번만 잰다. 칸은 React 가 그 뒤에 채워서 그때 크기가 0 이라 표시가 좌표에서 오른쪽 아래로 밀린다
 *   그래서 기준점은 칸의 왼쪽 위(0, 0)로 두고, 칸이 자기 크기만큼 왼쪽 위로 옮겨가게(translate -50% -100%) 해서 아래 가운데가 좌표에 오게 한다
 *   내 위치처럼 둥근 표시는 anchor 'center' 로 칸의 가운데가 좌표에 오게 한다 (translate -50% -50%)
 *   카카오는 칸을 자기 div 로 한 번 더 감싼다. 칸을 position absolute 로 두어 감싼 div 를 0x0 으로 만든다
 *   그러지 않으면 translate 로 옮기기 전 자리(좌표 오른쪽 아래)에 표시 크기만한 투명한 div 가 남아, 그 아래 표시를 누르거나 지도를 끄는 것을 막는다
 * 카카오 지도는 다크 지도가 없어 다크 모드에서도 밝은 지도다. 표시는 다크 시안 모양으로 그린다
 * 지도 칸 크기가 바뀌면(화면 폭, 회전) 지도를 다시 맞추고 가운데를 지킨다
 * 카카오는 지도 안 층(타일, 표시, 로고)에 z-index 를 준다. 지도 칸을 따로 쌓임 맥락(isolate)으로 묶어 화면 아래 고정 버튼 띠 같은 다른 요소 위로 나오지 않게 한다
 *
 * latitude, longitude: 지도 가운데 좌표. API 의 decimal 글자("37.4979000")도 받아 숫자로 바꿔 쓴다, level: 카카오 지도 확대 단계 (작을수록 가깝다)
 * isInteractive: 끌어서 옮기고 확대, 축소할 수 있는지
 *   false 면 지도 칸이 터치, 마우스를 받지 않는다(pointer-events-none). 카카오는 끌 수 없는 지도에도 touch-action:none 을 주고 터치 이동을 막아서, 그대로 두면 카드 안 지도 위에서 목록을 스크롤할 수 없다
 * centerKey: 바뀌면 지도 가운데를 latitude, longitude 로 다시 옮긴다. 가운데 좌표가 그대로여도 (사람이 지도를 끌어 옮긴 뒤 내 위치로 이동을 다시 누른 경우) 옮기려고 둔다
 * markers: 지도에 놓을 표시 [{key, latitude, longitude, zIndex, content, anchor, isClickable, isClickThrough}]. content 는 표시 모양(JSX), anchor 는 좌표에 놓을 칸의 자리 (bottom: 아래 가운데, center: 가운데. 기본 bottom)
 *   isClickable: 표시 안의 버튼을 누를 수 있게 하는지. 카카오 CustomOverlay 의 clickable 로, 표시를 누를 때 지도가 그 누름을 끌기로 받아 버튼이 눌리지 않는 것을 막는다
 *   isClickThrough: 누름이 표시를 지나 아래로 가게 하는지(pointer-events none). 큰 표시(내 위치 둘레 원 80px)가 그 아래 누를 수 있는 표시를 가리지 않게 준다
 *     기본(false)은 표시가 누름을 받는다. 고른 센터 표시처럼 위에 그린 표시를 누를 때 가려진 아래 표시가 눌리지 않는다
 * className: 지도 칸의 크기, 자리, 바탕
 */
// 카카오 좌표. 위도, 경도가 API 의 decimal 글자여도 숫자로 바꾼다
const toLatLng = (kakaoMaps, latitude, longitude) => new kakaoMaps.LatLng(Number(latitude), Number(longitude));

export default function KakaoMap({latitude, longitude, level, centerKey = 0, isInteractive = true, markers = [], className = ''}) {
    const containerRef = useRef(null);
    const {kakaoMaps, isError} = useKakaoMapSdk();
    const [map, setMap] = useState(null);
    // 표시 key 마다 CustomOverlay 칸 요소. 표시 모양은 이 칸에 그린다
    const [overlayElements, setOverlayElements] = useState({});
    // 표시 자리가 바뀔 때만 칸을 다시 만든다 (표시 모양만 바뀌면 칸은 그대로 두고 다시 그린다)
    const markerPositionsKey = markers.map(marker => `${marker.key}:${marker.latitude},${marker.longitude},${marker.zIndex},${marker.anchor},${marker.isClickable},${marker.isClickThrough}`).join('|');

    // 지도는 SDK 를 불러온 뒤 한 번 만든다. 가운데, 표시는 아래에서 바꾼다
    useEffect(() => {
        if (!kakaoMaps) return;

        setMap(new kakaoMaps.Map(containerRef.current, {
            center: toLatLng(kakaoMaps, latitude, longitude),
            level,
            draggable: isInteractive,
            scrollwheel: isInteractive,
            disableDoubleClickZoom: !isInteractive,
        }));
    // 처음 만들 때의 값만 쓴다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [kakaoMaps]);

    useEffect(() => {
        if (!map) return;

        const center = toLatLng(kakaoMaps, latitude, longitude);
        map.setCenter(center);

        const resizeObserver = new ResizeObserver(() => {
            map.relayout();
            map.setCenter(center);
        });
        resizeObserver.observe(containerRef.current);

        return () => resizeObserver.disconnect();
    }, [kakaoMaps, map, latitude, longitude, centerKey]);

    useEffect(() => {
        if (!map) return;

        const overlays = markers.map(marker => {
            const element = document.createElement('div');
            element.style.position = 'absolute';
            element.style.transform = marker.anchor === 'center' ? 'translate(-50%, -50%)' : 'translate(-50%, -100%)';
            if (marker.isClickThrough === true) element.style.pointerEvents = 'none';
            const overlay = new kakaoMaps.CustomOverlay({
                position: toLatLng(kakaoMaps, marker.latitude, marker.longitude),
                content: element,
                xAnchor: 0,
                yAnchor: 0,
                zIndex: marker.zIndex,
                clickable: marker.isClickable === true,
            });
            overlay.setMap(map);
            return {key: marker.key, element, overlay};
        });
        setOverlayElements(Object.fromEntries(overlays.map(created => [created.key, created.element])));

        return () => overlays.forEach(created => created.overlay.setMap(null));
    // 표시 자리(markerPositionsKey)가 바뀔 때만 다시 만든다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [kakaoMaps, map, markerPositionsKey]);

    if (isError) {
        return <EmptyNotice className={`flex items-center justify-center text-center ${className}`}>지도를 불러오지 못했어요</EmptyNotice>;
    }

    return (
        <div ref={containerRef} className={`isolate ${isInteractive ? '' : 'pointer-events-none'} ${className}`}>
            {markers.map(marker => overlayElements[marker.key] && createPortal(marker.content, overlayElements[marker.key], marker.key))}
        </div>
    );
}

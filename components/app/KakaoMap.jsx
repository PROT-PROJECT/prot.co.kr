'use client';

import {useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import EmptyNotice from "@/components/app/EmptyNotice";
import useKakaoMapSdk from "@/hooks/useKakaoMapSdk";

const toLatLng = (kakaoMaps, latitude, longitude) => new kakaoMaps.LatLng(Number(latitude), Number(longitude));

export default function KakaoMap({latitude, longitude, level, centerKey = 0, isInteractive = true, markers = [], className = ''}) {
    const containerRef = useRef(null);
    const {kakaoMaps, isError} = useKakaoMapSdk();
    const [map, setMap] = useState(null);
    const [overlayElements, setOverlayElements] = useState({});
    const markerPositionsKey = markers.map(marker => `${marker.key}:${marker.latitude},${marker.longitude},${marker.zIndex},${marker.anchor},${marker.isClickable},${marker.isClickThrough}`).join('|');

    useEffect(() => {
        if (!kakaoMaps) return;

        setMap(new kakaoMaps.Map(containerRef.current, {
            center: toLatLng(kakaoMaps, latitude, longitude),
            level,
            draggable: isInteractive,
            scrollwheel: isInteractive,
            disableDoubleClickZoom: !isInteractive,
        }));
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

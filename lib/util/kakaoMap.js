import {Capacitor} from "@capacitor/core";
import {KAKAO_MAP_LINK_URL, KAKAO_MAP_SDK_URL} from "@/lib/util/constants";

let kakaoMapsPromise = null;

const kakaoMapLoadTimeoutMs = 15000;

export const loadKakaoMaps = () => {
    if (kakaoMapsPromise) return kakaoMapsPromise;

    kakaoMapsPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `${KAKAO_MAP_SDK_URL}?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_KEY}&autoload=false&libraries=services`;
        script.async = true;
        script.addEventListener('load', () => {
            if (!window.kakao || !window.kakao.maps) {
                reject(new Error('카카오 지도 SDK 를 쓸 수 없습니다. NEXT_PUBLIC_KAKAO_MAP_KEY(JavaScript 키)와 카카오 개발자 콘솔의 JS SDK 도메인 등록을 확인하세요.'));
                return;
            }
            const timeoutId = window.setTimeout(() => reject(new Error('카카오 지도 SDK 본체를 시간 안에 받지 못했습니다.')), kakaoMapLoadTimeoutMs);
            window.kakao.maps.load(() => {
                window.clearTimeout(timeoutId);
                resolve(window.kakao.maps);
            });
        });
        script.addEventListener('error', () => reject(new Error('카카오 지도 SDK 를 받지 못했습니다. NEXT_PUBLIC_KAKAO_MAP_KEY(JavaScript 키)와 카카오 개발자 콘솔의 JS SDK 도메인 등록을 확인하세요.')));
        document.head.appendChild(script);
    }).catch(error => {
        kakaoMapsPromise = null;
        throw error;
    });

    return kakaoMapsPromise;
};

export const geocodeAddress = async (address) => {
    const kakaoMaps = await loadKakaoMaps();

    return new Promise((resolve, reject) => {
        new kakaoMaps.services.Geocoder().addressSearch(address, (result, status) => {
            if (status === kakaoMaps.services.Status.OK) {
                resolve({latitude: Number(result[0].y), longitude: Number(result[0].x)});
                return;
            }
            if (status === kakaoMaps.services.Status.ZERO_RESULT) {
                resolve(null);
                return;
            }
            reject(new Error(`카카오 주소 검색에 실패했습니다. (${address})`));
        });
    });
};

export const findCenterLocation = async (address) => {
    try {
        const location = await geocodeAddress(address);
        return location === null ? {latitude: null, longitude: null} : location;
    } catch (error) {
        console.error(error);
        return {latitude: null, longitude: null};
    }
};

const toKakaoMapLinkText = (text) => encodeURIComponent(text.replace(/[,/]/g, ' '));

const directionsOriginName = '내 위치';

export const getKakaoMapDirectionsUrl = ({name, location, address, origin = null}) => {
    if (location === null) return `${KAKAO_MAP_LINK_URL}/search/${toKakaoMapLinkText(address)}`;

    const destination = `${toKakaoMapLinkText(name)},${location.latitude},${location.longitude}`;
    if (origin === null) return `${KAKAO_MAP_LINK_URL}/to/${destination}`;

    return `${KAKAO_MAP_LINK_URL}/from/${toKakaoMapLinkText(directionsOriginName)},${origin.latitude},${origin.longitude}/to/${destination}`;
};

export const openKakaoMapLink = (event) => {
    if (!Capacitor.isNativePlatform()) return;

    event.preventDefault();
    window.location.href = event.currentTarget.href;
};

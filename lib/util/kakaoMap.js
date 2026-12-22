import {Capacitor} from "@capacitor/core";
import {KAKAO_MAP_LINK_URL, KAKAO_MAP_SDK_URL} from "@/lib/util/constants";

// 카카오 지도 SDK 를 불러오는 Promise. 한 번 불러오면 화면을 옮겨도 다시 넣지 않는다. 실패하면 비워서 다음에 다시 불러온다
let kakaoMapsPromise = null;

// 지도 본체 스크립트를 기다리는 최대 시간(ms)
const kakaoMapLoadTimeoutMs = 15000;

/*
 * 카카오 지도 Web(JavaScript) SDK 를 불러와 kakao.maps 를 준다 (브라우저에서만 부른다). 지도(useKakaoMapSdk, KakaoMap)와 주소로 좌표 찾기(geocodeAddress)가 같이 쓴다
 * 주소로 좌표를 찾는 Geocoder 가 services 라이브러리에 있어서 libraries=services 를 같이 불러온다
 * 키는 카카오 개발자 콘솔 앱의 JavaScript 키다 (REST API 키가 아니다). 그 앱의 [플랫폼 키] > JavaScript 키의 JS SDK 도메인에 이 사이트 도메인(로컬은 http://prot.localhost:3000)을 등록하고 카카오맵 사용 설정을 켜야 불러와진다
 * NEXT_PUBLIC_KAKAO_MAP_KEY 는 고객 카카오 개발자 앱(프로티, 앱 ID 1674973)의 JavaScript 키다 (12-02 sample 카카오 앱 키에서 교체)
 *   그 앱의 JS SDK 도메인에 https://app.prot.co.kr, https://app.dev.prot.co.kr, http://prot.localhost:3000 을 등록했고 카카오맵 사용 설정을 켰다 (일간 무료 쿼터를 받는 앱이다)
 *   화면을 띄우는 주소가 늘면 그 앱의 JS SDK 도메인에 더한다. 키는 빌드할 때 화면 코드에 들어가서 서버 .env.local 을 바꾸면 다시 배포해야 한다
 */
export const loadKakaoMaps = () => {
    if (kakaoMapsPromise) return kakaoMapsPromise;

    kakaoMapsPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `${KAKAO_MAP_SDK_URL}?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_KEY}&autoload=false&libraries=services`;
        script.async = true;
        script.addEventListener('load', () => {
            // 키가 틀렸거나 도메인이 등록되지 않았으면 스크립트를 받아도 kakao.maps 가 없다
            if (!window.kakao || !window.kakao.maps) {
                reject(new Error('카카오 지도 SDK 를 쓸 수 없습니다. NEXT_PUBLIC_KAKAO_MAP_KEY(JavaScript 키)와 카카오 개발자 콘솔의 JS SDK 도메인 등록을 확인하세요.'));
                return;
            }
            // 로더는 지도 본체 스크립트를 따로 받는데, 본체를 받지 못하면 load 콜백이 끝내 오지 않는다. 정한 시간 안에 오지 않으면 실패로 본다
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

/*
 * 주소로 좌표를 찾는다 (카카오 services 라이브러리의 Geocoder.addressSearch). {latitude, longitude} 숫자, 찾은 주소가 없으면 null 이다
 * 결과가 여러 개면 첫 결과를 쓴다. 결과의 y 가 위도, x 가 경도다 (카카오 예제 addr2coord)
 * 카카오가 요청에 실패하면(Status.ERROR) 실패로 끝낸다. 이때 SDK 는 콜백 첫 인자에 상태를 넣고 둘째 인자를 비워서 둘째 인자로만 성공을 가린다
 */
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

/*
 * 센터를 저장할 때 보낼 주소 좌표 (대표 가입, 설정 헬스장 정보). {latitude, longitude} 이고 찾지 못하면 둘 다 null 이다
 * 좌표는 회원앱 지도와 거리, 가까운 순 정렬에만 쓰는 값이라, 주소로 찾지 못했거나(직접 고쳐 쓴 주소) 카카오가 실패해도 센터 저장은 막지 않는다
 *   카카오 실패는 콘솔에 남긴다. 찾지 못한 것은 저장한 뒤 화면이 대표에게 알린다 (latitude 가 null)
 */
export const findCenterLocation = async (address) => {
    try {
        const location = await geocodeAddress(address);
        return location === null ? {latitude: null, longitude: null} : location;
    } catch (error) {
        console.error(error);
        return {latitude: null, longitude: null};
    }
};

// 카카오 지도 URL 에 넣는 글자. 카카오가 길찾기 도착지를 쉼표로 나누고, 인코딩한 / (%2F)가 있으면 404 페이지로 보내서(11-25 확인) 두 글자는 빈칸으로 바꾼다
const toKakaoMapLinkText = (text) => encodeURIComponent(text.replace(/[,/]/g, ' '));

// 길찾기 출발지 이름. 카카오맵 길찾기의 출발지 칸에 이 이름이 보인다
const directionsOriginName = '내 위치';

/*
 * 센터까지 가는 카카오맵 길찾기 주소 (카카오 지도 URL 의 길찾기 바로가기). 도착지가 센터다
 * origin: 출발지로 넣을 기기 위치 {latitude, longitude} 또는 null (사용자 지시 11-25)
 *   있으면 link/from/내 위치,위도,경도/to/이름,위도,경도 로 내 위치에서 출발하고, 없으면 link/to/이름,위도,경도 로 출발지를 카카오맵에 맡긴다
 * 좌표가 없는 센터(location 이 null, 대표가 위치를 넣지 않은 센터)는 길찾기를 만들 수 없어 주소 검색 결과(link/search/주소)를 연다
 */
export const getKakaoMapDirectionsUrl = ({name, location, address, origin = null}) => {
    if (location === null) return `${KAKAO_MAP_LINK_URL}/search/${toKakaoMapLinkText(address)}`;

    const destination = `${toKakaoMapLinkText(name)},${location.latitude},${location.longitude}`;
    if (origin === null) return `${KAKAO_MAP_LINK_URL}/to/${destination}`;

    return `${KAKAO_MAP_LINK_URL}/from/${toKakaoMapLinkText(directionsOriginName)},${origin.latitude},${origin.longitude}/to/${destination}`;
};

/*
 * 카카오맵 링크(target="_blank")를 누를 때. 브라우저는 링크대로 새 창으로 열고, 앱(Capacitor 웹뷰)은 새 창 대신 지금 웹뷰를 카카오맵으로 옮긴다 (사용자 지시 11-25)
 * 막을지는 누른 순간에 바로 정해야 해서(preventDefault) 다른 곳처럼 @capacitor/core 를 동적 import 하지 않고 위에서 불러온다
 * 앱 웹뷰가 카카오맵 주소를 열려면 네이티브 앱 프로젝트의 capacitor.config server.allowNavigation 에 "map.kakao.com", "*.map.kakao.com" 이 있어야 한다
 *   휴대폰은 map.kakao.com 에서 앱 연결 페이지(applink.map.kakao.com)로, [설치없이 지도보기] 를 누르면 모바일웹 지도(m.map.kakao.com)로 간다 (11-25 안드로이드 에뮬레이터 확인)
 *   없으면 Capacitor 가 웹뷰 밖(외부 브라우저)으로 연다 (Capacitor 설정 문서 'By default, all external URLs are opened in the external browser', 에뮬레이터에서도 Chrome 이 열렸다)
 */
export const openKakaoMapLink = (event) => {
    if (!Capacitor.isNativePlatform()) return;

    event.preventDefault();
    window.location.href = event.currentTarget.href;
};

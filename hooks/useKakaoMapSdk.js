import {useEffect, useState} from "react";
import {loadKakaoMaps} from "@/lib/util/kakaoMap";

// 카카오 지도 SDK 를 불러온다 (loadKakaoMaps. 키와 도메인 등록은 그 함수 주석에 있다)
// kakaoMaps: 불러온 kakao.maps (불러오기 전과 실패하면 null), isError: 불러오지 못했는지
// 불러오지 못한 이유는 콘솔에 남기고, 지도 자리에는 지도를 그리는 쪽(KakaoMap)이 안내 한 줄을 둔다
export default function useKakaoMapSdk() {
    const [sdkState, setSdkState] = useState({kakaoMaps: null, isError: false});

    useEffect(() => {
        let isCancelled = false;

        loadKakaoMaps().then(
            kakaoMaps => {
                if (!isCancelled) setSdkState({kakaoMaps, isError: false});
            },
            error => {
                console.error(error);
                if (!isCancelled) setSdkState({kakaoMaps: null, isError: true});
            },
        );

        return () => {
            isCancelled = true;
        };
    }, []);

    return sdkState;
}

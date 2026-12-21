import {useEffect, useState} from "react";
import {loadKakaoMaps} from "@/lib/util/kakaoMap";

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

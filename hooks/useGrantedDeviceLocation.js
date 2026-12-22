import {useEffect, useState} from "react";
import useLocationAgreement from "@/hooks/useLocationAgreement";
import {getGrantedDeviceLocation} from "@/lib/util/deviceLocation";

// 위치 권한을 이미 받았을 때만 기기 위치 {latitude, longitude} 를 받아준다. 권한을 받지 않았거나 받기 전이면 null (getGrantedDeviceLocation)
// 위치기반서비스 이용약관에 동의하지 않은 계정이면 권한이 있어도 받지 않고 null 이다. 동의는 내 주변보기, 내 위치로 이동을 누를 때 받는다 (useDeviceLocationRequest)
// 거리처럼 없어도 되는 값에 쓴다. 권한 창을 띄우지 않으므로 화면을 열 때 불러도 된다
// isEnabled: false 면 받지 않는다 (시트를 열 때만 받을 때 등)
export default function useGrantedDeviceLocation(isEnabled = true) {
    const [location, setLocation] = useState(null);
    const {isLocationAgreed} = useLocationAgreement();
    const canLocate = isEnabled && isLocationAgreed;

    useEffect(() => {
        if (!canLocate) return;

        let isCancelled = false;
        getGrantedDeviceLocation().then(grantedLocation => {
            if (!isCancelled && grantedLocation !== null) setLocation(grantedLocation);
        });

        return () => {
            isCancelled = true;
        };
    }, [canLocate]);

    return location;
}

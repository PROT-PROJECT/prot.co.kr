import {useEffect, useState} from "react";
import useLocationAgreement from "@/hooks/useLocationAgreement";
import {getGrantedDeviceLocation} from "@/lib/util/deviceLocation";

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

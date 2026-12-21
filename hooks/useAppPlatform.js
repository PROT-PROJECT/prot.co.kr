import {useEffect, useState} from "react";

export default function useAppPlatform() {
    const [platform, setPlatform] = useState(null);

    useEffect(() => {
        import("@capacitor/core").then(({Capacitor}) => setPlatform(Capacitor.getPlatform()));
    }, []);

    return platform;
}

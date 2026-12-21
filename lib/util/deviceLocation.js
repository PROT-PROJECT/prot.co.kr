const locationTimeoutMs = 10000;

const locationMaxAgeMs = 60000;

const positionOptions = {enableHighAccuracy: false, timeout: locationTimeoutMs, maximumAge: locationMaxAgeMs};

const toLocation = (position) => ({latitude: position.coords.latitude, longitude: position.coords.longitude});

const loadGeolocationPlugin = async () => {
    const {Capacitor} = await import("@capacitor/core");
    if (Capacitor.isNativePlatform() && !Capacitor.isPluginAvailable('Geolocation')) return null;

    const {Geolocation} = await import("@capacitor/geolocation");
    return {geolocation: Geolocation};
};

export const getDeviceLocation = async () => {
    const plugin = await loadGeolocationPlugin();
    if (plugin !== null) return toLocation(await plugin.geolocation.getCurrentPosition(positionOptions));

    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(position => resolve(toLocation(position)), reject, positionOptions);
    });
};

export const getGrantedDeviceLocation = async () => {
    try {
        const plugin = await loadGeolocationPlugin();
        if (plugin === null) return null;

        const permission = await plugin.geolocation.checkPermissions();
        if (permission.location !== 'granted' && permission.coarseLocation !== 'granted') return null;

        return toLocation(await plugin.geolocation.getCurrentPosition(positionOptions));
    } catch (error) {
        console.error(error);
        return null;
    }
};

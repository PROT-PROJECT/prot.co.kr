import {DeviceOs} from "@/enums/types";
import {APP_INSTALL_CENTER_PARAM, APP_INSTALL_PATH, USER_APP_STORE_URLS} from "@/lib/util/constants";

const centerIdPattern = /^[1-9]\d{0,8}$/;

const storeUrlsByDeviceOs = {
    [DeviceOs.ANDROID]: USER_APP_STORE_URLS.android,
    [DeviceOs.IOS]: USER_APP_STORE_URLS.ios,
};

export const getAppInstallUrl = (origin, centerId) => `${origin}${APP_INSTALL_PATH}?${new URLSearchParams({[APP_INSTALL_CENTER_PARAM]: centerId})}`;

export const getInstallCenterId = value => (typeof value === 'string' && centerIdPattern.test(value) ? Number(value) : null);

export const getUserAppStoreUrl = (deviceOs, centerId) => {
    if (deviceOs !== DeviceOs.ANDROID || centerId === null) return storeUrlsByDeviceOs[deviceOs];

    const referrer = new URLSearchParams({utm_source: 'prot', utm_medium: 'install_link', utm_campaign: `center_${centerId}`});
    return `${storeUrlsByDeviceOs[DeviceOs.ANDROID]}&${new URLSearchParams({referrer: referrer.toString()})}`;
};

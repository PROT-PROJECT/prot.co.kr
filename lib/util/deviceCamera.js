import {Capacitor} from "@capacitor/core";
import {loadNativePlugin} from "@/lib/util/nativePlugin";

export const CAMERA_PHOTO_RESULT = {
    taken: 'taken',
    cancelled: 'cancelled',
    permissionDenied: 'permission_denied',
};

const CANCELLED_ERROR_MESSAGE = 'User cancelled photos app';
const PERMISSION_DENIED_ERROR_MESSAGE = 'User denied access to camera';

export const isCameraPluginAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Camera');

const toPhotoFile = (base64String, format) => {
    const bytes = Uint8Array.from(atob(base64String), character => character.charCodeAt(0));
    return new File([bytes], `camera-${Date.now()}.${format}`, {type: `image/${format}`});
};

export const takeCameraPhoto = async () => {
    const {plugin: camera} = await loadNativePlugin('Camera', () => import("@capacitor/camera"));
    const {CameraResultType, CameraSource} = await import("@capacitor/camera");

    try {
        const photo = await camera.getPhoto({
            source: CameraSource.Camera,
            resultType: CameraResultType.Base64,
            quality: 80,
            width: 1920,
            height: 1920,
            correctOrientation: true,
            saveToGallery: false,
        });

        return {status: CAMERA_PHOTO_RESULT.taken, file: toPhotoFile(photo.base64String, photo.format)};
    } catch (error) {
        if (error.message === CANCELLED_ERROR_MESSAGE) return {status: CAMERA_PHOTO_RESULT.cancelled};
        if (error.message === PERMISSION_DENIED_ERROR_MESSAGE) return {status: CAMERA_PHOTO_RESULT.permissionDenied};
        throw error;
    }
};

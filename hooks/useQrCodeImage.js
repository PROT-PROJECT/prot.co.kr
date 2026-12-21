'use client';

import {useEffect, useState} from "react";
import QRCode from "qrcode";

const qrImageSize = 1024;

export default function useQrCodeImage(key, getUrl) {
    const [qrImage, setQrImage] = useState(null);

    useEffect(() => {
        if (key === null) return;

        let isCanceled = false;
        const url = getUrl(window.location.origin);
        QRCode.toDataURL(url, {width: qrImageSize, margin: 2}).then(imageUrl => {
            if (!isCanceled) setQrImage({key, url, imageUrl});
        });

        return () => {
            isCanceled = true;
        };
    }, [key]);

    return qrImage !== null && qrImage.key === key ? qrImage : null;
}

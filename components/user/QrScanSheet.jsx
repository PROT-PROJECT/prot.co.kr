'use client';

import {useEffect, useId, useRef, useState} from "react";
import jsQR from "jsqr";
import BottomSheet from "@/components/app/BottomSheet";
import SheetHandle from "@/components/app/SheetHandle";
import {getCheckInCodeFromQr} from "@/lib/util/utils";

const scanIntervalMs = 200;

const cameraMessages = {
    web: {
        denied: '카메라 권한이 없어 QR 코드를 찍을 수 없어요. 브라우저 설정에서 카메라를 허용해주세요.',
        unavailable: '이 브라우저에서는 카메라를 쓸 수 없어요. 휴대폰 카메라 앱으로 QR 코드를 찍어주세요.',
    },
    app: {
        denied: '카메라 권한이 없어 QR 코드를 찍을 수 없어요. 휴대폰 설정에서 PROT 앱의 카메라를 허용해주세요.',
        unavailable: '카메라를 쓸 수 없어요. 앱을 최신 버전으로 업데이트한 뒤 다시 시도해주세요.',
    },
};

const guideMessage = '헬스장에 붙어있는 체크인 QR 코드를 네모 안에 비춰주세요';

const notCheckInQrMessage = '체크인 QR 코드가 아니에요. 헬스장의 체크인 QR 코드를 비춰주세요';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const getCameraErrorMessage = (error, messages) => (error.name === 'NotAllowedError' ? messages.denied : messages.unavailable);

export default function QrScanSheet({isOpen, onClose, onScan, isApp}) {
    const titleId = useId();

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="overflow-y-auto overscroll-contain rounded-tl-[24px] rounded-tr-[24px] bg-[var(--prot-color-supporting-fcfcfc)] px-[20px] pt-[43.19px] pb-[calc(24px+env(safe-area-inset-bottom))] drop-shadow-[0px_-8px_15px_rgba(23,23,23,0.15)] dark:bg-[var(--prot-dark-background-main)] dark:drop-shadow-none"
        >
            <SheetHandle onClose={onClose} className="top-[0.19px]"/>
            <h2 id={titleId} className={`font-extrabold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>QR 체크인</h2>
            {isOpen && <QrCamera onScan={onScan} messages={isApp ? cameraMessages.app : cameraMessages.web}/>}
        </BottomSheet>
    );
}

function QrCamera({onScan, messages}) {
    const videoRef = useRef(null);
    const onScanRef = useRef(onScan);
    onScanRef.current = onScan;
    const [cameraError, setCameraError] = useState(null);
    const [isNotCheckInQr, setIsNotCheckInQr] = useState(false);

    useEffect(() => {
        let stream = null;
        let timer = null;
        let isStopped = false;
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d', {willReadFrequently: true});

        const scan = () => {
            const video = videoRef.current;
            if (isStopped || video === null) return;

            if (video.readyState === video.HAVE_ENOUGH_DATA) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                const qr = jsQR(imageData.data, imageData.width, imageData.height, {inversionAttempts: 'dontInvert'});

                if (qr !== null) {
                    const checkInCode = getCheckInCodeFromQr(qr.data);
                    if (checkInCode !== null) {
                        isStopped = true;
                        onScanRef.current(checkInCode);
                        return;
                    }
                    setIsNotCheckInQr(true);
                }
            }

            timer = setTimeout(scan, scanIntervalMs);
        };

        const start = async () => {
            if (!navigator.mediaDevices?.getUserMedia) {
                setCameraError(messages.unavailable);
                return;
            }

            try {
                stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}, audio: false});
            } catch (error) {
                console.error('카메라를 켜지 못했습니다.', error);
                setCameraError(getCameraErrorMessage(error, messages));
                return;
            }

            if (isStopped) {
                stream.getTracks().forEach(track => track.stop());
                return;
            }

            videoRef.current.srcObject = stream;
            await videoRef.current.play();
            scan();
        };

        start().catch(error => {
            console.error('카메라 화면을 재생하지 못했습니다.', error);
            if (!isStopped) setCameraError(messages.unavailable);
        });

        return () => {
            isStopped = true;
            clearTimeout(timer);
            if (stream) stream.getTracks().forEach(track => track.stop());
        };
    }, []);

    if (cameraError !== null) {
        return <p role="alert" className={`mt-[16px] font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>{cameraError}</p>;
    }

    return (
        <>
            <p aria-live="polite" className={`mt-[4px] font-normal break-keep ${bodySmallClassName} ${isNotCheckInQr ? 'text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-brand-primary)]' : secondaryTextClassName}`}>
                {isNotCheckInQr ? notCheckInQrMessage : guideMessage}
            </p>
            <div className="relative mt-[16px] aspect-square w-full overflow-hidden rounded-[var(--prot-shared-cornerradius-18,18px)] bg-black">
                <video ref={videoRef} muted playsInline className="size-full object-cover"/>
                <span aria-hidden="true" className="pointer-events-none absolute inset-[18%] rounded-[16px] border-[3px] border-white/90"/>
            </div>
        </>
    );
}

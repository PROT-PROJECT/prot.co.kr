'use client';

import {useId, useRef, useState} from "react";
import CenterModal from "@/components/app/CenterModal";
import {dialogPanelClassName, dialogTitleClassName, modalButtonClassName, modalPrimaryButtonClassName} from "@/components/app/DoneModalParts";
import {BEACON_CHECK_IN_DISTANCE, BEACON_NOT_DETERMINED_STATUS, checkBeaconAuthorization, isAuthorizedBeaconStatus, loadBeaconPlugin, requestBeaconAuthorization} from "@/lib/util/beacon";

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

const checkStepsByPlatform = {
    ios: [
        '블루투스를 켜주세요.',
        '설정에서 PROT 앱의 위치를 앱을 사용하는 동안으로 바꾸고 정확한 위치를 켜주세요.',
    ],
    android: [
        '블루투스와 위치(GPS)를 켜주세요.',
        '설정에서 PROT 앱의 위치 권한을 허용하고 정확한 위치 사용을 켜주세요. 근처 기기 권한이 있으면 함께 허용해주세요.',
    ],
};

const requestMissingBeaconAuthorization = async () => {
    const loadedPlugin = await loadBeaconPlugin();
    if (loadedPlugin === null) return false;

    if (await checkBeaconAuthorization(loadedPlugin.plugin)) return false;

    const requestedStatus = await requestBeaconAuthorization(loadedPlugin.plugin);
    return isAuthorizedBeaconStatus(requestedStatus) || requestedStatus === BEACON_NOT_DETERMINED_STATUS;
};

const workoutStartStep = `운동 시작이나 루틴 시작 버튼을 누르고 운동을 끝내기 전에 앱 화면을 켠 채 헬스장에 설치된 비콘에서 ${BEACON_CHECK_IN_DISTANCE} 안으로 가주세요. 앱을 내리거나 화면을 끈 동안에는 체크인되지 않아요.`;

export default function BeaconCheckInHelp({platform, isShown}) {
    const [isOpen, setIsOpen] = useState(false);
    const titleId = useId();

    const isCheckingAuthorizationRef = useRef(false);

    const close = () => setIsOpen(false);

    const openHelp = () => {
        if (isCheckingAuthorizationRef.current) return;
        isCheckingAuthorizationRef.current = true;

        requestMissingBeaconAuthorization()
            .then(isAuthorizing => {
                if (!isAuthorizing) setIsOpen(true);
            })
            .catch(error => {
                console.error('비콘 감지 권한을 확인하지 못했습니다.', error);
                setIsOpen(true);
            })
            .finally(() => {
                isCheckingAuthorizationRef.current = false;
            });
    };

    const checkSteps = [...checkStepsByPlatform[platform], workoutStartStep];

    return (
        <>
            {isShown && (
                <div className="mt-[24px] flex flex-col items-center px-[20px]">
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={isOpen}
                        onClick={openHelp}
                        className={`relative cursor-pointer font-medium underline underline-offset-[3px] touch-target ${bodySmallClassName} ${secondaryTextClassName}`}
                    >
                        체크인이 안 되시나요?
                    </button>
                </div>
            )}

            <CenterModal isOpen={isOpen} onClose={close} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.65)]" labelledBy={titleId} panelClassName={dialogPanelClassName}>
                <h2 id={titleId} className={dialogTitleClassName}>체크인이 안 될 때</h2>
                <ol className="flex flex-col gap-[10px]">
                    {checkSteps.map((step, index) => (
                        <li key={step} className={`flex gap-[8px] ${bodySmallClassName}`}>
                            <span className="w-[12px] flex-none font-semibold text-[color:var(--prot-color-text-accent-contrast)] dark:text-[color:var(--prot-dark-text-primary)]">{index + 1}</span>
                            <span className={`min-w-0 font-normal break-keep ${primaryTextClassName}`}>{step}</span>
                        </li>
                    ))}
                </ol>
                <p className={`font-normal break-keep ${bodySmallClassName} ${secondaryTextClassName}`}>그래도 안 되면 헬스장 안내데스크에 문의해주세요.</p>
                <button type="button" onClick={close} className={`w-full ${modalButtonClassName} ${modalPrimaryButtonClassName}`}>확인</button>
            </CenterModal>
        </>
    );
}

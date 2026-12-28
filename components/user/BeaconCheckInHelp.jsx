'use client';

import {useId, useRef, useState} from "react";
import CenterModal from "@/components/app/CenterModal";
import LocationAgreementModal, {BEACON_AGREEMENT_TEXT} from "@/components/app/LocationAgreementModal";
import {dialogPanelClassName, dialogTitleClassName, modalButtonClassName, modalPrimaryButtonClassName} from "@/components/app/DoneModalParts";
import useLocationAgreement from "@/hooks/useLocationAgreement";
import {BEACON_CHECK_IN_DISTANCE, BEACON_NOT_DETERMINED_STATUS, checkBeaconAuthorization, isAuthorizedBeaconStatus, loadBeaconPlugin, requestBeaconAuthorization} from "@/lib/util/beacon";

// 체크인 화면 아래의 비콘 체크인 안내 (Figma 에 없는 줄, 사용자 지시 12-11)
// 앱이고 지금 센터에 비콘이 있으면 CheckInBoard 가 그린다 (비콘이 있는 센터는 QR 체크인 줄이 없다). '체크인이 안 되시나요?' 를 두고, 누르면 확인할 것을 가운데 모달로 띄운다 (그 위에 두던 '운동 시작을 누른 뒤 헬스장 안에서 앱 화면을 켜두면 체크인돼요.' 안내는 모달로 충분해서 지웠다, 사용자 지시 12-15)
//   비콘 체크인(AppBeaconCheckIn)은 블루투스와 위치 권한이 있어야 하고 운동 중에 앱이 화면에 떠 있을 때만 감지해서, 체크인이 안 될 때 회원이 직접 고칠 수 있게 알려준다 (앱을 켜두기만 해서는 체크인되지 않는다, 사용자 결정 12-15)
//   확인할 설정은 기기마다 다르다
//     iOS 는 정확한 위치가 꺼져 있으면 비콘을 잡지 않는다 (Apple WWDC20 위치 세션)
//     안드로이드는 비콘 플러그인이 정확한 위치 권한(ACCESS_FINE_LOCATION)이 없으면 거절로 돌려줘 감지를 시작하지 않는다. 근처 기기 권한은 안드로이드 12 이상에만 있다
// '체크인이 안 되시나요?' 를 누르면 비콘 감지 권한이 없을 때 기기 권한 창을 먼저 띄운다 (사용자 지시 12-15). 권한이 있거나 기기가 더 묻지 않으면 확인 모달을 연다
// 모달은 오늘 입장해서 안내가 사라져도 열려 있게 안내 밖에 둔다 (실패한 입장을 1분마다 다시 보내서 모달을 연 채 입장되면 닫는 전환 없이 사라지지 않게)
// platform: 'ios' 또는 'android' (useAppPlatform), isShown: 오늘 출석이 없을 때 true (QR 체크인 줄과 같다)

const bodySmallClassName = 'text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]';

const primaryTextClassName = 'text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const secondaryTextClassName = 'text-[color:var(--prot-light-text-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]';

// 기기마다 확인할 설정. 운동을 시작하는 줄(workoutStartStep)은 두 기기가 같아 뒤에 붙인다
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

/*
 * 비콘 감지 권한이 없으면 기기 권한 창을 띄운다. 권한을 받았거나 아이폰 권한 창이 답을 기다리면(아이폰 플러그인은 답을 기다리지 않고 돌려준다) true 라서 확인 모달을 열지 않는다
 * 권한이 이미 있거나(다른 설정을 확인해야 한다), 거절했거나, 기기가 더 묻지 않거나(아이폰은 한 번, 안드로이드 11 이상은 두 번 거절하면 기기 설정에서 켜야 한다), 플러그인이 없는 예전 앱 빌드면 false 라서 확인 모달을 연다
 */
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
    const {isLocationAgreed, agreeMutation} = useLocationAgreement();
    const [isAskingAgreement, setIsAskingAgreement] = useState(false);

    // 권한을 확인하는 중인지. 그사이 다시 눌러 권한 창을 두 번 띄우지 않게 한다
    const isCheckingAuthorizationRef = useRef(false);

    const close = () => setIsOpen(false);

    // 비콘 감지 권한이 없으면 기기 권한 창을 먼저 띄우고, 권한 창으로 풀리지 않았으면 확인 모달을 연다
    const openHelp = () => {
        // 위치기반서비스 이용약관에 동의하기 전에는 권한 창을 띄우지 않고 동의부터 묻는다
        if (!isLocationAgreed) {
            setIsAskingAgreement(true);
            return;
        }
        if (isCheckingAuthorizationRef.current) return;
        isCheckingAuthorizationRef.current = true;

        requestMissingBeaconAuthorization()
            .then(isAuthorizing => {
                if (!isAuthorizing) setIsOpen(true);
            })
            .catch(error => {
                // 권한을 확인하지 못해도 확인할 설정은 보여준다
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

            <LocationAgreementModal
                isOpen={isAskingAgreement && !isLocationAgreed}
                onClose={() => setIsAskingAgreement(false)}
                onAgree={() => agreeMutation.mutate(undefined, {onSuccess: () => setIsAskingAgreement(false)})}
                isAgreePending={agreeMutation.isPending}
                {...BEACON_AGREEMENT_TEXT}
            />
            {/* 확인 모달(ConfirmModal)과 같은 판과 딤에 버튼 하나다. 입력값이 없어 딤을 눌러도 닫는다 */}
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

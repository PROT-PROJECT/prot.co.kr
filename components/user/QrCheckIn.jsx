'use client';

import {useEffect, useRef, useState} from "react";
import {usePathname, useRouter} from "next/navigation";
import CheckInActionCard, {checkInActionButtonClassName} from "@/components/user/CheckInActionCard";
import {useCheckInResultModals} from "@/components/user/CheckInResultModals";
import QrScanSheet from "@/components/user/QrScanSheet";
import useCheckIn from "@/hooks/useCheckIn";
import {CHECK_IN_CODE_PARAM} from "@/lib/util/constants";

// QR 체크인 (사용자 지시 11-30). 센터에 붙인 체크인 QR 코드를 찍어 체크인한다
// 지금 센터에 비콘(비콘 UUID)이 없을 때만 이 줄을 쓴다. 비콘이 있는 센터는 앱에서 운동을 시작한 뒤 비콘으로 체크인하고(AppBeaconCheckIn) 서버도 QR 입장을 받지 않는다 (사용자 지시 12-11)
// 체크인 화면 아래에 [QR 코드 찍기] 버튼 줄을 두고, 누르면 카메라 바텀시트(QrScanSheet)가 QR 을 찾아 POST /api/check-ins (check_in_code) 를 부른다
//   줄을 그릴지(비콘이 없는 센터)는 CheckInBoard 가 지금 센터 비콘으로 정해 isShown 으로 넘긴다
//   앱 웹뷰의 카메라는 회원앱 매니페스트의 CAMERA 권한이 있어야 하고 처음 열 때 기기가 묻는다 (권한을 넣은 앱 빌드부터 된다)
// 휴대폰 카메라 앱으로 QR 을 찍으면 이 화면이 주소(?check_in_code=)와 함께 열린다. 그 값으로 한 번 체크인하고 주소에서 값을 지운다 (새로고침으로 다시 보내지 않게)
//   로그인하지 않았으면 서버(proxy)가 로그인 화면으로 보냈다가 로그인 뒤 이 주소로 돌려보낸다
//   주소의 코드는 줄을 그리지 않을 때(오늘 이미 출석)도 보낸다. 서버가 '오늘은 이미 체크인했습니다.' 로 알린다
// 결과는 비콘 입장과 같은 출석 완료, 회원권 없음 모달이다 (CheckInResultModals). 그 밖의 거절(다른 헬스장 QR, 비콘이 있는 헬스장, 오늘 이미 체크인)은 서버 문구를 알림으로 띄운다
// isShown: QR 줄을 그릴 때 true (오늘 출석이 없고 비콘이 없는 센터. CheckInBoard 가 정한다), isApp: 앱 웹뷰인지 (카메라 안내 문구가 다르다)

// checkInCode: 휴대폰 카메라 앱으로 연 주소의 체크인 QR 코드 값 (없으면 undefined)
export default function QrCheckIn({checkInCode, isShown, isApp}) {
    const router = useRouter();
    const pathname = usePathname();
    const [isScanOpen, setIsScanOpen] = useState(false);
    // 주소의 코드로 이미 체크인을 보냈는지. 개발 모드에서 효과가 두 번 돌아도 한 번만 보낸다
    const hasSentLinkCodeRef = useRef(false);

    const {showCheckedIn, showNoMembership, resultModals} = useCheckInResultModals();
    const {checkIn, isPending} = useCheckIn({onCheckedIn: showCheckedIn, onNoMembership: showNoMembership});

    useEffect(() => {
        if (typeof checkInCode !== 'string' || hasSentLinkCodeRef.current) return;
        hasSentLinkCodeRef.current = true;

        checkIn({check_in_code: checkInCode});

        // 고른 달(?month=) 같은 다른 값은 남기고 코드만 지운다
        const searchParams = new URLSearchParams(window.location.search);
        searchParams.delete(CHECK_IN_CODE_PARAM);
        const query = searchParams.toString();
        router.replace(query === '' ? pathname : `${pathname}?${query}`, {scroll: false});
    }, [checkInCode, checkIn, pathname, router]);

    const handleScan = (scannedCode) => {
        setIsScanOpen(false);
        checkIn({check_in_code: scannedCode});
    };

    return (
        <>
            {isShown && (
                <CheckInActionCard title="QR 체크인" description="헬스장에 붙어있는 체크인 QR 코드를 찍으면 출석돼요.">
                    <button type="button" disabled={isPending} aria-haspopup="dialog" aria-expanded={isScanOpen} onClick={() => setIsScanOpen(true)} className={checkInActionButtonClassName}>
                        QR 코드 찍기
                    </button>
                </CheckInActionCard>
            )}

            <QrScanSheet isOpen={isScanOpen} onClose={() => setIsScanOpen(false)} onScan={handleScan} isApp={isApp}/>
            {resultModals}
        </>
    );
}

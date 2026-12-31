'use client';

import {useCallback, useEffect, useRef, useState} from "react";
import Img from "@/components/Img";
import ThemeImg from "@/components/ThemeImg";
import Skeleton from "@/components/app/Skeleton";
import UsageEndedLabel from "@/components/trainer/UsageEndedLabel";
import useDismissOnOutside from "@/hooks/useDismissOnOutside";
import useSelectTrainerCenterMutation from "@/hooks/useSelectTrainerCenterMutation";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import useTrainerCenterTrainersQuery from "@/hooks/useTrainerCenterTrainersQuery";

/*
 * 트레이너앱 홈 머리줄 왼쪽의 근무 센터 선택 (Figma 수정본 PROT / 근무 센터 선택 860:21118, 다크 860:21182)
 * 로고, 지금 센터 이름, 아래 화살표를 누르면 근무 센터 목록(센터 선택 860:19743, 다크 860:19800)을 띄운다
 *   목록 바깥은 Figma 의 '목록 바깥을 눌러 닫기' 처럼 투명한 막으로 덮어, 바깥을 누르면 목록만 닫히고 뒤 화면은 눌리지 않는다. Esc 와 안드로이드 기기 뒤로가기도 닫는다 (useDismissOnOutside)
 *   지금 센터를 누르면 닫고(CLOSE), 다른 근무 센터를 누르면 지금 센터를 바꾼 뒤 닫는다. 홈이 그 센터의 값으로 다시 그려진다 (Figma 는 그 센터의 홈으로 이동, PATCH /api/trainer/centers/{center}/select)
 *   목록은 근무 중인 센터(GET /api/trainer/center-trainers)를 받은 순서이고, 지금 센터에 옅은 빨간 바탕과 ✓ 를 단다 (선릉 시안 860:19762 도 순서는 같고 표시만 옮겨 간다)
 *   PROT 이용이 끝난 센터(is_usable 0)는 이름 옆에 이용 종료를 적고 고를 수 없다. 서버도 거절한다 (고객 답 12-14, UsageEndedLabel)
 * 지금 센터는 저장된 내 정보(useAuth('trainer') 의 user)의 center 다 (03 화면별 API, 서버 값과는 TrainerUserSync 가 맞춘다)
 * 근무 중인 센터가 없는 트레이너는 Figma 에 없어 수정 전 머리줄처럼 로고와 PROT 만 그린다 (정해야할것 트레이너연동-6)
 * 센터 이름은 API 값이라 길면 한 줄로 말줄임하고, 목록은 이름 길이를 따라 넓어지되 화면을 넘지 않는다
 */

const centerNameClassName = 'font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const labelClassName = 'text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)]';

// 다크 시안의 ✓ 는 따로 색이 없어 항목 글자색(밝은 회색)을 따른다
// ✓ 는 Figma 처럼 178px 항목 왼쪽 148px 에 오게 오른쪽을 비운다 (브라우저의 ✓ 폭 약 12px)
const centerItemClassName = `flex h-[41px] w-full cursor-pointer items-center justify-between gap-[8px] rounded-[10px] pr-[18px] pl-[12px] text-left disabled:cursor-default ${labelClassName} text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]`;

const selectedCenterItemClassName = 'bg-[var(--prot-color-surface-brand-subtle)] dark:bg-[var(--prot-dark-surface-selected)]';

function ProtLogo() {
    return <Img className="flex-none" src="/images/user-home/logo_prot.svg" width={24} height={24} alt=""/>;
}

// 근무 센터 목록. currentCenter: 지금 센터 {id, name}, onClose: 닫기
function CenterMenu({currentCenter, onClose}) {
    // 받기에 실패하면 실패 안내는 axiosInstance 가 띄우고, 목록에는 지금 센터만 남긴다 (헬스장 관리, 프로필 편집 소속센터 시트와 같은 쿼리)
    const {data: centerTrainers, isLoading} = useTrainerCenterTrainersQuery();
    const selectCenterMutation = useSelectTrainerCenterMutation({onSelected: onClose, onRemoved: onClose});
    const workingCenters = centerTrainers === undefined ? [] : centerTrainers.map(centerTrainer => centerTrainer.center);
    const centers = workingCenters.some(center => center.id === currentCenter.id) ? workingCenters : [currentCenter, ...workingCenters];

    const selectCenter = (center) => {
        if (center.id === currentCenter.id) {
            onClose();
            return;
        }
        selectCenterMutation.mutate(center.id);
    };

    return (
        <div role="menu" aria-label="근무 센터 선택" aria-busy={isLoading || undefined} className="absolute top-[calc(100%+8px)] left-0 flex w-max max-w-[min(320px,calc(100vw-40px))] min-w-[188px] flex-col rounded-[14px] border border-[var(--prot-color-border-default)] bg-[var(--prot-color-surface-default)] p-[4px] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)]">
            {centers.map(center => {
                const isCurrent = center.id === currentCenter.id;
                const isUnusable = center.is_usable === 0;

                return (
                    <button key={center.id} type="button" role="menuitemradio" aria-checked={isCurrent} disabled={selectCenterMutation.isPending || isUnusable} onClick={() => selectCenter(center)} className={`${centerItemClassName} ${isCurrent ? selectedCenterItemClassName : ''}`}>
                        <span className="flex min-w-0 items-center gap-[8px]">
                            <span className="min-w-0 truncate font-semibold">{center.name}</span>
                            {isUnusable && <UsageEndedLabel/>}
                        </span>
                        {isCurrent && <span aria-hidden="true" className="flex-none font-bold text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-text-primary)]">✓</span>}
                    </button>
                );
            })}
            {isLoading && (
                <div className="flex h-[41px] items-center pl-[12px]">
                    <Skeleton className="h-[14px] w-[90px] rounded-[4px]"/>
                </div>
            )}
        </div>
    );
}

// className: 머리줄 안 자리 (위 여백)
export default function TrainerCenterSelect({className = ''}) {
    const {user: me, isChecked, hasCenter} = useTrainerCenterStatus();
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);
    const isSelectable = isChecked && hasCenter;
    const closeMenu = useCallback(() => setIsOpen(false), []);
    // 바깥을 누르거나 센터를 골라 닫으면 초점을 연 버튼으로 돌린다 (Esc 는 useDismissOnOutside 가 돌린다)
    const closeMenuToButton = () => {
        setIsOpen(false);
        buttonRef.current.focus();
    };

    useDismissOnOutside(isOpen && isSelectable, closeMenu, wrapperRef, buttonRef);

    // 서버 값으로 다시 맞추는 동안(스켈레톤)이나 센터가 없어지면 목록을 닫는다. 다시 그려질 때 저절로 열리지 않는다
    useEffect(() => {
        if (!isSelectable) setIsOpen(false);
    }, [isSelectable]);

    // 서버 값으로 맞추기 전에는 센터가 바뀌었을 수 있어 센터 이름 자리를 막대로 그린다
    if (!isChecked) {
        return (
            <div aria-busy="true" className={`flex min-w-0 items-center gap-[4px] ${className}`}>
                <ProtLogo/>
                <Skeleton className="my-[4px] h-[18px] w-[110px] rounded-[4px]"/>
            </div>
        );
    }

    if (!hasCenter) {
        return (
            <div className={`flex min-w-0 items-center gap-[4px] ${className}`}>
                <ProtLogo/>
                <span className="font-bold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PROT</span>
            </div>
        );
    }

    return (
        // 투명한 막보다 목록과 버튼이 위에 오고, 막은 탭바, 아이콘 등 화면의 다른 요소를 모두 덮는다
        <div ref={wrapperRef} className={`relative z-30 min-w-0 ${className}`}>
            {isOpen && <button type="button" tabIndex={-1} aria-label="근무 센터 목록 닫기" onClick={closeMenuToButton} className="fixed inset-0 cursor-default"/>}
            <button ref={buttonRef} type="button" aria-haspopup="menu" aria-expanded={isOpen} onClick={() => setIsOpen(open => !open)} className="relative flex max-w-full cursor-pointer items-center gap-[4px] touch-target">
                <ProtLogo/>
                <span className="flex min-w-0 items-center gap-[8px]">
                    <span className={`min-w-0 truncate ${centerNameClassName}`}>{me.center.name}</span>
                    {/* Figma 화살표는 8.167x4.083 자리 밖으로 선 두께(1px)만큼 넘쳐 그린다 */}
                    {/* Figma 는 목록을 연 모습(860:19743)도 아래 화살표지만, 연 상태가 보이게 목록이 열려 있으면 위로 뒤집는다 (사용자 지시 12-08) */}
                    <ThemeImg className={`-m-px flex-none ${isOpen ? 'rotate-180' : ''}`} src="/images/trainer-home/icon_chevron_down.svg" darkSrc="/images/trainer-home/icon_chevron_down_dark.svg" width={10.1667} height={6.0833} alt=""/>
                </span>
            </button>
            {isOpen && <CenterMenu currentCenter={me.center} onClose={closeMenuToButton}/>}
        </div>
    );
}

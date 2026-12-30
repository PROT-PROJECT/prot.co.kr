'use client';

import {showAlert} from "@/lib/util/dialog";
import {useEffect, useMemo} from "react";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import CenterModal from "@/components/app/CenterModal";
import ThemeImg from "@/components/ThemeImg";
import OwnerHoursRow, {OwnerHoursRowSkeleton} from "@/components/owner/OwnerHoursRow";
import {initialOwnerHours, isOwnerHoursFilled, toCenterHoursParams, toOwnerHours} from "@/components/owner/ownerHours";
import useOwnerHours from "@/hooks/useOwnerHours";
import useOwnerCenterHoursQuery from "@/hooks/useOwnerCenterHoursQuery";
import ownerCenterHoursApi from "@/lib/api/owner/ownerCenterHoursApi";
import {CenterHourType} from "@/enums/types";
import {bodySmallClassName, borderColorClassName, primaryTextClassName} from "@/components/owner/ownerClassNames";

// 상담 시간 설정 모달. Figma 회원 상담 신청 내역03_상담 시간 설정 modal(1:15402), 다크(31:33708) 564x681
// 여는 연결은 Figma 에 없고 목록, 캘린더의 상담 시간 설정 버튼 문구가 이 모달을 가리켜서 그 버튼으로 연다
// 딤과 전환은 Figma 에 여는 연결이 없어서 대표 웹의 다른 가운데 모달(회원권추가 1:14977)과 같게 둔다 (검정 45%, DISSOLVE 0.3초 EASE_OUT, 딤을 눌러도 닫히지 않음)
// 닫기: 취소(31:72750), 작성 완료(31:72758) 모두 Figma CLOSE 다
// 요일별 시간과 휴무 스위치는 지금 설정값이다. 열 때마다 저장된 상담 시간(GET /api/owner/center-hours?type=CONSULTATION, 05)을 새로 받아 그 값으로 시작하고, 받는 동안은 요일 줄 자리에 스켈레톤을 둔다
//   받지 못하면 요일 줄 자리를 비우고 작성 완료를 막는다 (불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다)
//   휴무를 켜면 그 요일 시간 칸을 막는다 (Figma 공휴일 줄)
// 작성 완료: PATCH /api/owner/center-hours (type CONSULTATION, 8줄) 로 저장한 뒤 닫는다. 휴무가 아닌 요일의 시작이 끝보다 늦으면 서버 문구가 알림으로 뜨고 모달에 머문다
//   시간 칸을 다 쓰기 전(9, 09:3 처럼 HH:MM 이 아닌 값)에는 서버 규칙(Regex::HOUR_MINUTE, HOUR_MINUTE_END)에 걸리므로 작성 완료를 막는다
//   저장하면 닫고 상담 시간 쿼리(['owner', 'center-hours'])를 무효로만 둔다(refetchType none). 다음에 열 때 새로 받는다. 저장하는 동안 두 버튼을 막는다
// 요일 줄은 헬스장 정보 운영 시간과 같은 짜임이라 OwnerHoursRow, useOwnerHours 를 같이 쓴다

// PROT / Input (Kind=Input 5). 휴무로 막히면 밝은 시안은 바탕과 글자가 옅어지고, 다크 시안은 글자가 회색이 되며 칸 전체가 40% 로 흐려진다
// 컴포넌트 세트에 Focus 상태가 없어서 초점 모양을 따로 두지 않는다
const timeInputClassName = `h-[38.01px] w-full min-w-0 flex-1 rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-13)] bg-[var(--prot-color-surface-default)] px-[12px] font-semibold text-[color:var(--prot-color-text-muted-contrast)] outline-none disabled:bg-[var(--prot-color-supporting-fdfdfd)] disabled:text-[color:var(--prot-color-supporting-e0e1e3)] dark:border-[var(--prot-dark-border-control)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)] dark:disabled:bg-[var(--prot-dark-surface-elevated)] dark:disabled:text-[color:var(--prot-dark-text-secondary)] dark:disabled:opacity-40 ${bodySmallClassName}`;

// 요일 줄 (OwnerHoursRow). 요일 글자 108.04px, 시간 칸 묶음 273px 안에서 두 칸이 같은 폭으로 늘어난다. 줄 높이와 구분선은 그리는 곳에서 정한다
const hoursRowClassNames = {
    labelClassName: 'w-[108.04px]',
    timesClassName: 'w-[273px] gap-[var(--prot-shared-itemspacing-8,8px)]',
    timeInputClassName,
};

// 상담 시간을 받기 전 시간 칸 자리 (시간 칸과 같은 높이, 늘어나는 폭)
const timeSkeletonClassName = 'h-[38.01px] min-w-0 flex-1 rounded-[var(--prot-shared-cornerradius-17-16788101196289,17.168px)]';

// isOpen: 열림 여부, onClose: 닫기 (취소, 작성 완료가 부른다)
export default function ConsultationTimeModal({isOpen, onClose}) {
    const queryClient = useQueryClient();
    const hoursQuery = useOwnerCenterHoursQuery(CenterHourType.CONSULTATION, {enabled: isOpen});
    // 열 때 새로 받는 동안(isFetching)은 받기 전과 같이 본다. 받아 둔 값으로 그렸다가 새 값이 오면서 쓰던 칸이 바뀌지 않게 한다
    const isReady = hoursQuery.isSuccess && !hoursQuery.isFetching;
    const isFailed = hoursQuery.isError && !hoursQuery.isFetching;
    // 받은 값이 바뀔 때만 새 줄 값을 만든다. 그릴 때마다 새로 만들면 resetHours 가 매번 바뀌어 아래 effect 가 쓰던 칸을 계속 되돌린다
    const savedHours = useMemo(() => (hoursQuery.isSuccess ? toOwnerHours(hoursQuery.data) : initialOwnerHours), [hoursQuery.isSuccess, hoursQuery.data]);
    const {weekHours, holidayHours, changeTime, toggleClosed, resetHours} = useOwnerHours(savedHours);

    // 모달은 닫혀도 그려져 있어서 열고 새 값을 받으면 그 값으로 되돌린다
    useEffect(() => {
        if (isOpen && isReady) resetHours();
    }, [isOpen, isReady, resetHours]);

    const saveMutation = useMutation({
        mutationFn: () => ownerCenterHoursApi.update({type: CenterHourType.CONSULTATION, hours: toCenterHoursParams([...weekHours, holidayHours])}),
        // 바로 다시 받으면 닫히는 동안(0.3초) 요일 줄이 스켈레톤으로 바뀌어 보인다
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['owner', 'center-hours'], refetchType: 'none'});
            onClose();
        },
    });
    const isSubmitDisabled = !isReady || !isOwnerHoursFilled([...weekHours, holidayHours]) || saveMutation.isPending;

    const save = () => {
        const wrongDay = [...weekHours, holidayHours].find(day => !day.isClosed && day.end <= day.start);
        if (wrongDay) {
            showAlert({title: '상담 종료 시각을 확인해 주세요', description: '종료 시각은 시작 시각보다 늦어야 합니다.', detail: `${wrongDay.label} · ${wrongDay.start} – ${wrongDay.end}`, buttonLabel: '시간 수정'});
            return;
        }
        saveMutation.mutate();
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy="consultation-time-modal-title"
            panelClassName="max-w-[564px] rounded-[var(--prot-shared-cornerradius-30-90218734741211,30.902px)] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] shadow-[0px_1.717px_3.434px_0px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            {/* Figma 머리 띠는 테두리에 1px 걸쳐 그렸다. 제목 자리는 테두리 안쪽 기준이다 */}
            <h2 id="consultation-time-modal-title" className={`h-[72.27px] border-b-[0.981px] pt-[23.28px] pl-[21.28px] text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] font-extrabold ${borderColorClassName} ${primaryTextClassName}`}>
                상담 시간 설정
            </h2>

            {/* 요일 줄. Figma 구분선은 줄 높이 안에 그려져서 위에도 같은 두께를 비워 줄 가운데를 맞춘다. 줄 사이는 Figma 대로 0.414px 띄운다 */}
            {!isFailed && (
                <>
                    <div aria-busy={!isReady} className="mt-[8.01px] flex flex-col gap-[0.414px] px-[21.24px]">
                        {weekHours.map(day => (isReady
                            ? <OwnerHoursRow key={day.key} day={day} onChangeTime={changeTime} onToggleClosed={toggleClosed} className={`h-[66.594px] border-b-[0.981px] pt-[0.981px] ${borderColorClassName}`} {...hoursRowClassNames}/>
                            : <OwnerHoursRowSkeleton key={day.key} label={day.label} className={`h-[66.594px] border-b-[0.981px] pt-[0.981px] ${borderColorClassName}`} timeSkeletonClassName={timeSkeletonClassName} {...hoursRowClassNames}/>
                        ))}
                    </div>
                    {isReady
                        ? <OwnerHoursRow day={holidayHours} onChangeTime={changeTime} onToggleClosed={toggleClosed} className="mt-[7.81px] h-[52px] px-[21.28px]" {...hoursRowClassNames}/>
                        : <OwnerHoursRowSkeleton label={holidayHours.label} className="mt-[7.81px] h-[52px] px-[21.28px]" timeSkeletonClassName={timeSkeletonClassName} {...hoursRowClassNames}/>}
                </>
            )}

            {/* 아래 버튼 띠. Figma 는 공휴일 줄 아래 2.45px 를 이 띠가 덮는다 */}
            <div className={`mt-[-2.45px] flex h-[71.29px] items-start justify-end border-t-[0.981px] bg-[var(--prot-color-supporting-fafbfd)] pt-[14.62px] pr-[21.65px] dark:bg-[var(--prot-dark-background-secondary)] ${borderColorClassName}`}>
                <div className="flex items-center gap-[var(--prot-shared-itemspacing-10,10px)]">
                    {/* PROT / Controls (Kind=Secondary, Size=Medium). 다크 시안은 테두리가 진하다. Figma 수정본은 글자가 Label small SemiBold(12px)다 (작성 완료는 그대로 14px Bold) */}
                    <button type="button" onClick={onClose} disabled={saveMutation.isPending} className="flex h-[40.018px] w-[51.641px] cursor-pointer disabled:cursor-default items-center justify-center rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] px-[8px] text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] font-semibold whitespace-nowrap text-[color:var(--prot-color-text-primary)] dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)] dark:text-[color:var(--prot-dark-text-primary)]">
                        취소
                    </button>
                    {/* PROT / Controls (Kind=Save). 다크 시안은 높이가 40px 이고 그림자가 없다 */}
                    <button type="button" onClick={save} disabled={isSubmitDisabled} className="flex h-[44px] cursor-pointer disabled:cursor-default disabled:opacity-40 items-center justify-center gap-[8px] rounded-[17.168px] bg-[var(--prot-color-brand-primary)] px-[14px] text-[length:var(--prot-label-fontsize)] leading-[var(--prot-label-lineheight)] font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6.867px_10.301px_rgba(245,67,54,0.2)] dark:h-[40.018px] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none">
                        <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                        작성 완료
                    </button>
                </div>
            </div>
        </CenterModal>
    );
}


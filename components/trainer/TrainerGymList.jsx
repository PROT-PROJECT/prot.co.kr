'use client';

import {useMutation, useQueryClient} from "@tanstack/react-query";
import {useRouter} from "next/navigation";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import UsageEndedLabel from "@/components/trainer/UsageEndedLabel";
import {bodySmallClassName, primaryTextClassName} from "@/components/trainer/trainerClassNames";
import useReloadTrainerCenterData from "@/hooks/useReloadTrainerCenterData";
import useTrainerCenterTrainersQuery from "@/hooks/useTrainerCenterTrainersQuery";
import trainerCentersApi from "@/lib/api/trainer/trainerCentersApi";

/*
 * 트레이너앱 헬스장 관리의 근무 센터 목록과 삭제하기 (02 화면별 API 87)
 * 목록: GET /api/trainer/center-trainers. 퇴사 처리된 소속과 지워진 센터를 뺀 근무 센터가 최근에 더한 것부터 온다 (프로필 편집 소속센터 시트와 같은 쿼리)
 * 삭제하기: DELETE /api/trainer/center-trainers/{id}. 예정된 수업이나 대기 중인 예약 신청이 있으면 서버 문구로 막고 axiosInstance 가 알림으로 띄운다
 *   지운 센터가 지금 센터였으면 서버가 지금 센터를 다른 근무 센터로 바꾸거나 비워서, 트레이너 내 정보를 다시 받고 센터마다 다른 트레이너앱 값을 모두 다시 받는다
 *   지우기 전에 공용 확인 모달로 한 번 묻고 [삭제하기] 를 누를 때만 지운다. 확인 모달은 Figma 에 없다 (사용자 지시 12-01)
 * PROT 이용이 끝난 헬스장은 이름 옆에 이용 종료를 적는다 (고객 답 12-14, UsageEndedLabel). 삭제하기는 그대로 된다
 * 목록은 프로필 편집 소속센터 시트와 같은 useTrainerCenterTrainersQuery 이고, 헬스장 관리에서 지우고 더하는 목록이라 열 때마다 새로 받는다
 */

// 테두리 안 여백은 Figma 글자 자리(왼쪽 15.66px, 오른쪽 15px)다
const rowClassName = 'flex h-[47.33px] items-center justify-between gap-[12px] rounded-[var(--prot-shared-cornerradius-18,18px)] border border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] pr-[15px] pl-[15.66px] drop-shadow-[0px_1px_1px_rgba(23,23,23,0.04)] dark:border-[var(--prot-dark-border-default)] dark:bg-[var(--prot-dark-surface-elevated)] dark:drop-shadow-none';

const listClassName = 'mt-[10px] flex flex-col gap-[8px]';

// 받기 전 행 수 (Figma 예시 2행)
const skeletonRowCount = 2;

export default function TrainerGymList() {
    const reloadTrainerCenterData = useReloadTrainerCenterData();
    const router = useRouter();
    const queryClient = useQueryClient();
    const {openDialog, dialogProps} = useTrainerDialog();
    const {data: centerTrainers, isLoading, isError} = useTrainerCenterTrainersQuery();

    // 다시 받을 때까지 끝나지 않아 모든 삭제하기가 잠긴 채로 있다
    const deleteMutation = useMutation({
        mutationFn: (centerTrainerId) => trainerCentersApi.destroyCenterTrainer(centerTrainerId),
        onSuccess: async () => {
            await reloadTrainerCenterData();
            // 해제 완료 창 (Figma 18 '근무 센터 / 연결 해제 완료'). 남은 센터가 없으면 고를 것이 없어 찾기로 보낸다
            const findCenter = () => router.push('/trainer/mypage/gyms/add');
            const isEmpty = queryClient.getQueryData(['trainer', 'center-trainers'])?.length === 0;
            openDialog({
                title: '센터 연결을 해제했어요',
                ...(isEmpty
                    ? {description: '근무 중인 센터가 없어요.', confirmLabel: '센터 찾기', onConfirm: findCenter, cancelLabel: '닫기'}
                    : {description: '다른 센터를 선택해 계속 이용할 수 있어요.', confirmLabel: '센터 선택하기', onConfirm: () => router.push('/trainer/home'), cancelLabel: '센터 찾기', onCancel: findCenter}),
            });
        },
    });

    // 확인 창은 Figma 09 근무 센터 · 연결 해제
    const confirmDelete = (centerTrainer) => openDialog({
        title: '센터 연결을 해제할까요?',
        description: `${centerTrainer.center.name}의 회원과 수업 일정을\n이 계정에서 더 이상 볼 수 없어요.`,
        confirmLabel: '연결 해제',
        cancelLabel: '취소',
        onConfirm: () => deleteMutation.mutate(centerTrainer.id),
    });

    if (isLoading) {
        return (
            <ul aria-busy="true" className={listClassName}>
                {Array.from({length: skeletonRowCount}, (_, index) => (
                    <li key={index} className={rowClassName}>
                        <Skeleton className="h-[14px] w-[110px] rounded-[4px]"/>
                        <Skeleton className="h-[14px] w-[52px] flex-none rounded-[4px]"/>
                    </li>
                ))}
            </ul>
        );
    }

    // 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다
    if (isError) return null;

    if (centerTrainers.length === 0) return (
        <>
        <EmptyNotice className="mt-[10px] ml-[8px]">근무 중인 헬스장이 없어요</EmptyNotice>
        <TrainerDialog {...dialogProps}/>
        </>
    );

    return (
        <>
        <ul className={listClassName}>
            {centerTrainers.map(centerTrainer => (
                <li key={centerTrainer.id} className={rowClassName}>
                    {/* 센터명은 API 값이라 길면 한 줄로 자른다 */}
                    <span className="flex min-w-0 flex-1 items-center gap-[8px]">
                        <span className={`min-w-0 truncate font-normal ${bodySmallClassName} ${primaryTextClassName}`}>{centerTrainer.center.name}</span>
                        {centerTrainer.center.is_usable === 0 && <UsageEndedLabel/>}
                    </span>
                    {/* Figma 삭제하기에는 CLOSE 가 걸려 있지만 이 화면은 띄운 화면이 아니라 닫을 것이 없다 */}
                    <button
                        type="button"
                        onClick={() => confirmDelete(centerTrainer)}
                        disabled={deleteMutation.isPending}
                        aria-label={`${centerTrainer.center.name} 삭제하기`}
                        className={`relative flex-none cursor-pointer font-extrabold whitespace-nowrap disabled:cursor-default disabled:opacity-40 touch-target ${bodySmallClassName} text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]`}
                    >
                        삭제하기
                    </button>
                </li>
            ))}
        </ul>
        <TrainerDialog {...dialogProps}/>
        </>
    );
}

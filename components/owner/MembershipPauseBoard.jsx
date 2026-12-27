'use client';

import {useState} from "react";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {HistoryModal, RegisterModal, ReviewModal} from "@/components/owner/MembershipPauseModals";
import {modalSaveButtonClassName, settingsCardClassName} from "@/components/owner/ownerClassNames";
import {FormatPauseStatus} from "@/enums/types";
import ownerMembershipPausesApi from "@/lib/api/owner/ownerMembershipPausesApi";
import {shortDate} from "@/lib/util/pause";

// 대표의 휴회 신청 목록. 승인·거절·직접 등록·이력은 Figma 의 모달(2186:48163 ~ 2186:51323)로 연다
// 직접 등록은 회원 관리의 행 메뉴 '휴회 관리'(?center_user_id=)로 들어온다
const pausesQueryKey = ['owner', 'membership-pauses'];

export default function MembershipPauseBoard() {
    const queryClient = useQueryClient();
    const centerUserId = Number(useSearchParams().get('center_user_id')) || null;
    const [opened, setOpened] = useState(null);
    const pausesQuery = useQuery({
        queryKey: [...pausesQueryKey, 'list', centerUserId],
        queryFn: async () => (await ownerMembershipPausesApi.index(centerUserId ? {center_user_id: centerUserId} : {})).data,
    });
    const refresh = () => {
        queryClient.invalidateQueries({queryKey: pausesQueryKey});
        queryClient.invalidateQueries({queryKey: ['owner', 'notifications']});
    };
    const close = () => setOpened(null);
    const pauses = pausesQuery.data?.data;
    const memberName = pausesQuery.data?.member_name;

    return (
        <div className="text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)]">
            {centerUserId && (
                <div className="mt-[12px] flex items-center gap-[16px]">
                    {/* 누구의 휴회인지 확인되기 전에는 등록을 열지 않는다 */}
                    {memberName && <button type="button" onClick={() => setOpened({type: 'register'})} className={modalSaveButtonClassName}>{memberName} 회원 휴회 직접 등록</button>}
                    <Link href="/owner/pauses" className="underline">전체 신청 보기</Link>
                </div>
            )}
            {pauses?.length === 0 && <p className="mt-[16px]">휴회 내역이 없어요</p>}
            <ul className="mt-[16px] flex max-w-[560px] flex-col gap-[12px]">
                {pauses?.map(pause => (
                    <li key={pause.id} className={`flex items-center justify-between gap-[12px] p-[20px] ${settingsCardClassName}`}>
                        <div className="min-w-0">
                            <p className="font-extrabold">{pause.member_name} · {FormatPauseStatus[pause.status]}{pause.is_released === 1 ? ' · 조기 해제' : ''}</p>
                            <p>{pause.days > 0 ? `${shortDate(pause.started_on)} – ${shortDate(pause.ended_on)} · ${pause.days}일` : `${shortDate(pause.started_on)} 시작한 날 해제`}</p>
                        </div>
                        <button type="button" onClick={() => setOpened({type: pause.status === 'PENDING' ? 'review' : 'history', pause})} className="flex-none cursor-pointer font-bold underline">
                            {pause.status === 'PENDING' ? '신청 확인' : '이력 보기'}
                        </button>
                    </li>
                ))}
            </ul>

            {opened?.type === 'register' && <RegisterModal centerUserId={centerUserId} memberName={memberName} onClose={close} onDone={refresh}/>}
            {opened?.type === 'review' && <ReviewModal pause={opened.pause} onClose={close} onDone={refresh}/>}
            {opened?.type === 'history' && <HistoryModal pause={opened.pause} onClose={close}/>}
        </div>
    );
}

'use client';

import Link from "next/link";
import {useId, useState} from "react";
import {useMutation, useQuery} from "@tanstack/react-query";
import useAuth from "@/hooks/useAuth";
import ownerWithdrawalApi from "@/lib/api/owner/ownerWithdrawalApi";
import {showAlert} from "@/lib/util/dialog";
import {OWNER_BILLING_PATH} from "@/lib/util/constants";
import {
    bodySmallClassName,
    borderColorClassName,
    modalFieldLabelClassName,
    modalInputClassName,
    modalSaveButtonClassName,
    primaryTextClassName,
    secondaryTextClassName,
    settingsCardButtonClassName,
    settingsCardClassName,
    settingsCardDescriptionClassName,
    settingsCardTitleClassName,
    tableHeaderLabelClassName,
} from "@/components/owner/ownerClassNames";

// 대표 계정 탈퇴 (Figma 2186-49346). 남은 업무가 있는 지점을 알려 주고, 다 정리되면 비밀번호와 확인을 받아 탈퇴한다
// 자료를 받았는지는 서버에 기록이 없어 본인 확인으로 받는다. 개인정보는 회원과 같이 7일 뒤에 지운다
const links = {
    IN_USE: [OWNER_BILLING_PATH, '구독 관리'],
    MEMBERS: ['/owner/users', '회원 보기'],
    LESSONS: ['/owner/users', '회원 보기'],
    REFUNDS: ['/owner/payments', '환불 처리하기'],
    SETTLEMENT: ['/owner/settlements', '정산 내역 보기'],
    TRANSFER: ['/owner/settings', '이관 내역 보기'],
};
const columnsClassName = 'grid min-w-[640px] grid-cols-[minmax(0,1fr)_110px_90px_minmax(0,2fr)] items-start gap-[10px] px-[16px]';

export default function OwnerWithdrawalCard() {
    const titleId = useId();
    const passwordId = useId();
    const {logout} = useAuth('owner');
    const [isOpen, setOpen] = useState(false);
    const [password, setPassword] = useState('');
    const [hasData, setHasData] = useState(false);
    const [isConfirmed, setConfirmed] = useState(false);
    const check = useQuery({queryKey: ['owner', 'withdrawal'], queryFn: () => ownerWithdrawalApi.check().then(response => response.data.data), enabled: isOpen, retry: false, staleTime: 0});
    const withdraw = useMutation({
        mutationFn: () => ownerWithdrawalApi.withdraw({password, confirm: true}),
        onSuccess: async () => {
            await showAlert({title: '탈퇴가 끝났어요', description: '그동안 이용해 주셔서 감사합니다.'});
            await logout({replace: true});
        },
    });
    const data = check.data;

    return (
        <section id="withdrawal" aria-labelledby={titleId} className={`mt-[20px] p-[24px] ${settingsCardClassName}`}>
            <h2 id={titleId} className={settingsCardTitleClassName}>대표 계정 탈퇴</h2>
            <p className={`mt-[6px] ${settingsCardDescriptionClassName}`}>지점 하나의 구독 해지와는 달라요. 모든 지점의 남은 업무를 마친 뒤 탈퇴할 수 있어요.</p>
            {!isOpen && <button type="button" onClick={() => setOpen(true)} className={`mt-[16px] ${settingsCardButtonClassName}`}>남은 업무 확인하기</button>}
            {isOpen && check.isError && <p role="alert" className={`mt-[16px] ${settingsCardDescriptionClassName}`}>지금은 확인할 수 없어요. 프로티 고객센터에 문의해 주세요.</p>}
            {isOpen && data && (
                <>
                    {!data.can_withdraw && <p className={`mt-[16px] font-bold ${bodySmallClassName} ${primaryTextClassName}`}>아직 처리할 일이 있는 지점에서 업무를 마쳐 주세요.</p>}
                    {data.incoming_transfers > 0 && <p className={`mt-[10px] ${settingsCardDescriptionClassName}`}>받은 지점 이관 요청에 먼저 답해 주세요.</p>}
                    <div className="mt-[16px] overflow-x-auto">
                        <div role="table" aria-label="지점별 탈퇴 확인" className="min-w-[640px]">
                            <div role="row" className={`${columnsClassName} h-[44px] items-center rounded-[10px] bg-[rgba(15,23,42,0.03)] dark:bg-[rgba(255,255,255,0.04)]`}>
                                {['지점', '이용 종료일', '남은 수업', '처리 상태'].map(label => <span key={label} role="columnheader" className={tableHeaderLabelClassName}>{label}</span>)}
                            </div>
                            {data.branches.map(branch => (
                                <div key={branch.center_id} role="row" className={`${columnsClassName} border-b py-[12px] last:border-b-0 ${borderColorClassName} ${bodySmallClassName} ${primaryTextClassName}`}>
                                    <span role="cell" className="truncate font-bold">{branch.name}</span>
                                    <span role="cell">{branch.ended_on?.replaceAll('-', '.') ?? '-'}</span>
                                    <span role="cell">{branch.remaining_lessons}회</span>
                                    <span role="cell">
                                        <b>{branch.reasons.length > 0 ? '탈퇴 보류' : '정리 완료'}</b>
                                        {branch.reasons.map(reason => (
                                            <span key={reason.code} className="mt-[6px] flex flex-wrap items-center gap-x-[8px]">
                                                <span className={secondaryTextClassName}>{reason.message}</span>
                                                {links[reason.code] && <Link href={links[reason.code][0]} className="font-semibold underline">{links[reason.code][1]}</Link>}
                                            </span>
                                        ))}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <p className={`mt-[10px] ${settingsCardDescriptionClassName}`}>지점을 고른 뒤에 각 화면에서 처리해 주세요. 이용이 끝난 지점의 남은 업무는 프로티 고객센터에 요청해 주세요.</p>
                    {data.can_withdraw ? (
                        <form className="mt-[20px] flex max-w-[420px] flex-col gap-[14px]" onSubmit={event => {
                            event.preventDefault();
                            if (!withdraw.isPending) withdraw.mutate();
                        }}>
                            <label className={`flex items-center gap-[10px] ${bodySmallClassName} ${primaryTextClassName}`}>
                                <input type="checkbox" required checked={hasData} onChange={event => setHasData(event.target.checked)}/>필요한 지점 자료를 내려받았어요.
                            </label>
                            <label className={`flex items-center gap-[10px] ${bodySmallClassName} ${primaryTextClassName}`}>
                                <input type="checkbox" required checked={isConfirmed} onChange={event => setConfirmed(event.target.checked)}/>탈퇴하면 바로 로그인할 수 없고, 7일이 지나면 개인정보를 삭제해요(거래 기록은 따로 보관). 처리 중인 신고와 관련된 메시지와 연락처는 처리가 끝난 뒤 삭제해요. 같은 번호로는 7일 뒤에 다시 가입할 수 있어요.
                            </label>
                            <div>
                                <label htmlFor={passwordId} className={modalFieldLabelClassName}>비밀번호 확인</label>
                                <input id={passwordId} type="password" required autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className={`mt-[8px] w-full px-[14px] ${modalInputClassName}`}/>
                            </div>
                            <button type="submit" disabled={withdraw.isPending} className={modalSaveButtonClassName}>대표 계정 탈퇴하기</button>
                        </form>
                    ) : (
                        <button type="button" disabled className={`mt-[16px] ${modalSaveButtonClassName}`}>남은 업무를 완료한 후 탈퇴할 수 있어요</button>
                    )}
                </>
            )}
        </section>
    );
}

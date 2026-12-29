'use client';

import {useId} from "react";
import OwnerPanelTitleRow from "@/components/owner/OwnerPanelTitleRow";
import SidePanel from "@/components/owner/SidePanel";
import {detailPanelBodyClassName, detailPanelClassName, sectionTitleClassName} from "@/components/owner/TrainerUserDetailPanel";
import {panelCardClassName} from "@/components/owner/TrainerUserListPanel";
import {FormatUserStatus} from "@/enums/statuses";
import {bodySmallClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import {EMPTY_CELL_LABEL} from "@/lib/util/constants";
import {addHyphen, formatDate, formatDateRange, formatLastVisit} from "@/lib/util/utils";

// 회원 관리의 회원 상세 패널 (수정 요청서 23: 이용권, 출석, 담당 강사). 피그마 시안이 없어 트레이너의 회원 상세 패널 모양을 따른 예비 화면이다
// 값은 회원 표 행(GET /api/owner/center-users)에 오는 것만 쓴다. 회원권과 PT 이용권은 지금 쓰는 것 하나씩이다

const Card = ({title, rows}) => (
    <section className="mt-[24px]">
        <h3 className={`pl-[11.374px] ${sectionTitleClassName}`}>{title}</h3>
        <dl className={`mt-[9.535px] flex flex-col gap-[9px] p-[15.545px] ${panelCardClassName}`}>
            {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-[12px]">
                    <dt className={`flex-none font-normal ${bodySmallClassName} ${secondaryTextClassName}`}>{label}</dt>
                    <dd className={`min-w-0 text-right font-semibold wrap-anywhere ${bodySmallClassName} ${primaryTextClassName}`}>{value}</dd>
                </div>
            ))}
        </dl>
    </section>
);

const toDate = (date) => formatDate(date, '.');

export default function UserDetailPanel({isOpen, onClose, centerUser}) {
    const titleId = useId();

    return (
        <SidePanel isOpen={isOpen} onClose={onClose} closeOnDimClick dimClassName="bg-[rgba(0,0,0,0.45)]" labelledBy={titleId} panelClassName={detailPanelClassName} resetScrollOnOpen>
            <div className={detailPanelBodyClassName}>
                <OwnerPanelTitleRow titleId={titleId} title="회원 상세" onBack={onClose}/>

                {centerUser !== null && (
                    <>
                        <p className={`mt-[32px] truncate font-bold text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] ${primaryTextClassName}`}>{centerUser.name}</p>

                        <Card title="기본 정보" rows={[
                            ['상태', FormatUserStatus[centerUser.status]],
                            ['연락처', addHyphen(centerUser.contact)],
                            ['이메일', centerUser.email ?? EMPTY_CELL_LABEL],
                            ['가입일', toDate(centerUser.joined_on)],
                            ['앱 연동', centerUser.user_id === null ? '연동필요' : '연동됨'],
                        ]}/>

                        <Card title="회원권" rows={centerUser.membership === null ? [['이용 중인 회원권', '없음']] : [
                            ['상품', centerUser.membership.name],
                            ['기간', formatDateRange(centerUser.membership.started_on, centerUser.membership.ended_on, '.')],
                            ['남은 기간', centerUser.membership.remaining_days < 0 ? '만료' : `${centerUser.membership.remaining_days}일`],
                            ...(centerUser.membership.bundle_id ? [['구분', '두 지점 통합 회원권']] : []),
                        ]}/>

                        <Card title="PT 이용권" rows={centerUser.pt_ticket === null ? [['이용 중인 PT', '없음']] : [
                            ['상품', centerUser.pt_ticket.name],
                            ['담당 강사', centerUser.pt_ticket.trainer.name],
                            ['진행', `${centerUser.pt_ticket.used_count}/${centerUser.pt_ticket.lesson_count}회 (남은 ${centerUser.pt_ticket.remaining_count}회)`],
                            ['만료일', toDate(centerUser.pt_ticket.expired_on)],
                        ]}/>

                        <Card title="출석" rows={[
                            ['방문 수', `${centerUser.check_in_count}회`],
                            ['마지막 방문', centerUser.last_checked_in_at === null ? EMPTY_CELL_LABEL : formatLastVisit(centerUser.last_checked_in_at)],
                        ]}/>
                    </>
                )}
            </div>
        </SidePanel>
    );
}

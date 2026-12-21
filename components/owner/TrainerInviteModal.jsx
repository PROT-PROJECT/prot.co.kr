'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
import Skeleton from "@/components/app/Skeleton";
import SignUpCodeCard from "@/components/owner/SignUpCodeCard";
import {OwnerFormModalHeader} from "@/components/owner/OwnerFormModalParts";
import {bodySmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {formatDate} from "@/lib/util/utils";

const getInviteDescription = center => `코드를 입력하면 ${center.name} 소속 트레이너로 바로 등록돼요.`;

export default function TrainerInviteModal({isOpen, onClose, title = '트레이너 초대', guide = '초대할 트레이너에게만 코드를 공유하세요.', getDescription = getInviteDescription}) {
    const titleId = useId();
    const {data: center, isLoading} = useOwnerCenterQuery();

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={onClose}
            closeOnDimClick
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName="max-w-[528px] rounded-[var(--prot-shared-cornerradius-18,18px)] bg-[var(--prot-color-surface-default)] shadow-[0px_24px_60px_0px_rgba(23,23,23,0.28)] dark:bg-[var(--prot-dark-background-main)] dark:shadow-none"
        >
            <OwnerFormModalHeader titleId={titleId} title={title} onClose={onClose}/>

            <div className="flex flex-col gap-[16px] px-[24px] pt-[20px] pb-[24px]">
                <p className={`font-normal break-keep wrap-anywhere ${bodySmallClassName} ${secondaryTextClassName}`}>
                    {guide}<br/>
                    {isLoading && <Skeleton as="span" className="inline-block h-[14px] w-[280px] max-w-full rounded-[4px] align-middle"/>}
                    {center !== undefined && getDescription(center)}
                </p>
                {isLoading && <Skeleton className="h-[171.33px] rounded-[var(--prot-shared-cornerradius-20,20px)]"/>}
                {center !== undefined && <SignUpCodeCard code={center.code} issuedDate={formatDate(center.created_at, '.')} label="헬스장 가입 코드" className=""/>}
            </div>
        </CenterModal>
    );
}

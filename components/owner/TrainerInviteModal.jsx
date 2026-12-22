'use client';

import {useId} from "react";
import CenterModal from "@/components/app/CenterModal";
import Skeleton from "@/components/app/Skeleton";
import SignUpCodeCard from "@/components/owner/SignUpCodeCard";
import {OwnerFormModalHeader} from "@/components/owner/OwnerFormModalParts";
import {bodySmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {formatDate} from "@/lib/util/utils";

/*
 * 대표 웹 트레이너 관리의 트레이너 초대 모달. Figma 수정본 트레이너 관리 · 트레이너 초대(997:19862), 다크(997:19915) 528x340 기준
 * Figma 에 이 모달을 띄우는 연결은 없지만 트레이너 관리의 트레이너 초대 버튼과 이름이 같아 그 버튼이 띄운다 (퍼블리싱 결정 대표웹)
 * 헬스장 가입 코드와 발급일(센터를 만든 날)은 왼쪽 메뉴, 코드 발급 완료와 같은 대표 지금 센터 조회(GET /api/owner/center)로 받는다
 *   받기 전에는 센터 이름 줄과 카드 자리에 스켈레톤을 두고, 받지 못하면 그 자리를 비운다 (안내는 axiosInstance 가 띄운다)
 * 코드 카드는 코드 발급 완료와 같은 카드다 (SignUpCodeCard). 복사는 왼쪽 메뉴의 가입 코드 복사와 같이 클립보드에 넣는다
 * 트레이너는 트레이너앱 마이 > 헬스장 관리 > 헬스장 추가하기에서 이 코드를 넣어 소속된다 (CLAUDE.md 센터 연결 구조)
 * X 와 딤으로 닫는다. Figma 에 딤 동작이 없지만 보기만 하는 모달이라 닫아도 잃는 것이 없다
 * 지점 추가 뒤 새 지점 코드를 알리는 모달(헬스장 바꾸기 메뉴)도 이 틀을 쓰고 제목과 안내 글자만 바꾼다 (title, guide, getDescription)
 */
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
                {/* 센터 이름은 가입 때 넣은 값이라 길면 줄을 바꾼다. 띄어 쓰지 않은 긴 이름도 칸 안에서 줄을 바꾼다 */}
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

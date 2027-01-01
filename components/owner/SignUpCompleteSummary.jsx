'use client';

import Skeleton from "@/components/app/Skeleton";
import SignUpCodeCard from "@/components/owner/SignUpCodeCard";
import {authDescriptionClassName, authSignUpTitleClassName} from "@/components/owner/authClassNames";
import {getFirstPaymentGuide} from "@/components/owner/ownerBilling";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {formatDate} from "@/lib/util/utils";

// 대표 웹 코드 발급 완료의 제목, 안내 글, 헬스장 가입 코드 카드. Figma 센터 가입 · 코드 발급 완료(1:14519)
// 가입 응답으로 로그인한 대표의 지금 센터를 대표 지금 센터 조회(GET /api/owner/center, 왼쪽 메뉴와 같은 쿼리)로 받아 그린다 (01 화면별 API 95)
//   새로고침해도 같은 값이고, 토큰이 만료됐으면 401 이라 로그인 화면으로 간다
// 카드의 헬스장 코드는 대표 로그인에 쓰는 값이라 트레이너에게는 따로 발급하는 초대 코드를 안내한다 (SignUpShareButton)
// 받기 전에는 제목, 안내 글과 카드 자리에 스켈레톤을 둔다. 발급일은 센터를 만든 날(created_at)이다
// 이용요금을 결제해야 이용할 수 있는 센터(is_usable 0)는 요금 결제 화면에서 결제하고 이용한다고 안내한다 (고객 답 12-14, getFirstPaymentGuide). 이용 전에는 트레이너가 코드로 들어올 수 없다
export default function SignUpCompleteSummary() {
    const {data: center, isLoading, isError} = useOwnerCenterQuery();

    // 불러오기 실패 안내는 axiosInstance 가 띄운다 (401 은 로그인 화면으로 간다)
    if (isError) return null;

    return (
        <div aria-busy={isLoading}>
            {isLoading ? (
                // 제목 한 줄 (Heading 24px, 줄 높이 32px)
                <div className="mt-[40px] py-[4px]">
                    <Skeleton className="h-[24px] w-[300px] max-w-full rounded-[6px]"/>
                </div>
            ) : (
                // 헬스장 이름은 가입 때 넣은 값(최대 50자)이라 길면 줄을 바꾼다
                <h1 className={`mt-[40px] ${authSignUpTitleClassName}`}>{center.name} 가입이 완료됐어요</h1>
            )}
            {/* 이용할 수 있는 센터의 문구는 Figma 01 값이다. 트레이너앱 헬스장 추가는 센터 정보를 보여 주고 동의를 받은 뒤 소속시킨다 */}
            <p className={`mt-[14px] ${authDescriptionClassName}`}>
                {isLoading && <Skeleton as="span" className="inline-block h-[14px] w-[320px] max-w-full rounded-[4px] align-middle"/>}
                {!isLoading && center.is_usable === 1 && '트레이너에게는 아래 ‘트레이너에게 공유하기’의 초대 코드를 보내 주세요. 센터 정보를 확인하고 동의하면 등록돼요.'}
                {!isLoading && center.is_usable === 0 && `${getFirstPaymentGuide(center.subscription)} 이용을 시작하신 뒤 아래 ‘트레이너에게 공유하기’의 초대 코드를 트레이너에게 보내 주세요.`}
            </p>
            {isLoading ? (
                // 헬스장 가입 코드 카드 자리 (SignUpCodeCard 와 같은 위 간격, 높이, 모서리)
                <Skeleton className="mt-[32.13px] h-[171.31px] rounded-[var(--prot-shared-cornerradius-20,20px)]"/>
            ) : (
                <SignUpCodeCard code={center.code} issuedDate={formatDate(center.created_at, '.')}/>
            )}
        </div>
    );
}

'use client';

import Skeleton from "@/components/app/Skeleton";
import SignUpCodeCard from "@/components/owner/SignUpCodeCard";
import {authDescriptionClassName, authSignUpTitleClassName} from "@/components/owner/authClassNames";
import {getFirstPaymentGuide} from "@/components/owner/ownerBilling";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import {formatDate} from "@/lib/util/utils";

export default function SignUpCompleteSummary() {
    const {data: center, isLoading, isError} = useOwnerCenterQuery();

    if (isError) return null;

    return (
        <div aria-busy={isLoading}>
            {isLoading ? (
                <div className="mt-[40px] py-[4px]">
                    <Skeleton className="h-[24px] w-[300px] max-w-full rounded-[6px]"/>
                </div>
            ) : (
                <h1 className={`mt-[40px] ${authSignUpTitleClassName}`}>{center.name} 가입이 완료됐어요</h1>
            )}
            <p className={`mt-[14px] ${authDescriptionClassName}`}>
                {isLoading && <Skeleton as="span" className="inline-block h-[14px] w-[320px] max-w-full rounded-[4px] align-middle"/>}
                {!isLoading && center.is_usable === 1 && '트레이너가 초대 코드를 입력하면 이 센터에 바로 등록돼요.'}
                {!isLoading && center.is_usable === 0 && `${getFirstPaymentGuide(center.subscription)} 이용을 시작하신 뒤 트레이너가 초대 코드를 입력하면 이 센터에 바로 등록돼요.`}
            </p>
            {isLoading ? (
                <Skeleton className="mt-[32.13px] h-[171.31px] rounded-[var(--prot-shared-cornerradius-20,20px)]"/>
            ) : (
                <SignUpCodeCard code={center.code} issuedDate={formatDate(center.created_at, '.')}/>
            )}
        </div>
    );
}

import {Suspense} from "react";
import BillingPanel from "@/components/owner/BillingPanel";
import CenterTransferCard from "@/components/owner/CenterTransferCard";
import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";

export const metadata = {
    title: '센터 관리',
};

// 대표 웹 설정의 요금 결제. 센터가 프로티에 내는 월 이용요금의 카드 등록, 결제, 해지, 결제 내역이다 (고객 답 12-14, 설계서 17 이용요금.md)
// Figma 에 시안이 없어 설정 화면들과 같은 틀에 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
// 이용요금을 결제하지 않아 이용할 수 없는 센터의 대표는 어느 화면을 열어도 이 화면으로 온다 (OwnerUsageGuard)
// 카드를 등록하려고 연 토스페이먼츠 카드 등록창이 이 주소로 돌려보낸다. 주소에 card_result(success, fail)와 이 화면이 실어 보낸 값을 담고, 토스가 그 뒤에 값을 붙인다
//   성공: customerKey, authKey (BillingPanel 이 서버로 보내 카드를 등록한다). 실패: code, message. 토스가 붙이는 이름이라 camelCase 그대로 읽는다
//   is_charged: 카드를 등록하면서 이용요금도 결제되는지 (끝난 뒤의 알림 문구), agreed_amount, agreed_billing_day: 등록창을 열기 전에 동의한 매월 결제 금액과 결제일 (동의가 필요 없는 카드 변경이면 없다)

// 카드 등록창에서 돌아온 결과. 등록창을 거치지 않고 열었으면 null
const getCardReturn = (searchParams) => {
    if (searchParams.card_result === 'success') {
        return {
            isSuccess: true,
            authKey: searchParams.authKey,
            customerKey: searchParams.customerKey,
            isCharged: searchParams.is_charged === '1',
            agreedTerms: searchParams.agreed_amount === undefined ? {} : {agreed_amount: searchParams.agreed_amount, agreed_billing_day: searchParams.agreed_billing_day},
        };
    }

    if (searchParams.card_result === 'fail') {
        return {isSuccess: false, code: searchParams.code, message: searchParams.message};
    }

    return null;
};

export default async function Page(props) {
    const searchParams = await props.searchParams;

    return (
        <div className="px-[28.02px] pt-[22.019px] pb-[78.435px]">
            <SettingsHeader selectedTab={settingsTabs.billing}/>
            <CenterTransferCard receivedOnly className="mt-[20.002px]"/>
            {/* 결제 내역의 페이지 주소(?page=)를 읽는 부분만 따로 기다린다 */}
            <Suspense fallback={null}>
                <BillingPanel cardReturn={getCardReturn(searchParams)} className="mt-[20.002px]"/>
            </Suspense>
        </div>
    );
}

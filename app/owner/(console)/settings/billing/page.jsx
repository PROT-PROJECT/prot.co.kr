import {Suspense} from "react";
import BillingPanel from "@/components/owner/BillingPanel";
import SettingsHeader, {settingsTabs} from "@/components/owner/SettingsHeader";

export const metadata = {
    title: '설정',
};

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
            <Suspense fallback={null}>
                <BillingPanel cardReturn={getCardReturn(searchParams)} className="mt-[20.002px]"/>
            </Suspense>
        </div>
    );
}

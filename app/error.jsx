'use client'
import {useEffect} from "react";
import RootErrorNotice from "@/components/RootErrorNotice";
import clientErrorsApi from "@/lib/api/clientErrorsApi";

export default function Error({error}) {
    useEffect(() => {
        try {
            clientErrorsApi.store({
                url: window.location.href,
                message: error?.message || 'Unknown error'
            });
        } catch (e) {
            console.error('Failed to log error:', e);
        }

    }, []);

    return (
        <RootErrorNotice
            title="일시적인 오류가 발생했어요"
            description={<>화면을 불러오는 중 문제가 생겼어요<br/>잠시 후 다시 시도해주세요</>}
            autoGoBackSeconds={60}
        />
    );
}

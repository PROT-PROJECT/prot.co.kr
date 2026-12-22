'use client'
import {useEffect} from "react";
import RootErrorNotice from "@/components/RootErrorNotice";
import clientErrorsApi from "@/lib/api/clientErrorsApi";

// 화면을 그리다 오류가 나면 보여 주는 화면 (회원앱, 트레이너앱, 대표 웹, 관리자 공통). 모양은 없는 주소 화면과 같이 RootErrorNotice 가 그린다
// 오류는 clientErrors 에 남기고, 돌아갈 기록이 있으면 60초 뒤 이전 화면으로 돌아간다. 기록이 없으면(주소를 바로 연 경우) 자동으로 이동하지 않는다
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

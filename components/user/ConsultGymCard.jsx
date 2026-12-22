'use client';

import {useState} from "react";
import CenterDetailSheet from "@/components/app/CenterDetailSheet";
import InitialLinkCard from "@/components/user/InitialLinkCard";
import useAuth from "@/hooks/useAuth";
import {getNameInitial} from "@/lib/util/utils";

// 상담신청_회원(1:6850) 의 헬스장 카드. 상담은 지금 센터에 신청하므로 저장된 내 정보(useAuth 의 user)의 center(name, address)로 그린다 (05 화면별 API)
// CenterGuard 가 저장된 내 정보에 센터가 있을 때만 상담신청을 그려서 내 정보와 지금 센터(center)는 늘 있다
// 원 안 글자(Figma "S")는 영문 이름 컬럼이 없어 센터 이름 첫 글자로 그린다 (05 프론트 연동 때 바꿀 것)
// [상세] 는 홈 센터명과 같은 센터 자세히보기 바텀시트(CenterDetailSheet)를 연다. Figma 연결은 트레이너 시간표인데 헬스장 카드에는 트레이너가 없어서다 (확정된 것 연동-15 일부, 사용자 지시 11-30)

const linkLabel = '상세';

// className: 카드 바깥 여백
export default function ConsultGymCard({className}) {
    const {user: me} = useAuth();
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    return (
        <>
            <InitialLinkCard
                initial={getNameInitial(me.center.name)}
                name={me.center.name}
                description={me.center.address}
                linkLabel={linkLabel}
                variant="gym"
                className={className}
                onLinkClick={() => setIsDetailOpen(true)}
                linkProps={{'aria-haspopup': 'dialog', 'aria-expanded': isDetailOpen}}
            />
            <CenterDetailSheet isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} centerId={me.center.id}/>
        </>
    );
}

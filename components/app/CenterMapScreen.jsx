import {Suspense} from "react";
import CenterMapArea from "@/components/app/CenterMapArea";
import CenterMapCard, {CenterMapCardView} from "@/components/app/CenterMapCard";
import SignUpStepHeader from "@/components/app/SignUpStepHeader";

// 길찾기(지도에서 센터 고르기) 화면 본문. Figma 길찾기(1:3831), 다크(31:21990) 390x844 기준
// 회원앱 가입 흐름(/sign-up/center/map)과 마이 헬스장 변경(/mypage/center/map)이 같이 쓴다
// 좌표는 상태바(44px) 아래 본문 컨테이너(y 47) 기준이다. 화면이 스크롤되지 않고 지도가 머리줄 아래를 채운다
// 보여줄 센터는 센터 고르기 화면(CenterSelectForm)이 주소로 넘긴 center_id 다 (?center_id=1). 지도(CenterMapView)와 카드(CenterMapCard)가 주소에서 읽는다
//   주소를 읽는 두 부품은 Suspense 로 감싼다. 감싸는 동안 카드는 불러오는 중 모습이다
// 지도 칸과 내 위치로 이동 버튼은 CenterMapArea 가 그린다. 지도는 고른 센터 좌표를 가운데로 둔 카카오 지도이고 고른 센터와 가까운 센터 표시를 좌표에 놓는다 (CenterMapView, 사용자 지시 11-25). 가까운 센터 표시를 누르면 그 센터를 고르고 아래 카드도 그 센터로 바뀐다 (Figma 에 연결이 없어 사용자 지시 11-25 로 넣었다)
//   내 위치로 이동은 기기 위치를 받아 지도 가운데를 내 위치로 옮기고 내 위치 표시(Figma 지도 그림 가운데의 원)를 놓는다
// 리스트로 보기 버튼, 아래 센터 카드와 그 카드가 띄우는 자세히보기 바텀시트는 CenterMapCard 가 그린다
// 뒤로가기는 Figma 에 연결이 없어서 이전 화면으로 돌아가고, 기록이 없으면 이 화면으로 오는 센터 고르기 화면(fallbackHref)으로 간다

// fallbackHref: 돌아갈 기록이 없을 때와 주소에 center_id 가 없을 때 갈 화면 (이 화면으로 오는 센터 고르기 화면)
// selectHref: 자세히보기 시트의 이 센터 선택하기가 끝나고 가는 화면 (CenterMapCard)
// flowPath: 센터를 고르는 흐름 화면들의 공통 주소. 이 센터 선택하기(회원 센터 고르기 API)로 흐름이 끝나 이 아래 기록을 되감아 selectHref 에서 뒤로가기로 흐름 화면에 돌아오지 않게 한다 (CenterMapCard, useExitFlow)
export default function CenterMapScreen({fallbackHref, selectHref, flowPath}) {
    return (
        <div className="px-[20px] pt-[20px]">
            <SignUpStepHeader title="센터 선택" fallbackHref={fallbackHref}/>

            <CenterMapArea/>

            <Suspense fallback={<CenterMapCardView fallbackHref={fallbackHref}/>}>
                <CenterMapCard fallbackHref={fallbackHref} selectHref={selectHref} flowPath={flowPath}/>
            </Suspense>
        </div>
    );
}

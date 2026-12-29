import PolicyDocument, {PolicyStackedList} from "@/components/app/PolicyDocument";
import PolicyMarkdown from "@/components/app/PolicyMarkdown";
import {policyBoxClassName} from "@/components/app/commonClassNames";
import {PROT_EMAIL, PROT_PHONE, REVIEWED_POLICY_EFFECTIVE_DATE} from "@/lib/util/constants";
import {addHyphen} from "@/lib/util/utils";

// PT 건강정보 처리 동의서 (법적문서 S09). 시안의 화면은 짧아서 동의하기 전에 전문을 여기서 본다
const source = `
**선택 사항입니다.** 동의하지 않거나 나중에 철회해도 PT 계약, 수업, 예약과 정산에 불이익이 없습니다. 운동 중 주의할 점을 기록하고 싶을 때만 동의해 주세요.

## 수집하고 이용하는 정보

운동 지도 중 불편한 부위의 부담을 줄이고 동작과 강도를 조절하기 위해 다음 중 회원이 알려 준 항목만 기록합니다.

1. 통증이 있거나 다친 부위
2. 피해야 할 운동 동작
3. 운동 강도의 제한과 지도 시 주의사항

예를 들어 ‘왼쪽 무릎에 통증이 있어 점프를 피하고 강도를 낮춰 주세요’라고 알려주실 수 있습니다. 질환명, 임신 여부, 약 이름, 진단서나 검사 결과는 입력하지 마세요.

## 열람과 보관

해당 PT의 지정 트레이너만 보호된 전용 화면에서 확인합니다. 헬스장 대표, 일반 직원, 다른 트레이너와 프로티 운영 담당자에게 열람을 허용하지 않습니다. 일반 메모, 채팅, 수업일지, 자료 내보내기, 광고, 인공지능 분석이나 학습에 사용하지 않습니다.

동의 철회, 해당 PT 계약 종료, 운동 지도 목적 달성 중 가장 빠른 때에 접근을 막고 지체 없이 삭제합니다. 재등록하거나 다른 지점에 등록하더라도 기록이 자동으로 넘어가지 않습니다. 같은 계약에서 담당자가 바뀌면 기존 담당자의 접근을 즉시 차단합니다. 회원이 따로 동의한 경우에만 새 담당자에게 인계하며 거절하면 기록을 삭제합니다.

## 거부·철회 및 정정

지점 문의처 또는 프로티 고객센터로 동의 철회, 열람, 정정과 삭제를 요청할 수 있습니다. 문의하실 때는 일반 채팅이나 이메일에 건강정보 원문을 넣지 마세요.

**[선택] 위 항목과 기간에 한해 PT 운동 지도를 위한 민감정보(건강정보) 수집·이용에 동의합니다.**
`;

export default function PtHealthConsentDocument({item, onClose}) {
    return (
        <PolicyDocument title="PT 운동 지도를 위한 건강정보 처리 동의" effectiveDate={REVIEWED_POLICY_EFFECTIVE_DATE} onClose={onClose}>
            <PolicyStackedList
                details={[
                    ['개인정보처리자', [item.center_name, item.center_contact && addHyphen(item.center_contact)].filter(Boolean).join(' · ')],
                    ['적용 계약', item.name],
                    ['지정 트레이너', item.trainer_name ?? '아직 정해지지 않음'],
                    ['전산 처리 업무를 맡은 곳', '프로티(PROT)'],
                    ['프로티 고객센터', `${PROT_PHONE} · ${PROT_EMAIL}`],
                ]}
                className={policyBoxClassName}
            />
            <PolicyMarkdown source={source}/>
        </PolicyDocument>
    );
}

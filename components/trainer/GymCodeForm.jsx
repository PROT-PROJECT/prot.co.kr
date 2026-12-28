'use client';

import {useState} from "react";
import {useForm} from "react-hook-form";
import CenterAgreementModal from "@/components/app/CenterAgreementModal";
import CodeInputGroup, {codeDefaultValues, isCodeComplete} from "@/components/app/CodeInputGroup";
import Skeleton from "@/components/app/Skeleton";
import SignUpStepTitle from "@/components/app/SignUpStepTitle";
import {bottomFadeClassName, disabledPrimaryButtonClassName, fixedBottomClassName, labelLargeClassName, secondaryButtonClassName} from "@/components/app/commonClassNames";
import useAddTrainerCenterMutation from "@/hooks/useAddTrainerCenterMutation";
import useCenterQuery from "@/hooks/useCenterQuery";
import useGoBack from "@/hooks/useGoBack";
import {TRAINER_GYM_ADD_PATH} from "@/lib/util/constants";

// 트레이너앱 헬스장 추가 · 코드 입력의 큰 제목, 안내 문구, 헬스장 가입 코드 입력칸(5칸)과 센터 찾기, 센터에 등록 버튼. Figma 수정본 헬스장 추가 · 코드 입력(1:8987), 다크(31:31562) 기준
// 센터를 먼저 고르고 그 센터의 초대 코드를 넣는다 (사용자 지시 12-07). 고른 센터는 헬스장 추가 · 검색이 주소에 붙인 center_id 다
// 안내 문구의 '이 센터'는 고른 센터 이름으로 바꿔 그린다 ('코드가 일치하면 {센터명}에 바로 등록돼요.'). Figma 에는 고른 센터를 보여주는 자리가 없어서, 어느 센터에 등록하는지 보이게 했다 (사용자 지시 12-07)
//   센터 이름은 센터 자세히보기(GET /api/centers/{center}, useCenterQuery)로 받고, 받는 동안은 문구 자리를 스켈레톤으로 그린다
// 코드 입력칸은 회원앱 트레이너 등록(1:4343)과 같은 Figma 묶음이라 CodeInputGroup 을 같이 쓴다
// 센터 찾기는 Figma 연결이 없다. 센터를 다시 고르게 이 화면으로 온 헬스장 추가 · 검색으로 돌아간다 (기록이 없으면 그 화면으로 간다)
// 센터에 등록은 Figma 연결이 없다. 코드 5칸을 다 채우기 전에는 누를 수 없다 (퍼블리싱 결정.md 공통 제출 버튼)
//   5칸을 다 채우면 누르지 않아도 등록한다 (CodeInputGroup 의 onComplete, 사용자 지시 12-07). 틀린 코드는 서버 문구가 알림으로 뜨고, 칸을 고쳐 다시 다 채우면 다시 보낸다
// 센터에 등록: 근무 센터 추가 POST /api/trainer/center-trainers (code, center_id, 02 화면별 API 88). 코드가 고른 센터의 코드일 때만 더한다
//   더한 뒤 헬스장 관리로 가고, 근무 센터가 없던 트레이너(가입 직후)는 홈으로 간다 (useAddTrainerCenterMutation)

// PROT / Controls / Patterns (Kind=Primary, Size=Large). 그림자가 PROT / Button 묶음(primaryButtonClassName)과 달리 회색(Elevation Level 10)이고 글자는 LabelLarge Bold 다
// 이 세트에는 Disabled 변형이 없어 비활성 모습은 PROT / Button 의 Disabled(disabledPrimaryButtonClassName)를 쓴다
const continueButtonClassName = 'flex cursor-pointer items-center justify-center rounded-[100px] bg-[var(--prot-color-brand-primary)] px-[8px] text-center font-bold whitespace-nowrap text-[color:var(--prot-color-surface-default)] drop-shadow-[0px_6px_8px_rgba(106,106,106,0.2)] dark:bg-[var(--prot-dark-brand-primary)] dark:text-[color:var(--prot-dark-text-onAction)] dark:drop-shadow-none';

// centerId: 헬스장 추가 · 검색에서 고른 센터 id (주소의 center_id)
export default function GymCodeForm({centerId}) {
    const form = useForm({defaultValues: codeDefaultValues});
    const codes = form.watch('codes');
    const centerQuery = useCenterQuery(centerId);
    const goBackToSearch = useGoBack(TRAINER_GYM_ADD_PATH);

    // 헬스장 추가 흐름(TRAINER_GYM_ADD_PATH 아래)의 기록을 되감고 헬스장 관리로 간다. 첫 근무 센터면 홈으로 간다 (useExitFlow)
    const addMutation = useAddTrainerCenterMutation('/trainer/mypage/gyms', TRAINER_GYM_ADD_PATH);
    // 코드를 다 채우기 전과, 보내고 다음 화면으로 넘어갈 때까지(isSuccess 포함) 누를 수 없고 비활성 모습으로 그린다
    const isAdding = addMutation.isPending || addMutation.isSuccess;
    const isAddDisabled = !isCodeComplete(codes) || isAdding;

    // 센터에 등록. 버튼과 5칸을 다 채웠을 때(onComplete)가 같이 쓴다. 보내는 중이거나 등록을 마쳤으면 다시 보내지 않는다
    //   등록 전에 지점 개인정보 제공 동의를 받는다. 동의하면 보낸다
    const [agreementCode, setAgreementCode] = useState(null);
    const addCenter = (code) => {
        if (isAdding || !centerQuery.isSuccess) return;
        setAgreementCode(code);
    };
    const agreeAndAdd = () => addMutation.mutate(
        {code: agreementCode, center_id: centerId, agrees: {third_party: true}},
        {onSettled: () => setAgreementCode(null)},
    );

    // 고른 센터를 불러오지 못하면(검색 뒤 지워진 센터 404, 서버 오류, 응답 없음) 오류를 던져 오류 화면(app/error.jsx)을 띄운다
    //   누구나 부르는 센터 API(/api/centers)는 회원 API 로 분류되어, 트레이너앱 화면에서는 axios 가 트레이너앱 오류 화면으로 보내지 않는다
    if (centerQuery.isError) throw centerQuery.error;

    const description = centerQuery.isPending ? (
        // 문구 한 줄(글자 14px, 줄 높이 20px) 자리
        <span aria-busy="true" className="block">
            <Skeleton as="span" className="my-[3px] block h-[14px] w-[240px] max-w-full rounded-[4px]"/>
        </span>
    ) : (
        // 센터명은 API 값이라 길면 줄을 바꾼다
        <>코드가 일치하면 <strong className="font-semibold wrap-anywhere text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">{centerQuery.data.name}</strong>에 바로 등록돼요.</>
    );

    return (
        <>
            <SignUpStepTitle description={description}>
                트레이너 초대 코드를<br/>
                입력해 주세요
            </SignUpStepTitle>

            <CodeInputGroup form={form} label="헬스장 가입 코드" onComplete={addCenter}/>

            {/* Figma 에서 화면 아래 90px 띠(위 14px, 버튼 52px, 아래 24px). 두 버튼은 Figma 폭(143.28px, 198.72px) 비율로 줄을 나눈다 */}
            <div className={`grid grid-cols-[143.28fr_198.72fr] gap-[8px] px-[20px] pt-[14px] pb-[calc(24px+env(safe-area-inset-bottom))] ${fixedBottomClassName} ${bottomFadeClassName}`}>
                {/* PROT / Button (Kind=Secondary, Size=Large) */}
                <button type="button" onClick={goBackToSearch} className={`h-[52px] min-w-0 ${secondaryButtonClassName} ${labelLargeClassName}`}>센터 찾기</button>
                <button type="button" onClick={() => addCenter(codes.join(''))} disabled={isAddDisabled} className={`h-[52px] min-w-0 ${isAddDisabled ? disabledPrimaryButtonClassName : continueButtonClassName} ${labelLargeClassName}`}>
                    센터에 등록
                </button>
            </div>

            {centerQuery.isSuccess && (
                <CenterAgreementModal
                    isTrainer
                    isOpen={agreementCode !== null}
                    onClose={() => !isAdding && setAgreementCode(null)}
                    centerName={centerQuery.data.name}
                    centerAddress={centerQuery.data.address}
                    centerContact={centerQuery.data.contact}
                    onAgree={agreeAndAdd}
                    isAgreePending={isAdding}
                />
            )}
        </>
    );
}

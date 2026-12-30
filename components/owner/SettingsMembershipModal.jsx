'use client';

import {confirmRetrySave} from "@/lib/util/dialog";
import {showToast} from "@/lib/util/toast";
import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import OwnerPriceInput from "@/components/owner/OwnerPriceInput";
import {ownerMembershipProductsQueryKey} from "@/hooks/useOwnerMembershipProductsQuery";
import useOwnerCenterQuery from "@/hooks/useOwnerCenterQuery";
import useOwnerCentersQuery from "@/hooks/useOwnerCentersQuery";
import ownerMembershipProductsApi from "@/lib/api/owner/ownerMembershipProductsApi";
import {extractNumber} from "@/lib/util/utils";
import {
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    modalUnitClassName,
} from "@/components/owner/ownerClassNames";

// 회원권 추가, 수정 모달. Figma 설정02.1_헬스장 상품 회원권추가(1:14977, 다크 31:37987), 설정02.2_헬스장 상품 회원권수정(1:14998, 다크 31:38008) 460x341
// 두 프레임은 제목과 아래 버튼 문구만 달라 한 부품으로 그린다 (mode)
// Figma 프로토타입: 회원권 추가 버튼(I31:73873;80:5765)으로 가운데에 뜬다(CENTER, DISSOLVE 0.3초 EASE_OUT). 딤은 rgba(0,0,0,0.45) 이고 눌러도 닫히지 않는다(NONE)
//   취소, 상품 추가(31:75258, 31:75261)와 취소, 상품 수정(31:73990, 31:73993)은 모두 CLOSE 다
//   수정 모달로 들어오는 연결은 Figma 에 없어서 회원권 줄의 연필 버튼으로 띄운다
// 수정 시안의 취소 버튼은 글자색(#666), 버튼 간격(10px)이 추가 시안과 달라 첫 프레임인 추가 시안(#131313, 8.98px)으로 맞췄다
// 입력칸 초기값: 추가는 비워서 시작하고(상품명은 Figma 안내 문구), 수정은 고른 회원권 값으로 시작한다
// 상품 추가: POST /api/owner/membership-products, 상품 수정: PATCH .../{id} (name, months, price. 04 화면별 API 127)
//   상품명(50자), 이용 기간(1개월 이상), 판매 가격은 서버가 꼭 받는 칸이라 채우기 전에는 누를 수 없다. 누를 수 없는 모습은 PT 상품 모달 저장 버튼과 같다
//   저장하면 회원권 상품 쿼리(정기 회원권 카드, 센터 미리보기)를 다시 받고 닫는다. 저장하는 동안은 닫지 않는다
// 틀, 제목 줄, 칸 이름, 입력칸, 단위 글자, 아래 버튼 띠와 취소 버튼은 같은 모양의 PT 상품, 상담 반려 모달과 같이 쓴다 (ownerClassNames 의 modal 클래스, 판매 가격은 OwnerPriceInput)

export const membershipModalModes = {
    add: 'add',
    edit: 'edit',
};

const texts = {
    [membershipModalModes.add]: {title: '회원권 추가', submitLabel: '상품 추가'},
    [membershipModalModes.edit]: {title: '회원권 수정', submitLabel: '상품 수정'},
};

const emptyValues = {name: '', months: '', price: '', partnerCenterId: ''};

// 상품명 최대 길이 (서버 규칙 name max:50)
const nameMaxLength = 50;

// 수정은 고른 회원권(정기 회원권 카드 줄 MembershipProduct) 값으로 시작한다. 숫자 칸은 글자로 둔다
const getFormValues = membership => {
    if (!membership) return emptyValues;
    return {name: membership.name, months: String(membership.months), price: String(membership.price), partnerCenterId: String(membership.partner_center_id ?? '')};
};

// 저장 요청 값
// 통합 이용 지점은 고를 수 있을 때만 보낸다
const toProductParams = (values, hasPartnerField) => ({
    name: values.name.trim(),
    months: Number(values.months),
    price: Number(values.price),
    ...(hasPartnerField && {partner_center_id: values.partnerCenterId === '' ? null : Number(values.partnerCenterId)}),
});

// mode: add, edit (membershipModalModes), isOpen: 열림, onClose: 닫기
// membership: 수정할 회원권 (정기 회원권 카드 줄). 추가는 없다
export default function SettingsMembershipModal({mode, isOpen, onClose, membership, onPauseRule}) {
    const fieldId = useId();
    const queryClient = useQueryClient();
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const [name, months, price] = useWatch({control, name: ['name', 'months', 'price']});
    const {title, submitLabel} = texts[mode];
    const titleId = `${fieldId}-title`;
    const isEdit = mode === membershipModalModes.edit;
    // 통합 회원권: 지점이 둘 이상이고 서버가 지점 규정 값을 줄 때(배포 뒤)만 같이 이용할 지점을 고른다
    const {data: center} = useOwnerCenterQuery();
    const centersQuery = useOwnerCentersQuery({enabled: isOpen});
    const otherCenters = (centersQuery.data ?? []).filter(item => item.id !== center?.id);
    const hasPartnerField = center?.multi_pause_rule !== undefined && otherCenters.length > 0;

    const saveMutation = useMutation({
        mutationFn: values => (isEdit ? ownerMembershipProductsApi.update(membership.id, toProductParams(values, hasPartnerField), {skipAlert: true}) : ownerMembershipProductsApi.store(toProductParams(values, hasPartnerField), {skipAlert: true})),
        onError: (error, values) => {
            if (!isEdit) queryClient.invalidateQueries({queryKey: ownerMembershipProductsQueryKey});
            confirmRetrySave(error, isEdit ? () => saveMutation.mutate(values) : null);
        },
        onSuccess: async () => {
            if (isEdit) showToast('변경 사항을 저장했습니다.');
            await queryClient.invalidateQueries({queryKey: ownerMembershipProductsQueryKey});
            onClose();
        },
    });
    const canSubmit = name.trim() !== '' && Number(months) >= 1 && price !== '' && !saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    // 열 때마다 입력칸을 처음 값으로 되돌린다 (추가는 빈 칸, 수정은 고른 회원권 값)
    useEffect(() => {
        if (isOpen) reset(getFormValues(membership));
    }, [isOpen, membership, reset]);

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`h-[77.324px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{title}</h2>
                <p className={`truncate ${modalDescriptionClassName}`}>기간제 정기 이용권</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <label htmlFor={`${fieldId}-name`} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>상품명</label>
                <input id={`${fieldId}-name`} type="text" autoComplete="off" placeholder="예) 정기 3개월" maxLength={nameMaxLength} {...register('name')} className={`px-[11.863px] ${modalInputClassName}`}/>

                <div className="mt-[13.022px] grid grid-cols-2 gap-[16px]">
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-months`} className={modalFieldLabelClassName}>이용 기간 (개월)</label>
                        <div className="relative">
                            {/* 이용 기간은 숫자만 남긴다 (PC 에서는 inputMode 가 숫자 자판을 띄우지 않는다) */}
                            <input
                                id={`${fieldId}-months`}
                                type="text"
                                inputMode="numeric"
                                maxLength={3}
                                autoComplete="off"
                                {...register('months', {onChange: event => setValue('months', extractNumber(event.target.value))})}
                                className={`pr-[39.487px] pl-[11.863px] ${modalInputClassName}`}
                            />
                            <span className={`right-[10.487px] ${modalUnitClassName}`}>개월</span>
                        </div>
                    </div>
                    <div className="min-w-0">
                        <label htmlFor={`${fieldId}-price`} className={modalFieldLabelClassName}>판매 가격</label>
                        <OwnerPriceInput control={control} name="price" id={`${fieldId}-price`}/>
                    </div>
                </div>

                {hasPartnerField && (
                    <>
                        <label htmlFor={`${fieldId}-partner`} className={`mt-[13.022px] ${modalFieldLabelClassName}`}>통합 이용 지점</label>
                        <select id={`${fieldId}-partner`} {...register('partnerCenterId')} className={`px-[8px] ${modalInputClassName}`}>
                            <option value="">이 지점만</option>
                            {otherCenters.map(item => <option key={item.id} value={item.id}>{item.name}에서도 이용</option>)}
                        </select>
                        <p className={`mt-[6px] ${modalDescriptionClassName}`}>고른 지점에도 같은 날짜의 회원권이 생기고, 매출은 판매한 지점에만 기록돼요.</p>
                    </>
                )}
            </div>

            {isEdit && membership && (
                <button type="button" onClick={() => onPauseRule(membership)} disabled={saveMutation.isPending} className={`mx-[24px] mt-[14px] cursor-pointer self-start underline ${modalDescriptionClassName}`}>휴회 조건 설정</button>
            )}

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                {/* PROT / Controls (Kind=Save). 다크 시안은 그림자가 없다. 누를 수 없는 모습은 PT 상품 모달 저장 버튼과 같다 */}
                <button type="button" onClick={handleSubmit(values => saveMutation.mutate(values))} disabled={!canSubmit} className={modalSaveButtonClassName}>
                    <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                    {submitLabel}
                </button>
            </div>
        </CenterModal>
    );
}

'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import BusinessNumberInput from "@/components/BusinessNumberInput";
import CenterModal from "@/components/app/CenterModal";
import {
    addressSearchButtonClassName,
    captionClassName,
    dialogTitleClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
    tertiaryTextClassName,
} from "@/components/owner/ownerClassNames";
import useAddress from "@/hooks/useAddress";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {BUSINESS_NUMBER_LENGTH, CENTER_ADDRESS_MAX_LENGTH, CENTER_LOCATION_MISSING_ALERT, CENTER_NAME_MAX_LENGTH} from "@/lib/util/constants";
import {showAlert} from "@/lib/util/dialog";
import {findCenterLocation} from "@/lib/util/kakaoMap";

// 지점 추가 모달. 헬스장 바꾸기 메뉴(OwnerGymSwitchMenu)의 지점 추가로 띄운다 (정해야할것 대표-2, 사용자 결정 12-11)
// 모양은 PT 상품 추가 모달(SettingsPtProductModal)과 같다 (틀, 제목 줄, 칸 이름, 입력칸, 아래 버튼 띠, 딤과 전환. ownerClassNames 의 modal 클래스)
// 칸은 센터 가입 1단계(SignUpGymForm)에서 휴대폰 인증을 뺀 헬스장 이름, 사업자 등록번호, 주소다. 로그인한 대표라 휴대폰 인증은 받지 않는다
//   대표 전화, 소개, 사진은 가입처럼 추가한 뒤 설정 헬스장 정보에서 넣는다
//   주소 검색은 다음 우편번호 팝업에서 고른 주소를 주소 칸에 넣는다 (useAddress, 설정 헬스장 정보와 같다)
// 세 칸을 다 채워야(사업자 등록번호 숫자 10자리) 지점 추가를 누를 수 있다. 열 때마다 빈 칸으로 시작한다
// 지점 추가: POST /api/owner/centers. 서버가 사업자 상태를 국세청에 확인하고 헬스장 코드를 발급한 뒤 지금 센터를 새 지점으로 바꾼다
//   센터 좌표는 보내기 직전에 주소로 찾는다 (findCenterLocation, 카카오 주소 검색). 찾지 못하면 좌표 없이 추가하고 가입과 같은 알림을 띄운다
//   계속사업자가 아닌 번호처럼 거절되면 서버 문구가 알림으로 뜨고 모달에 머문다
//   추가하면 응답 내 정보로 onAdded 를 부르고(헬스장 바꾸기 메뉴가 지점 고르기와 같이 지금 센터를 바꾸고 대표 웹 값을 다시 받은 뒤 코드 안내 모달을 띄운다) 모달을 닫는다
//   저장하는 동안(onAdded 가 끝날 때까지)은 닫지 않는다 (같은 지점이 두 번 생기지 않게)
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")

const emptyValues = {gymName: '', businessNumber: '', address: ''};

// isOpen: 열림, onClose: 닫기, onAdded(owner): 지점을 추가한 뒤 지금 센터가 바뀐 대표 내 정보로 부른다. Promise 를 돌려주면 끝날 때까지 기다린다
export default function OwnerCenterAddModal({isOpen, onClose, onAdded}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const {control, register, reset, setValue, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});
    const {open: openAddressSearch, isReady: isAddressSearchReady} = useAddress();

    const addMutation = useMutation({
        mutationFn: async (formValues) => {
            const address = formValues.address.trim();
            const location = await findCenterLocation(address);
            const response = await ownerCentersApi.store({
                center_name: formValues.gymName.trim(),
                business_number: formValues.businessNumber,
                address,
                latitude: location.latitude,
                longitude: location.longitude,
            });
            return {response, isLocationMissing: location.latitude === null};
        },
        onSuccess: async ({response, isLocationMissing}) => {
            if (isLocationMissing) showAlert(CENTER_LOCATION_MISSING_ALERT);
            // 헬스장 바꾸기 메뉴가 응답 내 정보로 지금 센터를 바꾸고 대표 웹 값을 다시 받는 동안 저장이 끝나지 않는다
            await onAdded(response.data.data);
            onClose();
        },
    });

    const canSubmit = values.gymName.trim() !== ''
        && values.businessNumber.length === BUSINESS_NUMBER_LENGTH
        && values.address.trim() !== ''
        && !addMutation.isPending;

    const closeModal = () => {
        if (!addMutation.isPending) onClose();
    };

    const searchAddress = async () => {
        const result = await openAddressSearch();
        if (result) setValue('address', result.address);
    };

    // 열 때마다 빈 칸으로 되돌린다
    useEffect(() => {
        if (isOpen) reset(emptyValues);
    }, [isOpen, reset]);

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            <div className={`h-[77.324px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>지점 추가</h2>
                <p className={`truncate ${modalDescriptionClassName}`}>새 지점을 등록하면 헬스장 코드가 발급돼요.</p>
            </div>

            <div className="pr-[23.81px] pl-[24.02px]">
                <label htmlFor={`${fieldId}-name`} className={`mt-[19.006px] ${modalFieldLabelClassName}`}>헬스장 이름</label>
                <input id={`${fieldId}-name`} type="text" autoComplete="organization" placeholder="예) 스트롱핏 역삼점" maxLength={CENTER_NAME_MAX_LENGTH} {...register('gymName')} className={`px-[11.863px] ${modalInputClassName}`}/>

                <label htmlFor={`${fieldId}-business`} className={`mt-[13.022px] ${modalFieldLabelClassName}`}>사업자 등록번호</label>
                <BusinessNumberInput control={control} name="businessNumber" id={`${fieldId}-business`} placeholder="숫자 10자리" labelClassName="block" className={`px-[11.863px] ${modalInputClassName}`}/>
                <p className={`mt-[4px] font-normal ${captionClassName} ${tertiaryTextClassName}`}>사업자 진위 확인 후 등록이 완료됩니다.</p>

                <label htmlFor={`${fieldId}-address`} className={`mt-[13.022px] ${modalFieldLabelClassName}`}>주소</label>
                <div className="flex items-end gap-[8.201px]">
                    <input id={`${fieldId}-address`} type="text" autoComplete="street-address" maxLength={CENTER_ADDRESS_MAX_LENGTH} {...register('address')} className={`flex-1 px-[11.863px] ${modalInputClassName}`}/>
                    <button type="button" onClick={searchAddress} disabled={!isAddressSearchReady} className={addressSearchButtonClassName}>
                        주소 검색
                    </button>
                </div>
            </div>

            <div className={modalFooterClassName}>
                <button type="button" onClick={closeModal} disabled={addMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                    취소
                </button>
                <button type="button" onClick={handleSubmit(formValues => addMutation.mutate(formValues))} disabled={!canSubmit} className={modalSaveButtonClassName}>
                    <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                    지점 추가
                </button>
            </div>
        </CenterModal>
    );
}

'use client';

import {useEffect, useId} from "react";
import {useForm, useWatch} from "react-hook-form";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import ThemeImg from "@/components/ThemeImg";
import CenterModal from "@/components/app/CenterModal";
import {ownerCenterQueryKey} from "@/hooks/useOwnerCenterQuery";
import ownerCentersApi from "@/lib/api/owner/ownerCentersApi";
import {TOSS_CLIENT_KEY_PREFIX, TOSS_SECRET_KEY_PREFIX} from "@/lib/util/constants";
import {
    captionClassName,
    dialogTitleClassName,
    errorTextClassName,
    modalCancelButtonClassName,
    modalDescriptionClassName,
    modalFieldLabelClassName,
    modalFooterClassName,
    modalInputClassName,
    modalInvalidInputClassName,
    modalPanelClassName,
    modalSaveButtonClassName,
    modalTitleBarClassName,
} from "@/components/owner/ownerClassNames";

// 토스페이먼츠 키 등록 모달. 설정 헬스장 정보의 토스페이먼츠 결제 카드(SettingsTossPaymentsCard)의 키 등록, 키 변경으로 띄운다 (사용자 결정 12-11)
// Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면")
//   모양은 결제 환불 모달(PaymentRefundModal)처럼 회원권 추가 모달의 틀, 제목 줄, 칸 이름, 입력칸, 버튼 띠를 쓴다
// 토스페이먼츠 개발자센터 API 키 메뉴의 주문서형, 결제창형 연동 라이브 키(클라이언트 키 live_gck_, 시크릿 키 live_gsk_)를 받는다. 운영서버의 회원앱 결제창(결제위젯)이 이 키로 뜬다
//   로컬과 개발서버도 라이브 키만 받는다. 그 서버는 등록한 키를 쓰지 않고 .env 의 토스 테스트 키로 결제한다 (사용자 지시 12-11, 백엔드 CenterTossKey::CLIENT_KEY_PREFIX)
//   앞부분이 다른 키(테스트 키 test_, API 개별 연동 키 ck, sk)를 넣으면 입력칸 아래에 넣을 키를 알리고 등록을 누를 수 없다. 서버도 같은 기준으로 거절한다
// 등록: PATCH /api/owner/center/toss-key (client_key, secret_key). 같은 클라이언트 키면 시크릿 키만 바뀌고, 다른 클라이언트 키면 쓰던 키를 해제하고 새로 등록한다
//   등록하면 센터 정보를 다시 받아(카드의 클라이언트 키) 닫는다. 등록하는 동안은 닫지 않는다. 시크릿 키는 서버가 암호화해 저장하고 화면에 다시 보여주지 않아 열고 닫을 때마다 칸을 비운다

// 서버가 받는 키 최대 길이 (CenterTossKey::KEY_MAX_LENGTH)
const tossKeyMaxLength = 100;

const emptyValues = {clientKey: '', secretKey: ''};

const keyFields = [
    {name: 'clientKey', label: '클라이언트 키', prefix: TOSS_CLIENT_KEY_PREFIX},
    {name: 'secretKey', label: '시크릿 키', prefix: TOSS_SECRET_KEY_PREFIX},
];

// isOpen: 열림, onClose: 닫기, isRegistered: 연 때 등록한 키가 있었는지 (제목이 키 변경이 된다)
export default function SettingsTossKeyModal({isOpen, onClose, isRegistered}) {
    const fieldId = useId();
    const titleId = `${fieldId}-title`;
    const queryClient = useQueryClient();
    const {control, register, reset, handleSubmit} = useForm({defaultValues: emptyValues});
    const values = useWatch({control});

    // 열고 닫을 때마다 칸을 비운다. 닫은 모달도 숨긴 채 화면에 남아서(CenterModal) 넣은 시크릿 키가 다음에 열 때까지 남지 않게 닫을 때도 비운다
    useEffect(() => {
        reset(emptyValues);
    }, [isOpen, reset]);

    const saveMutation = useMutation({
        mutationFn: formValues => ownerCentersApi.updateTossKey({client_key: formValues.clientKey.trim(), secret_key: formValues.secretKey.trim()}),
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ownerCenterQueryKey});
            onClose();
        },
    });

    // 칸마다 넣은 값(앞뒤 공백 뺌)과 앞부분이 맞는지. 비어 있으면 안내 없이 등록만 막는다
    const fieldStates = keyFields.map(field => {
        const trimmedValue = values[field.name].trim();

        return {...field, isEmpty: trimmedValue === '', isInvalid: trimmedValue !== '' && !trimmedValue.startsWith(field.prefix)};
    });
    const canSubmit = fieldStates.every(field => !field.isEmpty && !field.isInvalid) && !saveMutation.isPending;

    const closeModal = () => {
        if (!saveMutation.isPending) onClose();
    };

    return (
        <CenterModal
            isOpen={isOpen}
            onClose={closeModal}
            dimClassName="bg-[rgba(0,0,0,0.45)]"
            labelledBy={titleId}
            panelClassName={modalPanelClassName}
        >
            {/* 회원권 모달 제목 줄(77.324px). 안내 문구가 줄을 바꾸면 늘어나도록 높이 대신 아래 여백을 둔다 */}
            <div className={`min-h-[77.324px] pb-[16.903px] ${modalTitleBarClassName}`}>
                <h2 id={titleId} className={`truncate ${dialogTitleClassName}`}>{isRegistered ? '토스페이먼츠 키 변경' : '토스페이먼츠 키 등록'}</h2>
                <p className={`break-keep ${modalDescriptionClassName}`}>토스페이먼츠 개발자센터 API 키 메뉴의 주문서형, 결제창형 연동 키를 입력해주세요.</p>
            </div>

            <form
                onSubmit={handleSubmit(formValues => {
                    if (canSubmit) saveMutation.mutate(formValues);
                })}
            >
                <div className="pr-[23.81px] pl-[24.02px]">
                    {fieldStates.map((field, index) => {
                        const inputId = `${fieldId}-${field.name}`;
                        const errorId = `${inputId}-error`;

                        return (
                            <div key={field.name} className={index === 0 ? 'mt-[19.006px]' : 'mt-[13.022px]'}>
                                <label htmlFor={inputId} className={modalFieldLabelClassName}>{field.label}</label>
                                <input
                                    id={inputId}
                                    type="text"
                                    autoComplete="off"
                                    autoCapitalize="off"
                                    spellCheck={false}
                                    maxLength={tossKeyMaxLength}
                                    placeholder={`${field.prefix} 로 시작하는 키`}
                                    aria-invalid={field.isInvalid}
                                    aria-describedby={field.isInvalid ? errorId : undefined}
                                    {...register(field.name)}
                                    className={`px-[11.863px] ${field.isInvalid ? modalInvalidInputClassName : modalInputClassName}`}
                                />
                                {field.isInvalid && (
                                    <p id={errorId} className={`mt-[8px] font-normal break-keep ${captionClassName} ${errorTextClassName}`}>
                                        {`${field.prefix} 로 시작하는 라이브 키를 입력해주세요`}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className={modalFooterClassName}>
                    <button type="button" onClick={closeModal} disabled={saveMutation.isPending} className={`${modalCancelButtonClassName} disabled:cursor-default`}>
                        취소
                    </button>
                    {/* PROT / Controls (Kind=Save). 누를 수 없는 모습은 PT 상품 모달 저장 버튼과 같다 */}
                    <button type="submit" disabled={!canSubmit} className={modalSaveButtonClassName}>
                        <ThemeImg className="size-[16px] flex-none" src="/images/trainer-products/icon_check.svg" darkSrc="/images/trainer-products/icon_check_dark.svg" width={16} height={16} alt=""/>
                        등록
                    </button>
                </div>
            </form>
        </CenterModal>
    );
}

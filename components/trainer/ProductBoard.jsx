'use client';

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import ProductCard, {ProductCardSkeleton} from "@/components/trainer/ProductCard";
import ProductFormModal from "@/components/trainer/ProductFormModal";
import TrainerDialog, {useTrainerDialog} from "@/components/trainer/TrainerDialog";
import {formatNumber} from "@/lib/util/utils";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerPtProductsApi from "@/lib/api/trainer/trainerPtProductsApi";

/*
 * PT 상품 관리 화면(1:8856)의 상품 목록과 상품 등록하기 버튼, 두 버튼이 띄우는 상품 등록(1:15072), 수정(1:15020) 모달 (10 화면별 API 84, 85)
 * Figma 프로토타입: 상품 등록하기 → 상품 등록 모달, 수정하기 → 상품 수정 모달 (가운데, DISSOLVE 0.3초 EASE_OUT)
 * 목록과 PT 상품 (N) 개수: GET /api/trainer/pt-products. 지금 센터의 내 상품이 숨긴 상품까지 순서대로 모두 온다
 * 상품 API 는 지금 센터가 없으면 거절해서 근무 중인 헬스장이 없으면 부르지 않고 안내를 그린다 (등록하기 버튼도 두지 않는다). 지금 센터를 서버 값으로 맞추는 동안에는 목록 자리를 그린다
 * 노출 스위치, 등록, 수정, 삭제가 ['trainer', 'pt-products'] 를 무효화한다 (ProductCard, ProductFormModal). 대표도 상품을 고칠 수 있지만 자주 바뀌는 값이 아니라 기본 staleTime(30초)을 따른다
 */

// 받기 전 카드 수 (Figma 예시 3개)
const skeletonProductCount = 3;

const titleClassName = 'mt-[20.99px] font-extrabold whitespace-nowrap text-[length:var(--prot-title-fontsize)] leading-[var(--prot-title-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]';

const productListClassName = 'mt-[12.433px] flex flex-col gap-[10px]';

export default function ProductBoard() {
    const {isChecked, hasCenter, canLoadCenterData} = useTrainerCenterStatus();
    const {data: products, isError} = useQuery({
        queryKey: ['trainer', 'pt-products'],
        queryFn: () => trainerPtProductsApi.index().then(response => response.data.data),
        enabled: canLoadCenterData,
    });
    const isLoading = !isChecked || (hasCenter && products === undefined && !isError);
    const [isModalOpen, setIsModalOpen] = useState(false);
    // 수정할 상품. null 이면 상품 등록 모달이다. 닫는 동안 내용이 바뀌지 않게 닫을 때는 그대로 둔다
    const [editingProduct, setEditingProduct] = useState(null);
    const {openDialog, dialogProps} = useTrainerDialog();
    const router = useRouter();

    // 저장한 뒤 창 (Figma 1876:53341 등록 완료, 1876:53350 수정 완료). 삭제 뒤에는 창이 없다
    const onSaved = (isEdit, values) => openDialog({
        title: isEdit ? '상품을 수정했어요' : '개별 PT를 등록했어요',
        description: isEdit
            ? '수정한 내용은 새로 구매한 이용권부터 적용돼요.'
            : `${values.name} · ${formatNumber(values.price)}원\n회당 ${formatNumber(Math.round(values.price / values.lesson_count))}원으로 판매해요.`,
        confirmLabel: '상품 목록 보기',
        cancelLabel: '마이로',
        onCancel: () => router.push('/trainer/mypage'),
    });
    const hiddenCount = (products ?? []).filter(product => product.is_visible !== 1).length;
    const heading = products === undefined || !hasCenter ? '개별 PT'
        : products.length === 0 ? '내 수업 0개'
        : `판매 중 ${products.length - hiddenCount}개${hiddenCount > 0 ? ` · 숨김 ${hiddenCount}개` : ''}`;

    const openCreateModal = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    return (
        <>
            {/* 받기 전과 센터가 없을 때는 개수 없이 그린다 */}
            <h2 className={titleClassName}>{heading}</h2>

            {isChecked && !hasCenter && <NoCenterNotice className="mt-[12.433px]"/>}

            {isLoading && (
                <ul aria-busy="true" className={productListClassName}>
                    {Array.from({length: skeletonProductCount}, (_, index) => <ProductCardSkeleton key={index}/>)}
                </ul>
            )}

            {/* 불러오기 실패 문구는 axiosInstance 가 알림으로 띄운다 */}
            {hasCenter && products !== undefined && products.length === 0 && <EmptyNotice className="mt-[12.433px] whitespace-pre-line">{'아직 등록한 개별 PT가 없어요.\n수업 횟수와 판매 가격을 입력해 주세요.'}</EmptyNotice>}

            {hasCenter && products !== undefined && products.length > 0 && (
                <ul className={productListClassName}>
                    {products.map(product => (
                        <ProductCard key={product.id} product={product} onEdit={() => openEditModal(product)} openDialog={openDialog}/>
                    ))}
                </ul>
            )}

            {/* 근무 중인 헬스장이 없으면 상품을 만들 수 없어 등록하기를 두지 않는다 */}
            {(!isChecked || hasCenter) && (
                <>
                    {/* PROT / Controls / Patterns (Kind=Add outline). Figma 는 카드(350.003px)보다 4.005px 좁고 왼쪽에 붙어 있다
                        Figma 글자 묶음은 가운데보다 0.42px 오른쪽, 위에서 15.75px 에 있다. + 는 10.502px 자리에 선 두께만큼 넓은 12.453px 그림이다 */}
                    <button type="button" aria-haspopup="dialog" onClick={openCreateModal} className="mt-[10px] flex h-[51.996px] w-full cursor-pointer items-start justify-center rounded-[16.568px] border-[1.381px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] pt-[15.75px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <span className="relative left-[0.42px] flex items-center gap-[var(--prot-shared-itemspacing-10,10px)]">
                            <span className="relative size-[10.502px] flex-none">
                                {/* + 는 밝은 시안과 다크 시안이 같은 그림이다 */}
                                <Img className="absolute -top-[0.976px] -left-[0.976px] size-[12.453px] max-w-none" src="/images/trainer-profile/icon_add.svg" width={12} height={12} alt=""/>
                            </span>
                            <span className="font-bold whitespace-nowrap text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">개별 PT 등록</span>
                        </span>
                    </button>
                </>
            )}

            <ProductFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} product={editingProduct} openDialog={openDialog} onSaved={onSaved}/>
            <TrainerDialog {...dialogProps}/>
        </>
    );
}

'use client';

import {useState} from "react";
import ThemeImg from "@/components/ThemeImg";
import EmptyNotice from "@/components/app/EmptyNotice";
import Skeleton from "@/components/app/Skeleton";
import OwnerDotBadge from "@/components/owner/OwnerDotBadge";
import SettingsPtProductModal, {ptProductModalModes} from "@/components/owner/SettingsPtProductModal";
import useOwnerPtProductsQuery from "@/hooks/useOwnerPtProductsQuery";
import {formatPtPeriod} from "@/lib/util/ptPeriod";
import {formatWon, getNameInitial} from "@/lib/util/utils";
import {badgeTones, borderColorClassName, primaryTextClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

const skeletonProductCount = 2;

const productBoxClassName = `flex w-[360px] max-w-full flex-col gap-[var(--prot-shared-itemspacing-8,8px)] rounded-[var(--prot-shared-cornerradius-24-0350341796875,24.035px)] border-[1.717px] px-[18.283px] pt-[14.283px] pb-[14.283px] ${borderColorClassName}`;

// className: 바깥 여백
export default function SettingsPtProductCard({className = ''}) {
    const {data: products, isLoading} = useOwnerPtProductsQuery();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState(ptProductModalModes.add);
    const [editingProduct, setEditingProduct] = useState(null);

    const openAddModal = () => {
        setModalMode(ptProductModalModes.add);
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const openEditModal = product => {
        setModalMode(ptProductModalModes.edit);
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    return (
        <>
            {/* PROT / Card. 다크 시안은 그림자가 더 진하고 위쪽 안쪽 그림자가 있다 */}
            <section className={`flex flex-col gap-[var(--prot-shared-itemspacing-16,16px)] rounded-[var(--prot-shared-cornerradius-30-90218734741211,30.902px)] border-[1.717px] bg-[var(--prot-color-surface-default)] p-[20.283px] drop-shadow-[0px_1.717px_1.717px_rgba(23,23,23,0.04)] dark:bg-[var(--prot-dark-surface-elevated)] dark:shadow-[inset_0px_1px_0px_0px_rgba(255,255,255,0.05)] dark:drop-shadow-[0px_4px_6px_rgba(20,20,20,0.2)] ${borderColorClassName} ${className}`}>
                {/* Figma 제목과 버튼은 높이 33px 띠 위쪽으로 나와 있다 */}
                <div className={`flex h-[33px] items-start justify-between gap-[12px] border-b-[0.981px] ${borderColorClassName}`}>
                    <h2 className={`-mt-[3.395px] -ml-[0.477px] min-w-0 truncate font-extrabold text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] ${primaryTextClassName}`}>등록된 PT 상품</h2>
                    {/* PROT / Controls (Kind=Add compact). PT 상품 추가 모달을 빈 칸으로 띄운다 */}
                    <button type="button" aria-haspopup="dialog" onClick={openAddModal} className={`-mt-[10.036px] mr-[1.633px] flex h-[36.018px] w-[119.557px] flex-none cursor-pointer items-center justify-center gap-[12px] rounded-[17.168px] border-[1.717px] border-[var(--prot-color-supporting-0f172a-alpha-7)] bg-[var(--prot-color-surface-default)] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${primaryTextClassName} dark:border-[var(--prot-dark-surface-selected)] dark:bg-[var(--prot-dark-surface-elevated)]`}>
                        <ThemeImg className="size-[16px] flex-none" src="/images/owner-settings/icon_add.svg" darkSrc="/images/owner-settings/icon_add_dark.svg" width={16} height={16} alt=""/>
                        PT 상품 추가
                    </button>
                </div>

                <ul aria-busy={isLoading} className="flex flex-wrap gap-[var(--prot-shared-itemspacing-16,16px)]">
                    {isLoading && Array.from({length: skeletonProductCount}, (_, index) => (
                        <li key={index} className={productBoxClassName}>
                            <Skeleton className="my-[4px] h-[16px] w-[96px] rounded-[4px]"/>
                            <Skeleton className="my-[4px] h-[24px] w-[120px] rounded-[6px]"/>
                            <Skeleton className="my-[3px] h-[14px] w-[160px] rounded-[4px]"/>
                            <div className={`flex h-[42px] items-center gap-[8px] border-t-[0.981px] ${borderColorClassName}`}>
                                <Skeleton className="size-[26px] flex-none rounded-[13px]"/>
                                <Skeleton className="h-[14px] w-[56px] rounded-[4px]"/>
                            </div>
                        </li>
                    ))}
                    {products !== undefined && products.length === 0 && <li><EmptyNotice>아직 등록한 PT 상품이 없어요</EmptyNotice></li>}
                    {products !== undefined && products.map(product => (
                        <li key={product.id} className={productBoxClassName}>
                            {/* 상품 이름은 API 값이라 길면 줄을 바꾼다. 숨김 뱃지는 이름 첫 줄 오른쪽에 둔다 */}
                            <div className="flex items-start gap-[8px]">
                                <p className={`min-w-0 flex-1 wrap-anywhere font-extrabold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)] ${primaryTextClassName}`}>{product.name}</p>
                                {product.is_visible === 0 && <OwnerDotBadge label="숨김" tone={badgeTones.inactive} className="h-[24px] flex-none items-center px-[8px]"/>}
                            </div>
                            <p className={`font-extrabold text-[length:var(--prot-heading-fontsize)] leading-[var(--prot-heading-lineheight)] ${primaryTextClassName}`}>{formatWon(product.price)}</p>
                            <p className={`font-normal text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${secondaryTextClassName}`}>{`회당 ${formatWon(product.price_per_lesson)} / ${product.valid_days === 0 ? '' : '유효 '}${formatPtPeriod(product)}`}</p>
                            <div className={`flex h-[42px] items-center gap-[12px] border-t-[0.981px] ${borderColorClassName}`}>
                                <div className="flex min-w-0 flex-1 items-center gap-[var(--prot-shared-itemspacing-8,8px)]">
                                    <span className="flex size-[26px] flex-none items-center justify-center rounded-[var(--prot-shared-cornerradius-13,13px)] bg-[var(--prot-color-text-secondary)] font-extrabold text-[length:var(--prot-caption-fontsize)] leading-[var(--prot-caption-lineheight)] text-[color:var(--prot-color-text-inverse)] dark:bg-[var(--prot-dark-background-secondary)] dark:text-[color:var(--prot-dark-text-secondary)]">{getNameInitial(product.trainer.name)}</span>
                                    <span className={`min-w-0 truncate font-semibold text-[length:var(--prot-bodysmall-fontsize)] leading-[var(--prot-bodysmall-lineheight)] ${primaryTextClassName}`}>{product.trainer.name}</span>
                                </div>
                                {/* PROT / Badge (Kind=Badge 8). Figma 수정본은 글자가 Label small SemiBold(12px), 높이 35.43px, 양옆 여백 16px 다 (12-10 대조) */}
                                {/* PT 상품 수정 모달을 이 상품 값으로 띄운다 */}
                                <button type="button" aria-label={`${product.name} 수정`} aria-haspopup="dialog" onClick={() => openEditModal(product)} className={`flex h-[35.43px] flex-none cursor-pointer items-center justify-center gap-[4px] rounded-[var(--prot-shared-cornerradius-13-734305381774902,13.734px)] border-[1.717px] bg-[var(--prot-color-surface-default)] px-[16px] font-semibold whitespace-nowrap text-[length:var(--prot-labelsmall-fontsize)] leading-[var(--prot-labelsmall-lineheight)] ${primaryTextClassName} dark:bg-[var(--prot-dark-surface-elevated)] ${borderColorClassName}`}>
                                    <ThemeImg className="size-[13.013px] max-w-none flex-none" src="/images/owner-settings/icon_edit.svg" darkSrc="/images/owner-settings/icon_edit_dark.svg" width={13} height={13} alt=""/>
                                    수정
                                </button>
                            </div>
                        </li>
                        ))}
                </ul>
            </section>

            {/* PT 상품 추가, 수정. Figma 에 시안이 없어 기존 대표 웹 부품으로 새로 만든 화면이다 (퍼블리싱 결정 대표웹.md "Figma 없이 만든 화면") */}
            <SettingsPtProductModal mode={modalMode} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} product={editingProduct}/>
        </>
    );
}

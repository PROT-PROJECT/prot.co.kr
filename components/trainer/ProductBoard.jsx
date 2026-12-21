'use client';

import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import Img from "@/components/Img";
import EmptyNotice from "@/components/app/EmptyNotice";
import NoCenterNotice from "@/components/trainer/NoCenterNotice";
import ProductCard, {ProductCardSkeleton} from "@/components/trainer/ProductCard";
import ProductFormModal from "@/components/trainer/ProductFormModal";
import useTrainerCenterStatus from "@/hooks/useTrainerCenterStatus";
import trainerPtProductsApi from "@/lib/api/trainer/trainerPtProductsApi";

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
    const [editingProduct, setEditingProduct] = useState(null);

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
            <h2 className={titleClassName}>{products === undefined || !hasCenter ? 'PT 상품' : `PT 상품 (${products.length})`}</h2>

            {isChecked && !hasCenter && <NoCenterNotice className="mt-[12.433px]"/>}

            {isLoading && (
                <ul aria-busy="true" className={productListClassName}>
                    {Array.from({length: skeletonProductCount}, (_, index) => <ProductCardSkeleton key={index}/>)}
                </ul>
            )}

            {hasCenter && products !== undefined && products.length === 0 && <EmptyNotice className="mt-[12.433px]">아직 등록한 상품이 없어요</EmptyNotice>}

            {hasCenter && products !== undefined && products.length > 0 && (
                <ul className={productListClassName}>
                    {products.map(product => (
                        <ProductCard key={product.id} product={product} onEdit={() => openEditModal(product)}/>
                    ))}
                </ul>
            )}

            {(!isChecked || hasCenter) && (
                <>
                    <button type="button" aria-haspopup="dialog" onClick={openCreateModal} className="mt-[10px] flex h-[51.996px] w-[calc(100%-4.005px)] cursor-pointer items-start justify-center rounded-[16.568px] border-[1.381px] border-[var(--prot-color-brand-primary)] bg-[var(--prot-color-surface-default)] pt-[15.75px] dark:border-[var(--prot-dark-brand-primary)] dark:bg-[var(--prot-dark-surface-elevated)]">
                        <span className="relative left-[0.42px] flex items-center gap-[var(--prot-shared-itemspacing-10,10px)]">
                            <span className="relative size-[10.502px] flex-none">
                                <Img className="absolute -top-[0.976px] -left-[0.976px] size-[12.453px] max-w-none" src="/images/trainer-profile/icon_add.svg" width={12} height={12} alt=""/>
                            </span>
                            <span className="font-bold whitespace-nowrap text-[length:var(--prot-labellarge-fontsize)] leading-[var(--prot-labellarge-lineheight)] text-[color:var(--prot-light-brand-cta-accessible)] dark:text-[color:var(--prot-dark-text-primary)]">상품 등록하기</span>
                        </span>
                    </button>
                </>
            )}

            <ProductFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} product={editingProduct}/>
        </>
    );
}

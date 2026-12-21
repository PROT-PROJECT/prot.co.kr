import BackButton from "@/components/app/BackButton";
import ProductBoard from "@/components/trainer/ProductBoard";

export default function Page() {
    return (
        <div className="pb-[24px]">
            <header className="relative pt-[15.01px] pl-[19px]">
                <BackButton fallbackHref="/trainer/mypage"/>
                <h1 className="pointer-events-none absolute top-[12.14px] right-[1.26px] left-0 text-center font-bold whitespace-nowrap text-[length:var(--prot-titlesmall-fontsize)] leading-[var(--prot-titlesmall-lineheight)] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">PT 상품 관리</h1>
            </header>

            <main className="mr-[19.997px] ml-[20px]">
                <ProductBoard/>
            </main>
        </div>
    );
}

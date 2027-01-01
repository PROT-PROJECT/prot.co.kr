'use client';

import {useQuery, useQueryClient} from "@tanstack/react-query";
import BackButton from "@/components/app/BackButton";
import ContractDocument from "@/components/contract/ContractDocument";
import {myContractsQueryKey} from "@/components/contract/MyContracts";
import contractsApi from "@/lib/api/contractsApi";

export default function MyContract({id}) {
    const queryClient = useQueryClient();
    const {data, isError} = useQuery({queryKey: [...myContractsQueryKey, id], queryFn: () => contractsApi.show(id).then(response => response.data.data), retry: false});

    return (
        <div className="px-[20px] pb-[40px] text-[color:var(--prot-color-text-primary)] dark:text-[color:var(--prot-dark-text-primary)]">
            <header className="grid grid-cols-[1fr_auto_1fr] items-start pt-[8px]">
                <BackButton fallbackHref="/mypage/membership" className="mt-[2px]"/>
                <h1 className="font-bold text-[length:var(--prot-body-fontsize)] leading-[var(--prot-body-lineheight)]">계약서</h1>
            </header>
            <div className="mt-[20px]">
                {isError && <p>계약서를 불러오지 못했어요.</p>}
                {data && <ContractDocument contract={data} onSign={params => contractsApi.sign(id, params)} onSigned={() => queryClient.invalidateQueries({queryKey: myContractsQueryKey})}/>}
            </div>
        </div>
    );
}

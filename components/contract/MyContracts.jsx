'use client';

import Link from "next/link";
import {useQuery} from "@tanstack/react-query";
import contractsApi from "@/lib/api/contractsApi";

export const myContractsQueryKey = ['member-contracts'];

// 회원앱 계약서 목록. 계약서가 하나도 없거나 서버에 기능이 없으면 아무것도 그리지 않는다
export default function MyContracts({className}) {
    const {data} = useQuery({queryKey: myContractsQueryKey, queryFn: () => contractsApi.mine().then(response => response.data.data), retry: false});

    if (!data?.length) return null;

    return (
        <ul className={className}>
            {data.map(contract => (
                <li key={contract.id}>
                    <Link href={`/mypage/contracts/${contract.id}`} className="flex items-center justify-between gap-[12px] py-[6px]">
                        <span className="min-w-0 truncate">{contract.summary.product.name} 계약서 · {contract.center_name}</span>
                        <span className={`flex-none font-bold ${contract.signed_at === null ? 'text-[color:var(--prot-color-brand-primary)] dark:text-[color:var(--prot-dark-brand-primary)]' : 'opacity-60'}`}>
                            {contract.signed_at === null ? '서명 필요' : '서명 완료'}
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

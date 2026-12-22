import Skeleton from "@/components/app/Skeleton";
import OwnerPagination from "@/components/owner/OwnerPagination";
import {bodySmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

// 대표 웹 목록 카드 아래 인원(건수) 글자와 페이지 번호 줄. 페이지 번호는 카드 가운데에 둔다
// 회원 관리(1:2556), 트레이너 관리(1:2972), 결제 내역(1:3427), 공지·이벤트(1:13819)가 같이 쓴다
// 줄 위아래 여백, 인원 글자와 페이지 번호의 자리는 Figma 값이 화면마다 달라 쓰는 쪽이 정한다

// countLabel: 인원 글자 (예: 1 - 10 / 312 명, utils.js 의 formatListCountLabel). 목록을 받기 전이면 null 이고 그 자리에 스켈레톤을 둔다
// page, lastPage, onChangePage: 페이지 번호 (OwnerPagination)
// className: 줄 위아래 여백, countClassName: 인원 글자 자리, paginationClassName: 페이지 번호 자리
export default function OwnerListFooter({countLabel, page, lastPage, onChangePage, className, countClassName, paginationClassName = ''}) {
    return (
        <div className={`grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start ${className}`}>
            {countLabel === null ? (
                <div className={`flex h-[var(--prot-bodysmall-lineheight)] items-center ${countClassName}`}>
                    <Skeleton className="h-[70%] w-[110px] rounded-[4px]"/>
                </div>
            ) : (
                <p className={`truncate font-normal ${bodySmallClassName} ${secondaryTextClassName} ${countClassName}`}>{countLabel}</p>
            )}
            <OwnerPagination page={page} lastPage={lastPage} onChangePage={onChangePage} className={paginationClassName}/>
        </div>
    );
}

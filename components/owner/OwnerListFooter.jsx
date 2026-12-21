import Skeleton from "@/components/app/Skeleton";
import OwnerPagination from "@/components/owner/OwnerPagination";
import {bodySmallClassName, secondaryTextClassName} from "@/components/owner/ownerClassNames";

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

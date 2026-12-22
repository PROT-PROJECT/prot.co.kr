import {useEffect, useRef} from "react";

export const getLast = (data) => data?.pages?.[0]?.data[0];

export default function InfinitePagination({isFetchingNextPage, hasNextPage, fetchNextPage}) {
    const observerRef = useRef(null);
    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            },
            {threshold: 0.1}
        );

        const currentTarget = observerRef.current;
        if (currentTarget) {
            observer.observe(currentTarget);
        }

        return () => {
            if (currentTarget) {
                observer.unobserve(currentTarget);
            }
        };
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);
    return (
        <>
            {isFetchingNextPage && (
                <div style={{textAlign: 'center', padding: '20px'}}>
                    {/*<p>로딩중...</p>*/}
                </div>
            )}
            <div ref={observerRef} style={{height: '1px', width: '100%'}}></div>
        </>
    )
}
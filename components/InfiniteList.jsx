'use client'
import {Fragment} from "react";

export default function InfiniteList({data, renderer}) {
    return (
        <>
            {
                data?.pages.map((page, pageIndex) =>
                    <Fragment key={pageIndex}>
                        {page.data?.map(renderer)}
                    </Fragment>
                )
            }
        </>
    )
}
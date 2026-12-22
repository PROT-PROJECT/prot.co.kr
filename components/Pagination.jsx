import { useEffect, useState } from "react";

export default function Pagination({ meta, form, setForm }) {
    const [pages, setPages] = useState([]);
    const [currentSection, setCurrentSection] = useState(0);

    // 페이지 섹션을 설정하는 함수 (한 섹션당 10개 페이지)
    function setPagesSections() {
        const unit = 10;
        const sections = [];
        let items = [];

        for (let i = 1; i <= meta.last_page; i++) {
            items.push(i);
            if (items.length >= unit || i === meta.last_page) {
                sections.push(items);
                items = [];
            }
        }
        setPages(sections);
    }

    useEffect(() => {
        setPagesSections();
    }, [meta]);

    /*
     * 한 페이지뿐이면 넘길 곳이 없어 그리지 않는다.
     * 그리기 조건을 사용처마다 적으면({meta.last_page > 1 && <Pagination />}) 화면마다 기준이 갈리고 새 화면에서 빠뜨린다
     * (마리오부킹에서 4곳만 숨기고 20여 곳은 쪽이 하나여도 '1' 을 그리던 것을 2026-11-19 컴포넌트 안으로 모음).
     * 목록 기본값 initialState 에도 meta(last_page 1)가 있어 받기 전에도 그대로 넘기면 되고, 기본값 없이 늦게 받는 조회는 사용처에서 {data && <Pagination meta={data.meta} />} 로 받은 뒤에만 그린다.
     * 1쪽이 아니면 한 페이지여도 그린다: 2쪽의 마지막 행을 지우거나 옛 ?page=3 링크로 오면 서버(Laravel paginate)가 current_page 2, last_page 1 을 돌려주는데,
     * 그때 숨기면 빈 목록에서 1쪽으로 돌아갈 버튼이 없다.
     * 훅(useState, useEffect)보다 뒤에 둔다. 앞에 두면 쪽 수가 바뀔 때 훅 호출 수가 달라져 React 가 오류를 낸다
     */
    if (meta.last_page <= 1 && meta.current_page <= 1) return null;

    function pageClass(page) {
        return meta.current_page === page ? "m-page active" : "m-page";
    }

    function paginate(page) {
        setForm({
            ...form,
            page: page,
        });

        document.querySelector("html").scrollTop = 0;
    }

    function first() {
        paginate(1);
        setCurrentSection(0);
    }

    function prev() {
        if (meta.current_page > 1) {
            paginate(meta.current_page - 1);
            if (meta.current_page % 10 === 1) {
                setCurrentSection(currentSection - 1);
            }
        }
    }

    function next() {
        if (meta.current_page < meta.last_page) {
            paginate(meta.current_page + 1);
            if (meta.current_page % 10 === 0) {
                setCurrentSection(currentSection + 1);
            }
        }
    }

    function last() {
        paginate(meta.last_page);
        setCurrentSection(pages.length - 1);
    }

    return (
        <div className="m-pagination type02">
            <div className="m-pages">
                <div className="m-page-wrap">
                    <button type="button" className="m-page" onClick={first}>
                        <i className="xi-angle-left"></i>
                        <i className="xi-angle-left"></i>
                    </button>
                </div>

                <div className="m-page-wrap">
                    <button type="button" className="m-page" onClick={prev}>
                        <i className="xi-angle-left"></i>
                    </button>
                </div>

                {/* 현재 섹션의 페이지들만 표시 */}
                {pages[currentSection]?.map((page) => (
                    <div className="m-page-wrap" key={page}>
                        <button
                            type="button"
                            className={pageClass(page)}
                            onClick={() => paginate(page)}
                        >
                            {page}
                        </button>
                    </div>
                ))}

                <div className="m-page-wrap">
                    <button type="button" className="m-page" onClick={next}>
                        <i className="xi-angle-right"></i>
                    </button>
                </div>

                <div className="m-page-wrap">
                    <button type="button" className="m-page" onClick={last}>
                        <i className="xi-angle-right"></i>
                        <i className="xi-angle-right"></i>
                    </button>
                </div>
            </div>
        </div>
    );
}

import LinkPreviewCard from "@/components/app/LinkPreviewCard";

/*
 * 수업일지의 첨부 자료: 트레이너가 수업일지에 붙인 외부 링크의 미리보기 카드. 카드를 누르면 링크를 새 창으로 연다
 * 회원앱 수업일지확인, 트레이너앱 수업일지 확인, 대표 웹 수업일지 패널이 같이 쓴다. Figma 에 없어 정한 기본안이다 (사용자 지시 12-07, 정해야할것 트레이너-19)
 * 미리보기는 화면마다 받는 API 가 달라 쓰는 쪽이 받아 넘긴다 (회원앱, 대표 웹은 useLinkPreviewQuery 로 수업을, 트레이너앱은 useTrainerLinkPreviewQuery 로 주소를 보낸다)
 * preview: 링크 미리보기 (받는 중이면 undefined 라 카드 모양의 막대를 그린다)
 * className: 묶음 자리(위 간격), titleClassName: 제목 글자와 왼쪽 여백, cardClassName: 카드 자리(위 간격, 좌우 여백). 화면마다 오늘 총평과 같은 값을 넘긴다
 * titleAs: 제목 태그. 화면 제목 아래 묶음은 h2, 대표 웹 패널처럼 패널 제목(h2) 아래 묶음은 h3
 */
export default function JournalAttachmentSection({preview, className, titleClassName, cardClassName, titleAs: Title = 'h2'}) {
    return (
        <section className={className}>
            <Title className={titleClassName}>첨부 자료</Title>
            <div className={cardClassName}>
                <LinkPreviewCard preview={preview} isLink/>
            </div>
        </section>
    );
}

// 화면 밖 부품(왼쪽 메뉴의 헬스장 바꾸기)이 띄우는 모달을 그릴 자리. 대표 웹 레이아웃에서 화면 바로 뒤, 공용 알림(DialogHost) 앞에 둔다 (createPortal)
// 왼쪽 메뉴(sticky aside)가 쌓임 맥락을 만들어 그 안에 그리면 머리줄과 본문 아래에 깔리고, body 에 그리면 공용 알림보다 위에 떠서 알림을 가린다
// 레이아웃 틀 안이라 대표 웹 글꼴(Pretendard)과 줄바꿈 규칙을 같이 쓴다 (AppSelectLayer 와 같은 방식)
export const ownerModalLayerSelector = '[data-owner-modal-layer]';

export default function OwnerModalLayer() {
    return <div data-owner-modal-layer=""/>;
}

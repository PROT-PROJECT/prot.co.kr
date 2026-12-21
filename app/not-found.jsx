import RootErrorNotice from "@/components/RootErrorNotice";

export default function NotFound() {
    return (
        <RootErrorNotice
            title="페이지를 찾을 수 없어요"
            description={<>주소가 바뀌었거나 없는 페이지예요<br/>주소를 다시 확인해주세요</>}
        />
    );
}

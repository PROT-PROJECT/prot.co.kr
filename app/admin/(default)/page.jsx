import {redirect} from "next/navigation";
import {ADMIN_HOME_PATH} from "@/lib/util/constants";

// /admin 으로 들어오면 첫 메뉴(회원)로 보낸다 (로그인 뒤 돌아갈 화면이 없을 때도 여기로 온다)
export default function Page() {
    redirect(ADMIN_HOME_PATH);
}

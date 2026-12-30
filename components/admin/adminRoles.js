import {AdminRole} from "@/enums/types";
import {ADMIN_MAIN_MENU, ADMIN_MENU_GROUPS} from "@/lib/util/constants";
import {isPathUnder} from "@/lib/util/utils";

// 시안 메뉴와 데이터 관리 메뉴를 합친 전체 화면 목록. 새 화면도 여기(둘 중 하나)에 올려야 역할 검사가 걸린다
const menuItems = [
    ...ADMIN_MAIN_MENU,
    ...ADMIN_MENU_GROUPS.flatMap(group => group.items.map(item => ({...item, roles: item.roles ?? group.roles}))),
];

// also: 메뉴에 따로 없고 이 메뉴에 속하는 화면 (열람 요청 내역 → 문의 관리)
export const isAdminMenuItemOf = (item, pathname) => [item.href, ...item.also ?? []].some(path => isPathUnder(pathname, path));

export const findAdminMenuItem = pathname => menuItems.find(item => isAdminMenuItemOf(item, pathname));

export const getAdminMainMenu = role => ADMIN_MAIN_MENU.filter(item => item.roles.includes(role));

export const getAdminMenuGroups = role => ADMIN_MENU_GROUPS
    .map(group => ({...group, items: group.items.filter(item => (item.roles ?? group.roles).includes(role))}))
    .filter(group => group.items.length > 0);

export const canOpenAdminPath = (role, pathname) => findAdminMenuItem(pathname)?.roles.includes(role) ?? true;

export const canTakeCase = role => [AdminRole.SUPER, AdminRole.GENERAL].includes(role);

export const formatAdminName = admin => (admin.deleted_at === null ? admin.name : `${admin.name} (삭제됨)`);

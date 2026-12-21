import {AdminRole} from "@/enums/types";
import {ADMIN_MENU_GROUPS} from "@/lib/util/constants";
import {isPathUnder} from "@/lib/util/utils";

const getItemRoles = (group, item) => item.roles ?? group.roles;

export const getAdminMenuGroups = role => ADMIN_MENU_GROUPS
    .map(group => ({...group, items: group.items.filter(item => getItemRoles(group, item).includes(role))}))
    .filter(group => group.items.length > 0);

export const getAdminHomePath = role => getAdminMenuGroups(role)[0].items[0].href;

export const canOpenAdminPath = (role, pathname) => {
    for (const group of ADMIN_MENU_GROUPS) {
        const item = group.items.find(menuItem => isPathUnder(pathname, menuItem.href));
        if (item) return getItemRoles(group, item).includes(role);
    }
    return true;
};

export const canTakeCase = role => [AdminRole.SUPER, AdminRole.GENERAL].includes(role);

export const formatAdminName = admin => (admin.deleted_at === null ? admin.name : `${admin.name} (삭제됨)`);

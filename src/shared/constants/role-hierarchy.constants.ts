import { UserRoleEnum } from '../../modules/user/enums/user-roles.enum';

/**
 * Role hierarchy definition for access control
 * Each role can view/access employees with roles listed in their hierarchy
 */
export const ROLE_HIERARCHY = {
  [UserRoleEnum.SUPER_ADMIN]: [
    UserRoleEnum.ADMIN,
    UserRoleEnum.HR,
    UserRoleEnum.QUOTE_MANAGER,
    UserRoleEnum.DISPATCHER,
    UserRoleEnum.W2,
  ],
  [UserRoleEnum.ADMIN]: [
    UserRoleEnum.HR,
    UserRoleEnum.QUOTE_MANAGER,
    UserRoleEnum.DISPATCHER,
    UserRoleEnum.W2,
  ],
  [UserRoleEnum.HR]: [
    UserRoleEnum.QUOTE_MANAGER,
    UserRoleEnum.DISPATCHER,
    UserRoleEnum.W2,
  ],
} as const;

/**
 * Get allowed roles for a given user role
 * @param userRole - The role of the user requesting access
 * @returns Array of roles that the user can view/access
 */
export function getAllowedRoles(userRole: UserRoleEnum): UserRoleEnum[] {
  return ROLE_HIERARCHY[userRole] || [];
}

/**
 * Check if a user role can access/view employees with a specific role
 * @param userRole - The role of the user requesting access
 * @param targetRole - The role of the employee being accessed
 * @returns boolean indicating if access is allowed
 */
export function canAccessRole(
  userRole: UserRoleEnum,
  targetRole: UserRoleEnum,
): boolean {
  const allowedRoles = getAllowedRoles(userRole);
  return allowedRoles.includes(targetRole);
}

import { SetMetadata } from '@nestjs/common';
import { UserRoleEnum } from '@modules/user/enums/user-roles.enum';
import { IS_PUBLIC_KEY, ROLES_KEY } from '@modules/auth/gaurds/auth.gaurd';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const RequireRoles = (...roles: UserRoleEnum[]) =>
  SetMetadata(ROLES_KEY, roles);
export const SuperAdminOnly = () => RequireRoles(UserRoleEnum.SUPER_ADMIN);
export const AdminOnly = () =>
  RequireRoles(UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN);
export const CustomerOnly = () => RequireRoles(UserRoleEnum.CUSTOMER);
export const DriverOnly = () =>
  RequireRoles(UserRoleEnum.W2, UserRoleEnum.DRIVER, UserRoleEnum.LEASE_OWN);
export const DispatcherOnly = () => RequireRoles(UserRoleEnum.DISPATCHER);
export const QuoteManagerOnly = () => RequireRoles(UserRoleEnum.QUOTE_MANAGER);
export const HROnly = () => RequireRoles(UserRoleEnum.HR);

export const AdminAndManager = () =>
  RequireRoles(
    UserRoleEnum.SUPER_ADMIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.QUOTE_MANAGER,
  );

export const AdminAndManagerWithHr = () =>
  RequireRoles(
    UserRoleEnum.SUPER_ADMIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.QUOTE_MANAGER,
    UserRoleEnum.HR,
  );

export const CervelloPartners = () =>
  RequireRoles(UserRoleEnum.OWNER_OPERATOR, UserRoleEnum.LEASE_OWN);

export const OperationalRoles = () =>
  RequireRoles(
    UserRoleEnum.DISPATCHER,
    UserRoleEnum.DRIVER,
    UserRoleEnum.QUOTE_MANAGER,
  );

export const CustomerAndDriver = () =>
  RequireRoles(UserRoleEnum.CUSTOMER, UserRoleEnum.W2, UserRoleEnum.LEASE_OWN);

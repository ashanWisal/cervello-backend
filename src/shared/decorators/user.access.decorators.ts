import { SetMetadata } from '@nestjs/common';
import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { IS_PUBLIC_KEY, ROLES_KEY } from '@app/modules/auth/gaurds/auth.gaurd';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const RequireRoles = (...roles: UserRoleEnum[]) =>
  SetMetadata(ROLES_KEY, roles);
export const SuperAdmin = () => RequireRoles(UserRoleEnum.SUPER_ADMIN);
export const Admin = () =>
  RequireRoles(UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN);
export const Customer = () => RequireRoles(UserRoleEnum.CUSTOMER);
export const Driver = () => RequireRoles(UserRoleEnum.DRIVER);
export const Dispatcher = () => RequireRoles(UserRoleEnum.DISPATCHER);
export const QuoteManager = () => RequireRoles(UserRoleEnum.QUOTE_MANAGER);
export const HR = () => RequireRoles(UserRoleEnum.HR);

export const AdminAndManager = () =>
  RequireRoles(
    UserRoleEnum.SUPER_ADMIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.QUOTE_MANAGER,
  );

export const OperationalRoles = () =>
  RequireRoles(
    UserRoleEnum.DISPATCHER,
    UserRoleEnum.DRIVER,
    UserRoleEnum.QUOTE_MANAGER,
  );

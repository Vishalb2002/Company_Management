import { appConfig } from '@/app/config/app.config';
import { mockUserService } from '@/features/users/services/user.mock';
import { realUserService } from '@/features/users/services/user.service';
import type { UserServiceContract } from '@/features/users/types/user.types';

export function getUserService(): UserServiceContract {
  return appConfig.apiMode === 'api' ? realUserService : mockUserService;
}

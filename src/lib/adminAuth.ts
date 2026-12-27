import { auth } from '@/auth';

// Google 登入的一般使用者也有 session，所以管理員 API 一定要檢查 role，不能只看有沒有登入
export async function isAdmin(): Promise<boolean> {
  const session = await auth();
  const u = session?.user as unknown as Record<string, unknown> | undefined;
  return u?.role === 'admin';
}

import NextAuth from 'next-auth';
import authConfig from './auth.config';

const { auth } = NextAuth(authConfig);

// 交給 authConfig.callbacks.authorized 判斷：非 admin 導回首頁、未登入導到登入頁
export default auth;

export const config = {
  matcher: ['/admin/:path*'],
};

import { Login } from "@/components/intranet/login";
import { authConfigured } from "@/lib/intranet/server";
import { safeLoginReturnTo } from "@/lib/intranet/login-return";
export const dynamic = "force-dynamic";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) { const { returnTo } = await searchParams; return <Login configured={authConfigured()} returnTo={safeLoginReturnTo(returnTo)} />; }

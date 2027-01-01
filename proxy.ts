import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach((c) => request.cookies.set(c.name, c.value));
          response = NextResponse.next({ request });
          list.forEach((c) => response.cookies.set(c.name, c.value, c.options));
        },
      },
    }
  );

  const { data } = await supabase.auth.getClaims();
  const onLogin = request.nextUrl.pathname === "/login";

  if (!data?.claims && !onLogin && request.nextUrl.pathname !== "/privacy") {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (data?.claims && onLogin) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next|auth|.*\\..*).*)"],
};
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Signed-in users skip the entry screens ("/" is the PWA start_url)
const SIGNED_OUT_ONLY = ["/login", "/register", "/welcome"];
const PUBLIC_PATHS = [...SIGNED_OUT_ONLY, "/privacy"];

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (token && (path === "/" || SIGNED_OUT_ONLY.some((p) => path.startsWith(p)))) {
      return NextResponse.redirect(new URL("/home", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        // "/" must stay public so signed-out visitors reach /welcome (app/page.tsx) instead of /login
        if (path === "/" || PUBLIC_PATHS.some((p) => path.startsWith(p))) return true;
        // Require auth for all other paths
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    // Skip API routes, Next internals and static files (icons must load on the login page too)
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.json|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)",
  ],
};

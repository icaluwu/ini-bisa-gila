import { auth } from "@/lib/auth";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;
  const isOnDashboard = pathname.startsWith("/dashboard");
  const isApiAction = pathname.startsWith("/api") && !pathname.startsWith("/api/auth");

  // Protect dashboard pages
  if (isOnDashboard && !isLoggedIn) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }

  // Protect mutative API actions (POST, PUT, DELETE)
  if (isApiAction && !isLoggedIn) {
    const method = req.method;
    if (method !== "GET" && method !== "HEAD") {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};

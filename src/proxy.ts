import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get('recipes_session')?.value);

  if ((pathname.startsWith('/recipes/new') || pathname.endsWith('/edit')) && !hasSession) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/recipes/new', '/recipes/:path*/edit'],
};
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getProductBySlug } from 'lib/data/products';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Handle product routes - rewrite /product-slug to /product/[handle]
  if (pathname.startsWith('/') && !pathname.startsWith('/api') && !pathname.startsWith('/_next')) {
    const slug = pathname.slice(1); // Remove leading slash
    
    // Check if this is a product slug
    try {
      const product = await getProductBySlug(slug);
      if (product) {
        return NextResponse.rewrite(new URL(`/product/${product.slug}`, request.url));
      }
    } catch (error) {
      // If product not found, continue with normal routing
    }
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)'
  ]
};

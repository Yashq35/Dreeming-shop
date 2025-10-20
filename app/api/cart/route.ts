import { authOptions } from '@/lib/auth';
import { addToCart, createCart, getCart, removeFromCart, updateCartItem } from '@/lib/data/cart';
import { getServerSession } from 'next-auth';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const cartId = cookies().get('cartId')?.value;

    if (!cartId) {
      return NextResponse.json({ cart: null });
    }

    const cart = await getCart(cartId);
    return NextResponse.json({ cart });

  } catch (error) {
    console.error('Get cart error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { productId, quantity = 1, variantId } = await request.json();

    if (!productId) {
      return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    }

    let cartId = cookies().get('cartId')?.value;

    if (!cartId) {
      const cart = await createCart(session?.user?.id);
      cartId = cart.id;
      cookies().set('cartId', cartId);
    }

    const cart = await addToCart(cartId, productId, quantity, variantId);

    return NextResponse.json({ cart });

  } catch (error) {
    console.error('Add to cart error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { itemId, quantity } = await request.json();
    const cartId = cookies().get('cartId')?.value;

    if (!cartId || !itemId) {
      return NextResponse.json({ error: 'Cart ID and item ID required' }, { status: 400 });
    }

    const cart = await updateCartItem(cartId, itemId, quantity);

    if (!cart) {
      cookies().delete('cartId');
      return NextResponse.json({ cart: null });
    }

    return NextResponse.json({ cart });

  } catch (error) {
    console.error('Update cart error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { itemId } = await request.json();
    const cartId = cookies().get('cartId')?.value;

    if (!cartId || !itemId) {
      return NextResponse.json({ error: 'Cart ID and item ID required' }, { status: 400 });
    }

    const cart = await removeFromCart(cartId, itemId);

    if (!cart) {
      cookies().delete('cartId');
      return NextResponse.json({ cart: null });
    }

    return NextResponse.json({ cart });

  } catch (error) {
    console.error('Remove from cart error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

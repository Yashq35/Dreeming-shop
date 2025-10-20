import { authOptions } from '@/lib/auth';
import { clearCart, getCart } from '@/lib/data/cart';
import { createOrder } from '@/lib/data/orders';
import { getServerSession } from 'next-auth';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { paymentMethod, shippingAddressId, pickupLocationId } = await request.json();

    if (!paymentMethod || !['COD', 'PICKUP'].includes(paymentMethod)) {
      return NextResponse.json({ error: 'Invalid payment method' }, { status: 400 });
    }

    const cartId = cookies().get('cartId')?.value;
    if (!cartId) {
      return NextResponse.json({ error: 'No cart found' }, { status: 400 });
    }

    const cart = await getCart(cartId);
    if (!cart || !cart.items.length) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    // Calculate total
    const total = cart.items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

    // Create order items grouped by seller
    const orderItems = cart.items.map(item => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      sellerId: item.product.sellerId
    }));

    const order = await createOrder({
      userId: session?.user?.id,
      items: orderItems,
      paymentMethod,
      shippingAddressId,
      pickupLocationId,
      total
    });

    // Clear cart after successful order
    await clearCart(cartId);
    cookies().delete('cartId');

    return NextResponse.json({ order });

  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

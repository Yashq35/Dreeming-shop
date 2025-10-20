import { getCart } from '@/lib/data/cart';
import { cookies } from 'next/headers';
import { Suspense } from 'react';
import CheckoutForm from './checkout-form';

export default async function CheckoutPage() {
  const cartId = cookies().get('cartId')?.value;
  
  if (!cartId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-gray-600">Add some items to your cart to proceed with checkout.</p>
      </div>
    );
  }

  const cart = await getCart(cartId);

  if (!cart || !cart.items.length) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-gray-600">Add some items to your cart to proceed with checkout.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <Suspense fallback={<div>Loading...</div>}>
        <CheckoutForm cart={cart} />
      </Suspense>
    </div>
  );
}

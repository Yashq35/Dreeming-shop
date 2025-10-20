'use server';

import { TAGS } from 'lib/constants';
import { addToCart, removeFromCart, updateCartItem } from 'lib/data/cart';
import { revalidateTag } from 'next/cache';
import { cookies } from 'next/headers';

export async function addItem(
  prevState: any,
  {
    selectedProductId,
    selectedVariantId
  }: {
    selectedProductId: string | undefined;
    selectedVariantId: string | undefined;
  }
) {
  const cartId = cookies().get('cartId')?.value;

  if (!selectedProductId) {
    return 'Missing product ID';
  }

  try {
    let currentCartId = cartId;
    
    if (!currentCartId) {
      const { createCart } = await import('lib/data/cart');
      const cart = await createCart();
      currentCartId = cart.id;
      cookies().set('cartId', currentCartId);
    }

    await addToCart(currentCartId, selectedProductId, 1, selectedVariantId);
    revalidateTag(TAGS.cart);
  } catch (e) {
    return 'Error adding item to cart';
  }
}

export async function removeItem(prevState: any, lineId: string) {
  const cartId = cookies().get('cartId')?.value;

  if (!cartId) {
    return 'Missing cart ID';
  }

  try {
    const response = await removeFromCart(cartId, lineId);
    revalidateTag(TAGS.cart);

    if (!response) {
      cookies().delete('cartId');
    }
  } catch (e) {
    return 'Error removing item from cart';
  }
}

export async function updateItemQuantity(
  prevState: any,
  payload: {
    lineId: string;
    quantity: number;
  }
) {
  const cartId = cookies().get('cartId')?.value;

  if (!cartId) {
    return 'Missing cart ID';
  }

  const { lineId, quantity } = payload;

  try {
    const response = await updateCartItem(cartId, lineId, quantity);
    revalidateTag(TAGS.cart);

    if (!response) {
      cookies().delete('cartId');
    }
  } catch (e) {
    return 'Error updating item quantity';
  }
}

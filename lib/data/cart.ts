import { prisma } from '@/lib/prisma';
import { Cart, CartItem, Product, ProductImage, Variant } from '@prisma/client';

export type CartWithItems = Cart & {
  items: (CartItem & {
    product: Product & {
      images: ProductImage[];
      variants: Variant[];
    };
    variant?: Variant | null;
  })[];
};

export async function getCart(cartId: string): Promise<CartWithItems | null> {
  return await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' } },
              variants: true
            }
          },
          variant: true
        }
      }
    }
  });
}

export async function createCart(userId?: string): Promise<Cart> {
  return await prisma.cart.create({
    data: {
      userId
    }
  });
}

export async function addToCart(
  cartId: string,
  productId: string,
  quantity: number,
  variantId?: string
): Promise<CartWithItems> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: true }
  });

  if (!product) {
    throw new Error('Product not found');
  }

  const variant = variantId 
    ? product.variants.find(v => v.id === variantId)
    : product.variants[0];

  if (!variant) {
    throw new Error('Variant not found');
  }

  // Check if item already exists in cart
  const existingItem = await prisma.cartItem.findFirst({
    where: {
      cartId,
      productId,
      variantId: variant.id
    }
  });

  if (existingItem) {
    // Update quantity
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity }
    });
  } else {
    // Create new item
    await prisma.cartItem.create({
      data: {
        cartId,
        productId,
        variantId: variant.id,
        quantity,
        unitPrice: variant.price
      }
    });
  }

  return await getCart(cartId)!;
}

export async function removeFromCart(cartId: string, itemId: string): Promise<CartWithItems | null> {
  await prisma.cartItem.delete({
    where: { id: itemId }
  });

  const cart = await getCart(cartId);
  
  // If cart is empty, delete it
  if (cart && cart.items.length === 0) {
    await prisma.cart.delete({ where: { id: cartId } });
    return null;
  }

  return cart;
}

export async function updateCartItem(
  cartId: string,
  itemId: string,
  quantity: number
): Promise<CartWithItems | null> {
  if (quantity <= 0) {
    return await removeFromCart(cartId, itemId);
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity }
  });

  return await getCart(cartId);
}

export async function clearCart(cartId: string): Promise<void> {
  await prisma.cartItem.deleteMany({
    where: { cartId }
  });
}

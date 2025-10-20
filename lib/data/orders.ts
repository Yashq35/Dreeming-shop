import { prisma } from '@/lib/prisma';
import { Order, OrderItem, Product, ProductImage, SellerProfile, Variant } from '@prisma/client';

export type OrderWithItems = Order & {
  items: (OrderItem & {
    product: Product & {
      images: ProductImage[];
      variants: Variant[];
    };
    variant?: Variant | null;
    seller: SellerProfile;
  })[];
  shippingAddress?: any;
  pickupLocation?: any;
};

export async function createOrder(data: {
  userId?: string;
  items: {
    productId: string;
    variantId?: string;
    quantity: number;
    unitPrice: number;
    sellerId: string;
  }[];
  paymentMethod: 'COD' | 'PICKUP';
  shippingAddressId?: string;
  pickupLocationId?: string;
  total: number;
}): Promise<OrderWithItems> {
  return await prisma.order.create({
    data: {
      userId: data.userId,
      paymentMethod: data.paymentMethod,
      shippingAddressId: data.shippingAddressId,
      pickupLocationId: data.pickupLocationId,
      total: data.total,
      items: {
        create: data.items.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          sellerId: item.sellerId,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        }))
      }
    },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' } },
              variants: true
            }
          },
          variant: true,
          seller: true
        }
      },
      shippingAddress: true,
      pickupLocation: true
    }
  });
}

export async function getOrderById(id: string): Promise<OrderWithItems | null> {
  return await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' } },
              variants: true
            }
          },
          variant: true,
          seller: true
        }
      },
      shippingAddress: true,
      pickupLocation: true
    }
  });
}

export async function listSellerOrders(sellerId: string): Promise<OrderWithItems[]> {
  return await prisma.order.findMany({
    where: {
      items: {
        some: {
          sellerId
        }
      }
    },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' } },
              variants: true
            }
          },
          variant: true,
          seller: true
        }
      },
      shippingAddress: true,
      pickupLocation: true
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function updateOrderStatus(
  id: string,
  status: 'PLACED' | 'CONFIRMED' | 'SHIPPED' | 'COMPLETED' | 'CANCELED'
): Promise<Order> {
  return await prisma.order.update({
    where: { id },
    data: { status }
  });
}

import { prisma } from '@/lib/prisma';
import { Order, OrderItem, OrderStatus, PaymentMethod } from '@prisma/client';

export type OrderWithItems = Order & {
  items: (OrderItem & {
    product: {
      id: string;
      title: string;
      images: { url: string; altText?: string }[];
    };
    variant?: {
      id: string;
      title: string;
    } | null;
    seller: {
      id: string;
      displayName: string;
    };
  })[];
  shippingAddress?: {
    id: string;
    fullName: string;
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    phone?: string;
  } | null;
  pickupLocation?: {
    id: string;
    name: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    phone?: string;
  } | null;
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
  paymentMethod: PaymentMethod;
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
              images: { orderBy: { sortOrder: 'asc' } }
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
              images: { orderBy: { sortOrder: 'asc' } }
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

export async function getOrdersByUserId(userId: string): Promise<OrderWithItems[]> {
  return await prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' } }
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

export async function getOrdersBySellerId(sellerId: string): Promise<OrderWithItems[]> {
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
              images: { orderBy: { sortOrder: 'asc' } }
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
  status: OrderStatus
): Promise<OrderWithItems | null> {
  return await prisma.order.update({
    where: { id },
    data: { status },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' } }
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
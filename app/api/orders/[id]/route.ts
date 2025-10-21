import { authOptions } from '@/lib/auth';
import { updateOrderStatus } from '@/lib/data/orders';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'SELLER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { status } = await request.json();

    if (!status || !['PLACED', 'CONFIRMED', 'SHIPPED', 'COMPLETED', 'CANCELED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Get seller profile
    const seller = await prisma.sellerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!seller) {
      return NextResponse.json({ error: 'Seller profile not found' }, { status: 404 });
    }

    // Check if the order has items from this seller
    const order = await prisma.order.findFirst({
      where: {
        id: params.id,
        items: {
          some: {
            sellerId: seller.id
          }
        }
      }
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found or not authorized' }, { status: 404 });
    }

    const updatedOrder = await updateOrderStatus(params.id, status as any);

    return NextResponse.json({ order: updatedOrder });

  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

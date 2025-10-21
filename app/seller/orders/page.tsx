import { authOptions } from '@/lib/auth';
import { getOrdersBySellerId } from '@/lib/data/orders';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { notFound } from 'next/navigation';
import OrderCard from './order-card';

export default async function SellerOrdersPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== 'SELLER') {
    notFound();
  }

  // Get seller profile
  const seller = await prisma.sellerProfile.findUnique({
    where: { userId: session.user.id }
  });

  if (!seller) {
    notFound();
  }

  // Get orders for this seller
  const orders = await getOrdersBySellerId(seller.id);

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
        <p className="mt-2 text-gray-600">Manage your orders and track their status</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No orders yet</h3>
          <p className="mt-1 text-sm text-gray-500">When customers place orders, they'll appear here.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} sellerId={seller.id} />
          ))}
        </div>
      )}
    </div>
  );
}

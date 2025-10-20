import { getOrderById } from '@/lib/data/orders';
import { notFound } from 'next/navigation';

interface OrderConfirmationPageProps {
  params: { id: string };
}

export default async function OrderConfirmationPage({ params }: OrderConfirmationPageProps) {
  const order = await getOrderById(params.id);

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-green-600 mb-2">Order Confirmed!</h1>
        <p className="text-gray-600">Your order has been placed successfully.</p>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Order Details</h2>
        
        <div className="space-y-2 mb-6">
          <div className="flex justify-between">
            <span>Order ID:</span>
            <span className="font-mono">{order.id}</span>
          </div>
          <div className="flex justify-between">
            <span>Status:</span>
            <span className="capitalize">{order.status.toLowerCase()}</span>
          </div>
          <div className="flex justify-between">
            <span>Payment Method:</span>
            <span>{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span>Total:</span>
            <span className="font-semibold">${order.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-semibold mb-3">Items Ordered</h3>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center">
                <div>
                  <div className="font-medium">{item.product.title}</div>
                  <div className="text-sm text-gray-600">Qty: {item.quantity}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">${(item.unitPrice * item.quantity).toFixed(2)}</div>
                  <div className="text-sm text-gray-600">${item.unitPrice.toFixed(2)} each</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2">What's Next?</h4>
          <p className="text-blue-800 text-sm">
            {order.paymentMethod === 'COD' 
              ? 'Your order will be prepared and shipped. You can pay with cash when it arrives.'
              : 'Your order will be prepared for pickup. You can pay when you collect your items.'
            }
          </p>
        </div>
      </div>
    </div>
  );
}

'use client';

import { OrderWithItems } from '@/lib/data/orders';
import { useState } from 'react';

interface OrderCardProps {
  order: OrderWithItems;
  sellerId: string;
}

export default function OrderCard({ order, sellerId }: OrderCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(order.status);

  // Filter items for this seller only
  const sellerItems = order.items.filter(item => item.sellerId === sellerId);
  const sellerTotal = sellerItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

  const handleStatusUpdate = async (newStatus: string) => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setCurrentStatus(newStatus as any);
      } else {
        alert('Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Failed to update order status');
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLACED':
        return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800';
      case 'SHIPPED':
        return 'bg-purple-100 text-purple-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'CANCELED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Order #{order.id.slice(-8)}
          </h3>
          <p className="text-sm text-gray-500">
            Placed on {new Date(order.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(currentStatus)}`}>
            {currentStatus}
          </span>
          {currentStatus !== 'COMPLETED' && currentStatus !== 'CANCELED' && (
            <select
              value={currentStatus}
              onChange={(e) => handleStatusUpdate(e.target.value)}
              disabled={isUpdating}
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              <option value="PLACED">Placed</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="SHIPPED">Shipped</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELED">Canceled</option>
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Payment Method</h4>
          <p className="text-sm text-gray-600">{order.paymentMethod}</p>
        </div>
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Your Items Total</h4>
          <p className="text-sm text-gray-600">${sellerTotal.toFixed(2)}</p>
        </div>
      </div>

      <div className="border-t pt-4">
        <h4 className="font-medium text-gray-900 mb-3">Your Items</h4>
        <div className="space-y-3">
          {sellerItems.map((item) => (
            <div key={item.id} className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                {item.product.images[0] && (
                  <img
                    src={item.product.images[0].url}
                    alt={item.product.images[0].altText || item.product.title}
                    className="w-12 h-12 object-cover rounded"
                  />
                )}
                <div>
                  <div className="font-medium text-gray-900">{item.product.title}</div>
                  {item.variant && (
                    <div className="text-sm text-gray-500">{item.variant.title}</div>
                  )}
                  <div className="text-sm text-gray-500">Qty: {item.quantity}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">${(item.unitPrice * item.quantity).toFixed(2)}</div>
                <div className="text-sm text-gray-500">${item.unitPrice.toFixed(2)} each</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {order.shippingAddress && (
        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium text-gray-900 mb-2">Shipping Address</h4>
          <div className="text-sm text-gray-600">
            <div>{order.shippingAddress.fullName}</div>
            <div>{order.shippingAddress.line1}</div>
            {order.shippingAddress.line2 && <div>{order.shippingAddress.line2}</div>}
            <div>
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </div>
            <div>{order.shippingAddress.country}</div>
            {order.shippingAddress.phone && <div>{order.shippingAddress.phone}</div>}
          </div>
        </div>
      )}

      {order.pickupLocation && (
        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium text-gray-900 mb-2">Pickup Location</h4>
          <div className="text-sm text-gray-600">
            <div>{order.pickupLocation.name}</div>
            <div>{order.pickupLocation.addressLine1}</div>
            {order.pickupLocation.addressLine2 && <div>{order.pickupLocation.addressLine2}</div>}
            <div>
              {order.pickupLocation.city}, {order.pickupLocation.state} {order.pickupLocation.postalCode}
            </div>
            <div>{order.pickupLocation.country}</div>
            {order.pickupLocation.phone && <div>{order.pickupLocation.phone}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

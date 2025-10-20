'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface CartItem {
  id: string;
  quantity: number;
  unitPrice: number;
  product: {
    id: string;
    title: string;
    images: { url: string; altText?: string }[];
  };
}

interface Cart {
  id: string;
  items: CartItem[];
}

interface CheckoutFormProps {
  cart: Cart;
}

export default function CheckoutForm({ cart }: CheckoutFormProps) {
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'PICKUP'>('COD');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const total = cart.items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentMethod,
          // For now, we'll skip address collection for simplicity
          // In a real app, you'd collect shipping address for COD
        }),
      });

      if (response.ok) {
        const { order } = await response.json();
        router.push(`/order-confirmation/${order.id}`);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to place order');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Order Summary */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
        <div className="space-y-2">
          {cart.items.map((item) => (
            <div key={item.id} className="flex justify-between">
              <span>{item.product.title} x {item.quantity}</span>
              <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t pt-2 mt-4">
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Payment Method</h2>
        <div className="space-y-3">
          <label className="flex items-center">
            <input
              type="radio"
              name="paymentMethod"
              value="COD"
              checked={paymentMethod === 'COD'}
              onChange={(e) => setPaymentMethod(e.target.value as 'COD')}
              className="mr-3"
            />
            <div>
              <div className="font-medium">Cash on Delivery</div>
              <div className="text-sm text-gray-600">Pay when your order arrives</div>
            </div>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="paymentMethod"
              value="PICKUP"
              checked={paymentMethod === 'PICKUP'}
              onChange={(e) => setPaymentMethod(e.target.value as 'PICKUP')}
              className="mr-3"
            />
            <div>
              <div className="font-medium">Pickup</div>
              <div className="text-sm text-gray-600">Pay when you pick up your order</div>
            </div>
          </label>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Placing Order...' : 'Place Order'}
      </button>
    </form>
  );
}

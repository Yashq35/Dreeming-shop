'use client';

import { Inventory, Product, ProductImage } from '@prisma/client';
import Link from 'next/link';
import { useState } from 'react';

type ProductWithDetails = Product & {
  images: ProductImage[];
  categories: { category: { id: string; title: string } }[];
  inventory?: Inventory | null;
};

interface ProductCardProps {
  product: ProductWithDetails;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/seller/products/${product.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Refresh the page to show updated list
        window.location.reload();
      } else {
        alert('Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {product.images[0] && (
        <img
          src={product.images[0].url}
          alt={product.images[0].altText || product.title}
          className="w-full h-48 object-cover"
        />
      )}
      
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.title}</h3>
        
        <div className="space-y-2 mb-4">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Price:</span>
            <span className="font-medium">${product.price.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Status:</span>
            <span className={`text-sm font-medium ${
              product.availableForSale ? 'text-green-600' : 'text-red-600'
            }`}>
              {product.availableForSale ? 'Available' : 'Unavailable'}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Inventory:</span>
            <span className="text-sm">
              {product.inventory ? product.inventory.quantity : 'Not set'}
            </span>
          </div>
          
          {product.categories.length > 0 && (
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Categories:</span>
              <span className="text-sm">
                {product.categories.map(cat => cat.category.title).join(', ')}
              </span>
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          <Link
            href={`/seller/products/${product.id}/edit`}
            className="flex-1 bg-indigo-600 text-white text-center py-2 px-3 rounded text-sm hover:bg-indigo-700 transition-colors"
          >
            Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex-1 bg-red-600 text-white py-2 px-3 rounded text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

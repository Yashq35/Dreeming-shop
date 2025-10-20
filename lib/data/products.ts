import { prisma } from '@/lib/prisma';
import { Category, Product, ProductImage, Variant } from '@prisma/client';

export type ProductWithDetails = Product & {
  images: ProductImage[];
  variants: Variant[];
  categories: { category: Category }[];
  seller: { displayName: string };
  inventory?: { quantity: number } | null;
};

export async function getProductBySlug(slug: string): Promise<ProductWithDetails | null> {
  return await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      categories: { include: { category: true } },
      seller: true,
      inventory: true
    }
  });
}

export async function getProducts({
  query,
  category,
  limit = 20,
  offset = 0
}: {
  query?: string;
  category?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<ProductWithDetails[]> {
  const where: any = {
    availableForSale: true
  };

  if (query) {
    where.OR = [
      { title: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } },
      { tags: { has: query } }
    ];
  }

  if (category) {
    where.categories = {
      some: {
        category: {
          slug: category
        }
      }
    };
  }

  return await prisma.product.findMany({
    where,
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      categories: { include: { category: true } },
      seller: true,
      inventory: true
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset
  });
}

export async function getCollectionProducts(
  categorySlug: string,
  limit = 20,
  offset = 0
): Promise<ProductWithDetails[]> {
  return await prisma.product.findMany({
    where: {
      availableForSale: true,
      categories: {
        some: {
          category: {
            slug: categorySlug
          }
        }
      }
    },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      categories: { include: { category: true } },
      seller: true,
      inventory: true
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset
  });
}

export async function getProductRecommendations(productId: string): Promise<ProductWithDetails[]> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { categories: { include: { category: true } } }
  });

  if (!product) return [];

  const categoryIds = product.categories.map(pc => pc.categoryId);

  return await prisma.product.findMany({
    where: {
      id: { not: productId },
      availableForSale: true,
      categories: {
        some: {
          categoryId: { in: categoryIds }
        }
      }
    },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      categories: { include: { category: true } },
      seller: true,
      inventory: true
    },
    take: 4,
    orderBy: { createdAt: 'desc' }
  });
}

export async function searchProducts(query: string): Promise<ProductWithDetails[]> {
  return await prisma.product.findMany({
    where: {
      availableForSale: true,
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { tags: { has: query } }
      ]
    },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      variants: true,
      categories: { include: { category: true } },
      seller: true,
      inventory: true
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function createProduct(data: {
  title: string;
  description: string;
  price: number;
  sellerId: string;
  images: { url: string; altText?: string }[];
  categories: string[];
  inventory?: number;
}) {
  return await prisma.product.create({
    data: {
      slug: data.title.toLowerCase().replace(/\s+/g, '-'),
      title: data.title,
      description: data.description,
      price: data.price,
      sellerId: data.sellerId,
      images: {
        create: data.images.map((img, index) => ({
          url: img.url,
          altText: img.altText,
          sortOrder: index
        }))
      },
      categories: {
        create: data.categories.map(categoryId => ({
          categoryId
        }))
      },
      inventory: data.inventory ? {
        create: { quantity: data.inventory }
      } : undefined
    },
    include: {
      images: true,
      categories: { include: { category: true } },
      seller: true,
      inventory: true
    }
  });
}

export async function updateProduct(
  id: string,
  data: {
    title?: string;
    description?: string;
    price?: number;
    availableForSale?: boolean;
    images?: { url: string; altText?: string }[];
    categories?: string[];
    inventory?: number;
  }
) {
  const updateData: any = { ...data };
  
  if (data.images) {
    // Replace all images
    await prisma.productImage.deleteMany({ where: { productId: id } });
    updateData.images = {
      create: data.images.map((img, index) => ({
        url: img.url,
        altText: img.altText,
        sortOrder: index
      }))
    };
  }

  if (data.categories) {
    // Replace all categories
    await prisma.productCategory.deleteMany({ where: { productId: id } });
    updateData.categories = {
      create: data.categories.map(categoryId => ({
        categoryId
      }))
    };
  }

  if (data.inventory !== undefined) {
    updateData.inventory = {
      upsert: {
        create: { quantity: data.inventory },
        update: { quantity: data.inventory }
      }
    };
  }

  return await prisma.product.update({
    where: { id },
    data: updateData,
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      categories: { include: { category: true } },
      seller: true,
      inventory: true
    }
  });
}

export async function deleteProduct(id: string) {
  return await prisma.product.delete({
    where: { id }
  });
}

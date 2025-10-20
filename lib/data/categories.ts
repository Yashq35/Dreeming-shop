import { prisma } from '@/lib/prisma';
import { Category } from '@prisma/client';
import { getProducts } from './products';

export async function getCollections(): Promise<Category[]> {
  return await prisma.category.findMany({
    orderBy: { title: 'asc' }
  });
}

export async function getCollection(slug: string): Promise<Category | null> {
  return await prisma.category.findUnique({
    where: { slug }
  });
}

export async function getCollectionProducts(categorySlug: string) {
  return await getProducts({ category: categorySlug });
}

export async function createCategory(data: {
  slug: string;
  title: string;
  description?: string;
}) {
  return await prisma.category.create({
    data
  });
}

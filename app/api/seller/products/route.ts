import { authOptions } from '@/lib/auth';
import { createProduct } from '@/lib/data/products';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'SELLER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, description, price, images, categories, inventory } = await request.json();

    if (!title || !description || !price || !images?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get seller profile
    const seller = await prisma.sellerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!seller) {
      return NextResponse.json({ error: 'Seller profile not found' }, { status: 404 });
    }

    const product = await createProduct({
      title,
      description,
      price,
      sellerId: seller.id,
      images,
      categories: categories || [],
      inventory
    });

    return NextResponse.json(product);

  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

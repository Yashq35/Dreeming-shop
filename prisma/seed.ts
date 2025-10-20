import { prisma } from '../lib/prisma';

async function main() {
  // Seed categories
  const electronics = await prisma.category.upsert({
    where: { slug: 'electronics' },
    update: {},
    create: { slug: 'electronics', title: 'Electronics' }
  });

  // Seed a seller and a product
  const user = await prisma.user.upsert({
    where: { email: 'seller@example.com' },
    update: {},
    create: { email: 'seller@example.com', role: 'SELLER', name: 'Demo Seller' }
  });

  const seller = await prisma.sellerProfile.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id, displayName: 'Demo Seller', active: true }
  });

  const product = await prisma.product.upsert({
    where: { slug: 'demo-product' },
    update: {},
    create: {
      slug: 'demo-product',
      title: 'Demo Product',
      description: 'A sample product seeded for Dreeming Shop',
      price: '99.99',
      sellerId: seller.id,
      images: { create: [{ url: 'https://placehold.co/800x800', altText: 'Demo image' }] },
      variants: { create: [{ title: 'Default', price: '99.99' }] },
      categories: { create: [{ categoryId: electronics.id }] },
      inventory: { create: { quantity: 10 } }
    }
  });

  console.log('Seeded:', { categories: [electronics.slug], product: product.slug });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });



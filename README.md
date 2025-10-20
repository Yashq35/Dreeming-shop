# Dreeming Shop - Multi-Seller Marketplace

A full-featured e-commerce marketplace built with Next.js 14, Prisma, PostgreSQL, and Supabase Storage. Sellers can sign up, list products, and manage orders while customers can browse, add to cart, and checkout with Cash on Delivery or Pickup options.

## Features

- **Multi-seller marketplace** with auto-approval for sellers
- **Product management** with image uploads to Supabase Storage
- **Shopping cart** and order management
- **Cash on Delivery (COD)** and **Pickup** payment options
- **Seller dashboard** for product and order management
- **Search and filtering** by categories
- **Responsive design** with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Prisma ORM, PostgreSQL
- **Authentication**: NextAuth.js with credentials
- **Storage**: Supabase Storage for product images
- **Database**: PostgreSQL

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- PostgreSQL database
- Supabase account for storage

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nextjs-commerce
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Fill in your environment variables:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/dreeming_shop"
   
   # NextAuth
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   
   # Supabase
   SUPABASE_URL="your-supabase-url"
   SUPABASE_ANON_KEY="your-supabase-anon-key"
   SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"
   SUPABASE_BUCKET="product-images"
   
   # Site
   SITE_NAME="Dreeming Shop"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   pnpm db:generate
   
   # Run migrations
   pnpm db:migrate
   
   # Seed the database
   pnpm db:seed
   ```

5. **Start the development server**
   ```bash
   pnpm dev
   ```

## Database Setup

### PostgreSQL Setup

1. Create a PostgreSQL database:
   ```sql
   CREATE DATABASE dreeming_shop;
   ```

2. Update your `DATABASE_URL` in `.env.local` with your database credentials.

### Supabase Setup

1. Create a Supabase project
2. Create a storage bucket named `product-images`
3. Set the bucket to public
4. Add your Supabase credentials to `.env.local`

## Usage

### For Customers

1. **Browse products** on the homepage
2. **Search and filter** by categories
3. **Add products to cart**
4. **Checkout** with COD or Pickup options
5. **View order confirmation**

### For Sellers

1. **Sign up** as a seller (auto-approved)
2. **Access seller dashboard** at `/seller`
3. **Add products** with images
4. **Manage orders** and view sales
5. **Update product information**

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login

### Products
- `GET /api/products` - List products
- `GET /api/products/[id]` - Get product details

### Seller Products
- `POST /api/seller/products` - Create product (seller only)
- `PATCH /api/seller/products/[id]` - Update product (seller only)
- `DELETE /api/seller/products/[id]` - Delete product (seller only)

### Cart
- `GET /api/cart` - Get cart
- `POST /api/cart` - Add to cart
- `PUT /api/cart` - Update cart item
- `DELETE /api/cart` - Remove from cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/[id]` - Get order details

### Uploads
- `POST /api/uploads` - Upload product images

## Database Schema

The application uses the following main entities:

- **Users** - Customer, Seller, Admin roles
- **SellerProfiles** - Seller information
- **Products** - Product catalog
- **Categories** - Product categories
- **Cart/CartItems** - Shopping cart
- **Orders/OrderItems** - Order management
- **Addresses** - Shipping addresses
- **StoreLocations** - Pickup locations

## Development

### Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm db:generate` - Generate Prisma client
- `pnpm db:migrate` - Run database migrations
- `pnpm db:push` - Push schema changes
- `pnpm db:seed` - Seed database

### Database Management

```bash
# Create a new migration
pnpm prisma migrate dev --name your-migration-name

# Reset database
pnpm prisma migrate reset

# View database in Prisma Studio
pnpm prisma studio
```

## Deployment

### Environment Variables

Ensure all environment variables are set in your production environment:

- `DATABASE_URL` - Production PostgreSQL connection
- `NEXTAUTH_SECRET` - Secure random string
- `NEXTAUTH_URL` - Your production domain
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key
- `SUPABASE_BUCKET` - Storage bucket name
- `SITE_NAME` - Site name

### Build and Deploy

```bash
pnpm build
pnpm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.
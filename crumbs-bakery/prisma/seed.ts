import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Seed categories
  const categories = await Promise.all([
    prisma.category.upsert({ where: { name: 'Cakes' }, update: {}, create: { name: 'Cakes', emoji: '🎂' } }),
    prisma.category.upsert({ where: { name: 'Breads' }, update: {}, create: { name: 'Breads', emoji: '🍞' } }),
    prisma.category.upsert({ where: { name: 'Cookies' }, update: {}, create: { name: 'Cookies', emoji: '🍪' } }),
    prisma.category.upsert({ where: { name: 'Pastries' }, update: {}, create: { name: 'Pastries', emoji: '🥐' } }),
    prisma.category.upsert({ where: { name: 'Muffins' }, update: {}, create: { name: 'Muffins', emoji: '🧁' } }),
  ])

  const [cakes, breads, cookies, pastries, muffins] = categories

  // Seed products
  const products = [
    { name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with a gooey molten center, served with vanilla bean ice cream', price: 299, imageUrl: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400', badge: 'Bestseller', categoryId: cakes.id },
    { name: 'Red Velvet Cake', description: 'Classic 3-layer red velvet with cream cheese frosting and buttermilk sponge', price: 549, imageUrl: 'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=400', badge: 'Popular', categoryId: cakes.id },
    { name: 'Tiramisu Cake', description: 'Italian-inspired espresso-soaked layers with mascarpone cream and cocoa dusting', price: 649, imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', categoryId: cakes.id },
    { name: 'Mango Cheesecake', description: 'Creamy New York style cheesecake topped with fresh Alphonso mango coulis', price: 499, imageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400', badge: 'Seasonal', categoryId: cakes.id },
    { name: 'Sourdough Loaf', description: 'Artisan sourdough with 48-hour cold fermentation, crispy crust and tangy crumb', price: 199, imageUrl: 'https://images.unsplash.com/photo-1586444248879-bc604bc77f90?w=400', badge: 'Fresh Daily', categoryId: breads.id },
    { name: 'Garlic Herb Focaccia', description: 'Italian flatbread with roasted garlic, rosemary, sea salt and olive oil dimples', price: 179, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400', categoryId: breads.id },
    { name: 'Multigrain Sandwich Loaf', description: 'Wholesome blend of oats, seeds and whole wheat for everyday goodness', price: 149, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400', categoryId: breads.id },
    { name: 'Belgian Chocolate Cookies', description: 'Thick, chewy cookies with 70% dark chocolate chunks and Fleur de sel', price: 249, imageUrl: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400', badge: 'Bestseller', categoryId: cookies.id },
    { name: 'Almond Biscotti', description: 'Twice-baked Italian cookies with whole almonds, perfect for dipping in coffee', price: 199, imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400', categoryId: cookies.id },
    { name: 'Butter Shortbread', description: 'Classic Scottish shortbread with pure butter, melt-in-mouth texture', price: 179, imageUrl: 'https://images.unsplash.com/photo-1618923850107-d1a234d7a73a?w=400', categoryId: cookies.id },
    { name: 'Butter Croissant', description: 'Flaky, buttery croissant with 81 layers of laminated French dough', price: 89, imageUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400', badge: 'Fresh Morning', categoryId: pastries.id },
    { name: 'Pain au Chocolat', description: 'Croissant dough wrapped around premium dark chocolate batons', price: 109, imageUrl: 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=400', badge: 'Popular', categoryId: pastries.id },
    { name: 'Cinnamon Danish', description: 'Spiral pastry with cinnamon sugar swirl and vanilla glaze drizzle', price: 99, imageUrl: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=400', categoryId: pastries.id },
    { name: 'Blueberry Muffin', description: 'Jumbo muffin bursting with fresh blueberries and streusel topping', price: 79, imageUrl: 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400', badge: 'Bestseller', categoryId: muffins.id },
    { name: 'Double Chocolate Muffin', description: 'Rich chocolate muffin with chocolate chips and cocoa powder batter', price: 89, imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400', categoryId: muffins.id },
    { name: 'Lemon Poppy Seed Muffin', description: 'Zesty lemon muffin with poppy seeds and lemon cream cheese frosting', price: 79, imageUrl: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=400', categoryId: muffins.id },
  ]

  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.name.toLowerCase().replace(/ /g, '-') },
      update: {},
      create: { ...p, id: p.name.toLowerCase().replace(/ /g, '-') }
    })
  }

  // Seed admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@crumbs.com' },
    update: {},
    create: { name: 'Admin', email: 'admin@crumbs.com', password: adminPassword, role: 'ADMIN' }
  })

  console.log('✅ Seed complete!')
}

main().catch(console.error).finally(() => prisma.$disconnect())

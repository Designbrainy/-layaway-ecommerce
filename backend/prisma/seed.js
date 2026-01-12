const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@layaway.com' },
        update: {},
        create: {
            email: 'admin@layaway.com',
            password: adminPassword,
            name: 'Admin User',
            role: 'ADMIN',
            wallet: {
                create: { balance: 0 }
            }
        }
    });
    console.log('Created admin:', admin.email);

    // Create test user
    const userPassword = await bcrypt.hash('user123', 10);
    const user = await prisma.user.upsert({
        where: { email: 'user@test.com' },
        update: {},
        create: {
            email: 'user@test.com',
            password: userPassword,
            name: 'Test User',
            phone: '+2348012345678',
            wallet: {
                create: { balance: 5000 }
            }
        }
    });
    console.log('Created user:', user.email);

    // Create sample products
    const products = [
        {
            name: 'Traditional Agbada Set',
            description: 'Elegant hand-woven agbada with matching cap and pants. Perfect for Eid celebrations. Available in royal blue with gold embroidery.',
            price: 45000,
            stock: 10,
            imageUrl: 'https://images.unsplash.com/photo-1591652080276-68ab8df84b69?w=800'
        },
        {
            name: 'Premium Kaftan',
            description: 'Luxurious white kaftan with intricate embroidery. Made from high-quality cotton for maximum comfort during prayer and celebrations.',
            price: 25000,
            stock: 15,
            imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800'
        },
        {
            name: 'Designer Cap (Fila)',
            description: 'Hand-crafted traditional cap with detailed patterns. Complements any traditional outfit for Eid.',
            price: 8000,
            stock: 25,
            imageUrl: 'https://images.unsplash.com/photo-1521369909029-2afed882baee?w=800'
        },
        {
            name: 'Luxury Wristwatch',
            description: 'Classic gold-toned wristwatch with leather strap. A perfect gift for Eid or to treat yourself.',
            price: 35000,
            stock: 8,
            imageUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800'
        },
        {
            name: 'Women\'s Abaya Set',
            description: 'Elegant black abaya with matching hijab and inner dress. Features subtle embroidery and comfortable fabric.',
            price: 32000,
            stock: 12,
            imageUrl: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800'
        },
        {
            name: 'Children\'s Eid Outfit',
            description: 'Adorable traditional outfit for children. Includes embroidered top and matching pants. Ages 5-10.',
            price: 15000,
            stock: 20,
            imageUrl: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=800'
        }
    ];

    for (const product of products) {
        await prisma.product.upsert({
            where: {
                id: product.name.toLowerCase().replace(/[^a-z0-9]/g, '-')
            },
            update: product,
            create: product
        });
    }
    console.log(`Created ${products.length} products`);

    console.log('Seeding complete!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

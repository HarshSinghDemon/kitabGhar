const categories = [
  { name: 'Computer Science', slug: 'computer-science', description: 'Programming, algorithms, databases, and software engineering' },
  { name: 'Fantasy', slug: 'fantasy', description: 'Speculative and epic fantasy literature' },
  { name: 'Science & Space', slug: 'science-space', description: 'Physics, astronomy, space exploration, and natural sciences' },
  { name: 'Academic Textbooks', slug: 'academic-textbooks', description: 'University and school study books and reference manuals' },
  { name: 'Literature & Fiction', slug: 'literature-fiction', description: 'Classic and contemporary fiction works' },
];

const subscriptionPlans = [
  {
    name: 'Free Reader',
    slug: 'free-reader',
    description: 'Access open-license eBooks and sample previews across web and mobile.',
    price: 0.0,
    currency: 'INR',
    billing_cycle: 'monthly',
    max_devices: 1,
    offline_download_limit: 2,
    is_active: true,
  },
  {
    name: 'Standard Monthly',
    slug: 'standard-monthly',
    description: 'Unlimited reading across curated eBooks with offline caching and TTS.',
    price: 299.0,
    currency: 'INR',
    billing_cycle: 'monthly',
    max_devices: 3,
    offline_download_limit: 15,
    is_active: true,
  },
  {
    name: 'Scholar Annual',
    slug: 'scholar-annual',
    description: 'Full access for students, educators, and avid readers with collaborative annotations.',
    price: 2499.0,
    currency: 'INR',
    billing_cycle: 'annual',
    max_devices: 5,
    offline_download_limit: 50,
    is_active: true,
  },
];

export async function up({ context: queryInterface }) {
  const sequelize = queryInterface.sequelize;

  for (const cat of categories) {
    const [existing] = await sequelize.query('SELECT id FROM categories WHERE slug = :slug LIMIT 1', {
      replacements: { slug: cat.slug },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('categories', [cat]);
    }
  }

  for (const plan of subscriptionPlans) {
    const [existing] = await sequelize.query('SELECT id FROM subscription_plans WHERE slug = :slug LIMIT 1', {
      replacements: { slug: plan.slug },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('subscription_plans', [plan]);
    }
  }
}

export async function down({ context: queryInterface }) {
  await queryInterface.bulkDelete('subscription_plans', null, {});
  await queryInterface.bulkDelete('categories', null, {});
}

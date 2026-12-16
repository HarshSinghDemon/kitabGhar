import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const extraRoles = [
  { name: 'Educator', slug: 'educator', description: 'Educator curating course reading lists and annotations' },
  {
    name: 'Institutional Administrator',
    slug: 'institutional_admin',
    description: 'Administrator overseeing institutional libraries and member accounts',
  },
];

const extraPermissions = [
  { key: 'ebook.publish', module: 'catalog', description: 'Publish or archive owned eBooks' },
  { key: 'author.analytics.view', module: 'author', description: 'View author sales and analytics' },
  { key: 'publisher.analytics.view', module: 'publisher', description: 'View publisher catalog and revenue analytics' },
  { key: 'institution.manage', module: 'institutional_library', description: 'Manage institution branches and librarians' },
];

const extraCategories = [
  { name: 'History & Philosophy', slug: 'history-philosophy', description: 'World history, cultural archives, and philosophical thought' },
  { name: 'Business & Economics', slug: 'business-economics', description: 'Digital economy, leadership, and publishing strategy' },
];

const publishersData = [
  {
    name: 'Bloomsbury Digital Press',
    imprint: 'Wizarding & Fantasy Imprint',
    contact_email: 'rights@bloomsbury-digital.example',
    website: 'https://bloomsbury-digital.example',
    verified: true,
  },
  {
    name: 'KitabGhar Academic Editions',
    imprint: 'University & Engineering Series',
    contact_email: 'editorial@kitabghar-academic.example',
    website: 'https://kitabghar-academic.example',
    verified: true,
  },
  {
    name: 'Vanguard Literary House',
    imprint: 'Contemporary Prose & Essays',
    contact_email: 'submissions@vanguard-lit.example',
    website: 'https://vanguard-lit.example',
    verified: true,
  },
];

const authorsData = [
  {
    pen_name: 'J.K. Rowling',
    biography: 'British author best known for the seven-volume Harry Potter fantasy series.',
    website: 'https://jkrowling.example',
    verified: true,
  },
  {
    pen_name: 'Dr. Aarav Mehta',
    biography: 'Principal software architect and author of modern JavaScript systems guides.',
    website: 'https://aaravmehta.example',
    verified: true,
  },
  {
    pen_name: 'Priya Nair',
    biography: 'Database reliability engineer specializing in MySQL internals and query tuning.',
    website: 'https://priyanair.example',
    verified: true,
  },
  {
    pen_name: 'Prof. Vikram Sarabhai',
    biography: 'Astrophysicist and science communicator focusing on deep-space missions.',
    website: 'https://sarabhai-observatory.example',
    verified: true,
  },
  {
    pen_name: 'Elena Vance',
    biography: 'Science educator writing accessible astronomy and planetary science books.',
    website: 'https://elenavance.example',
    verified: true,
  },
  {
    pen_name: 'Meera Krishnan',
    biography: 'Literary novelist exploring archives, memory, and South Asian heritage.',
    website: 'https://meerakrishnan.example',
    verified: true,
  },
  {
    pen_name: 'Tariq Al-Mansoor',
    biography: 'Historian of trade networks, manuscript preservation, and classical libraries.',
    website: 'https://almansoor-history.example',
    verified: true,
  },
  {
    pen_name: 'Prof. R.K. Sharma',
    biography: 'Professor of Computer Science & Engineering authoring practical software engineering manuals.',
    website: 'https://rksharma-cse.example',
    verified: true,
  },
  {
    pen_name: 'Ananya Deshmukh',
    biography: 'Data architect teaching relational modeling and normalized schema design.',
    website: 'https://ananyadeshmukh.example',
    verified: true,
  },
  {
    pen_name: 'Siddharth Rao',
    biography: 'Publishing strategist analyzing digital distribution and creator economics.',
    website: 'https://siddharthrao.example',
    verified: true,
  },
  {
    pen_name: 'Clara Lindqvist',
    biography: 'Editorial typographer and researcher in digital reading ergonomics.',
    website: 'https://claralindqvist.example',
    verified: true,
  },
];

const ebooksData = [
  {
    title: "Harry Potter and the Philosopher's Stone",
    slug: 'harry-potter-and-the-philosophers-stone',
    subtitle: 'Book One of the Wizarding Chronicle',
    isbn: '9780747532699',
    genre: 'Epic Fantasy',
    summary: 'An orphaned boy discovers his magical heritage on his eleventh birthday and enters Hogwarts School of Witchcraft and Wizardry.',
    description:
      "Rescued from the outrageous neglect of his aunt and uncle, a young boy with a great destiny proves his worth while attending Hogwarts School of Witchcraft and Wizardry. Richly formatted for digital reading with chapter navigation and bookmarks.",
    language: 'English',
    page_count: 332,
    edition: '25th Digital Edition',
    price: 499.0,
    discount_price: 399.0,
    authorName: 'J.K. Rowling',
    publisherName: 'Bloomsbury Digital Press',
    categorySlug: 'fantasy',
    is_featured: true,
    is_trending: true,
    is_special_offer: true,
    downloads_count: 4820,
    average_rating: 4.9,
    review_count: 2,
    tags: ['magic', 'fantasy', 'bestseller'],
  },
  {
    title: 'Harry Potter and the Chamber of Secrets',
    slug: 'harry-potter-and-the-chamber-of-secrets',
    subtitle: 'Book Two of the Wizarding Chronicle',
    isbn: '9780747538493',
    genre: 'Epic Fantasy',
    summary: 'Dark whispers echo through Hogwarts as Harry returns for his second year and uncovers the secret of the Chamber.',
    description:
      "Throughout the summer holidays after his first year at Hogwarts, Harry Potter has received sinister warnings. Back at school, mysterious attacks turn students to stone as Harry, Ron, and Hermione race to uncover an ancient mystery.",
    language: 'English',
    page_count: 360,
    edition: 'Digital Illustrated Edition',
    price: 549.0,
    discount_price: null,
    authorName: 'J.K. Rowling',
    publisherName: 'Bloomsbury Digital Press',
    categorySlug: 'fantasy',
    is_featured: true,
    is_trending: true,
    is_special_offer: false,
    downloads_count: 3910,
    average_rating: 4.8,
    review_count: 1,
    tags: ['magic', 'fantasy', 'hogwarts'],
  },
  {
    title: 'Clean JavaScript Architecture',
    slug: 'clean-javascript-architecture',
    subtitle: 'Modular Design Patterns for Modern Web Systems',
    isbn: '9781950011011',
    genre: 'Software Engineering',
    summary: 'Practical blueprint for structuring ES Module Node.js services, Express middleware, and React applications.',
    description:
      'Learn how to build maintainable full-stack JavaScript applications without unnecessary complexity. Covers layered service patterns, validation pipelines, security boundaries, and scalable React component architectures.',
    language: 'English',
    page_count: 412,
    edition: '2nd Edition',
    price: 699.0,
    discount_price: 529.0,
    authorName: 'Dr. Aarav Mehta',
    publisherName: 'KitabGhar Academic Editions',
    categorySlug: 'computer-science',
    is_featured: true,
    is_trending: true,
    is_special_offer: true,
    downloads_count: 2650,
    average_rating: 4.7,
    review_count: 1,
    tags: ['javascript', 'architecture', 'nodejs'],
  },
  {
    title: 'Distributed MySQL Systems',
    slug: 'distributed-mysql-systems',
    subtitle: 'Indexing, Replication & High-Availability Design',
    isbn: '9781950011028',
    genre: 'Databases',
    summary: 'Deep dive into InnoDB internals, composite indexes, full-text search, and connection pooling.',
    description:
      'Designed for backend engineers building high-throughput transactional applications on MySQL 8+. Includes real-world case studies on schema normalization, query execution plans, and zero-downtime migrations.',
    language: 'English',
    page_count: 388,
    edition: '1st Edition',
    price: 749.0,
    discount_price: null,
    authorName: 'Priya Nair',
    publisherName: 'KitabGhar Academic Editions',
    categorySlug: 'computer-science',
    is_featured: false,
    is_trending: true,
    is_special_offer: false,
    downloads_count: 1840,
    average_rating: 4.6,
    review_count: 1,
    tags: ['mysql', 'databases', 'backend'],
  },
  {
    title: 'Voyage Beyond the Heliosphere',
    slug: 'voyage-beyond-the-heliosphere',
    subtitle: 'Space Exploration & Deep-Space Astrophysics',
    isbn: '9781950011035',
    genre: 'Astrophysics',
    summary: 'Chronicles interstellar probes, solar wind boundaries, and next-generation deep-space telemetry.',
    description:
      'An authoritative yet accessible exploration of humanity’s furthest robotic emissaries, charting how Voyager, New Horizons, and modern observatories reshaped planetary science.',
    language: 'English',
    page_count: 296,
    edition: 'Revised Edition',
    price: 450.0,
    discount_price: 349.0,
    authorName: 'Prof. Vikram Sarabhai',
    publisherName: 'KitabGhar Academic Editions',
    categorySlug: 'science-space',
    is_featured: true,
    is_trending: false,
    is_special_offer: true,
    downloads_count: 1590,
    average_rating: 4.8,
    review_count: 1,
    tags: ['space', 'astrophysics', 'science'],
  },
  {
    title: 'Cosmos for Young Explorers',
    slug: 'cosmos-for-young-explorers',
    subtitle: 'Illustrated Guide to Planets, Stars & Space Missions',
    isbn: '9781950011042',
    genre: 'Popular Science',
    summary: 'Engaging space exploration primer designed for curious young readers and classrooms.',
    description:
      'Find books about space exploration for kids and educators alike—packed with clear explanations of orbits, rockets, exoplanets, and the life cycle of stars.',
    language: 'English',
    page_count: 164,
    edition: 'Classroom Digital Edition',
    price: 0.0,
    discount_price: null,
    authorName: 'Elena Vance',
    publisherName: 'KitabGhar Academic Editions',
    categorySlug: 'science-space',
    is_featured: false,
    is_trending: true,
    is_special_offer: false,
    downloads_count: 5120,
    average_rating: 4.9,
    review_count: 1,
    tags: ['space', 'kids', 'free-edition'],
  },
  {
    title: 'The Archivist of Jaipur',
    slug: 'the-archivist-of-jaipur',
    subtitle: 'A Novel of Manuscripts & Memory',
    isbn: '9781950011059',
    genre: 'Literary Fiction',
    summary: 'A young restorer uncovers centuries-old correspondence hidden inside a royal palace library.',
    description:
      'Set between Jaipur’s sandstone courtyards and modern digital preservation labs, this lyrical novel follows a manuscript conservator piecing together a forgotten literary legacy.',
    language: 'English',
    page_count: 340,
    edition: '1st Digital Edition',
    price: 399.0,
    discount_price: null,
    authorName: 'Meera Krishnan',
    publisherName: 'Vanguard Literary House',
    categorySlug: 'literature-fiction',
    is_featured: true,
    is_trending: false,
    is_special_offer: false,
    downloads_count: 2110,
    average_rating: 4.7,
    review_count: 1,
    tags: ['fiction', 'heritage', 'libraries'],
  },
  {
    title: 'Echoes of the Silk Road',
    slug: 'echoes-of-the-silk-road',
    subtitle: 'Trade, Libraries & Cultural Exchange',
    isbn: '9781950011066',
    genre: 'World History',
    summary: 'How caravan cities preserved astronomy, medicine, and literature across continents.',
    description:
      'A sweeping historical narrative tracing the translators, scholars, and librarians whose institutions bridged East and West from Samarkand to Nalanda.',
    language: 'English',
    page_count: 428,
    edition: 'Annotated Edition',
    price: 599.0,
    discount_price: 449.0,
    authorName: 'Tariq Al-Mansoor',
    publisherName: 'Vanguard Literary House',
    categorySlug: 'history-philosophy',
    is_featured: false,
    is_trending: false,
    is_special_offer: true,
    downloads_count: 1320,
    average_rating: 4.6,
    review_count: 0,
    tags: ['history', 'libraries', 'nonfiction'],
  },
  {
    title: 'Software Engineering Tools & Techniques',
    slug: 'software-engineering-tools-and-techniques',
    subtitle: 'SRS, UML, Testing, SCM & Risk Management',
    isbn: '9781950011073',
    genre: 'Computer Science Textbook',
    summary: 'Complete academic handbook covering SRS authoring, CASE tools, test planning, SCM, and risk matrices.',
    description:
      'Aligned with university software engineering curricula (PCC-CSM791), featuring worked examples of Requirement Traceability Matrices, UML diagrams, and testing protocols.',
    language: 'English',
    page_count: 510,
    edition: '3rd University Edition',
    price: 0.0,
    discount_price: null,
    authorName: 'Prof. R.K. Sharma',
    publisherName: 'KitabGhar Academic Editions',
    categorySlug: 'academic-textbooks',
    is_featured: true,
    is_trending: true,
    is_special_offer: false,
    downloads_count: 6340,
    average_rating: 4.8,
    review_count: 1,
    tags: ['software-engineering', 'textbook', 'free-edition'],
  },
  {
    title: 'Database Modeling Fundamentals',
    slug: 'database-modeling-fundamentals',
    subtitle: 'Entity-Relationship Design & Normalization',
    isbn: '9781950011080',
    genre: 'Academic Textbook',
    summary: 'Master ER diagrams, data dictionaries, 1NF–BCNF normalization, and relational foreign-key integrity.',
    description:
      'Step-by-step academic textbook bridging conceptual entity-relationship modeling with production SQL schemas and ORM implementations.',
    language: 'English',
    page_count: 320,
    edition: '2nd Edition',
    price: 349.0,
    discount_price: null,
    authorName: 'Ananya Deshmukh',
    publisherName: 'KitabGhar Academic Editions',
    categorySlug: 'academic-textbooks',
    is_featured: false,
    is_trending: false,
    is_special_offer: false,
    downloads_count: 1470,
    average_rating: 4.5,
    review_count: 0,
    tags: ['databases', 'textbook', 'sql'],
  },
  {
    title: 'Economics of Digital Publishing',
    slug: 'economics-of-digital-publishing',
    subtitle: 'Subscriptions, Royalties & Global Readership',
    isbn: '9781950011097',
    genre: 'Publishing Strategy',
    summary: 'Data-driven look at subscription tiers, independent authors, and institutional licensing.',
    description:
      'Essential reading for publishers and independent creators navigating direct-to-reader storefronts, bundled subscriptions, and library licensing models.',
    language: 'English',
    page_count: 248,
    edition: '1st Edition',
    price: 499.0,
    discount_price: 379.0,
    authorName: 'Siddharth Rao',
    publisherName: 'Vanguard Literary House',
    categorySlug: 'business-economics',
    is_featured: false,
    is_trending: false,
    is_special_offer: true,
    downloads_count: 980,
    average_rating: 4.4,
    review_count: 0,
    tags: ['publishing', 'business', 'economics'],
  },
  {
    title: 'Mindful Typography & Reading',
    slug: 'mindful-typography-and-reading',
    subtitle: 'Editorial Design for Screen & Print',
    isbn: '9781950011103',
    genre: 'Design & Literature',
    summary: 'How serif rhythm, warm paper palettes, and accessible spacing elevate long-form digital reading.',
    description:
      'Explores visual hierarchy, dark-mode contrast ratios, dyslexia-friendly typefaces, and calm editorial interfaces for digital book platforms.',
    language: 'English',
    page_count: 210,
    edition: 'Collector Digital Edition',
    price: 299.0,
    discount_price: null,
    authorName: 'Clara Lindqvist',
    publisherName: 'Vanguard Literary House',
    categorySlug: 'literature-fiction',
    is_featured: false,
    is_trending: true,
    is_special_offer: false,
    downloads_count: 1730,
    average_rating: 4.7,
    review_count: 0,
    tags: ['typography', 'design', 'accessibility'],
  },
];

export async function up({ context: queryInterface }) {
  const sequelize = queryInterface.sequelize;

  // 1. Seed extra roles
  for (const role of extraRoles) {
    const [existing] = await sequelize.query('SELECT id FROM roles WHERE slug = :slug LIMIT 1', {
      replacements: { slug: role.slug },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('roles', [role]);
    }
  }

  // 2. Seed extra permissions
  for (const perm of extraPermissions) {
    const [existing] = await sequelize.query('SELECT id FROM permissions WHERE `key` = :key LIMIT 1', {
      replacements: { key: perm.key },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('permissions', [perm]);
    }
  }

  // 3. Seed extra categories
  for (const cat of extraCategories) {
    const [existing] = await sequelize.query('SELECT id FROM categories WHERE slug = :slug LIMIT 1', {
      replacements: { slug: cat.slug },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('categories', [cat]);
    }
  }

  // 4. Seed baseline dev users (properly bcrypt-hashed, never plaintext)
  const [roleRows] = await sequelize.query('SELECT id, slug FROM roles');
  const roleBySlug = Object.fromEntries(roleRows.map((r) => [r.slug, r.id]));

  const devUsers = [
    {
      email: 'admin@kitabghar.local',
      username: 'platform_admin',
      roleSlug: 'admin',
      firstName: 'Platform',
      lastName: 'Administrator',
    },
    {
      email: 'reader@kitabghar.local',
      username: 'user1',
      roleSlug: 'customer',
      firstName: 'Aisha',
      lastName: 'Verma',
    },
    {
      email: 'author@kitabghar.local',
      username: 'aarav_author',
      roleSlug: 'author',
      firstName: 'Dr. Aarav',
      lastName: 'Mehta',
    },
    {
      email: 'publisher@kitabghar.local',
      username: 'academic_press',
      roleSlug: 'publisher',
      firstName: 'KitabGhar',
      lastName: 'Academic Press',
    },
  ];

  const devPasswordHash = await bcrypt.hash('KitabGhar@2026', 10);
  const userIdsByEmail = {};

  for (const u of devUsers) {
    const [existingUser] = await sequelize.query('SELECT id FROM users WHERE email = :email LIMIT 1', {
      replacements: { email: u.email },
    });

    let userId;
    if (existingUser.length === 0) {
      await queryInterface.bulkInsert('users', [
        {
          email: u.email,
          role_id: roleBySlug[u.roleSlug],
          status: 'active',
          email_verified_at: new Date(),
          mfa_enabled: false,
        },
      ]);
      const [inserted] = await sequelize.query('SELECT id FROM users WHERE email = :email LIMIT 1', {
        replacements: { email: u.email },
      });
      userId = inserted[0].id;

      await queryInterface.bulkInsert('customer_profiles', [
        {
          user_id: userId,
          first_name: u.firstName,
          last_name: u.lastName,
          city: 'New Delhi',
          country: 'India',
        },
      ]);

      await queryInterface.bulkInsert('login_credentials', [
        {
          user_id: userId,
          username: u.username,
          password_hash: devPasswordHash,
          password_algo: 'bcrypt',
          password_updated_at: new Date(),
        },
      ]);
    } else {
      userId = existingUser[0].id;
    }
    userIdsByEmail[u.email] = userId;
  }

  // 5. Seed publishers
  for (const pub of publishersData) {
    const [existing] = await sequelize.query('SELECT id FROM publishers WHERE name = :name LIMIT 1', {
      replacements: { name: pub.name },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('publishers', [
        {
          ...pub,
          user_id: pub.name === 'KitabGhar Academic Editions' ? userIdsByEmail['publisher@kitabghar.local'] : null,
        },
      ]);
    }
  }

  // 6. Seed authors
  for (const auth of authorsData) {
    const [existing] = await sequelize.query('SELECT id FROM authors WHERE pen_name = :penName LIMIT 1', {
      replacements: { penName: auth.pen_name },
    });
    if (existing.length === 0) {
      await queryInterface.bulkInsert('authors', [
        {
          ...auth,
          user_id: auth.pen_name === 'Dr. Aarav Mehta' ? userIdsByEmail['author@kitabghar.local'] : null,
        },
      ]);
    }
  }

  const [catRows] = await sequelize.query('SELECT id, slug FROM categories');
  const [authorRows] = await sequelize.query('SELECT id, pen_name FROM authors');
  const [pubRows] = await sequelize.query('SELECT id, name FROM publishers');
  const catBySlug = Object.fromEntries(catRows.map((c) => [c.slug, c.id]));
  const authorByName = Object.fromEntries(authorRows.map((a) => [a.pen_name, a.id]));
  const pubByName = Object.fromEntries(pubRows.map((p) => [p.name, p.id]));

  // 7. Seed eBooks, tags, and sample files
  const sampleChecksum = crypto.createHash('sha256').update('kitabghar-sample-edition').digest('hex');

  for (const item of ebooksData) {
    const [existing] = await sequelize.query('SELECT id FROM ebooks WHERE slug = :slug LIMIT 1', {
      replacements: { slug: item.slug },
    });

    let ebookId;
    if (existing.length === 0) {
      await queryInterface.bulkInsert('ebooks', [
        {
          title: item.title,
          slug: item.slug,
          subtitle: item.subtitle,
          isbn: item.isbn,
          genre: item.genre,
          summary: item.summary,
          description: item.description,
          language: item.language,
          page_count: item.page_count,
          edition: item.edition,
          price: item.price,
          discount_price: item.discount_price,
          currency: 'INR',
          status: 'published',
          drm_protected: item.price > 0,
          cover_image_url: `/covers/${item.slug}.svg`,
          author_id: authorByName[item.authorName],
          publisher_id: pubByName[item.publisherName] || null,
          category_id: catBySlug[item.categorySlug],
          published_at: new Date(),
          average_rating: item.average_rating,
          review_count: item.review_count,
          downloads_count: item.downloads_count,
          is_featured: item.is_featured,
          is_trending: item.is_trending,
          is_special_offer: item.is_special_offer,
        },
      ]);
      const [inserted] = await sequelize.query('SELECT id FROM ebooks WHERE slug = :slug LIMIT 1', {
        replacements: { slug: item.slug },
      });
      ebookId = inserted[0].id;

      await queryInterface.bulkInsert('ebook_files', [
        {
          ebook_id: ebookId,
          format: 'pdf',
          storage_path: 'ebooks/kitabghar-sample-edition.pdf',
          file_size_bytes: 512,
          checksum_sha256: sampleChecksum,
          is_sample: true,
          uploaded_by_user_id: userIdsByEmail['admin@kitabghar.local'],
        },
        {
          ebook_id: ebookId,
          format: 'pdf',
          storage_path: 'ebooks/kitabghar-sample-edition.pdf',
          file_size_bytes: 512,
          checksum_sha256: sampleChecksum,
          is_sample: false,
          uploaded_by_user_id: userIdsByEmail['admin@kitabghar.local'],
        },
      ]);

      for (const tagSlug of item.tags) {
        const tagName = tagSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        const [existingTag] = await sequelize.query('SELECT id FROM tags WHERE slug = :slug LIMIT 1', {
          replacements: { slug: tagSlug },
        });
        let tagId;
        if (existingTag.length === 0) {
          await queryInterface.bulkInsert('tags', [{ name: tagName, slug: tagSlug }]);
          const [insertedTag] = await sequelize.query('SELECT id FROM tags WHERE slug = :slug LIMIT 1', {
            replacements: { slug: tagSlug },
          });
          tagId = insertedTag[0].id;
        } else {
          tagId = existingTag[0].id;
        }

        await queryInterface.bulkInsert('ebook_tags', [{ ebook_id: ebookId, tag_id: tagId }]);
      }
    }
  }
}

export async function down({ context: queryInterface }) {
  const slugs = ebooksData.map((e) => e.slug);
  await queryInterface.bulkDelete('ebooks', { slug: slugs }, {});
  await queryInterface.bulkDelete('authors', { pen_name: authorsData.map((a) => a.pen_name) }, {});
  await queryInterface.bulkDelete('publishers', { name: publishersData.map((p) => p.name) }, {});
  await queryInterface.bulkDelete('categories', { slug: extraCategories.map((c) => c.slug) }, {});
  await queryInterface.bulkDelete('permissions', { key: extraPermissions.map((p) => p.key) }, {});
  await queryInterface.bulkDelete('roles', { slug: extraRoles.map((r) => r.slug) }, {});
}

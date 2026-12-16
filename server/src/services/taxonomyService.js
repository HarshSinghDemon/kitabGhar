import { Op } from 'sequelize';
import models, { sequelize } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

export async function listCategories() {
  return models.Category.findAll({
    attributes: [
      'id',
      'parentId',
      'name',
      'slug',
      'description',
      [sequelize.fn('COUNT', sequelize.col('ebooks.id')), 'bookCount'],
    ],
    include: [
      {
        model: models.Ebook,
        as: 'ebooks',
        attributes: [],
        where: { status: 'published' },
        required: false,
      },
    ],
    group: ['Category.id'],
    order: [['name', 'ASC']],
  });
}

export async function listAuthors() {
  return models.Author.findAll({
    attributes: [
      'id',
      'penName',
      'biography',
      'website',
      'verified',
      [sequelize.fn('COUNT', sequelize.col('ebooks.id')), 'bookCount'],
    ],
    include: [
      {
        model: models.Ebook,
        as: 'ebooks',
        attributes: [],
        where: { status: 'published' },
        required: false,
      },
    ],
    group: ['Author.id'],
    order: [['penName', 'ASC']],
  });
}

export async function getAuthorDetail(id) {
  const author = await models.Author.findByPk(id, {
    include: [
      {
        model: models.Ebook,
        as: 'ebooks',
        where: { status: 'published' },
        required: false,
        include: [{ model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
      },
    ],
  });
  if (!author) throw ApiError.notFound('Author not found');
  return author;
}

export async function getAuthorDashboard(userId) {
  const author = await models.Author.findOne({ where: { userId } });
  if (!author) throw ApiError.notFound('Author profile not found');

  const books = await models.Ebook.findAll({
    where: { authorId: author.id },
    include: [
      { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'fileSizeBytes', 'isSample'] },
    ],
    order: [['updated_at', 'DESC']],
  });

  const bookIds = books.map((b) => b.id);
  const [orderItems, reviews] = await Promise.all([
    bookIds.length > 0
      ? models.OrderItem.findAll({
          where: { ebookId: { [Op.in]: bookIds } },
          include: [
            { model: models.Order, as: 'order', where: { status: 'paid' }, required: true },
            { model: models.Ebook, as: 'ebook', attributes: ['id', 'title', 'slug'] },
          ],
        })
      : [],
    bookIds.length > 0
      ? models.Review.findAll({
          where: { ebookId: { [Op.in]: bookIds } },
          include: [
            { model: models.Ebook, as: 'ebook', attributes: ['id', 'title', 'slug'] },
            {
              model: models.User,
              as: 'user',
              attributes: ['id'],
              include: [{ model: models.CustomerProfile, as: 'profile', attributes: ['firstName', 'lastName'] }],
            },
          ],
          order: [['created_at', 'DESC']],
          limit: 20,
        })
      : [],
  ]);

  const grossRevenue = orderItems.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
  const authorEarnings = Number((grossRevenue * 0.7).toFixed(2));
  const totalDownloads = books.reduce((sum, b) => sum + Number(b.downloadsCount || 0), 0);

  return {
    author,
    stats: {
      totalBooks: books.length,
      publishedBooks: books.filter((b) => b.status === 'published').length,
      draftBooks: books.filter((b) => b.status === 'draft').length,
      totalSalesCount: orderItems.length,
      grossRevenue,
      estimatedEarnings: authorEarnings,
      totalDownloads,
      totalReviews: reviews.length,
    },
    books,
    sales: orderItems,
    reviews,
  };
}

export async function updateAuthorProfile(userId, payload) {
  const author = await models.Author.findOne({ where: { userId } });
  if (!author) throw ApiError.notFound('Author profile not found');
  await author.update({
    penName: payload.penName ?? author.penName,
    biography: payload.biography ?? author.biography,
    website: payload.website ?? author.website,
  });
  return author;
}

export async function listPublishers() {
  return models.Publisher.findAll({
    attributes: [
      'id',
      'name',
      'imprint',
      'contactEmail',
      'website',
      'verified',
      [sequelize.fn('COUNT', sequelize.col('ebooks.id')), 'bookCount'],
    ],
    include: [
      {
        model: models.Ebook,
        as: 'ebooks',
        attributes: [],
        where: { status: 'published' },
        required: false,
      },
    ],
    group: ['Publisher.id'],
    order: [['name', 'ASC']],
  });
}

export async function getPublisherDetail(id) {
  const publisher = await models.Publisher.findByPk(id, {
    include: [
      {
        model: models.Ebook,
        as: 'ebooks',
        where: { status: 'published' },
        required: false,
        include: [
          { model: models.Author, as: 'author', attributes: ['id', 'penName'] },
          { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        ],
      },
    ],
  });
  if (!publisher) throw ApiError.notFound('Publisher not found');
  return publisher;
}

export async function getPublisherDashboard(userId) {
  const publisher = await models.Publisher.findOne({ where: { userId } });
  if (!publisher) throw ApiError.notFound('Publisher profile not found');

  const books = await models.Ebook.findAll({
    where: { publisherId: publisher.id },
    include: [
      { model: models.Author, as: 'author', attributes: ['id', 'penName', 'verified'] },
      { model: models.Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: models.EbookFile, as: 'files', attributes: ['id', 'format', 'fileSizeBytes', 'isSample'] },
    ],
    order: [['updated_at', 'DESC']],
  });

  const bookIds = books.map((b) => b.id);
  const orderItems =
    bookIds.length > 0
      ? await models.OrderItem.findAll({
          where: { ebookId: { [Op.in]: bookIds } },
          include: [
            { model: models.Order, as: 'order', where: { status: 'paid' }, required: true },
            { model: models.Ebook, as: 'ebook', attributes: ['id', 'title', 'slug'] },
          ],
        })
      : [];

  const authorsMap = new Map();
  for (const b of books) {
    if (b.author && !authorsMap.has(b.author.id)) {
      authorsMap.set(b.author.id, b.author);
    }
  }

  const grossRevenue = orderItems.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);

  return {
    publisher,
    stats: {
      totalBooks: books.length,
      publishedBooks: books.filter((b) => b.status === 'published').length,
      authorsCount: authorsMap.size,
      totalSalesCount: orderItems.length,
      grossRevenue,
      publisherNetRevenue: Number((grossRevenue * 0.8).toFixed(2)),
    },
    books,
    authors: [...authorsMap.values()],
    sales: orderItems,
  };
}

export async function updatePublisherProfile(userId, payload) {
  const publisher = await models.Publisher.findOne({ where: { userId } });
  if (!publisher) throw ApiError.notFound('Publisher profile not found');
  await publisher.update({
    name: payload.name ?? publisher.name,
    imprint: payload.imprint ?? publisher.imprint,
    contactEmail: payload.contactEmail ?? publisher.contactEmail,
    website: payload.website ?? publisher.website,
  });
  return publisher;
}

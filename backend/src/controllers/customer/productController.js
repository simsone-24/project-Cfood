const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getProducts = async (req, res, next) => {
  try {
    const { categoryId, minPrice, maxPrice, search, availability } = req.query;
    const filters = {
      where: {
        isActive: true,
        AND: [
          categoryId ? { categoryId: Number(categoryId) } : {},
          minPrice ? { price: { gte: Number(minPrice) } } : {},
          maxPrice ? { price: { lte: Number(maxPrice) } } : {},
          availability === 'inStock' ? { stockQuantity: { gt: 0 } } : {},
          search ? {
            OR: [
              { name: { contains: search } },
              { description: { contains: search } },
              { category: { name: { contains: search } } },
            ],
          } : {},
        ],
      },
      include: { category: true, images: true, reviews: true, productOffers: { include: { offer: true } } },
      orderBy: { createdAt: 'desc' },
    };

    const products = await prisma.product.findMany(filters);
    res.json({ products });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: { category: true, images: true, reviews: { include: { user: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } }, productOffers: { include: { offer: true } } },
    });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

const searchProducts = async (req, res, next) => {
  try {
    const { q } = req.query;
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
        ],
      },
      include: { images: true, category: true, reviews: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ products });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  searchProducts,
};

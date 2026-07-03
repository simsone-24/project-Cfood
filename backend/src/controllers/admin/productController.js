const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const parseBoolean = (value) => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return value === 'true' || value === 'available';
  }

  return Boolean(value);
};

const getProducts = async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true, images: true, productOffers: { include: { offer: true } } },
      orderBy: { createdAt: 'desc' },
    });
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
      include: { category: true, images: true, productOffers: { include: { offer: true } } },
    });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, quantity, unit, stockQuantity, categoryId, isActive } = req.body;
    const available = isActive !== undefined ? parseBoolean(isActive) : true;
    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        quantity: quantity !== undefined ? parseFloat(quantity) : 1,
        unit: unit || 'kg',
        stockQuantity: stockQuantity !== undefined ? Number(stockQuantity) : available ? 1 : 0,
        categoryId: categoryId ? Number(categoryId) : null,
        isActive: available,
      },
    });
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, price, quantity, unit, stockQuantity, categoryId, isActive } = req.body;
    const available = isActive !== undefined ? parseBoolean(isActive) : undefined;
    const product = await prisma.product.update({
      where: { id: Number(id) },
      data: {
        name,
        description,
        price: price !== undefined ? parseFloat(price) : undefined,
        quantity: quantity !== undefined ? parseFloat(quantity) : undefined,
        unit: unit || undefined,
        stockQuantity: stockQuantity !== undefined ? Number(stockQuantity) : available !== undefined ? (available ? 1 : 0) : undefined,
        categoryId: categoryId ? Number(categoryId) : null,
        isActive: available,
      },
    });
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id: Number(id) } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

const uploadProductImages = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No images uploaded' });
    }

    const images = req.files.map((file) => ({
      productId: Number(id),
      imageUrl: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
    }));

    const createdImages = await prisma.productImage.createMany({ data: images });
    res.status(201).json({ message: 'Images uploaded successfully', count: createdImages.count });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
};

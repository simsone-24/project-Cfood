const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getOffers = async (req, res, next) => {
  try {
    const offers = await prisma.offer.findMany({
      include: { productOffers: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ offers });
  } catch (error) {
    next(error);
  }
};

const getOfferById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const offer = await prisma.offer.findUnique({
      where: { id: Number(id) },
      include: { productOffers: { include: { product: true } } },
    });
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }
    res.json({ offer });
  } catch (error) {
    next(error);
  }
};

const createOffer = async (req, res, next) => {
  try {
    const { name, description, discountType, discountValue, startDate, endDate, isActive } = req.body;
    const offer = await prisma.offer.create({
      data: {
        name,
        description,
        discountType,
        discountValue: Number(discountValue),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });
    res.status(201).json({ offer });
  } catch (error) {
    next(error);
  }
};

const updateOffer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, discountType, discountValue, startDate, endDate, isActive } = req.body;
    const offer = await prisma.offer.update({
      where: { id: Number(id) },
      data: {
        name,
        description,
        discountType,
        discountValue: discountValue !== undefined ? Number(discountValue) : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined,
      },
    });
    res.json({ offer });
  } catch (error) {
    next(error);
  }
};

const deleteOffer = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.offer.delete({ where: { id: Number(id) } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

const assignOfferToProducts = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { productIds } = req.body;
    if (!Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ error: 'productIds must be a non-empty array' });
    }

    const data = productIds.map((productId) => ({
      offerId: Number(id),
      productId: Number(productId),
    }));

    await prisma.productOffer.createMany({ data, skipDuplicates: true });
    res.json({ message: 'Offer assigned to products' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOffers,
  getOfferById,
  createOffer,
  updateOffer,
  deleteOffer,
  assignOfferToProducts,
};

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const saveReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const review = await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: Number(productId),
        },
      },
      update: {
        rating: numericRating,
        comment,
      },
      create: {
        userId: req.user.id,
        productId: Number(productId),
        rating: numericRating,
        comment,
      },
      include: {
        user: { select: { firstName: true, lastName: true } },
      },
    });

    res.json({ review });
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    await prisma.review.delete({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: Number(productId),
        },
      },
    });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  saveReview,
  deleteReview,
};

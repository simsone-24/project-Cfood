const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getCart = async (req, res, next) => {
  try {
    const cart = await prisma.cart.findMany({
      where: { userId: req.user.id },
      include: { product: { include: { images: true } } },
    });
    res.json({ cart });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const existingItem = await prisma.cart.findFirst({
      where: { userId: req.user.id, productId: Number(productId) },
    });
    if (existingItem) {
      const item = await prisma.cart.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + Number(quantity) },
      });
      return res.json({ cartItem: item });
    }

    const item = await prisma.cart.create({
      data: {
        userId: req.user.id,
        productId: Number(productId),
        quantity: Number(quantity),
      },
    });
    res.status(201).json({ cartItem: item });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const item = await prisma.cart.update({
      where: { id: Number(id) },
      data: { quantity: Number(quantity) },
    });
    res.json({ cartItem: item });
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.cart.delete({ where: { id: Number(id) } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    await prisma.cart.deleteMany({ where: { userId: req.user.id } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};

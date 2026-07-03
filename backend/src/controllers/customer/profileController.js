const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, email, mobile } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        firstName,
        lastName,
        email: email?.trim().toLowerCase(),
        mobile: mobile?.trim() || null,
      },
      select: { id: true, email: true, mobile: true, firstName: true, lastName: true, role: true, isActive: true },
    });

    res.json({ user });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Email or mobile number is already in use' });
    }
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: 'Current password and a stronger new password are required' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const validPassword = await bcrypt.compare(currentPassword, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: await bcrypt.hash(newPassword, 10) },
    });

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  updateProfile,
  changePassword,
};

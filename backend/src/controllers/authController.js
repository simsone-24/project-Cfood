const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');

dotenv.config();
const prisma = new PrismaClient();

const signToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
};

const register = async (req, res, next) => {
  try {
    const { email, mobile, password, firstName, lastName, fullName } = req.body;
    const cleanEmail = email?.trim().toLowerCase();
    const cleanMobile = mobile?.trim();
    const displayName = fullName?.trim();
    const derivedFirstName = firstName?.trim() || displayName?.split(' ')[0] || '';
    const derivedLastName = lastName?.trim() || displayName?.split(' ').slice(1).join(' ') || '-';

    if ((!cleanEmail && !cleanMobile) || !password || !derivedFirstName) {
      return res.status(400).json({ error: 'Name, password, and either email or mobile number are required' });
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          cleanEmail ? { email: cleanEmail } : undefined,
          cleanMobile ? { mobile: cleanMobile } : undefined,
        ].filter(Boolean),
      },
    });
    if (existing) {
      return res.status(409).json({ error: existing.email === cleanEmail ? 'Email already in use' : 'Mobile number already in use' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email: cleanEmail || `${cleanMobile}@mobile.local`,
        mobile: cleanMobile || null,
        password: hashedPassword,
        firstName: derivedFirstName,
        lastName: derivedLastName,
      },
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: { id: user.id, email: user.email, mobile: user.mobile, firstName: user.firstName, lastName: user.lastName, role: user.role } });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, identifier, mobile, password } = req.body;
    const loginId = (identifier || email || mobile || '').trim();
    if (!loginId || !password) {
      return res.status(400).json({ error: 'Email/mobile and password are required' });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: loginId.toLowerCase() },
          { mobile: loginId },
        ],
      },
    });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'User account is deactivated' });
    }

    const token = signToken(user);
    return res.json({ token, user: { id: user.id, email: user.email, mobile: user.mobile, firstName: user.firstName, lastName: user.lastName, role: user.role } });
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, email: true, mobile: true, firstName: true, lastName: true, role: true, isActive: true } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
};

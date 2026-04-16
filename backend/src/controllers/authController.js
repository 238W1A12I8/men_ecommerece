import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env.js';
import { createUser, getUserByEmail, getUserById, updateUserById } from '../services/userStore.js';

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    phoneNumber: user.phoneNumber,
    createdAt: user.createdAt,
  };
}

function validateRegisterPayload(payload) {
  const { username, email, password, phoneNumber } = payload;

  if (!username || !email || !password || !phoneNumber) {
    return 'All fields are required';
  }

  if (password.length < 6) {
    return 'Password must be at least 6 characters long';
  }

  return null;
}

function validateProfileUpdatePayload(payload) {
  const { username, email, phoneNumber } = payload;

  if (!username || !email || !phoneNumber) {
    return 'Username, email, and phone number are required';
  }

  return null;
}

export async function registerUser(req, res, next) {
  try {
    const validationError = validateRegisterPayload(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { username, email, password, phoneNumber } = req.body;
    const existingUser = await getUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await createUser({
      id: uuidv4(),
      username,
      email,
      phoneNumber,
      passwordHash,
      createdAt: new Date().toISOString(),
    });

    return res.status(201).json({
      message: 'Registration successful',
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    return next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await getUserByEmail(email);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
      },
      env.jwtSecret,
      {
        expiresIn: env.jwtExpiresIn,
      }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const authenticatedUserId = req.auth?.userId;

    if (!authenticatedUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const user = await getUserById(authenticatedUserId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({ user: sanitizeUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function updateCurrentUser(req, res, next) {
  try {
    const authenticatedUserId = req.auth?.userId;

    if (!authenticatedUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const validationError = validateProfileUpdatePayload(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const existingUser = await getUserById(authenticatedUserId);

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const emailOwner = await getUserByEmail(req.body.email);

    if (emailOwner && emailOwner.id !== authenticatedUserId) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const updatedUser = await updateUserById(authenticatedUserId, {
      username: req.body.username,
      email: req.body.email,
      phoneNumber: req.body.phoneNumber,
    });

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: sanitizeUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
}

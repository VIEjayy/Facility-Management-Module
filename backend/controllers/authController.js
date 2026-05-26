import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { get, run } from '../db/db.js';
import { validateEmail, sanitizeString, validatePassword } from '../validators/sanitize.js';

const JWT_SECRET = process.env.JWT_SECRET || 'freas_default_secret_2026';

// LOGIN controller
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    
    // Fetch user
    const user = await get('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Sign JWT Token
    const isVerified = user.is_verified === 1;
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, isVerified },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return success
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        subtype: user.subtype,
        department: user.department,
        idNumber: user.id_number,
        isVerified,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

// REGISTER controller
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, subtype, department, idNumber } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required.' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const validRoles = ['admin', 'faculty', 'staff', 'student', 'guest'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid user role selected.' });
    }

    const cleanName = sanitizeString(name);
    const cleanEmail = email.trim().toLowerCase();
    const cleanDept = sanitizeString(department || '');
    const cleanSubtype = sanitizeString(subtype || '');
    const cleanIdNumber = sanitizeString(idNumber || '');

    // Check if email already registered
    const existingUser = await get('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existingUser) {
      return res.status(409).json({ error: 'Email address already registered.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = 'u' + Date.now();

    // Verification policy: Students & Guests need verification (is_verified = 0), others default to verified (1)
    const isVerified = (role === 'student' || role === 'guest') ? 0 : 1;

    // Save to Database
    await run(
      `INSERT INTO users (id, name, email, password_hash, role, subtype, department, id_number, is_verified) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, cleanName, cleanEmail, hashedPassword, role, cleanSubtype, cleanDept, cleanIdNumber, isVerified]
    );

    res.status(201).json({
      message: 'Account registered successfully.',
      user: {
        id: userId,
        name: cleanName,
        email: cleanEmail,
        role,
        subtype: cleanSubtype,
        department: cleanDept,
        idNumber: cleanIdNumber,
        isVerified: isVerified === 1
      }
    });
  } catch (error) {
    next(error);
  }
};

// VERIFY User (Admin only)
export const verifyUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await get('SELECT name FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    await run('UPDATE users SET is_verified = 1 WHERE id = ?', [id]);

    res.json({ message: `${user.name} verified successfully.` });
  } catch (error) {
    next(error);
  }
};

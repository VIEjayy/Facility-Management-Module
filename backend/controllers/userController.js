import bcrypt from 'bcryptjs';
import { query, run, get } from '../db/db.js';
import { sanitizeString, validateEmail, validatePassword } from '../validators/sanitize.js';

// GET All Users
export const getUsers = async (req, res, next) => {
  try {
    const users = await query(`
      SELECT id, name, email, role, subtype, department, id_number AS idNumber, is_verified AS isVerified, created_at AS createdAt 
      FROM users 
      ORDER BY created_at DESC
    `);
    
    // Map isVerified to boolean
    const sanitizedUsers = users.map(u => ({
      ...u,
      isVerified: u.isVerified === 1
    }));
    
    res.json(sanitizedUsers);
  } catch (error) {
    next(error);
  }
};

// PUT Update User profile
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role, department, subtype, idNumber, password } = req.body;

    // Check if updating user exists
    const user = await get('SELECT * FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    // Role security: Only administrators can modify roles and verify status of other users
    const isAdmin = req.user.role === 'admin';
    if (!isAdmin && req.user.id !== id) {
      return res.status(403).json({ error: 'Forbidden. You are not authorized to edit other profiles.' });
    }

    // Email validation
    const cleanEmail = email ? email.trim().toLowerCase() : user.email;
    if (email && !validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }

    // Collision check
    if (email && cleanEmail !== user.email) {
      const emailCollision = await get('SELECT id FROM users WHERE email = ? AND id != ?', [cleanEmail, id]);
      if (emailCollision) {
        return res.status(409).json({ error: 'Email address already in use by another user.' });
      }
    }

    const cleanName = name ? sanitizeString(name) : user.name;
    const cleanDept = department !== undefined ? sanitizeString(department) : user.department;
    const cleanSubtype = subtype !== undefined ? sanitizeString(subtype) : user.subtype;
    const cleanIdNumber = idNumber !== undefined ? sanitizeString(idNumber) : user.id_number;
    
    // Only Admin can modify role, else retain original
    const cleanRole = (isAdmin && role) ? role : user.role;

    let updateSql = `
      UPDATE users 
      SET name = ?, email = ?, role = ?, department = ?, subtype = ?, id_number = ?
    `;
    const params = [cleanName, cleanEmail, cleanRole, cleanDept, cleanSubtype, cleanIdNumber];

    // Optional password change
    if (password && password.trim() !== '') {
      if (!validatePassword(password)) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      updateSql += `, password_hash = ?`;
      params.push(hashedPassword);
    }

    updateSql += ` WHERE id = ?`;
    params.push(id);

    await run(updateSql, params);

    res.json({
      message: `${cleanName} updated successfully.`,
      user: {
        id,
        name: cleanName,
        email: cleanEmail,
        role: cleanRole,
        department: cleanDept,
        subtype: cleanSubtype,
        idNumber: cleanIdNumber,
        isVerified: user.is_verified === 1
      }
    });
  } catch (error) {
    next(error);
  }
};

// DELETE User (Admin only)
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const user = await get('SELECT id, name, email FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    // Safety rule: Admin cannot delete their own active account
    if (req.user.id === id) {
      return res.status(400).json({ error: 'Security constraint: You cannot delete your own administrative account.' });
    }

    await run('DELETE FROM users WHERE id = ?', [id]);

    res.json({ message: `Account for ${user.name} has been removed successfully.` });
  } catch (error) {
    next(error);
  }
};

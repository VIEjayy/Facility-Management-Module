import { query, run, get } from '../db/db.js';
import { sanitizeString } from '../validators/sanitize.js';

// GET All Facilities (calculates dynamic status checks)
export const getFacilities = async (req, res, next) => {
  try {
    const facilities = await query('SELECT * FROM facilities ORDER BY name ASC');
    res.json(facilities);
  } catch (error) {
    next(error);
  }
};

// POST Add Facility (Admin only)
export const addFacility = async (req, res, next) => {
  try {
    const { name, type, capacity } = req.body;

    if (!name || !type || !capacity) {
      return res.status(400).json({ error: 'Facility name, type, and capacity are required.' });
    }

    const cleanName = sanitizeString(name);
    const parsedCapacity = parseInt(capacity);

    if (isNaN(parsedCapacity) || parsedCapacity <= 0) {
      return res.status(400).json({ error: 'Capacity must be a positive number.' });
    }

    const validTypes = ['hall', 'room', 'field', 'court', 'lab', 'other'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid facility type.' });
    }

    // Check if name is already registered
    const existing = await get('SELECT id FROM facilities WHERE name = ?', [cleanName]);
    if (existing) {
      return res.status(409).json({ error: 'A facility with this name already exists.' });
    }

    const id = 'f' + Date.now();
    const createdAt = new Date().toISOString().slice(0, 10);

    await run(
      'INSERT INTO facilities (id, name, type, capacity, created_at) VALUES (?, ?, ?, ?, ?)',
      [id, cleanName, type, parsedCapacity, createdAt]
    );

    res.status(201).json({
      message: `${cleanName} registered successfully.`,
      facility: { id, name: cleanName, type, capacity: parsedCapacity, createdAt }
    });
  } catch (error) {
    next(error);
  }
};

// PUT Edit Facility (Admin only)
export const editFacility = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, capacity } = req.body;

    if (!name || !type || !capacity) {
      return res.status(400).json({ error: 'Facility name, type, and capacity are required.' });
    }

    const cleanName = sanitizeString(name);
    const parsedCapacity = parseInt(capacity);

    if (isNaN(parsedCapacity) || parsedCapacity <= 0) {
      return res.status(400).json({ error: 'Capacity must be a positive number.' });
    }

    const validTypes = ['hall', 'room', 'field', 'court', 'lab', 'other'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid facility type.' });
    }

    // Verify facility exists
    const facility = await get('SELECT id FROM facilities WHERE id = ?', [id]);
    if (!facility) {
      return res.status(404).json({ error: 'Facility not found.' });
    }

    // Check name collision with another facility
    const collision = await get('SELECT id FROM facilities WHERE name = ? AND id != ?', [cleanName, id]);
    if (collision) {
      return res.status(409).json({ error: 'A facility with this name already exists.' });
    }

    await run(
      'UPDATE facilities SET name = ?, type = ?, capacity = ? WHERE id = ?',
      [cleanName, type, parsedCapacity, id]
    );

    res.json({
      message: `${cleanName} updated successfully.`,
      facility: { id, name: cleanName, type, capacity: parsedCapacity }
    });
  } catch (error) {
    next(error);
  }
};

// DELETE Facility (Admin only)
export const deleteFacility = async (req, res, next) => {
  try {
    const { id } = req.params;

    const facility = await get('SELECT name FROM facilities WHERE id = ?', [id]);
    if (!facility) {
      return res.status(404).json({ error: 'Facility not found.' });
    }

    // Deleting the facility cascades to blocks automatically
    await run('DELETE FROM facilities WHERE id = ?', [id]);

    res.json({ message: `${facility.name} has been removed successfully.` });
  } catch (error) {
    next(error);
  }
};

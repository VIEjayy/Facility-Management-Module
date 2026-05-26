import { query, run, get } from '../db/db.js';
import { sanitizeString, validateDate } from '../validators/sanitize.js';

// GET All Date Blocks (calculates active/past status dynamically)
export const getBlocks = async (req, res, next) => {
  try {
    const sql = `
      SELECT db.*, f.name AS facilityName 
      FROM date_blocks db
      LEFT JOIN facilities f ON db.facility_id = f.id
      ORDER BY db.date_start ASC
    `;
    const blocks = await query(sql);
    res.json(blocks);
  } catch (error) {
    next(error);
  }
};

// POST Block Facility Dates (Conflict validation)
export const addBlock = async (req, res, next) => {
  try {
    const { facilityIds, dateStart, dateEnd, reason } = req.body;

    if (!facilityIds || !dateStart || !dateEnd || !reason) {
      return res.status(400).json({ error: 'Facilities, start date, end date, and reason are required.' });
    }

    if (!validateDate(dateStart) || !validateDate(dateEnd)) {
      return res.status(400).json({ error: 'Dates must be in valid YYYY-MM-DD format.' });
    }

    if (new Date(dateEnd) < new Date(dateStart)) {
      return res.status(400).json({ error: 'End date cannot be earlier than start date.' });
    }

    const cleanReason = sanitizeString(reason);
    const ids = Array.isArray(facilityIds) ? facilityIds : [facilityIds];

    if (ids.length === 0) {
      return res.status(400).json({ error: 'At least one facility must be selected.' });
    }

    // Begin check for conflicts and existence
    for (const fid of ids) {
      const facility = await get('SELECT name FROM facilities WHERE id = ?', [fid]);
      if (!facility) {
        return res.status(404).json({ error: `Facility ID '${fid}' not found.` });
      }

      // Check for overlapping blocks
      // Conflict condition: another block starts before our block ends AND ends after our block starts
      const overlapSql = `
        SELECT * FROM date_blocks 
        WHERE facility_id = ? 
        AND NOT (date_end < ? OR date_start > ?)
      `;
      const conflict = await get(overlapSql, [fid, dateStart, dateEnd]);
      if (conflict) {
        return res.status(409).json({
          error: `Scheduling conflict: '${facility.name}' is already blocked between ${conflict.date_start} and ${conflict.date_end}.`
        });
      }
    }

    // Insert blocks (all verified clear)
    const createdAt = new Date().toISOString().slice(0, 10);
    const blockedBy = req.user.email;

    for (const fid of ids) {
      const blockId = 'b' + Date.now() + Math.random().toString(36).substr(2, 5);
      await run(
        `INSERT INTO date_blocks (id, facility_id, date_start, date_end, reason, blocked_by, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [blockId, fid, dateStart, dateEnd, cleanReason, blockedBy, createdAt]
      );
    }

    res.status(201).json({
      message: `Date range successfully blocked for ${ids.length} facilities.`
    });
  } catch (error) {
    next(error);
  }
};

// DELETE Unblock Facility (Admin/Staff only)
export const deleteBlock = async (req, res, next) => {
  try {
    const { id } = req.params;

    const block = await get('SELECT id FROM date_blocks WHERE id = ?', [id]);
    if (!block) {
      return res.status(404).json({ error: 'Date block not found.' });
    }

    await run('DELETE FROM date_blocks WHERE id = ?', [id]);

    res.json({ message: 'Facility dates successfully unblocked.' });
  } catch (error) {
    next(error);
  }
};

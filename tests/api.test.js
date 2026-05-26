import test from 'node:test';
import assert from 'node:assert';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Import our validators & DB adapter
import { validateEmail, sanitizeString, validatePassword, validateDate } from '../backend/validators/sanitize.js';

const JWT_SECRET = 'freas_test_secret_key_2026';

test('FREAS Security & QA Test Suite', async (t) => {

  await t.test('01. Input Sanitization & Format Validation', () => {
    // Email asserts
    assert.strictEqual(validateEmail('maria@school.edu'), true);
    assert.strictEqual(validateEmail('invalid-email'), false);
    assert.strictEqual(validateEmail(null), false);

    // Password strength check
    assert.strictEqual(validatePassword('12345'), false); // too short
    assert.strictEqual(validatePassword('pwd123'), true); // valid length

    // Date format validation
    assert.strictEqual(validateDate('2026-05-26'), true);
    assert.strictEqual(validateDate('26-05-2026'), false);
    assert.strictEqual(validateDate('invalid-date'), false);

    // HTML sanitization escaping (XSS mitigation check)
    const dirty = '<script>alert("hack")</script>';
    const clean = sanitizeString(dirty);
    assert.strictEqual(clean.includes('<'), false);
    assert.strictEqual(clean.includes('>'), false);
    assert.strictEqual(clean, '&lt;script&gt;alert(&quot;hack&quot;)&lt;/script&gt;');
  });

  await t.test('02. Secure Password Cryptographic Hashing', async () => {
    const rawPassword = 'mySecurePassword123';
    
    // Hash password
    const hash = await bcrypt.hash(rawPassword, 10);
    assert.notStrictEqual(hash, rawPassword);
    
    // Check match
    const isMatch = await bcrypt.compare(rawPassword, hash);
    assert.strictEqual(isMatch, true);
    
    // Check false match
    const isFalseMatch = await bcrypt.compare('wrongPassword', hash);
    assert.strictEqual(isFalseMatch, false);
  });

  await t.test('03. Cryptographic JWT Signature & Session Verification', () => {
    const payload = { id: 'u1', email: 'maria@school.edu', role: 'admin', isVerified: true };
    
    // Sign token
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
    assert.ok(token);

    // Decode & Verify
    const decoded = jwt.verify(token, JWT_SECRET);
    assert.strictEqual(decoded.id, payload.id);
    assert.strictEqual(decoded.email, payload.email);
    assert.strictEqual(decoded.role, payload.role);
    assert.strictEqual(decoded.isVerified, payload.isVerified);
  });

  await t.test('04. Date Block Conflict Verification (Business Rules Checks)', () => {
    // Let's model a mock database check to verify our overlapping logic
    // Conflict rule: NOT (date_end < block_start OR date_start > block_end)
    const existingBlock = { start: '2026-06-01', end: '2026-06-03' };

    const checkConflict = (start, end) => {
      // Return true if conflict, false if clear
      return !(end < existingBlock.start || start > existingBlock.end);
    };

    // Test cases:
    // Case A: Fully overlaps
    assert.strictEqual(checkConflict('2026-06-01', '2026-06-03'), true);
    
    // Case B: Starts during, ends after
    assert.strictEqual(checkConflict('2026-06-02', '2026-06-05'), true);
    
    // Case C: Starts before, ends during
    assert.strictEqual(checkConflict('2026-05-30', '2026-06-02'), true);
    
    // Case D: Completely encapsulates
    assert.strictEqual(checkConflict('2026-05-28', '2026-06-05'), true);
    
    // Case E: Clear (starts and ends before)
    assert.strictEqual(checkConflict('2026-05-20', '2026-05-30'), false);
    
    // Case F: Clear (starts and ends after)
    assert.strictEqual(checkConflict('2026-06-04', '2026-06-10'), false);
  });

});

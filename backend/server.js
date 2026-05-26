import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

// DB Auto-Init
import { initDB } from './db/db.js';

// Middlewares
import { errorHandler } from './middleware/error.js';
import { authenticateJWT, requireRole, requireVerification } from './middleware/auth.js';

// Controllers
import { login, register, verifyUser } from './controllers/authController.js';
import { getFacilities, addFacility, editFacility, deleteFacility } from './controllers/facController.js';
import { getBlocks, addBlock, deleteBlock } from './controllers/blockController.js';
import { getUsers, updateUser, deleteUser } from './controllers/userController.js';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

// Security and Utility Middlewares
app.use(cors());

// Configure Helmet to allow our vanilla assets to fetch from fonts.googleapis, inline styles, etc.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"]
      }
    }
  })
);

app.use(express.json());

// Serve Static Frontend Assets
app.use(express.static(join(__dirname, '../public')));

// ── API ROUTES ──

// Auth endpoints
app.post('/api/auth/login', login);
app.post('/api/auth/register', register);
app.post('/api/auth/verify/:id', authenticateJWT, requireRole(['admin']), verifyUser);

// Facilities endpoints
app.get('/api/facilities', getFacilities);
app.post('/api/facilities', authenticateJWT, requireRole(['admin', 'staff']), requireVerification, addFacility);
app.put('/api/facilities/:id', authenticateJWT, requireRole(['admin', 'staff']), requireVerification, editFacility);
app.delete('/api/facilities/:id', authenticateJWT, requireRole(['admin']), requireVerification, deleteFacility);

// Date Blocks endpoints
app.get('/api/blocks', getBlocks);
app.post('/api/blocks', authenticateJWT, requireRole(['admin', 'staff']), requireVerification, addBlock);
app.delete('/api/blocks/:id', authenticateJWT, requireRole(['admin', 'staff']), requireVerification, deleteBlock);

// User Management endpoints
app.get('/api/users', authenticateJWT, requireRole(['admin']), getUsers);
app.put('/api/users/:id', authenticateJWT, updateUser);
app.delete('/api/users/:id', authenticateJWT, requireRole(['admin']), deleteUser);

// Fallback to index.html for single-page routing feel
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../public/index.html'));
});

// Error handling middleware
app.use(errorHandler);

// Database auto-init and server startup
const startServer = async () => {
  try {
    await initDB();
    app.listen(PORT, () => {
      console.log(`=================================================`);
      console.log(` FREAS Server running in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(` Dashboard Client: http://localhost:${PORT}`);
      console.log(`=================================================`);
    });
  } catch (error) {
    console.error('Failed to start FREAS Server:', error);
    process.exit(1);
  }
};

startServer();

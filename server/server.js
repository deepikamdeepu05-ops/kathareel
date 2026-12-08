const path = require('path');
const dotenv = require('dotenv');

// Load .env from project root or server directory
dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { connectDB, getStorageMode } = require('./config/db');
const { GENERATED_DIR } = require('./services/azureStorageService');
const { seedSampleStoriesIfEmpty } = require('./utils/storyRepository');
const storyRoutes = require('./routes/storyRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/generated', express.static(GENERATED_DIR));

app.use('/api', storyRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  await seedSampleStoriesIfEmpty();

  app.listen(PORT, () => {
    console.log(`[Server] KathaReel backend running at http://localhost:${PORT}`);
    console.log(`[Server] Active storage mode: ${getStorageMode()}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});

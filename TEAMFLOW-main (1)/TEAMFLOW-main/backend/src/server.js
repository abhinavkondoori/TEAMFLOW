import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { registerNotificationListeners } from './services/notificationService.js';

dotenv.config();

const port = process.env.PORT || 4000;
const app = createApp();

await connectDatabase(process.env.MONGODB_URI);
registerNotificationListeners();

app.listen(port, () => {
  console.log(`TeamFlow API listening on port ${port}`);
});

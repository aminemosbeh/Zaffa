import 'dotenv/config';
import { createApp } from './app.js';

if (!process.env.JWT_SECRET) console.warn('⚠️  JWT_SECRET non défini — utilisez un secret fort en production.');

const PORT = process.env.PORT || 4000;
createApp().listen(PORT, () => console.log(`✦ Zaffa API → http://localhost:${PORT}`));

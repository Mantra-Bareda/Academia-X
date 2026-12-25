import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET || 'academia-x-dev-secret-key-min-32-chars-2026',
  databaseUrl: process.env.DATABASE_URL || 'sqlite:./data/academia_x.db',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiBaseUrl: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
  groqApiKey: process.env.GROQ_API || process.env.GROQ_API_KEY || '',
  groqBaseUrl: (process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/+$/, ''),
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  isProduction: process.env.NODE_ENV === 'production',
};

export default config;

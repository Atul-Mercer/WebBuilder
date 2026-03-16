import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth.js';
import userRouter from './routes/userRoutes.js';
import projectsRouter from './routes/projectsRoutes.js'; // ✅ FIX
import { stripewebhook } from './controllers/stripeWebhook.js';

const app = express();
const port = 3000;

app.post(
  '/api/stripe',
  express.raw({ type: 'application/json' }),
  stripewebhook
);


app.use(
  cors({
    origin: ['http://localhost:5173'],
    credentials: true,
  })
);

app.use(express.json({ limit: '50mb' }));




// Auth
app.all('/api/auth/{*any}', toNodeHandler(auth));

// Routes
app.use('/api/user', userRouter);
app.use('/api/project', projectsRouter); // ✅ THIS WAS MISSING

app.get('/', (_, res) => res.send('Server is Live!'));

console.log('OPENROUTER KEY FOUND:', !!process.env.OPENROUTER_API_KEY);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

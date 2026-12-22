import { env } from './config/env.js';
import app from './index.js';

app.listen(env.PORT, (error) => {
  if (error) throw error;
  console.log(`API: http://localhost:${env.PORT}`);
});

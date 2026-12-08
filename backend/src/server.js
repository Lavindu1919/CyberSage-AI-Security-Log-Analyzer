
import dotenv from 'dotenv';
import app from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CyberSage API running on port ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
});

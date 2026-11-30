import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';

async function startServer() {
  try {
    
    
    await connectDB();

    const PORT = env.PORT || 5000 ;
    app.listen(PORT, () => {
      console.log(`Ripple API server running on http://localhost:${PORT}`);
    }) ;

  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1) ;
  }
}

startServer();
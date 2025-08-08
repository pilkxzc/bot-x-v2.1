const express = require('express');
const app = express();
const port = 3000;

app.get('/', (req, res) => {
  res.json({ 
    message: 'Antidetect Browser Server is running!',
    status: 'success',
    timestamp: new Date().toISOString()
  });
});

app.listen(port, () => {
  console.log(`🚀 Antidetect Browser Server running on http://localhost:${port}`);
  console.log(`📊 Dashboard available at http://localhost:${port}/ui`);
  console.log(`🔧 API available at http://localhost:${port}/api`);
}); 
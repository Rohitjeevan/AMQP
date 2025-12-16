import express from 'express';
import { connectRabbitMQ, publishMessage } from './rabbitmq.js';

const app = express();
app.use(express.json());

app.post('/job', async (req, res) => {
  const job = {
    id: Date.now(),
    data: req.body
  };

  publishMessage(job);

  res.json({
    success: true,
    message: 'Job added to queue',
    job,
  });
});

const PORT = 3000;

(async () => {
  await connectRabbitMQ();

  app.listen(PORT, () => {
    console.log(`Producer API running on port ${PORT}`);
  });
})();

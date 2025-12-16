import { startConsumer } from './rabbitmq.js';

async function processJob(job) {
  console.log('Processing job:', job);

  // simulate heavy work
  await new Promise((resolve) => setTimeout(resolve, 3000));

  console.log('Job completed:', job.id);
}

startConsumer(processJob);

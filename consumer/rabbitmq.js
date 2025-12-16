import amqp from 'amqplib';
import {
  RABBITMQ_URL,
  EXCHANGE_NAME,
  QUEUE_NAME,
  ROUTING_KEY
} from '../shared/config.js';

export async function startConsumer(processJob) {
  const connection = await amqp.connect(RABBITMQ_URL);
  const channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE_NAME, 'direct', { durable: true });
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, ROUTING_KEY);

  // One job at a time per worker
  channel.prefetch(1);

  console.log('Worker waiting for jobs...');

  channel.consume(QUEUE_NAME, async (msg) => {
    if (!msg) return;

    const job = JSON.parse(msg.content.toString());

    try {
      await processJob(job);
      channel.ack(msg); // success
    } catch (err) {
      console.error('Job failed:', err);
      channel.nack(msg, false, false); // discard or send to DLQ
    }
  });
}

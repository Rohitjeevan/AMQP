import amqp from 'amqplib';
import {
  RABBITMQ_URL,
  EXCHANGE_NAME,
  QUEUE_NAME,
  ROUTING_KEY
} from '../shared/config.js';

let channel;

export async function connectRabbitMQ() {
  const connection = await amqp.connect(RABBITMQ_URL);
  channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE_NAME, 'direct', { durable: true });
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  await channel.bindQueue(QUEUE_NAME, EXCHANGE_NAME, ROUTING_KEY);

  console.log('Producer connected to RabbitMQ');
}

export function publishMessage(message) {
  channel.publish(
    EXCHANGE_NAME,
    ROUTING_KEY,
    Buffer.from(JSON.stringify(message)),
    { persistent: true }
  );

  console.log('Message published:', message);
}

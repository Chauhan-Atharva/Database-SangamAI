# app/pipelines/kafka_consumer.py
import json
from aiokafka import AIOKafkaConsumer
from app.config import settings

async def start_kafka_consumer(topic: str):
    consumer = AIOKafkaConsumer(
        topic,
        bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS,
        value_deserializer=lambda m: json.loads(m.decode('utf-8'))
    )
    await consumer.start()
    try:
        async for msg in consumer:
            print(f"Received message: {msg.value}")
    finally:
        await consumer.stop()

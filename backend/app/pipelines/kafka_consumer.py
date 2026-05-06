# app/pipelines/kafka_consumer.py
import json
from aiokafka import AIOKafkaConsumer
from app.config import settings
from app.graph.client import SovereignGraphClient
from app.saf import SAFContext

async def start_kafka_consumer(topic: str):
    consumer = AIOKafkaConsumer(
        topic,
        bootstrap_servers=settings.KAFKA_BOOTSTRAP_SERVERS,
        value_deserializer=lambda m: json.loads(m.decode('utf-8'))
    )
    await consumer.start()
    graph = SovereignGraphClient()
    context = SAFContext(
        user_id="kafka_ingestor",
        tier=4,
        clearance_level=4,
        purpose_code="INGESTION",
        session_id=f"kafka:{topic}",
        endpoint="pipeline.kafka_consumer",
    )
    try:
        async for msg in consumer:
            event = msg.value
            label = event.get("entity_type") or event.get("type") or "Incident"
            classification = int(event.get("classification", 1))
            await graph.create_node(label=label, properties=event, context=context, classification=classification)
    finally:
        await consumer.stop()

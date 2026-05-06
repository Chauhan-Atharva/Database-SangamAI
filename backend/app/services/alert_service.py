import json

from app.services.cache import CacheService


class AlertService:
    def __init__(self):
        self.cache = CacheService()

    async def publish_alert(self, alert: dict):
        key = f"alert:{alert.get('id', alert.get('timestamp', 'latest'))}"
        await self.cache.set(key, json.dumps(alert), ttl=3600)

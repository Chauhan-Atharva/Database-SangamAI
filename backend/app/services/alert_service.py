# app/services/alert_service.py
import redis
import json
from app.config import settings

class AlertService:
    def __init__(self):
        self.redis = redis.from_url(settings.REDIS_URL)

    def publish_alert(self, alert: dict):
        self.redis.publish("bharatsangam:alerts", json.dumps(alert))

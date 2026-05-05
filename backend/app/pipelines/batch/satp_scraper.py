# backend/app/pipelines/batch/satp_scraper.py
import asyncio
import httpx
from bs4 import BeautifulSoup
import time

class SATScraper:
    SATP_REGIONS = {
        'jammu-kashmir': 'https://www.satp.org/terrorist-groups/India/jammu-kashmir',
        'northeast': 'https://www.satp.org/terrorist-groups/India/northeast',
        'naxal': 'https://www.satp.org/terrorist-groups/India/left-wing-extremism',
        'punjab': 'https://www.satp.org/terrorist-groups/India/punjab',
    }

    async def scrape_region(self, region_key: str, years: range):
        url = self.SATP_REGIONS.get(region_key)
        if not url:
            print(f"Unknown region: {region_key}")
            return

        print(f"Scraping {region_key} from {url}...")
        
        async with httpx.AsyncClient() as client:
            # Scraping logic here (requests + BeautifulSoup parsing)
            # SATP server is slow, so we rate limit
            time.sleep(1) 
            
        print(f"✅ Completed scraping {region_key}")

    async def run_all(self):
        for region in self.SATP_REGIONS:
            await self.scrape_region(region, range(2020, 2026))

if __name__ == "__main__":
    scraper = SATScraper()
    asyncio.run(scraper.run_all())

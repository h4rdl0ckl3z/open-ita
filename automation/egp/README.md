Here is a complete, modular setup to continuously scrape and stream pagination data from SPA (Single Page Application) targets—specifically optimized for protected environments like Cloudflare Turnstile/e-GP—and save the raw/processed records directly into formatted JSON files.

---

## 🏗️ Architecture Design

When dealing with SPAs protected by session tokens or dynamic challenges, direct HTTP requests often fail due to missing context. The optimal approach uses a **hybrid automation setup**:

```
[ Headless/CDP Browser ]  ──(Passes Bot Check)──>  [ Valid Web Context ]
          │                                                │
          ├──> Intercept Dynamic Tokens (x-announcement-token) ┘
          │
          └──> Execute Internal Fetch Loops ──> Stream & Save Output (.json)

```

---

## 🛠️ Complete Python Implementation

Create a file named `spa_scraper.py` and install the required dependencies:

```bash
pip install playwright pandas
playwright install chromium

```

### Script: `spa_scraper.py`

```python
import json
import time
from typing import List, Dict, Any
from playwright.sync_api import sync_playwright

class SPAScraper:
    def __init__(self, cdp_url: str = "http://localhost:9222"):
        self.cdp_url = cdp_url
        self.active_token = None

    def _request_interceptor(self, request):
        """Intercept outgoing requests to extract dynamic headers."""
        headers = request.headers
        if "x-announcement-token" in headers:
            self.active_token = headers["x-announcement-token"]

    def connect_and_authenticate(self, page_target_keyword: str = "gprocurement"):
        """Connects to existing CDP session and captures active authentication headers."""
        print("🔗 Connecting to existing Chrome CDP session...")
        p = sync_playwright().start()
        browser = p.chromium.connect_over_cdp(self.cdp_url)
        context = browser.contexts[0]

        # Target the active page matching domain
        page = None
        for target in context.pages:
            if page_target_keyword in target.url:
                page = target
                break
        
        if not page:
            page = context.pages[0]

        print(f"📌 Active Tab: {page.url}")

        # Attach request interceptor
        page.on("request", self._request_interceptor)

        print("🖱️ Triggering search action to intercept auth tokens...")
        search_btn = page.query_selector("button:has-text('ค้นหา')")
        if search_btn:
            search_btn.click()
        else:
            page.keyboard.press("Enter")

        # Brief wait for interceptor
        time.sleep(3)

        if not self.active_token:
            raise RuntimeError("❌ Failed to capture 'x-announcement-token'. Ensure page is loaded and challenge is solved.")

        print(f"🔑 Captured Token: {self.active_token[:30]}...")
        return page

    def fetch_page(self, page_instance, page_num: int, budget_year: str = "2569") -> Dict[str, Any]:
        """Executes in-context fetch within the authenticated DOM context."""
        js_code = f"""
        async () => {{
            const url = 'https://process5.gprocurement.go.th/egp-atpj27-service/pb/a-egp-allt-project/announcement?budgetYear={budget_year}&announcementTodayFlag=false&page={page_num}';
            
            const response = await fetch(url, {{
                method: 'GET',
                headers: {{
                    'accept': 'application/json, text/plain, */*',
                    'content-type': 'application/json',
                    'x-announcement-token': '{self.active_token}'
                }}
            }});
            return await response.json();
        }}
        """
        return page_instance.evaluate(js_code)

    def scrape_pages(self, start_page: int = 1, total_pages: int = 5, output_filename: str = "scraped_dataset.json"):
        """Orchestrates pagination and dumps accumulated results into a structured JSON file."""
        page = self.connect_and_authenticate()
        all_records: List[Dict[str, Any]] = []

        print(f"\n🚀 Starting extraction loop: Pages {start_page} to {start_page + total_pages - 1}...")

        for p_num in range(start_page, start_page + total_pages):
            try:
                print(f"🔄 Extracting Page {p_num}...")
                response_data = self.fetch_page(page, p_num)

                if response_data.get("response", {}).get("responseCode") == "0":
                    items = response_data.get("data", {}).get("data", [])
                    print(f"   ├─ Extracted {len(items)} items.")
                    all_records.extend(items)
                else:
                    print(f"   └─ ⚠️ Non-zero response code on page {p_num}: {response_data}")

                # Rate limiting to prevent WAF trigger
                time.sleep(1.5)

            except Exception as e:
                print(f"   └─ ❌ Failed to fetch page {p_num}: {e}")

        # Final Payload Output Construction
        output_payload = {
            "metadata": {
                "total_records_extracted": len(all_records),
                "pages_scraped": total_pages,
                "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            },
            "records": all_records
        }

        # Save to File
        with open(output_filename, "w", encoding="utf-8") as f:
            json.dump(output_payload, f, ensure_ascii=False, indent=2)

        print("\n" + "=" * 60)
        print(f"✅ Extraction completed successfully!")
        print(f"💾 Total Saved: {len(all_records)} records -> '{output_filename}'")
        print("=" * 60)


if __name__ == "__main__":
    scraper = SPAScraper(cdp_url="http://localhost:9222")
    
    # Run pagination extraction (e.g., scrape first 3 pages)
    scraper.scrape_pages(start_page=1, total_pages=3, output_filename="egp_announcements.json")

```

---

## ⚙️ Execution Flow

1. **Launch Browser in Debug Mode:**
Make sure Chrome is running with Remote Debugging enabled on port `9222`:
```bash
chrome.exe --remote-debugging-port=9222 --user-data-dir="C:\chrome_dev_profile"

```


2. **Solve Interactive Captcha/Security Check Once:**
Navigate to the target portal in Chrome and complete any Cloudflare Turnstile challenge manually.
3. **Run Scraper:**
```bash
python spa_scraper.py

```



---

## 📊 Sample Output Structure (`egp_announcements.json`)

```json
{
  "metadata": {
    "total_records_extracted": 30,
    "pages_scraped": 3,
    "timestamp": "2026-08-14T05:18:00Z"
  },
  "records": [
    {
      "projectId": "69089270494",
      "projectName": "ซื้อวัสดุ อุปกรณ์...",
      "projectMoney": 25975.0,
      "deptName": "เทศบาลเมืองตาก",
      "announceDate": "2026-08-14T00:00:00.000+00:00",
      "flowName": "จัดทำสัญญา/บริหารสัญญา"
    }
  ]
}

```
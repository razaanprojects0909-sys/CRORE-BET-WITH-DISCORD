CROREBET_DISCORD

Project structure:

frontend/
  index.html   - frontend UI with embedded CSS
  script.js    - JavaScript to post messages to backend endpoint

backend/
  app.py       - Flask backend that forwards payloads to Discord webhook
  requirements.txt - Python dependencies
  .env         - environment variables for local development

Setup:
1. Install Python dependencies:
   pip install -r backend/requirements.txt

2. Create or update backend/.env with your Discord webhook URL:
   DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/your_webhook_id/your_webhook_token

3. Run the backend from the project root:
   python backend/app.py

4. Open frontend/index.html in the browser or serve it from a local server.

Usage:
- Enter a title and message in the frontend.
- Click "Send to Discord" to post the message through the Flask backend.

Notes:
- The frontend currently posts to ../backend/api/notify when served from the top-level folder.
- Adjust the API path if you serve frontend and backend separately.
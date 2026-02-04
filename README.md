# ENIT News API

Node.js + SQLite API to manage news and events from data.json

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Migrate data from JSON to database**

   ```bash
   npm run migrate
   ```

   This creates `enit.db` SQLite database and loads all data from `data.json`

3. **Start the server**
   ```bash
   npm start
   ```
   Server runs at `http://localhost:3000`

## API Endpoints

### News

- `GET /api/news` - Get all news
- `GET /api/news/:id` - Get specific news by ID
- `GET /api/news/category/:cat` - Get news by category (INSCRIPTION, DOCTORAT, STAGES)
- `POST /api/news` - Add new news
  ```json
  {
    "cat": "INSCRIPTION",
    "titre": "Title",
    "resume": "Summary",
    "img": "image_url"
  }
  ```

### Events

- `GET /api/evenements` - Get all events
- `GET /api/evenements/:id` - Get specific event by ID
- `POST /api/evenements` - Add new event
  ```json
  {
    "titre": "Event title",
    "date": "Date",
    "img": "image_url"
  }
  ```

## Database Schema

**news table**

- id (INTEGER PRIMARY KEY)
- cat (TEXT) - Category
- titre (TEXT) - Title
- resume (TEXT) - Summary
- img (TEXT) - Image URL
- created_at (DATETIME)

**evenements table**

- id (INTEGER PRIMARY KEY)
- titre (TEXT) - Title
- date (TEXT) - Date
- img (TEXT) - Image URL
- created_at (DATETIME)

## Usage Example

```bash
# Get all news
curl http://localhost:3000/api/news

# Get events
curl http://localhost:3000/api/evenements

# Add new news
curl -X POST http://localhost:3000/api/news \
  -H "Content-Type: application/json" \
  -d '{"cat":"INSCRIPTION","titre":"Test","resume":"Test summary","img":"url"}'
```

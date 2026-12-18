# EdVyro Task 2 – Internship REST API

A REST API built using Node.js, Express.js and SQLite to manage internship records.

## Features
- Create, read, update and delete internship records.
- SQLite database for persistent storage.
- Input validation and error handling.
- Pagination.
- Filter internships by domain and mode.
- Search internships by title.

## Technologies Used
- Node.js
- Express.js
- SQLite
- better-sqlite3

## Installation

```bash
git clone YOUR_REPOSITORY_URL
cd task2-api
npm install
node database/seed.js
node server.js
```

Server URL: `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/internships | Get all internships |
| GET | /api/internships/:id | Get internship by ID |
| POST | /api/internships | Create internship |
| PUT | /api/internships/:id | Update internship |
| DELETE | /api/internships/:id | Delete internship |

## Query Examples

- `/api/internships?domain=UI%2FUX`
- `/api/internships?mode=Remote`
- `/api/internships?search=Frontend`
- `/api/internships?page=1&limit=2`

## Author
Developed as part of the EdVyro Full Stack Development Internship.

# ZentieQ Real-Time Log Monitoring System

## Overview

The ZentieQ Real-Time Log Monitoring System is a backend application built using Node.js, Express.js, MongoDB, JWT Authentication, and WebSockets. The application enables authenticated users to monitor log files in real time, retrieve historical log entries, and receive live updates whenever new log data is appended.

The system mimics the behavior of Linux's `tail -f` command while providing secure access through REST APIs and JWT-protected WebSocket connections.

---

# Objectives

* Provide secure user authentication.
* Monitor server log files in real time.
* Support multiple simultaneous clients.
* Stream newly appended log entries instantly.
* Detect file truncation events.
* Expose REST APIs for log management.
* Maintain scalability and modularity.

---

# Technology Stack

## Backend

* Node.js
* Express.js

## Database

* MongoDB
* Mongoose

## Authentication

* JWT (JSON Web Token)
* bcryptjs

## Real-Time Communication

* WebSocket (ws package)

## Development Tools

* Nodemon
* Postman
* MongoDB Compass

---

# Features

## Authentication Features

* User Registration
* User Login
* Password Hashing
* JWT Token Generation
* Protected Routes
* User Profile Retrieval

## Log Management Features

* Health Check Endpoint
* List Available Log Files
* Retrieve Last N Log Entries
* Real-Time Log Streaming
* Multiple Client Support
* File Offset Tracking
* File Truncation Detection

## WebSocket Features

* JWT-Protected Connections
* Initial Log History Delivery
* Continuous Live Streaming
* Client Connection Tracking
* Automatic Client Cleanup

---

# System Architecture

```text
                    +------------------+
                    |     Client       |
                    +---------+--------+
                              |
                    REST API / WebSocket
                              |
                              v
                    +------------------+
                    |  Express Server  |
                    +--------+---------+
                             |
             +---------------+---------------+
             |                               |
             v                               v
    +----------------+            +------------------+
    |    MongoDB     |            |   Log Monitor    |
    +----------------+            +------------------+
                                            |
                                            v
                                   +----------------+
                                   |   Log Files    |
                                   +----------------+
```

---

# Project Structure

```text
backend/
│
├── logs/
│   ├── app.log
│   └── server.log
│
├── src/
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   └── logController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── logRoutes.js
│   │
│   ├── services/
│   │   └── logMonitor.js
│   │
│   ├── websocket/
│   │   └── socketServer.js
│   │
│   └── server.js
│
├── tests/
│   ├── auth.test.js
│   └── logs.test.js
│
├── .env
├── .env.example
├── logGenerator.js
├── package.json
├── package-lock.json
└── README.md
```

---

# Installation Guide

## Clone Repository

```bash
git clone <repository-url>
cd backend
```

## Install Dependencies

```bash
npm install
```

## Create Environment File

Create a `.env` file in the root directory.

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/logmonitor
JWT_SECRET=your_secret_key
```

## Start MongoDB

Ensure MongoDB is running locally.

## Start Development Server

```bash
npm run dev
```

Expected Output:

```text
MongoDB Connected
WebSocket Server Initialized
Server Running On 5000
```

---

# Environment Variables

| Variable   | Description                     |
| ---------- | ------------------------------- |
| PORT       | Application Port                |
| MONGO_URI  | MongoDB Connection String       |
| JWT_SECRET | Secret key used for JWT signing |

---

# Authentication Flow

## User Registration

Endpoint:

```http
POST /auth/register
```

Request:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "message": "User Registered"
}
```

---

## User Login

Endpoint:

```http
POST /auth/login
```

Request:

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "token": "JWT_TOKEN"
}
```

---

## Current User

Endpoint:

```http
GET /auth/me
```

Headers:

```http
Authorization: Bearer JWT_TOKEN
```

Response:

```json
{
  "_id": "user_id",
  "name": "Test User",
  "email": "test@example.com"
}
```

---

# REST API Documentation

## Health Check

```http
GET /health
```

Response:

```json
{
  "status": "OK",
  "message": "Server is healthy"
}
```

---

## Get Available Log Files

```http
GET /logs
```

Response:

```json
[
  "app.log",
  "server.log"
]
```

---

## Get Last N Lines

```http
GET /logs/app.log/tail?lines=10
```

Response:

```json
[
  "Log Entry 1",
  "Log Entry 2",
  "Log Entry 3"
]
```

---

# WebSocket Documentation

## Connection URL

```text
ws://localhost:5000/ws/logs/app.log?token=JWT_TOKEN&lines=10
```

Parameters:

| Parameter | Description                          |
| --------- | ------------------------------------ |
| token     | JWT Authentication Token             |
| lines     | Number of historical lines to return |
| fileName  | Name of log file                     |

---

## Initial Response

After successful connection:

```json
{
  "type": "history",
  "data": [
    "Log Entry 1",
    "Log Entry 2"
  ]
}
```

---

## Real-Time Response

Whenever a new log is added:

```json
{
  "type": "new_logs",
  "data": "New log entry"
}
```

---

# Log Monitoring Algorithm

1. User authenticates using JWT.
2. User connects to WebSocket.
3. System validates JWT token.
4. System reads last N log lines.
5. Client receives historical log data.
6. Offset position is stored.
7. File monitoring starts.
8. Newly appended logs are detected.
9. New logs are streamed to all subscribed clients.
10. Client disconnects and resources are released.

---

# File Truncation Handling

The system continuously checks file size.

If:

```text
Current File Size < Stored Offset
```

the application identifies that the file has been truncated and resets the offset accordingly.

This prevents monitoring failures when logs are cleared or rotated.

---

# Multiple Client Support

The system supports multiple clients simultaneously.

Example:

```text
Client A
Client B
Client C
       |
       v
Single File Monitor
       |
       v
app.log
```

Only one monitor is created per file while updates are distributed to all connected clients.

---

# Log Generator Utility

A utility script is provided for testing.

Run:

```bash
node logGenerator.js
```

The script continuously appends log entries to:

```text
logs/app.log
```

allowing real-time WebSocket testing.

---

# Testing Checklist

Verify:

* User Registration
* User Login
* JWT Authentication
* Protected Routes
* Health Endpoint
* Log Listing Endpoint
* Tail Endpoint
* WebSocket Connection
* Historical Log Retrieval
* Real-Time Streaming
* Multiple Clients
* File Truncation Detection

---

# Known Limitations

* Designed for local file system monitoring.
* Basic file rotation support.
* Requires existing log files.
* WebSocket connections require valid JWT tokens.
* No frontend interface included.

---

# Future Improvements

* React Dashboard
* Advanced Log Filtering
* Search Functionality
* Log Severity Classification
* Notification System
* Kubernetes Deployment
* Docker Support
* Cloud Storage Integration

---

# Author

**Suresh Kumar V**

Bachelor of Engineering – Computer Science and Design

KSR College of Engineering

Tamil Nadu, India
#   z e n t i e q - r e a l . t i m e - l o g - m o n i t o r  
 
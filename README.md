# Taskify Backend - Real-Time API Engine

This is the backend API service for **Taskify**, built using **Node.js, Express.js, and Socket.IO**. It features a decoupled, SOLID layered architecture utilizing the Repository Pattern to maintain modularity, testability, and data-layer swappability.

---

## 🚀 Setup & Local Development

### Prerequisites
* **Node.js** (v18.x or higher)
* **npm** (v9.x or higher)

### 1. Installation
Navigate to the `backend/` directory and install the required dependencies:
```bash
cd backend
npm install
```

### 2. Environment Variables Configuration
Create a `.env` file in the `backend/` directory (note that `.env` is ignored by Git in `.gitignore`):
```env
PORT=5001
CLIENT_URL=http://localhost:3000
```
* `PORT`: The port on which the Express & WebSocket server will listen (defaults to `5001`).
* `CLIENT_URL`: The origin URL of the React frontend to configure CORS policies.

### 3. Run the Server
To start the application in development/production mode:
```bash
npm start
```
By default, the server will launch on `http://localhost:5001`.

### 4. Running Unit Tests
Unit tests are written using **Jest** and target the services and repository interfaces:
```bash
npm test
```

---

## 🛠️ Architecture Decisions

### 1. SOLID & Layered Architecture
The codebase is structured into clear horizontal layers to isolate concerns and enforce validation constraints:
* **Routes (`src/routes/`)**: Map endpoints to controllers and inject appropriate middleware handlers (rate limiting, validation).
* **Controllers (`src/task/taskController.js`)**: Handle HTTP serialization, parse parameters, trigger validations, and format responses.
* **Services (`src/task/taskService.js`)**: Contain core business and domain rules. Orchestrates repository actions and emits real-time events.
* **Repositories (`src/repositories/`)**: Abstract data operations. Services depend only on repository abstractions rather than database implementations.

### 2. Repository Pattern (Dependency Inversion)
We define an abstract base class `ITaskRepository` (`src/repositories/taskRepository.interface.js`) representing our data access interface. The `TaskService` depends strictly on this abstraction.
* The application currently injects `InMemoryTaskRepository` at startup.
* This allows swapping data stores (e.g., PostgreSQL, MongoDB) with absolute zero modification to the underlying service and business layer code.

### 3. Schema & Input Validation
Input requests are parsed using **Zod** schemas defined in `src/validations/taskValidation.js`. This guarantees that payload structure anomalies are caught at the controller boundary before entering the service layer, keeping code type-safe.

### 4. Centralized Security and Error Handling
* **Rate Limiting**: Integrated `express-rate-limit` middleware (`src/middlewares/rateLimiter.js`) to safeguard endpoints against denial-of-service (DoS) attempts.
* **Global Error Handler**: Express error middleware (`src/middlewares/errorHandler.js`) captures throwing exceptions, maps them to semantic status codes (e.g., 400 Bad Request, 404 Not Found), and returns structured JSON responses to the client while hiding internal stack traces.

### 5. Winston Logger
Structured logging is enabled using `winston` (`src/config/logger.js`). All incoming HTTP request details (method, URL, headers) are automatically logged, and error exceptions are captured and written to local disk files (`logs/combined.log` and `logs/error.log`) as well as `stdout`.

### 6. Real-Time Broadcast Integration
Upon task state modifications, the backend uses `Socket.IO` (`src/sockets/socketHandler.js`) to broadcast updates. If a task's status transitions, the backend publishes a `task:statusChanged` payload, enabling immediate client UI synchronizations without relying on periodic polling.

---

## 📈 Production Scalability Recommendations

1. **Stateless Nodes & Load Balancing**
   Containerize the Express server using the provided `Dockerfile` and deploy them across multiple instances (e.g., behind AWS ALB or Google Cloud Load Balancer) to distribute request loads.

2. **Distributed Websockets (Redis Adapter)**
   For multiple stateless backend servers to communicate WebSocket messages to all connected users, implement `@socket.io/redis-adapter`. This routes messages through a centralized Redis Pub/Sub instance so broadcasts propagate across all independent nodes.

3. **Persistent Database Engine**
   Swap `InMemoryTaskRepository` with a production database adapter like **PostgreSQL** or **MongoDB**. Apply indexes on query filters such as `status`, `createdAt`, and `title` (Full-Text Search) to ensure sub-millisecond retrieval speeds under large datasets.

4. **Caching Layer**
   Implement a memory cache (e.g., **Redis**) in front of read routes like `GET /api/tasks`. Invalidate or update cached list arrays whenever mutation requests (`POST`, `PUT`, `DELETE`) are processed.

5. **Decoupled Asynchronous Job Queues**
   If tasks trigger heavy computations or external services (e.g., PDF generation, reporting, email alerts), offload these operations to worker queues (e.g., **BullMQ** or **RabbitMQ**) to keep HTTP event loop response latency low.

6. **Log Centralization**
   Redirect all Winston outputs exclusively to standard output streams (`stdout` / `stderr`). Configure container log shippers (like Fluentd, Datadog Agent, or Logstash) to aggregate them into a centralized platform (Elasticsearch, CloudWatch, or Datadog).

---

## ⚖️ Trade-offs Made

* **In-Memory Volatile Storage**
  * **Trade-off**: The backend saves all task data into a JavaScript array instance in memory.
  * **Reasoning**: Chosen to minimize system setup steps and maximize development speed for initial verification. It exposes data-loss vulnerability upon server/container crashes or restarts. This is mitigated by employing the Repository Pattern, making database migration simple.
* **Disk Logging**
  * **Trade-off**: Log files are saved to the container's ephemeral disk directory.
  * **Reasoning**: While convenient for local debugging, it restricts container statelessness. If a container crashes, stored log history is destroyed.
* **In-Memory Query Calculations**
  * **Trade-off**: Search query filtering, array sorting, and page slicing are performed in memory on the server array.
  * **Reasoning**: Fine for small mocks, but does not scale. Large tables would consume massive server heap memory. Scaled environments must offload these queries directly to database indexes (`LIMIT`/`OFFSET`).
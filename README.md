# My Task Board

<!-- Live demonstration link will be added after deployment -->

## Overview

My Task Board is a full-stack task management application developed
as part of a challenge from [devChallenges](https://devchallenges.io/).

The application provides a simple, colour-coded interface for organising
tasks, tracking progress and managing priorities. Users can customise
their board, manage individual tasks and reposition a dedicated
priority card through drag-and-drop interactions.

Two storage modes are available: a standalone browser-based demonstration
for exploring the application and a full-stack implementation with
persistent MongoDB storage.

<!-- Application screenshots will be added here -->

## Features

### Board Customisation

Each visit to the homepage generates a new board with a unique URL,
a default title, a description and four initial task cards.

- Editable board title and description.
- Real-time character counters and input validation.
- Save and cancel controls.
- Individual board retrieval through unique URLs.

### Task Management

| Default Task | Colour | Purpose |
| --- | --- | --- |
| Task in Progress | Yellow | Tasks currently being worked on |
| Task Completed | Green | Completed tasks |
| Task Won't Do | Red | Tasks that will not be pursued |
| Task To Do | Grey | Reusable priority card |

- Create, edit and delete regular tasks.
- Customise task names, descriptions and emoji icons.
- Assign statuses with corresponding card colours.
- Manage up to 10 regular tasks and one permanent priority card.
- Receive visual feedback, validation and error messages.

### Draggable Priority Card

The grey **Task To Do** card is a custom enhancement to the
original challenge design.

#### Design Considerations

The original design includes a grey task card but provides no
corresponding status option to recreate it if deleted.

Since regular tasks already serve everyday task management needs,
the grey card was designed as a permanent, reusable priority card
that can be cleared instead of deleted.

As users can rename the card, its purpose is defined by its
behaviour rather than its title. Drag-and-drop functionality
allows users to indicate its priority through its position on
the board without introducing additional buttons or statuses.

#### How to Use

| Action | Instructions |
| --- | --- |
| Edit | Click or tap the grey card. |
| Reorder | Hold the six-dot handle beside "You can drag me!", drag vertically and release. |
| Clear | Open the editing panel, select Clear and then Save. |

## Built With

| Category | Technologies |
| --- | --- |
| Frontend | JavaScript, React, Vite |
| Styling | Tailwind CSS |
| State Management | Redux Toolkit, React Redux |
| Routing | React Router |
| Drag and Drop | dnd kit |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Browser Storage | Web Storage API (sessionStorage) |
| Testing | Node.js Test Runner, Assert |
| Code Quality | ESLint |
| Version Control | Git, GitHub |

## Data Storage Modes

As a portfolio project, My Task Board is designed to allow visitors
to explore its functionality without requiring a permanently hosted
database or retaining temporary visitor data on a remote server.

A standalone demonstration mode is therefore available alongside
the complete full-stack implementation.

| Feature | Demo Mode | API Mode |
| --- | --- | --- |
| Storage | Browser sessionStorage | MongoDB |
| Backend required | No | Yes |
| Database required | No | Yes |
| Data persistence | Browser tab session | Database |
| Intended use | Interactive demonstration | Full-stack application |

**Demo Mode** stores data temporarily within the browser. Changes
survive page refreshes within the same tab, but board URLs are not
intended for sharing across independent browser sessions.

**API Mode** connects the application to an Express REST API and
MongoDB, allowing boards and tasks to be stored and retrieved
across sessions.

Both modes share the same user interface and can be selected through
environment configuration.

## Technical Documentation

<details>
<summary><strong>Database Design</strong></summary>

### Document Structure

Each board is stored as a single MongoDB document containing its
board details and an embedded array of tasks.

Since each board contains a limited number of tasks, storing them
together simplifies data retrieval and preserves their display order
without requiring a separate task collection.

### Board Schema

| Field | Description |
| --- | --- |
| `_id` | Unique board identifier |
| `title` | Board title |
| `description` | Optional board description |
| `tasks` | Array of embedded task documents |
| `createdAt` | Creation timestamp |
| `updatedAt` | Last modification timestamp |

### Task Schema

| Field | Description |
| --- | --- |
| `_id` | Unique task identifier |
| `title` | Task name |
| `description` | Optional task description |
| `icon` | Optional emoji icon |
| `status` | Current task status |

### Validation Rules

- Board and task titles are required.
- Board titles cannot exceed 30 characters.
- Board descriptions cannot exceed 50 characters.
- Task statuses must match the permitted values.
- Each board supports a maximum of 10 regular tasks.
- Exactly one permanent grey task must exist per board.

### Storage Services

The application separates data access into three service files.

| Service | Responsibility |
| --- | --- |
| `boardService.js` | Selects the configured storage mode |
| `boardStorage.js` | Manages browser session storage |
| `boardApi.js` | Communicates with the backend REST API |

Both storage implementations expose the same operations, allowing
the application to switch between storage modes without modifying
individual React components.

</details>

<details>
<summary><strong>REST API Reference</strong></summary>

The backend follows a route-controller-model structure with
centralised error handling and input validation.

### Board Operations

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/boards` | Create a board |
| GET | `/api/boards/:boardId` | Retrieve a board |
| PATCH | `/api/boards/:boardId` | Update board details |

### Task Operations

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/boards/:boardId/tasks` | Create a regular task |
| PATCH | `/api/boards/:boardId/tasks/:taskId` | Update a task |
| DELETE | `/api/boards/:boardId/tasks/:taskId` | Delete a regular task |
| PATCH | `/api/boards/:boardId/tasks/:taskId/position` | Reposition the grey card |

### Server Health

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check API availability |

</details>

<details>
<summary><strong>Installation and Configuration</strong></summary>

### Prerequisites

- Node.js 24 (recommended)
- npm
- Git
- MongoDB Community Server (API mode only)

### 1. Clone the Repository

```bash
git clone https://github.com/RyugaV3/DevChallenges-my-task-board.git
cd DevChallenges-my-task-board
```

### 2. Install Frontend Dependencies

```bash
npm ci
```

### 3. Run in Demo Mode

```bash
npm run dev
```

Open http://localhost:5173/ in your browser.

The application runs in demo mode by default. No additional
configuration is required.

### Running the Full-Stack Application

To enable persistent storage with MongoDB, complete the following
additional steps from the project root.

#### 1. Install Backend Dependencies

```bash
npm --prefix server ci
```

#### 2. Configure the Backend

Create a `server/.env` file using the provided `server/.env.example`
as a reference.

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/myTaskBoard
```

Ensure that your local MongoDB server is running.

#### 3. Configure the Frontend

Create a `.env` file in the project root.

```env
VITE_DATA_MODE=api
VITE_API_URL=http://localhost:5000/api
```

#### 4. Start the Backend

```bash
npm --prefix server run dev
```

Verify that the backend is running by visiting:

http://localhost:5000/api/health

#### 5. Start the Frontend

Open a separate terminal in the project root.
Restart the frontend if it is already running.

```bash
npm run dev
```

Open http://localhost:5173/ in your browser.

### Switching Back to Demo Mode

Update the frontend `.env` file:

```env
VITE_DATA_MODE=demo
```

Restart the frontend development server for the changes
to take effect.

</details>

<details>
<summary><strong>Testing and Development</strong></summary>

### Code Quality

Run ESLint to check for coding issues.

```bash
npm run lint
```

### Automated Backend Tests

Run the database model tests after installing the backend dependencies.

```bash
npm --prefix server test
```

The automated tests cover:

- Default board and task creation.
- Board title and description character limits.
- Maximum task capacity.
- Permanent grey task requirements.
- Unsupported task statuses.

### Production Build

Generate an optimised production build.

```bash
npm run build
```

### Production Preview

Preview the production build locally.

```bash
npm run preview
```

To preview the standalone demonstration, select demo mode
before generating the production build.

</details>

## AI-Assisted Learning and Development

This project was developed through a collaborative learning approach,
with ChatGPT serving as a programming tutor and development assistant.

ChatGPT provided conceptual explanations, implementation examples,
architectural suggestions, debugging assistance and code reviews.

The developer actively guided the development process by questioning
suggested solutions, tracing how the code works, proposing alternative
designs and making implementation decisions through hands-on coding,
testing and refinement.

Features such as the draggable priority card and dual storage modes
were shaped through discussions, evaluation of alternatives and
independent design decisions.

The collaboration focused on developing practical programming skills
and independent problem-solving through guided learning.

## Acknowledgements

Special thanks to [devChallenges](https://devchallenges.io/)
for providing the original project requirements, design references
and visual assets that served as the foundation for this application.

Additional features, interaction design decisions and implementation
choices were developed beyond the original challenge requirements.

---

Developed by **Joshua Chong** · [GitHub](https://github.com/RyugaV3)

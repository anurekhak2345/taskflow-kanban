# TaskFlow — Kanban Workspace

Interactive three-column Kanban board built with semantic HTML, CSS Grid, and vanilla JavaScript as part of the SkillMe Web Development Internship.

## Features Implemented

### Week 1 — Static Layout & Styling
- **Header & Add Task Form**: App branding alongside a form with a task input, priority selector (`Low`, `Medium`, `High`), and submit button.
- **Three-Column Board**: `To Do`, `In Progress`, and `Done` columns arranged side-by-side using CSS Grid (`grid-template-columns: repeat(3, 1fr)`), each showing a task count and a `min-height` drop-zone container.
- **Reusable Task Cards**: Consistent `.task-card` styling with color-coded priority badges powered by CSS custom properties (`:root`).
- **Responsive Layout**: Stacks columns vertically below `700px` via a CSS media query.

### Week 2 — JavaScript Interactivity
- **Single Source of Truth**: All tasks live in a `tasks` array (`{ id, title, priority, status, dueDate }`) and the board is rebuilt from data via `render()`.
- **Add Tasks**: Submitting the form prevents page reload, rejects empty or whitespace-only titles, adds the new task to `To Do`, and re-renders.
- **Move & Delete Tasks**: Event delegation on `#board` handles process buttons (`To Do`, `In Progress`, `Done`) and `Delete` (with `confirm()`) using `data-action`, `data-status`, and `data-id` attributes.
- **Live Column Counts**: `render()` updates `(count)` on every column whenever tasks change.
- **Inline Title Editing (Stretch Goal)**: Double-click any task title to edit it inline (`Enter` or blur to save, `Escape` to cancel).

## Project Structure

```text
taskflow-kanban/
├── index.html   # Semantic HTML board structure
├── style.css    # CSS variables, Grid/Flexbox layout, card & button styles, media query
├── script.js    # Task state array, render(), form handling, and event delegation
└── README.md    # Project overview
```

## Viewing Locally

Open `index.html` directly in your browser (or via VS Code Live Server).

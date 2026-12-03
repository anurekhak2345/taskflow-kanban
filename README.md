# TaskFlow — Kanban Workspace (Week 1)

Static layout for a three-column Kanban board built with semantic HTML and CSS Grid as Week 1 of the SkillMe Web Development Internship.

## Features Implemented

- **Header & Add Task Form**: App branding alongside a static form with a task input, priority selector (`Low`, `Medium`, `High`), and submit button (ready for Week 2 JavaScript).
- **Three-Column Board**: `To Do`, `In Progress`, and `Done` columns arranged side-by-side using CSS Grid (`grid-template-columns: repeat(3, 1fr)`), each showing a task count and a `min-height` drop-zone container.
- **Reusable Task Cards**: Consistent `.task-card` styling with a title, due date, and color-coded priority badges powered by CSS custom properties (`:root`).
- **Responsive Layout**: Stacks columns vertically below `700px` via a CSS media query.

## Project Structure

```text
taskflow-kanban/
├── index.html   # Semantic HTML board structure
├── style.css    # CSS variables, Grid/Flexbox layout, card styles, media query
├── script.js    # Placeholder for Week 2 interactivity
└── README.md    # Project overview
```

## Viewing Locally

Open `index.html` directly in your browser (or via VS Code Live Server) and inspect the `.board` element in Chrome DevTools using the **Grid** badge.

# Todo List App

A React todo list app built with Vite. Users can sign in to manage and organize todos, and view account-level todo statistics.

## Features

- Sign in and sign out with protected todo and profile pages
- Create, edit, and complete todos
- Search todos and filter by active or completed status
- Sort todos by creation date or title
- Navigate through todos with URL-based pagination
- View total, active, and completed todo counts and completion percentage
- Responsive layout with CSS Modules
- Client-side text length limits for todo titles and login credentials

## Technologies Used

- React 19
- React Router 7
- Vite 8
- JavaScript
- CSS Modules
- Oxlint

## Screenshots

### Login

![Login page](<screenshots/Screenshot 2026-12-13 at 15.55.49.png>)

### Todos

![Todos page](<screenshots/Screenshot 2026-12-13 at 15.56.26.png>)

### About

![About page](<screenshots/Screenshot 2026-12-13 at 15.56.31.png>)

### Profile

![Profile page](<screenshots/Screenshot 2026-12-13 at 15.56.36.png>)

### Mobile Login

![Todo app login page on mobile](screenshots/IMG_2342.PNG)

### Mobile Todos

![Todo list page on mobile](screenshots/IMG_2343.PNG)

## Installation

1. Install [Node.js](https://nodejs.org/).
2. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/mwilcox6/mwilcox-react.git
   cd mwilcox-react
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

## Running the Development Server

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173/`). Todo and authentication features require the application's API server to be available.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

## Design Decisions

- CSS Modules keep component styles scoped without adding a styling dependency.
- Global reset styles and design tokens remain in `src/index.css`; component and page styles live beside their corresponding components.
- React Router handles page navigation, protects authenticated routes, and stores todo pagination and status filters in the URL.
- Todo and authentication data are managed through the app's API rather than browser-only storage.
- Text inputs limit todo titles to 200 characters, email addresses to 254 characters, and passwords to 128 characters.

## Needs Improvement

- Add automated component and end-to-end tests.
- Expand keyboard interaction and accessibility testing.
- Allow users to choose the number of todos shown per page.
- Provide a demo environment with documented API setup.

## License

No license is currently specified in this repository. All rights remain with their respective owners; contact the project maintainer before reusing or distributing this software.

## Contact

For questions, bug reports, or contributions, use the [GitHub repository](https://github.com/mwilcox6/mwilcox-react).

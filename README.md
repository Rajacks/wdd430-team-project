# StudyPal & SkillConnect

**WDD 430 – Web Full-Stack Development Team Project**

- **Live application:** [https://wdd430-team-project-studypal.vercel.app/](https://wdd430-team-project-studypal.vercel.app/)
- **GitHub repository:** [https://github.com/Rajacks/wdd430-team-project](https://github.com/Rajacks/wdd430-team-project)

## Project Overview

StudyPal & SkillConnect is a student-focused web application designed to make academic collaboration easier. It provides a central platform where students can manage their profiles, discover other students, explore courses, create and join study groups, and manage student connections.

The application aims to help students find academic peers, organize collaborative learning activities, and build stronger connections within their academic community.

## Team Members

- **Taeg Dayley** – Team Leader
- Raymund Antrone
- Emmanuel Ndogo
- Emerald Awoke

## Technology Stack

- Next.js 16 – App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Neon Serverless PostgreSQL
- Auth.js v5 (NextAuth.js) – Credentials authentication
- bcryptjs – Password hashing and verification
- JWT-based authentication sessions
- ESLint
- Prettier
- Vercel – Deployment

## Application Features

### Authentication and Account Management

- Student registration and login.
- Secure password hashing using bcryptjs.
- JWT-based session management through Auth.js.
- Protected pages and API endpoints.
- Role-based authorization for student and administrator accounts.
- Logout and account settings.

### Student Profiles

- View student profile information.
- Update personal information, including name, academic program, and biography.
- Browse other registered students.

### Courses

- Retrieve available courses from the database.
- Display course-related information.
- Support course selection when creating study groups.

### Study Groups

- View available study groups.
- Filter groups by membership status.
- Create study groups with a name, description, and optional course.
- Automatically add the group creator as a member.
- Join and leave study groups.
- Display group membership counts.

### Student Connections

- Explore student connections.
- Access connection-related functionality.

### Administrator Access

- Server-side authorization for administrator access.
- Role-based access restrictions.

Some administrative functionality remains under development, particularly the student-management page and related API operations.

## Accessing the Application

Visit the deployed application:

[https://wdd430-team-project-studypal.vercel.app/](https://wdd430-team-project-studypal.vercel.app/)

### Creating an Account

1. Open the application.
2. Select the registration option.
3. Enter your name, email address, and password.
4. Submit the registration form.
5. Sign in using your registered credentials.
6. Access the student dashboard after successful authentication.

### Demo Credentials

No shared demo account credentials are published in this repository.

For evaluation, create an account through the registration flow or use credentials supplied separately by the project team.

Never commit passwords, authentication secrets, or other sensitive information to the repository.

## Authentication and Security

The application uses Auth.js v5 with the Credentials provider.

The authentication process works as follows:

1. Students register using their name, email address, and password.
2. Passwords are hashed using bcryptjs before being stored in PostgreSQL.
3. During login, Auth.js verifies submitted credentials against the stored password hash.
4. Auth.js manages JWT-based sessions.
5. User identity and role information are included in the authenticated session.
6. Protected pages and API routes verify the authenticated user's identity and role.
7. Student and administrator access is handled according to assigned roles.

The application uses a seven-day JWT session lifetime.

Authentication secrets and database credentials are configured through environment variables and must never be committed to GitHub.

Existing users may need to sign in again following the migration from the previous custom session implementation to Auth.js.

## Database and Application Architecture

The application uses Neon Serverless PostgreSQL for persistent data storage.

Next.js App Router API route handlers provide server-side access to database operations. Client components consume these endpoints to retrieve and update application data.

The architecture demonstrates the following flow:

**Client Component → API Route Handler → PostgreSQL Database → JSON Response → Updated UI**

The application uses server components for server-side rendering and protected server-side operations, and client components for interactive functionality such as forms, filtering, and membership actions.

Important data models include:

- Students
- Courses
- Study groups
- Group memberships
- Student connections

## Main User Workflows

The application supports the following workflows:

1. Register a student account.
2. Sign in and sign out.
3. Access the personalized student dashboard.
4. View and update a student profile.
5. Browse other registered students.
6. Explore available courses.
7. View available study groups.
8. Create a study group.
9. Join or leave a study group.
10. Manage student connections.
11. Access account settings.
12. Protect authenticated pages and API endpoints using Auth.js sessions.
13. Apply role-based authorization for student and administrator access.

Study group creation and membership operations have been implemented and require final end-to-end verification.

## Local Development

### Prerequisites

- Node.js
- npm
- Git
- A configured Neon PostgreSQL database
- Required environment variables

### Installation

Clone the repository:

```bash
git clone https://github.com/Rajacks/wdd430-team-project.git
```

Navigate into the project directory:

```bash
cd wdd430-team-project
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root.

Configure the following variables:

```env
DATABASE_URL=your_neon_postgresql_connection_string
AUTH_SECRET=your_auth_secret
```

Obtain the required credentials and secrets from the project team.

Never commit `.env.local` or other files containing sensitive information.

### Start the Development Server

```bash
npm run dev
```

Open the application at:

[http://localhost:3000](http://localhost:3000)

## Available Commands

| Command                | Description                           |
| ---------------------- | ------------------------------------- |
| `npm run dev`          | Starts the development server         |
| `npm run build`        | Creates an optimized production build |
| `npm run start`        | Starts the production server          |
| `npm run lint`         | Runs ESLint                           |
| `npm run format`       | Formats project files using Prettier  |
| `npm run format:check` | Checks Prettier formatting            |

## Quality Checks

### TypeScript and Build

The Auth.js migration and study group implementation have passed local TypeScript checks.

The production build and ESLint checks have also been reported as successful during development.

These results describe local development checks and should not be interpreted as confirmation that every feature has been tested in production.

### Lighthouse Audit

The following results were reported from a mobile Lighthouse audit of the deployed application:

| Category       | Score |
| -------------- | ----: |
| Performance    |    72 |
| Accessibility  |   100 |
| Best Practices |   100 |
| SEO            |   100 |

Performance remains the main area for optimization.

A separate CSS contrast audit identified two unresolved color-contrast issues. These require further review and should not be considered fixed until verified.

## GitHub Collaboration and Branch Workflow

The project uses feature branches and pull requests to organize team development and code integration.

The repository contains multiple feature branches and merged pull requests documenting collaborative development.

The team uses GitHub for:

- Feature development.
- Code review.
- Pull request collaboration.
- Integration of completed work into the main branch.
- Tracking outstanding issues and improvements.

## Known Outstanding Work

The following items remain under development or require final verification:

- Complete end-to-end testing of study group creation and Join/Leave operations.
- Complete the administrator student-management page and its API.
- Audit remaining API routes for appropriate authentication and authorization.
- Resolve the two identified CSS color-contrast issues.
- Improve the mobile Lighthouse Performance score.
- Complete authentication and role-based access testing.
- Verify Auth.js environment configuration on Vercel.
- Verify production deployment after merging the latest feature branches.
- Complete final responsive design and accessibility testing.

## Product Demo Summary

StudyPal & SkillConnect addresses the challenge students face when trying to find academic peers, organize collaborative learning, and maintain connections with other students. The application provides a centralized environment where students can manage their academic profiles, discover other learners, explore courses, and participate in study groups.

The intended users are students who want to connect with classmates, share knowledge, and organize academic activities. The application also supports administrator access through role-based authorization.

The most important user flow begins with student registration and authentication, followed by access to a personalized dashboard. From there, students can update their profiles, explore other students, and create or join study groups associated with their courses. By bringing these activities together, StudyPal & SkillConnect aims to make academic collaboration more accessible and organized.

## Repository and Learning Resources

- [StudyPal & SkillConnect – GitHub Repository](https://github.com/Rajacks/wdd430-team-project)
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Auth.js Documentation](https://authjs.dev/)
- [Neon Documentation](https://neon.tech/docs)

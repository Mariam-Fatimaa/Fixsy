Fixsy

Fixsy is a modern service marketplace platform where users can post jobs, place bids, communicate in real time, and manage work through a unified interface. Any user can act as both a client and a worker—there are no fixed roles or administrators.

🚀 Features

1. Job Posting & Discovery

2. Create and browse job listings

3. View detailed job information

4. Bidding System

5. Submit bids on jobs

6. View and manage received bids

7. Application tracking for workers

8. User Profiles

9. Worker profile views

10. Job history and performance data

11. Reviews & Ratings

12. Post-job reviews

13. Rating visibility for trust and transparency

14. Real-Time Chat

15. Direct messaging between users

16. Job-specific conversations

17. Notifications

18. In-app notifications for bids, messages, and updates

19. No Admin Dependency

20. Fully peer-to-peer platform

21. Reputation and job history act as trust mechanisms

🛠 Tech Stack

- Frontend

- React

- TypeScript

- Tailwind CSS

- ShadCN UI

Backend / Services

- Supabase (Auth, Database, Realtime)

- PostgreSQL

- State Management

- React Context API

- Tooling

- Vite

Git & GitHub

📂 Project Structure
src/
 ├─ components/        # Reusable UI components
 ├─ contexts/          # Global state contexts
 ├─ pages/             # Application pages
 ├─ integrations/      # Supabase & messaging logic
 ├─ assets/            # Animations and static assets
supabase/
 ├─ migrations/        # Database migrations

🧱 Database & Migrations

Supabase migrations are stored in:

supabase/migrations/


Apply migrations using the Supabase CLI if required:

supabase db push

🔐 Authentication & Security

Supabase Auth handles user authentication

Access control enforced via database policies

No admin-level moderation—trust is based on user history and reviews

📌 Notes

Any user can post jobs and bid on jobs

No AI is integrated into the platform itself

AI tools were used only during development

📄 License

This project is for educational and portfolio purposes.
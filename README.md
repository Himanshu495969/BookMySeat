# BookMySeat — Event Ticket Booking System

BookMySeat is a full-stack event ticket booking system for the Incubyte TDD kata. It includes a token-authenticated Ruby on Rails API, SQLite persistence, and a responsive React/Tailwind single-page interface for concerts, conferences, sports, theatre, and learning events.

## Run locally

Requires Ruby 2.6+ and Bundler. Rails is the backend framework; Node is only needed if you choose to build the frontend assets locally.

```bash
bundle install
bundle exec rails db:migrate
bundle exec rails db:seed
bundle exec rails server
```

Open http://localhost:3000. Register an account to browse and book events. To create an admin account, use an admin code when registering. The default is `event-admin`; override it with `ADMIN_CODE=my-secret bin/rails server`.

The API is available under `/api`: authentication, authenticated upcoming-event search, admin event CRUD, seat additions, booking, current-user bookings, and cancellation are implemented. Data is persisted in SQLite under `data/`.

The frontend includes responsive event cards, name/venue/category/date/price filters, sold-out and started-event protection, bookings and cancellation, plus a backstage admin console for publishing, editing, deleting, and adding seats to events.

### Demo accounts

- User: `demo@bookmyseat.local` / `password1`
- Admin: `admin@bookmyseat.local` / `password1`

Demo event artwork is stored in `public/images/`: the Incubyte Future Forum banner is based on the supplied reference image, while the Nusrat, Arijit, and Designing Tomorrow artwork is original generated tribute/conference artwork. Artist and partner names are demo listings/placeholders and do not imply official affiliation or ticketing authorization.

## Test report

Run `bundle exec rails test` for the Rails test suite. The current suite reports 20 runs, 62 assertions, 0 failures, and 0 errors. It covers registration and login, authentication errors, protected event listing and search, admin authorization, normalized unique codes, duplicate-code updates, model validation, filtered search, booking record persistence, booking seat deduction, invalid ticket validation, overbooking, past events, ownership-protected cancellation, cancellation deadlines, double cancellation, admin seat additions, and seat restoration.

The tests are intentionally written around the business rules first: invalid requests assert both the error response and that event seats remain unchanged. Booking tests also verify the user, event, ticket count, total price, timestamp, and status stored for a successful booking.

The complete rule-to-test traceability matrix is in [`docs/tdd-evidence.md`](docs/tdd-evidence.md).

## Screenshots

The final application screenshots are stored in [`docs/screenshots`](docs/screenshots). They are ordered by the user journey, use descriptive filenames, and reuse the existing captures. The login capture has its credential field redacted.

1. [Login](docs/screenshots/01-login.png)
2. [Event search and filters](docs/screenshots/02-event-search-and-filters.png)
3. [Booking and cancellation](docs/screenshots/03-booking-and-cancellation.png)
4. [Homepage search and educational recommendations](docs/screenshots/04-homepage-search-and-education.png)
5. [Admin console](docs/screenshots/05-admin-console.png)
6. [Company partners and help](docs/screenshots/06-company-partners-and-help.png)
7. [Rails API, tests, and SQLite evidence](docs/screenshots/07-backend-evidence.png)
8. [Event detail, description, and reviews](docs/screenshots/08-event-detail-and-reviews.png)
9. [Movie detail, rating, and reviews](docs/screenshots/09-movie-detail-and-reviews.png)
10. [Help and information](docs/screenshots/10-help-information.png)
11. [Event lineup and booking states](docs/screenshots/11-event-lineup-and-bookings.png)

Capture the running application at `http://localhost:3000` when making further UI changes and keep these views updated.

## Architecture notes

- Rails API controllers own authentication, event administration, search, booking, and cancellation workflows.
- SQLite provides a small, reproducible local persistence layer for the kata.
- Database constraints and model validations enforce event-code uniqueness and valid event data.
- The booking transaction locks the event row before checking and decrementing seats.
- The frontend is a React single-page interface styled with Tailwind and CSS. `frontend/index.html` is the HTML shell, while `frontend/app.jsx`, `frontend/styles.css`, and `frontend/site.js` keep the UI logic, styling, and browser enhancements easy to review. Rails serves these files safely alongside the shell.

## Submission checklist

- Run `bundle exec rails test` and confirm zero failures.
- Run `bundle exec rails db:seed` before a demo.
- Start the app with `bundle exec rails server`.
- Review the screenshots and verify search, booking, cancellation, and admin flows.
- Keep credentials and generated files out of the repository.

## My AI Usage

I used OpenAI Codex (GPT-5) to help structure the Rails API, generate initial models/controllers/UI code, design the SQLite schema, and write tests. I reviewed the generated code, adapted it to the repository, and used the test suite to verify the business rules. AI accelerated scaffolding and edge-case discovery while I retained responsibility for design decisions, verification, and cleanup.

The assessment prompt supplied for this kata is preserved in `prompts/assessment.txt`.

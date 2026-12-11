# BookMySeat — Event Ticket Booking System

BookMySeat is a full-stack event ticket booking system for the Incubyte TDD kata. It includes a token-authenticated Ruby on Rails API, SQLite persistence, and a responsive React/Tailwind single-page interface for concerts, conferences, sports, theatre, and learning events.

## Run locally

Requires Ruby 2.6+ and Bundler. Rails is the backend framework; Node is only needed if you choose to build the frontend assets locally.

```bash
bundle install
bin/rails db:prepare
bin/rails db:seed
bundle exec rails server
```

For a clean checkout, `bin/setup` runs dependency installation, database preparation, and seed loading in one command.

Open http://localhost:3000. Register an account to browse and book events. To create an admin account, use an admin code when registering. The default is `event-admin`; override it with `ADMIN_CODE=my-secret bin/rails server`.

The API is available under `/api`: authentication, upcoming-event search, admin event CRUD, seat additions, booking, current-user bookings, and cancellation are implemented. Data is persisted in SQLite under `data/`.

The frontend includes responsive event cards, name/venue/category/date/price filters, sold-out and started-event protection, bookings and cancellation, plus a backstage admin console for publishing, editing, deleting, and adding seats to events.

### Demo accounts

- User: `demo@bookmyseat.local` / `password1`
- Admin: `admin@bookmyseat.local` / `password1`

Demo event artwork is stored in `public/images/`: the Incubyte Future Forum banner is based on the supplied reference image, while the Nusrat, Arijit, and Designing Tomorrow artwork is original generated tribute/conference artwork. Artist and partner names are demo listings/placeholders and do not imply official affiliation or ticketing authorization.

## Test report

Run `bundle exec rails test` for the Rails test suite. The current suite reports 18 runs, 62 assertions, 0 failures, and 0 errors. It covers registration and login, authentication errors, admin authorization, normalized unique codes, duplicate-code updates, model validation, filtered search, booking record persistence, booking seat deduction, invalid ticket validation, overbooking, past events, ownership-protected cancellation, cancellation deadlines, double cancellation, admin seat additions, and seat restoration.

The tests are intentionally written around the business rules first: invalid requests assert both the error response and that event seats remain unchanged. Booking tests also verify the user, event, ticket count, total price, timestamp, and status stored for a successful booking.

The complete rule-to-test traceability matrix is in [`docs/tdd-evidence.md`](docs/tdd-evidence.md).

## Screenshots

The final submission screenshots are stored in [`docs/screenshots`](docs/screenshots). They are screen-sized, focused captures rather than full-page scroll dumps:

- [Login](docs/screenshots/01-login.png)
- [Event search and filters](docs/screenshots/02-event-search.png)
- [Booking confirmation and My Bookings](docs/screenshots/03-booking.png)
- [Cancellation state](docs/screenshots/04-cancellation.png)
- [Admin console](docs/screenshots/05-admin-console.png)
- [Full event lineup](docs/screenshots/06-event-lineup.png)
- [Company partners](docs/screenshots/07-company-partners.png)
- [Rails API, tests, and SQLite evidence](docs/screenshots/08-backend-evidence.png)
- [Help and information](docs/screenshots/09-help-information.png)
- [City selector and home view](docs/screenshots/10-city-selector.png)

Capture the running application at `http://localhost:3000` when making further UI changes and keep these views updated.

## Architecture notes

- Rails API controllers own authentication, event administration, search, booking, and cancellation workflows.
- SQLite provides a small, reproducible local persistence layer for the kata.
- Database constraints and model validations enforce event-code uniqueness and valid event data.
- The booking transaction locks the event row before checking and decrementing seats.
- The frontend is a React single-page interface styled with Tailwind and CSS, served by Rails from `frontend/index.html`.

## Known assumptions

- SQLite is intentional for this kata so the project can run locally without an external database service.
- A booking reserves a ticket count rather than a numbered seat; `seats_available` is the inventory source of truth.
- Payments, email delivery, refunds, and external event-provider integrations are outside the assessment scope.
- Prices are stored as ticket prices in the local currency and captured on the booking record at booking time.
- Demo event artwork, partner logos, and event names are sample content and do not represent official endorsements.

## Submission checklist

- Run `bundle exec rails test` and confirm zero failures.
- Run `bundle exec rails db:seed` before a demo.
- Start the app with `bundle exec rails server`.
- Review the screenshots and verify search, booking, cancellation, and admin flows.
- Keep credentials and generated files out of the repository.

## My AI Usage

I used Codex as a development assistant while working on this kata. I made the final implementation decisions and ran the application and test suite myself.

- For the backend, I used it to discuss the Rails models, relationships, API structure, authentication, and admin permissions.
- For the booking workflow, I used it to think through seat limits, past events, cancellation, seat restoration, and duplicate event codes.
- For TDD, I used it to identify edge cases and improve tests around login, search, booking, cancellation, and event administration.
- During development, I used it to help diagnose Rails, SQLite, Bundler, and frontend issues. I reviewed the suggestions and adapted them to this project rather than copying them blindly.
- The final test run is **18 runs, 62 assertions, 0 failures, 0 errors**.

The assessment prompt supplied for this kata is preserved in `prompts/assessment.txt`.

# TDD evidence

The Rails test suite is the executable specification for the booking rules.

Run it with:

```bash
bundle exec rails test
```

Current result: **18 runs, 60 assertions, 0 failures, 0 errors**.

## Rule-to-test traceability

| Requirement | Evidence |
| --- | --- |
| Authentication and roles | `test/controllers/api_auth_test.rb` covers registration, admin registration, and invalid login errors. |
| Unique event codes | `test/controllers/api_events_test.rb` and `test/models/event_test.rb` cover normalization, invalid formats, create collisions, and update collisions. |
| Ticket validation | Booking tests cover non-positive, non-integer, and over-capacity requests while asserting that seats do not change. |
| No past-event bookings | The past-event test asserts both the error and unchanged inventory. |
| Booking record | The successful booking test verifies user, event, ticket count, price snapshot, timestamp, and status. |
| Cancellation rules | Tests cover ownership, event start time, double cancellation, status changes, and seat restoration. |
| Search and filters | API tests cover query search plus category and price filters. |
| Admin operations | Tests cover admin authorization and adding seats. |

The test suite is also run by [`.github/workflows/test.yml`](../.github/workflows/test.yml), and `bin/setup` provides a repeatable local setup path.

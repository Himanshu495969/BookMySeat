require 'test_helper'

class ApiEventsTest < ActionDispatch::IntegrationTest
  def setup
    @admin = User.create!(name: 'Admin', email: 'admin@test.com', password: 'password1', role: :admin)
    @user = User.create!(name: 'User', email: 'user@test.com', password: 'password1', role: :user)
    @other_user = User.create!(name: 'Other User', email: 'other@test.com', password: 'password1', role: :user)
    @event = Event.create!(code: 'LIVE-1', name: 'Live Night', venue: 'Arena', category: 'concert', starts_at: 1.week.from_now, ticket_price: 25, seats_available: 3)
  end

  test 'admin can create events and normal users cannot' do
    post '/api/events', params: { code: 'NEW-1', name: 'New Event', venue: 'Hall', category: 'theatre', starts_at: 2.weeks.from_now, ticket_price: 10, seats_available: 5 }, headers: auth_headers(@admin)
    assert_response :created
    post '/api/events', params: { code: 'NO-1', name: 'Nope', venue: 'Hall', category: 'concert', starts_at: 2.weeks.from_now, ticket_price: 10, seats_available: 5 }, headers: auth_headers(@user)
    assert_response :forbidden
  end

  test 'event listing requires authentication' do
    get '/api/events'

    assert_response :unauthorized
  end

  test 'event search requires authentication' do
    get '/api/events/search', params: { q: 'live' }

    assert_response :unauthorized
  end

  test 'event codes are normalized and must be unique' do
    post '/api/events', params: { code: ' live-1 ', name: 'Duplicate', venue: 'Hall', category: 'theatre', starts_at: 2.weeks.from_now, ticket_price: 10, seats_available: 5 }, headers: auth_headers(@admin)
    assert_response :unprocessable_entity
    assert_includes JSON.parse(response.body).fetch('error'), 'already been taken'

    post '/api/events', params: { code: ' fresh-2 ', name: 'Fresh Event', venue: 'Hall', category: 'theatre', starts_at: 2.weeks.from_now, ticket_price: 10, seats_available: 5 }, headers: auth_headers(@admin)
    assert_response :created
    assert_equal 'FRESH-2', JSON.parse(response.body).fetch('event').fetch('code')
  end

  test 'updating an event rejects a code already used by another event' do
    other_event = Event.create!(code: 'OTHER-1', name: 'Other Event', venue: 'Hall', category: 'theatre', starts_at: 2.weeks.from_now, ticket_price: 10, seats_available: 5)

    put "/api/events/#{other_event.id}", params: { code: 'LIVE-1' }, headers: auth_headers(@admin)
    assert_response :unprocessable_entity
    assert_includes JSON.parse(response.body).fetch('error'), 'already been taken'
    assert_equal 'OTHER-1', other_event.reload.code
  end

  test 'booking deducts seats and cancellation restores them' do
    post "/api/events/#{@event.id}/book", params: { tickets: 2 }, headers: auth_headers(@user)
    assert_response :created
    assert_equal 1, @event.reload.seats_available
    booking_id = JSON.parse(response.body).fetch('booking').fetch('id')
    booking = Booking.find(booking_id)
    assert_equal @user, booking.user
    assert_equal @event, booking.event
    assert_equal 2, booking.tickets
    assert_equal 50, booking.total_price.to_i
    assert_not_nil booking.booked_at
    assert booking.confirmed?
    post "/api/bookings/#{booking_id}/cancel", headers: auth_headers(@user)
    assert_response :success
    assert_equal 3, @event.reload.seats_available
  end

  test 'invalid ticket counts do not change seats' do
    post "/api/events/#{@event.id}/book", params: { tickets: 0 }, headers: auth_headers(@user)
    assert_response :bad_request
    assert_equal 3, @event.reload.seats_available
  end

  test 'overbooking does not change seats' do
    post "/api/events/#{@event.id}/book", params: { tickets: 4 }, headers: auth_headers(@user)
    assert_response :bad_request
    assert_includes JSON.parse(response.body).fetch('error'), 'Not enough seats'
    assert_equal 3, @event.reload.seats_available
  end

  test 'past events cannot be booked' do
    past_event = Event.create!(code: 'PAST-1', name: 'Past Show', venue: 'Arena', category: 'concert', starts_at: 1.day.ago, ticket_price: 25, seats_available: 3)
    post "/api/events/#{past_event.id}/book", params: { tickets: 1 }, headers: auth_headers(@user)
    assert_response :bad_request
    assert_includes JSON.parse(response.body).fetch('error'), 'Past events'
    assert_equal 3, past_event.reload.seats_available
  end

  test 'only the booking owner can cancel and a booking cannot be cancelled twice' do
    post "/api/events/#{@event.id}/book", params: { tickets: 1 }, headers: auth_headers(@user)
    booking_id = JSON.parse(response.body).fetch('booking').fetch('id')
    post "/api/bookings/#{booking_id}/cancel", headers: auth_headers(@other_user)
    assert_response :not_found
    post "/api/bookings/#{booking_id}/cancel", headers: auth_headers(@user)
    assert_response :success
    post "/api/bookings/#{booking_id}/cancel", headers: auth_headers(@user)
    assert_response :bad_request
  end

  test 'a booking cannot be cancelled after the event starts' do
    started_event = Event.create!(code: 'STARTED-1', name: 'Started Event', venue: 'Arena', category: 'concert', starts_at: 1.minute.ago, ticket_price: 25, seats_available: 2)
    booking = Booking.create!(user: @user, event: started_event, tickets: 1, total_price: 25, booked_at: 2.minutes.ago, status: :confirmed)

    post "/api/bookings/#{booking.id}/cancel", headers: auth_headers(@user)
    assert_response :bad_request
    assert_includes JSON.parse(response.body).fetch('error'), 'after the event starts'
    assert booking.reload.confirmed?
    assert_equal 2, started_event.reload.seats_available
  end

  test 'admins can add seats' do
    post "/api/events/#{@event.id}/add-seats", params: { seats: 5 }, headers: auth_headers(@admin)
    assert_response :success
    assert_equal 8, @event.reload.seats_available
  end

  test 'search supports category and price filters' do
    Event.create!(code: 'THEATRE-1', name: 'Play Night', venue: 'Stage', category: 'theatre', starts_at: 2.weeks.from_now, ticket_price: 80, seats_available: 10)
    get '/api/events/search', params: { category: 'concert', min_price: 20, max_price: 30 }, headers: auth_headers(@user)
    assert_response :success
    events = JSON.parse(response.body).fetch('events')
    assert_equal ['LIVE-1'], events.map { |event| event.fetch('code') }
  end

  test 'search supports one query across event name and location' do
    Event.create!(code: 'GOA-1', name: 'Coastal Learning Lab', venue: 'Vagator Grounds, Goa', category: 'conference', starts_at: 2.weeks.from_now, ticket_price: 80, seats_available: 10)

    get '/api/events/search', params: { q: 'goa' }, headers: auth_headers(@user)
    assert_response :success
    events = JSON.parse(response.body).fetch('events')
    assert_equal ['GOA-1'], events.map { |event| event.fetch('code') }
  end

  private
  def auth_headers(user)
    { 'Authorization' => "Bearer #{JWT.encode({ sub: user.id, exp: 1.hour.from_now.to_i }, ENV.fetch('JWT_SECRET', 'development-secret-change-me'), 'HS256')}" }
  end
end

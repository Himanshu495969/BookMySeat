module Api
  class BookingsController < ApplicationController
    def me
      user = require_user; return unless user
      bookings = user.bookings.includes(:event).order(created_at: :desc).map do |b|
        { id: b.id, eventId: b.event_id, code: b.event.code, name: b.event.name,
          startsAt: b.event.starts_at, tickets: b.tickets, totalPrice: b.total_price,
          bookedAt: b.booked_at, status: b.status }
      end
      render json: { bookings: bookings }
    end
    def cancel
      user = require_user; return unless user
      failure = nil

      Booking.transaction do
        booking = user.bookings.lock.find(params[:id])
        event = Event.lock.find(booking.event_id)

        if booking.cancelled?
          failure = 'Booking has already been cancelled'
        elsif event.starts_at <= Time.current
          failure = 'Bookings cannot be cancelled after the event starts'
        else
          booking.update!(status: :cancelled)
          event.update!(seats_available: event.seats_available + booking.tickets)
        end

        raise ActiveRecord::Rollback if failure
      end

      return render json: { error: failure }, status: :bad_request if failure

      render json: { message: 'Booking cancelled' }
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Booking not found' }, status: :not_found
    end
  end
end

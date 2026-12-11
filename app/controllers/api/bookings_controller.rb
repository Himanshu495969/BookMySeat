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
      booking = user.bookings.includes(:event).find(params[:id])
      return render json: { error: 'Booking has already been cancelled' }, status: :bad_request if booking.cancelled?
      return render json: { error: 'Bookings cannot be cancelled after the event starts' }, status: :bad_request if booking.event.starts_at <= Time.current
      Booking.transaction { booking.update!(status: :cancelled); booking.event.increment!(:seats_available, booking.tickets) }
      render json: { message: 'Booking cancelled' }
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Booking not found' }, status: :not_found
    end
  end
end

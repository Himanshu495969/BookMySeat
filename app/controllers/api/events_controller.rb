module Api
  class EventsController < ApplicationController
    before_action :require_user, only: %i[index search]
    before_action :require_admin, only: %i[create update destroy add_seats]

    def index
      render json: { events: filtered_events }
    end

    alias search index

    def create
      event = Event.new(event_params)
      return render_validation_error(event) unless event.save

      render json: { event: event_json(event) }, status: :created
    rescue ActiveRecord::RecordNotUnique
      render_duplicate_code_error
    end

    def update
      event = Event.find(params[:id])
      return render_validation_error(event) unless event.update(event_params)

      render json: { event: event_json(event) }
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Event not found' }, status: :not_found
    rescue ActiveRecord::RecordNotUnique
      render_duplicate_code_error
    end

    def destroy
      Event.find(params[:id]).destroy!
      head :no_content
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Event not found' }, status: :not_found
    end

    def add_seats
      event = Event.find(params[:id])
      seats = params[:seats].to_i
      unless params[:seats].to_s == seats.to_s && seats.positive?
        return render json: { error: 'seats must be a positive whole number' }, status: :bad_request
      end

      event.increment!(:seats_available, seats)
      render json: { message: 'Seats added' }
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Event not found' }, status: :not_found
    end

    def book
      user = require_user; return unless user
      tickets = params[:tickets].to_i
      return render json: { error: 'tickets must be a positive whole number' }, status: :bad_request unless params[:tickets].to_s == tickets.to_s && tickets.positive?
      booking = nil
      Event.transaction do
        event = Event.lock.find(params[:id])
        raise 'Past events cannot be booked' if event.starts_at <= Time.current
        raise 'Not enough seats available' if tickets > event.seats_available
        event.update!(seats_available: event.seats_available - tickets)
        booking = event.bookings.create!(user: user, tickets: tickets, total_price: event.ticket_price * tickets, booked_at: Time.current, status: :confirmed)
      end
      render json: { booking: booking.slice(:id, :event_id, :tickets, :total_price, :status) }, status: :created
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Event not found' }, status: :not_found
    rescue RuntimeError => e
      render json: { error: e.message }, status: :bad_request
    end

    private

    def event_params
      permitted = params.permit(:code, :name, :venue, :category, :starts_at, :startsAt,
                                :ticket_price, :ticketPrice, :seats_available, :seatsAvailable)
      permitted[:starts_at] ||= permitted.delete(:startsAt)
      permitted[:ticket_price] ||= permitted.delete(:ticketPrice)
      permitted[:seats_available] ||= permitted.delete(:seatsAvailable)
      permitted
    end

    def filtered_events
      scope = Event.upcoming
      if params[:q].present?
        query = "%#{params[:q].to_s.downcase}%"
        scope = scope.where('lower(name) LIKE :query OR lower(venue) LIKE :query OR lower(category) LIKE :query OR lower(code) LIKE :query', query: query)
      end
      %i[name venue category].each do |key|
        next unless params[key].present?

        scope = scope.where("lower(#{key}) LIKE ?", "%#{params[key].to_s.downcase}%")
      end
      scope = scope.where('starts_at >= ?', params[:from]) if params[:from].present?
      scope = scope.where('starts_at <= ?', params[:to]) if params[:to].present?
      scope = scope.where('ticket_price >= ?', params[:min_price]) if params[:min_price].present?
      scope = scope.where('ticket_price <= ?', params[:max_price]) if params[:max_price].present?
      scope.map { |event| event_json(event) }
    end

    def event_json(event)
      event.slice(:id, :code, :name, :venue, :category, :starts_at, :ticket_price, :seats_available)
           .transform_keys { |key| key.to_s.camelize(:lower) }
    end

    def render_validation_error(event)
      render json: { error: event.errors.full_messages.to_sentence }, status: :unprocessable_entity
    end

    def render_duplicate_code_error
      render json: { error: 'Event code already exists' }, status: :conflict
    end
  end
end

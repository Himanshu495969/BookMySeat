require 'test_helper'

class EventTest < ActiveSupport::TestCase
  def valid_attributes
    {
      code: ' live-100 ', name: 'Test Event', venue: 'Test Hall', category: 'conference',
      starts_at: 1.week.from_now, ticket_price: 500, seats_available: 100
    }
  end

  test 'normalizes event codes before validation' do
    event = Event.create!(valid_attributes)

    assert_equal 'LIVE-100', event.code
  end

  test 'rejects codes with unsupported characters' do
    event = Event.new(valid_attributes.merge(code: 'live 100'))

    assert_not event.valid?
    assert_includes event.errors[:code], 'must contain only uppercase letters, numbers, and hyphens'
  end

  test 'rejects negative seat inventory' do
    event = Event.new(valid_attributes.merge(seats_available: -1))

    assert_not event.valid?
    assert_includes event.errors[:seats_available], 'must be greater than or equal to 0'
  end
end

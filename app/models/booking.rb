class Booking < ApplicationRecord
  belongs_to :user
  belongs_to :event
  enum status: { confirmed: 'confirmed', cancelled: 'cancelled' }
  validates :tickets, numericality: { only_integer: true, greater_than: 0 }
end

class Event < ApplicationRecord
  has_many :bookings, dependent: :restrict_with_exception

  before_validation :normalize_code

  validates :code, :name, :venue, :category, :starts_at, presence: true
  validates :code, uniqueness: { case_sensitive: false }
  validates :code, format: { with: /\A[A-Z0-9]+(?:-[A-Z0-9]+)*\z/, message: 'must contain only uppercase letters, numbers, and hyphens' }
  validates :ticket_price, numericality: { greater_than_or_equal_to: 0 }
  validates :seats_available, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  scope :upcoming, -> { where('starts_at > ?', Time.current).order(:starts_at) }

  private

  def normalize_code
    self.code = code.to_s.strip.upcase
  end
end

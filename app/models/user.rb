class User < ApplicationRecord
  has_secure_password
  has_many :bookings, dependent: :restrict_with_exception
  enum role: { user: 'user', admin: 'admin' }
  validates :name, :email, presence: true
  validates :email, uniqueness: true
end

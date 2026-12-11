require 'test_helper'

class ApiAuthTest < ActionDispatch::IntegrationTest
  test 'registration creates a user and returns a token' do
    post '/api/auth/register', params: {
      name: 'Ada Lovelace', email: 'ADA@EXAMPLE.COM', password: 'password1'
    }

    assert_response :created
    body = JSON.parse(response.body)
    assert body.fetch('token').present?
    assert_equal 'ada@example.com', body.fetch('user').fetch('email')
    assert_equal 'user', body.fetch('user').fetch('role')
  end

  test 'admin registration uses the configured admin code' do
    post '/api/auth/register', params: {
      name: 'Admin', email: 'admin@example.com', password: 'password1', admin_code: 'event-admin'
    }

    assert_response :created
    assert_equal 'admin', JSON.parse(response.body).fetch('user').fetch('role')
  end

  test 'login rejects invalid credentials with a clear error' do
    User.create!(name: 'User', email: 'user@example.com', password: 'password1')

    post '/api/auth/login', params: { email: 'user@example.com', password: 'wrongpass' }

    assert_response :unauthorized
    assert_equal 'Invalid email or password', JSON.parse(response.body).fetch('error')
  end
end

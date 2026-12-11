module Api
  class AuthController < ApplicationController
    def register
      user = User.new(name: params[:name], email: params[:email].to_s.downcase, password: params[:password], role: params[:admin_code].to_s == ENV.fetch('ADMIN_CODE', 'event-admin') ? :admin : :user)
      return render json: { error: user.errors.full_messages.to_sentence }, status: :unprocessable_entity unless user.save
      render json: { user: user_json(user), token: issue_token(user) }, status: :created
    end

    def login
      user = User.find_by(email: params[:email].to_s.downcase)
      return render json: { error: 'Invalid email or password' }, status: :unauthorized unless user&.authenticate(params[:password].to_s)
      render json: { user: user_json(user), token: issue_token(user) }
    end
  end
end

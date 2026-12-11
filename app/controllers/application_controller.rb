class ApplicationController < ActionController::API
  private

  def current_user
    token = request.headers['Authorization'].to_s.sub(/^Bearer\s+/i, '')
    return unless token.present?
    payload, = JWT.decode(token, ENV.fetch('JWT_SECRET', 'development-secret-change-me'), true, algorithm: 'HS256')
    @current_user ||= User.find_by(id: payload['sub'])
  rescue JWT::DecodeError, ActiveRecord::RecordNotFound
    nil
  end

  def require_user
    return current_user if current_user
    render json: { error: 'Authentication required' }, status: :unauthorized
    nil
  end

  def require_admin
    return current_user if current_user&.admin?
    render json: { error: current_user ? 'Admin access required' : 'Authentication required' }, status: current_user ? :forbidden : :unauthorized
    nil
  end

  def issue_token(user)
    JWT.encode({ sub: user.id, exp: 7.days.from_now.to_i }, ENV.fetch('JWT_SECRET', 'development-secret-change-me'), 'HS256')
  end

  def user_json(user)
    user.slice(:id, :name, :email, :role)
  end
end

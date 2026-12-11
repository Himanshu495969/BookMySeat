class FrontendController < ActionController::API
  def index
    send_file Rails.root.join('frontend', 'index.html'), type: 'text/html', disposition: 'inline'
  end

  def favicon
    head :no_content
  end
end

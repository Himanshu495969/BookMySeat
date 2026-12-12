class FrontendController < ActionController::API
  ASSET_TYPES = {
    '.css' => 'text/css',
    '.js' => 'application/javascript',
    '.jsx' => 'application/javascript',
    '.svg' => 'image/svg+xml',
    '.png' => 'image/png',
    '.jpg' => 'image/jpeg',
    '.jpeg' => 'image/jpeg',
    '.webp' => 'image/webp'
  }.freeze

  def index
    asset_path = request.path.sub(%r{\A/}, '')
    if asset_path.present? && !asset_path.include?('..')
      asset = Rails.root.join('frontend', asset_path)
      if asset.file?
        send_file asset, type: ASSET_TYPES.fetch(asset.extname.downcase, 'application/octet-stream'), disposition: 'inline'
        return
      end
    end

    send_file Rails.root.join('frontend', 'index.html'), type: 'text/html', disposition: 'inline'
  end

  def favicon
    head :no_content
  end
end

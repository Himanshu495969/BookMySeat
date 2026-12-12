Rails.application.routes.draw do
  root to: 'frontend#index'

  get '/favicon.ico', to: 'frontend#favicon'

  namespace :api do
    namespace :auth do
      post :register
      post :login
    end
    resources :events, only: %i[index create update destroy] do
      collection { get :search }
      member do
        post :book
        post :add_seats
        post 'add-seats', to: 'events#add_seats'
      end
    end
    resources :bookings, only: [] do
      collection { get 'me', to: 'bookings#me' }
      member { post :cancel }
    end
  end
  get '*path', to: 'frontend#index', constraints: ->(request) { !request.path.start_with?('/api') }
end

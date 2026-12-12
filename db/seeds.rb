events = [
  {
    code: 'INDIA-LIVE-01', name: 'Karan Aujla Live — Goa', venue: 'Vagator Grounds, Goa',
    category: 'concert', starts_at: 90.days.from_now, ticket_price: 2499, seats_available: 12000
  },
  {
    code: 'INDIA-LIVE-02', name: 'Incubyte Future Forum', venue: 'Sabarmati Riverfront Convention Centre, Ahmedabad',
    category: 'conference', starts_at: 15.days.from_now, ticket_price: 1499, seats_available: 5000
  },
  {
    code: 'INDIA-LIVE-03', name: 'Mumbai Championship Night', venue: 'Wankhede District, Mumbai',
    category: 'sports', starts_at: 60.days.from_now, ticket_price: 1999, seats_available: 18000
  },
  {
    code: 'INDIA-LIVE-04', name: 'Delhi Stage After Dark', venue: 'Jawaharlal Nehru Stadium, Delhi',
    category: 'theatre', starts_at: 75.days.from_now, ticket_price: 999, seats_available: 3500
  },
  {
    code: 'BENGALURU-MUN-01', name: 'Bengaluru MUN', venue: 'Palace Grounds, Bengaluru',
    category: 'conference', starts_at: 105.days.from_now, ticket_price: 999, seats_available: 2200
  },
  {
    code: 'AI-LIVE-01', name: 'AI Creative Lab', venue: 'HITEX, Hyderabad',
    category: 'conference', starts_at: 120.days.from_now, ticket_price: 1299, seats_available: 4000
  },
  {
    code: 'INDIA-MUSIC-01', name: 'Nusrat Fateh Ali Khan Legacy — Qawwali Tribute', venue: 'Royal Opera House, Mumbai',
    category: 'concert', starts_at: 135.days.from_now, ticket_price: 1299, seats_available: 2400
  },
  {
    code: 'INDIA-MUSIC-02', name: 'The Melody Sessions — Arijit Singh Tribute', venue: 'Jawaharlal Nehru Stadium, Delhi',
    category: 'concert', starts_at: 55.days.from_now, ticket_price: 1999, seats_available: 9000
  },
  {
    code: 'INDIA-MUSIC-03', name: 'Sufi & Strings — Live in Hyderabad', venue: 'Shilpakala Vedika, Hyderabad',
    category: 'concert', starts_at: 70.days.from_now, ticket_price: 1499, seats_available: 2800
  },
  {
    code: 'INDIA-COMEDY-01', name: 'Samay Raina Comedy Weekend', venue: 'NCPA, Mumbai',
    category: 'theatre', starts_at: 80.days.from_now, ticket_price: 999, seats_available: 1800
  },
  {
    code: 'INDIA-LEARN-01', name: 'Designing Tomorrow — Creative Conference', venue: 'BIEC, Bengaluru',
    category: 'conference', starts_at: 30.days.from_now, ticket_price: 1799, seats_available: 3200
  }
]

legacy_forum = Event.find_by(code: 'INCUBYTE-FORUM-01')
legacy_forum&.update!(code: 'BENGALURU-MUN-01', name: 'Bengaluru MUN', venue: 'Palace Grounds, Bengaluru', ticket_price: 999)

events.each do |attributes|
  Event.find_or_initialize_by(code: attributes[:code]).update!(attributes)
end

demo_user = User.find_or_initialize_by(email: 'demo@bookmyseat.local')
demo_user.update!(name: 'Demo Booker', password: 'password1', role: :user)

demo_admin = User.find_or_initialize_by(email: 'admin@bookmyseat.local')
demo_admin.update!(name: 'Demo Admin', password: 'password1', role: :admin)

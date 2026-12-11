class CreateEventlyTables < ActiveRecord::Migration[6.1]
  def change
    create_table :users do |t|
      t.string :name, null: false
      t.string :email, null: false
      t.string :password_digest, null: false
      t.string :role, null: false, default: 'user'
      t.timestamps
    end
    add_index :users, :email, unique: true

    create_table :events do |t|
      t.string :code, null: false
      t.string :name, null: false
      t.string :venue, null: false
      t.string :category, null: false
      t.datetime :starts_at, null: false
      t.decimal :ticket_price, precision: 12, scale: 2, null: false
      t.integer :seats_available, null: false, default: 0
      t.timestamps
    end
    add_index :events, 'LOWER(code)', unique: true, name: 'index_events_on_lower_code'
    add_index :events, :starts_at

    create_table :bookings do |t|
      t.references :user, null: false, foreign_key: true
      t.references :event, null: false, foreign_key: true
      t.integer :tickets, null: false
      t.decimal :total_price, precision: 12, scale: 2, null: false
      t.datetime :booked_at, null: false
      t.string :status, null: false, default: 'confirmed'
      t.timestamps
    end
  end
end

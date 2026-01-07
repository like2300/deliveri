# Deliveri App - Database Schema and Authentication Fix

## Database Schema

This project includes a comprehensive database schema that combines both `dataplan.sql` and `store.sql` files with proper relations between stores and products.

### Key Tables

1. **profiles** - User profiles extending Supabase auth.users
2. **store_categories** - Categories for different types of stores
3. **stores** - Individual stores owned by users
4. **categories** - Product categories
5. **products** - Products sold in stores (linked to stores)
6. **orders** - User orders
7. **order_items** - Items within orders
8. **cart_items** - Shopping cart items

### Relations

- `stores.owner_id` references `profiles.id` (one store per user)
- `products.store_id` references `stores.id` (products belong to stores)
- `products.category_id` references `categories.id`
- `orders.user_id` references `profiles.id`
- `order_items.order_id` references `orders.id`
- `order_items.product_id` references `products.id`

## Authentication Fix

The application had an authentication issue where user data was not persisting after login. This has been fixed by:

1. Improving the AuthContext to properly handle session refreshes
2. Adding a `refreshSession` function to ensure user data stays current
3. Updating the Profile page to fetch user's store if they have one
4. Adding proper error handling for authentication state changes

### Key Changes Made

1. **AuthContext.jsx**:
   - Added proper loading state management during auth state changes
   - Added `refreshSession` function to refresh user session when needed
   - Improved error handling for session fetching
   - Added `hasCompleteProfile` property to check if user has completed their profile

2. **Profile.jsx**:
   - Added functionality to fetch and display user's store if they have one
   - Updated to use the new `refreshSession` function
   - Added proper filtering of orders to only show user's orders
   - Improved error handling and loading states

## Setup

1. The database schema includes Row Level Security (RLS) policies for proper access control
2. Sample data is included for demonstration purposes
3. Indexes are added for better performance
4. Triggers are set up to automatically update `updated_at` timestamps

## Usage

1. The application uses Supabase for authentication and database operations
2. Users can create stores and add products to them
3. Users can place orders and track their order history
4. The profile page shows user information, their store (if they have one), and order history

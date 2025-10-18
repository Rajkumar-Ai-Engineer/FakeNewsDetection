from db_config import CredentialsDB

def setup_database():
    db = CredentialsDB()
    
    # Create database
    print("Creating database...")
    db.create_database()
    
    # Create table
    print("Creating users table...")
    db.create_table()
    
    # Add test user
    print("Adding test user...")
    success = db.add_user("admin", "admin@test.com", "admin123")
    
    # Add another test user
    print("Adding demo user...")
    db.add_user("demo_user", "demo@truthguard.ai", "demo123")
    
    if success:
        print("Database setup complete!")
        print("Test user created: admin/admin123")
    else:
        print("User already exists or error occurred")

if __name__ == "__main__":
    setup_database()
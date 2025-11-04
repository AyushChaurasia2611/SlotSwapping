"""
Setup verification script
Run this to check if all dependencies and configuration are correct
"""
import sys

def check_python_version():
    print("Checking Python version...")
    if sys.version_info < (3, 11):
        print("❌ Python 3.11+ required")
        return False
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor}")
    return True

def check_dependencies():
    print("\nChecking dependencies...")
    try:
        import fastapi
        print("✅ FastAPI installed")
        import sqlalchemy
        print("✅ SQLAlchemy installed")
        import pymysql
        print("✅ PyMySQL installed")
        import jose
        print("✅ python-jose installed")
        import passlib
        print("✅ passlib installed")
        return True
    except ImportError as e:
        print(f"❌ Missing dependency: {e}")
        return False

def check_env_file():
    print("\nChecking .env file...")
    try:
        from config import settings
        print("✅ .env file found")
        if "change-this" in settings.SECRET_KEY.lower():
            print("⚠️  Warning: Please change SECRET_KEY in .env")
        print(f"✅ Database URL configured: {settings.DATABASE_URL[:30]}...")
        return True
    except Exception as e:
        print(f"❌ Error loading .env: {e}")
        return False

def check_database_connection():
    print("\nChecking database connection...")
    try:
        from database import engine
        from sqlalchemy import text
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("✅ Database connection successful")
        return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        print("   Make sure MySQL is running and credentials are correct")
        return False

def check_tables():
    print("\nChecking database tables...")
    try:
        from database import engine
        from models import User, Event, SwapRequest
        import sqlalchemy
        
        inspector = sqlalchemy.inspect(engine)
        tables = inspector.get_table_names()
        
        required_tables = ['users', 'events', 'swap_requests']
        for table in required_tables:
            if table in tables:
                print(f"✅ Table '{table}' exists")
            else:
                print(f"⚠️  Table '{table}' not found - run init_db.py")
        return True
    except Exception as e:
        print(f"❌ Error checking tables: {e}")
        return False

def main():
    print("=" * 50)
    print("SlotSwapper Backend Setup Verification")
    print("=" * 50)
    
    checks = [
        check_python_version(),
        check_dependencies(),
        check_env_file(),
        check_database_connection(),
        check_tables()
    ]
    
    print("\n" + "=" * 50)
    if all(checks):
        print("✅ All checks passed! Ready to run the server.")
        print("Run: python main.py")
    else:
        print("❌ Some checks failed. Please fix the issues above.")
    print("=" * 50)

if __name__ == "__main__":
    main()

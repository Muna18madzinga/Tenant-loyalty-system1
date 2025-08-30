try:
    import uvicorn
    from fastapi import FastAPI
    import sqlalchemy
    print("✅ All required imports succeeded!")
    print(f"uvicorn version: {uvicorn.__version__}")
    print(f"fastapi version: {FastAPI.__version__}")
    print(f"sqlalchemy version: {sqlalchemy.__version__}")
except ImportError as e:
    print(f"❌ Import error: {e}")
    print("Please install the required packages using:")
    print("pip install fastapi uvicorn sqlalchemy python-jose[cryptography] passlib[bcrypt] python-multipart python-dotenv")

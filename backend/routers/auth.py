from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from passlib.context import CryptContext
import mysql.connector

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Passlib configuration
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="root", 
        database="audit_ledger_db"
    )

class LoginRequest(BaseModel):
    username: str
    password: str

# NEW: Registration Request Schema
class RegisterRequest(BaseModel):
    username: str
    password: str
    role: str = "staff"

@router.post("/register")
def register(req: RegisterRequest):
    db = get_db()
    cursor = db.cursor()
    
    try:
        # 1. Check if username already exists
        check_query = "SELECT id FROM users WHERE username = %s"
        cursor.execute(check_query, (req.username.strip(),))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="Username already registered")

        # 2. Hash the password
        hashed_password = pwd_context.hash(req.password.strip())

        # 3. Insert into database
        insert_query = "INSERT INTO users (username, password_hash, role) VALUES (%s, %s, %s)"
        cursor.execute(insert_query, (req.username.strip(), hashed_password, req.role))
        db.commit()

        return {"message": "User created successfully", "username": req.username}

    except mysql.connector.Error as err:
        print(f"Database Error: {err}")
        raise HTTPException(status_code=500, detail="Database integrity error.")
    finally:
        cursor.close()
        db.close()

@router.post("/login")
def login(req: LoginRequest):
    db = get_db()
    cursor = db.cursor(dictionary=True)
    
    try:
        # 1. Fetch user
        query = "SELECT id, username, password_hash, role FROM users WHERE TRIM(username) = %s"
        cursor.execute(query, (req.username.strip(),))
        user = cursor.fetchone()

        # --- DEBUG UTILITY ---
        # Provides a fresh hash in logs to help repair the DB manually if needed
        fresh_hash = pwd_context.hash("admin123")
        print(f"\n--- [LOGIN ATTEMPT: {req.username}] ---")
        print(f"Fresh 'admin123' Hash for DB repair: {fresh_hash}")

        if not user:
            print("Status: User not found in database.")
            raise HTTPException(status_code=401, detail="Invalid username or password")

        # 2. Verify the password
        try:
            clean_password = req.password.strip()
            db_hash = user['password_hash'].strip()
            is_valid = pwd_context.verify(clean_password, db_hash)
            
            print(f"Bcrypt Verification: {'SUCCESS' if is_valid else 'FAILED'}")

        except Exception as e:
            print(f"Bcrypt Error: {e}")
            raise HTTPException(status_code=500, detail="Hash verification error.")
        
        if not is_valid:
            raise HTTPException(status_code=401, detail="Invalid username or password")

        # 3. Success Response
        return {
            "id": user['id'],
            "username": user['username'],
            "role": user['role'],
            "status": "authenticated"
        }

    except mysql.connector.Error as err:
        print(f"Database Error: {err}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    
    finally:
        cursor.close()
        db.close()
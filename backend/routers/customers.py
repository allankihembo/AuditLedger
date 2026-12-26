from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from database import get_db_connection

router = APIRouter()

# --- SCHEMAS ---
class CustomerCreate(BaseModel):
    full_name: str
    phone_number: Optional[str] = None

# --- ENDPOINTS ---

@router.post("/add-customer")
def add_customer(customer: CustomerCreate):
    """Adds a new customer. Prevents duplicates based on phone number."""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Prevent Duplicates (If phone number is provided)
        if customer.phone_number:
            cursor.execute("SELECT id FROM customers WHERE phone_number = %s", (customer.phone_number,))
            if cursor.fetchone():
                raise HTTPException(status_code=400, detail="A customer with this phone number already exists.")

        # 2. Insert New Customer
        # Explicitly set current_debt to 0.0 to ensure math operations don't fail
        sql = "INSERT INTO customers (full_name, phone_number, current_debt) VALUES (%s, %s, 0.0)"
        cursor.execute(sql, (customer.full_name, customer.phone_number))
        
        new_id = cursor.lastrowid
        conn.commit()
        
        return {
            "status": "Success", 
            "customer_id": new_id, 
            "full_name": customer.full_name,
            "message": "Customer profile initialized."
        }
    except Exception as e:
        conn.rollback()
        if isinstance(e, HTTPException): raise e
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@router.get("/search-customers")
def search_customers(query: str):
    """
    Real-time search for the Credit Sale bar. 
    Searches by name or phone and returns debt status.
    """
    if len(query) < 2: return [] # Don't search for single characters to save resources

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Search by name or phone number
        sql = """
            SELECT id, full_name, phone_number, current_debt 
            FROM customers 
            WHERE full_name LIKE %s OR phone_number LIKE %s 
            LIMIT 10
        """
        search_term = f"%{query}%"
        cursor.execute(sql, (search_term, search_term))
        return cursor.fetchall()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@router.get("/customer-ledger/{customer_id}")
def get_customer_details(customer_id: int):
    """View a specific customer's profile, debt status, and contact info."""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM customers WHERE id = %s", (customer_id,))
        customer = cursor.fetchone()
        if not customer:
            raise HTTPException(status_code=404, detail="Customer record not found.")
        return customer
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()
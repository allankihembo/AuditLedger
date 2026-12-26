from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database import get_db_connection
import mysql.connector
from typing import Optional

router = APIRouter()

# --- SCHEMAS ---

class ShiftCreate(BaseModel):
    user_id: int
    opening_cash: float

class ShiftClose(BaseModel):
    shift_id: int
    closing_cash: float  # Matches your DB column

# --- ENDPOINTS ---

@router.post("/open")
def open_shift(data: ShiftCreate):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT id FROM shifts WHERE user_id = %s AND status = 'open'", 
            (data.user_id,)
        )
        existing = cursor.fetchone()
        
        if existing:
            return {"id": existing['id'], "user_id": data.user_id, "status": "already_open"}

        query = """
            INSERT INTO shifts (user_id, opening_cash, expected_cash, status) 
            VALUES (%s, %s, %s, 'open')
        """
        cursor.execute(query, (data.user_id, data.opening_cash, data.opening_cash))
        conn.commit()
        
        shift_id = cursor.lastrowid
        return {"id": shift_id, "user_id": data.user_id, "status": "new_open"}

    except mysql.connector.Error as err:
        raise HTTPException(status_code=500, detail=str(err))
    finally:
        cursor.close()
        conn.close()

@router.get("/active/{user_id}")
def get_active_shift(user_id: int):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            "SELECT * FROM shifts WHERE user_id = %s AND status = 'open'", 
            (user_id,)
        )
        shift = cursor.fetchone()
        return shift if shift else {"id": None}
    finally:
        cursor.close()
        conn.close()

@router.post("/close")
def close_shift(data: ShiftClose):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Calculate how much cash SHOULD be in the drawer
        cursor.execute("""
            SELECT SUM(total_amount) as total_cash_sales 
            FROM sales_log 
            WHERE shift_id = %s AND status = 'completed'
        """, (data.shift_id,))
        
        result = cursor.fetchone()
        cash_sales = float(result['total_cash_sales'] or 0)

        # 2. Get the original opening float
        cursor.execute("SELECT opening_cash FROM shifts WHERE id = %s", (data.shift_id,))
        shift_info = cursor.fetchone()
        if not shift_info:
            raise HTTPException(status_code=404, detail="Shift not found")
        
        opening_float = float(shift_info['opening_cash'])
        expected_total = opening_float + cash_sales

        # 3. Update using closing_cash and end_time to match your DB
        query = """
            UPDATE shifts 
            SET closing_cash = %s, 
                expected_cash = %s, 
                status = 'closed', 
                end_time = CURRENT_TIMESTAMP 
            WHERE id = %s
        """
        cursor.execute(query, (data.closing_cash, expected_total, data.shift_id))
        conn.commit()

        return {
            "status": "closed",
            "expected": expected_total,
            "actual": data.closing_cash,
            "difference": data.closing_cash - expected_total
        }

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()
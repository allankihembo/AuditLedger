from fastapi import APIRouter, HTTPException
from database import get_db_connection
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from decimal import Decimal

router = APIRouter()

# --- SCHEMAS ---

class PaymentIn(BaseModel):
    customer_id: int
    amount: float
    payment_method: str
    note: Optional[str] = None

# --- ENDPOINTS ---

@router.get("/ledger-dashboard")
def get_ledger_dashboard():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("""
            SELECT SUM(current_debt) as total_debt, COUNT(id) as debtor_count 
            FROM customers WHERE current_debt > 0
        """)
        summary_data = cursor.fetchone()

        cursor.execute("""
            SELECT 
                c.id, c.full_name, c.phone_number, c.current_debt,
                DATEDIFF(CURDATE(), (SELECT MIN(sale_date) FROM sales_log WHERE customer_id = c.id)) as debt_age_days,
                DATEDIFF(CURDATE(), (SELECT MAX(payment_date) FROM debt_payments WHERE customer_id = c.id)) as days_since_payment
            FROM customers c
            WHERE c.current_debt > 0 
            ORDER BY debt_age_days DESC
        """)
        debtors = cursor.fetchall()

        return {
            "summary": {
                "total_outstanding": float(summary_data['total_debt'] or 0),
                "active_debtors": summary_data['debtor_count'] or 0
            },
            "debtors": debtors
        }
    finally:
        cursor.close()
        conn.close()

@router.post("/process-payment")
def process_payment(payment: PaymentIn):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # Update main customer balance
        cursor.execute("UPDATE customers SET current_debt = current_debt - %s WHERE id = %s", 
                       (payment.amount, payment.customer_id))

        # Log the general payment
        cursor.execute("""
            INSERT INTO debt_payments (customer_id, amount_paid, payment_method, note) 
            VALUES (%s, %s, %s, %s)
        """, (payment.customer_id, payment.amount, payment.payment_method, payment.note))

        conn.commit()
        return {"status": "success", "message": "Payment processed and balance updated"}

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@router.get("/customer-statement/{customer_id}")
def get_customer_statement(customer_id: int):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # 1. Get Total Payments (Ensure it defaults to 0.00, not None)
        cursor.execute("SELECT SUM(amount_paid) as total_paid FROM debt_payments WHERE customer_id = %s", (customer_id,))
        res = cursor.fetchone()
        total_paid = Decimal(str(res['total_paid'] or 0))

        # 2. Get All Purchases (Oldest First for FIFO)
        cursor.execute("SELECT * FROM sales_log WHERE customer_id = %s ORDER BY sale_date ASC", (customer_id,))
        purchases = cursor.fetchall()

        processed_purchases = []
        cumulative_debt = Decimal("0.00")

        for inv in purchases:
            inv_raw_amount = inv.get('total_amount') or 0
            inv_amount = Decimal(str(inv_raw_amount))
            
            # FIFO Logic for amount_bf and status
            amount_bf = max(Decimal("0.00"), total_paid - cumulative_debt)
            effective_bf = min(amount_bf, inv_amount)
            
            cumulative_debt += inv_amount
            status = "Cleared" if total_paid >= cumulative_debt else "Pending"

            # Cast all currency fields to float for JS compatibility
            processed_purchases.append({
                **inv,
                "status": status,
                "amount_bf": float(effective_bf),
                "total_amount": float(inv_raw_amount),
                "unit_price": float(inv.get('unit_price') or 0)
            })

        # 3. Get Payment History
        cursor.execute("SELECT * FROM debt_payments WHERE customer_id = %s ORDER BY payment_date DESC", (customer_id,))
        payments = cursor.fetchall()
        
        for p in payments:
            p['amount_paid'] = float(p.get('amount_paid') or 0)

        processed_purchases.reverse()

        return {
            "payment_history": payments, 
            "purchase_history": processed_purchases
        }
    finally:
        cursor.close()
        conn.close()
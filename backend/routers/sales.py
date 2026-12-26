import random
import json
from decimal import Decimal
from datetime import datetime
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from database import get_db_connection

router = APIRouter()

# --- SCHEMAS ---
class SaleItem(BaseModel):
    product_id: int
    quantity: int

class MultiSaleRequest(BaseModel):
    items: List[SaleItem]
    payment_type: str  # 'cash' or 'credit'
    customer_id: Optional[int] = None
    amount_paid: float = 0.0 
    shift_id: int # Changed to mandatory for the Audit Trail
    user_id: int  # Changed to mandatory

# --- ENDPOINTS ---

@router.post("/record-transaction")
def record_transaction(sale: MultiSaleRequest):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    if sale.payment_type == 'credit' and not sale.customer_id:
        raise HTTPException(status_code=400, detail="Customer ID is required for credit transactions.")

    try:
        grand_total = Decimal('0.0')
        receipt_no = str(random.randint(10000, 99999))
        current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        # 1. First Pass: Validate all products and stock
        for item in sale.items:
            cursor.execute(
                "SELECT name, stock_quantity, selling_price FROM products WHERE id = %s", 
                (item.product_id,)
            )
            product = cursor.fetchone()
            
            if not product:
                raise HTTPException(status_code=404, detail=f"Product ID {item.product_id} not found.")
            
            if product['stock_quantity'] < item.quantity:
                raise HTTPException(status_code=400, detail=f"Insufficient stock for {product['name']}.")

            unit_price = Decimal(str(product['selling_price']))
            item_total = unit_price * item.quantity
            grand_total += item_total

            # 2. Update Inventory
            cursor.execute(
                "UPDATE products SET stock_quantity = stock_quantity - %s WHERE id = %s", 
                (item.quantity, item.product_id)
            )

            # 3. Log the Sale
            # Note: We include payment_type so the Shift Audit can filter out credit sales
            sql_log = """INSERT INTO sales_log 
                         (product_id, customer_id, shift_id, user_id, quantity_sold, 
                          unit_price, total_amount, status, receipt_no, payment_method) 
                         VALUES (%s, %s, %s, %s, %s, %s, %s, 'completed', %s, %s)"""
            
            cursor.execute(sql_log, (
                item.product_id, 
                sale.customer_id, 
                sale.shift_id, 
                sale.user_id, 
                item.quantity, 
                unit_price, 
                item_total, 
                receipt_no,
                sale.payment_type
            ))

        # 4. Handle Ledger/Debt
        paid_decimal = Decimal(str(sale.amount_paid))
        balance_to_owe = grand_total - paid_decimal

        if sale.payment_type == 'credit':
            cursor.execute(
                "UPDATE customers SET current_debt = current_debt + %s WHERE id = %s",
                (balance_to_owe, sale.customer_id)
            )

        conn.commit()
        
        return {
            "status": "Success",
            "receipt_no": receipt_no,
            "date": current_time,
            "grand_total": float(grand_total),
            "amount_paid": float(paid_decimal),
            "balance": float(balance_to_owe),
            "payment_type": sale.payment_type,
            "message": "Transaction Finalized"
        }
        
    except Exception as e:
        conn.rollback() 
        if isinstance(e, HTTPException): raise e
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@router.get("/sales-history")
def get_sales_history():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        query = """
            SELECT 
                sl.id, sl.sale_date, sl.receipt_no, sl.quantity_sold as quantity,
                sl.total_amount as total_price, sl.unit_price, sl.shift_id,
                sl.payment_method,
                p.name as product_name, p.attributes
            FROM sales_log sl 
            LEFT JOIN products p ON sl.product_id = p.id 
            ORDER BY sl.sale_date DESC
        """
        cursor.execute(query)
        history = cursor.fetchall()

        for row in history:
            if row['total_price']: row['total_price'] = float(row['total_price'])
            if row['unit_price']: row['unit_price'] = float(row['unit_price'])
            # Standardizing attributes
            if not row['attributes']:
                row['attributes'] = {"brand": "N/A", "model": "N/A"}
            elif isinstance(row['attributes'], str):
                try:
                    row['attributes'] = json.loads(row['attributes'])
                except:
                    row['attributes'] = {"brand": "N/A", "model": "N/A"}
                
        return history
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()
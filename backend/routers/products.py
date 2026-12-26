from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from database import get_db_connection
import json

router = APIRouter()

# --- SCHEMAS ---

class ProductSchema(BaseModel):
    barcode: str
    name: str
    category: str
    cost_price: float
    selling_price: float
    stock_quantity: int
    attributes: dict

class RestockSchema(BaseModel):
    product_id: int
    quantity: int

# --- ROUTES ---

@router.post("/add-product")
def add_product(item: ProductSchema):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        attr_json = json.dumps(item.attributes)
        # MySQL uses 0 for FALSE. Setting is_archived to 0 by default.
        sql = """INSERT INTO products 
                 (barcode, name, category, cost_price, selling_price, stock_quantity, attributes, is_archived) 
                 VALUES (%s, %s, %s, %s, %s, %s, %s, 0)"""
        cursor.execute(sql, (item.barcode, item.name, item.category, 
                            item.cost_price, item.selling_price, 
                            item.stock_quantity, attr_json))
        conn.commit()
        return {"message": f"Successfully added {item.name}"}
    except Exception as e:
        conn.rollback() 
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@router.get("/inventory")
def get_inventory(status: str = Query("active", enum=["active", "archived", "all"])):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        # MySQL handles Booleans as TINYINT(1). We use 0/1 for maximum compatibility.
        if status == "active":
            sql = "SELECT * FROM products WHERE is_archived = 0"
        elif status == "archived":
            sql = "SELECT * FROM products WHERE is_archived = 1"
        else:
            sql = "SELECT * FROM products"
            
        cursor.execute(sql)
        rows = cursor.fetchall()
        
        for row in rows:
            # Safely handle JSON parsing for the 'attributes' column
            if row.get('attributes'):
                if isinstance(row['attributes'], str):
                    try:
                        row['attributes'] = json.loads(row['attributes'])
                    except (json.JSONDecodeError, TypeError):
                        row['attributes'] = {} 
            else:
                row['attributes'] = {}
        return rows
    except Exception as e:
        print(f"Database Error: {e}") # Log error for debugging
        raise HTTPException(status_code=500, detail="Internal Server Error")
    finally:
        cursor.close()
        conn.close()

@router.post("/restock-product")
def restock_product(update: RestockSchema):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        sql = "UPDATE products SET stock_quantity = stock_quantity + %s WHERE id = %s"
        cursor.execute(sql, (update.quantity, update.product_id))
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product ID not found")
            
        conn.commit()
        return {"message": f"Inventory updated by {update.quantity} units"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@router.put("/toggle-archive/{product_id}")
def toggle_archive(product_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        # Flip the current value (0 becomes 1, 1 becomes 0)
        sql = "UPDATE products SET is_archived = NOT is_archived WHERE id = %s"
        cursor.execute(sql, (product_id,))
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")
            
        conn.commit()
        return {"message": "Product status updated successfully"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        cursor.close()
        conn.close()

@router.delete("/delete-product/{product_id}")
def delete_product(product_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        sql = "DELETE FROM products WHERE id = %s"
        cursor.execute(sql, (product_id,))
        
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Product not found")
            
        conn.commit()
        return {"message": "Product permanently deleted"}
    except Exception as e:
        conn.rollback()
        # Custom message for Foreign Key violations (if product is in sales history)
        raise HTTPException(
            status_code=400, 
            detail="Cannot delete product with existing sales history. Please archive it instead."
        )
    finally:
        cursor.close()
        conn.close()
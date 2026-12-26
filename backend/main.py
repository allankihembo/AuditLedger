from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# 1. UPDATED: Added 'auth' to the group import
from routers import products, sales, customers, ledger, shifts, auth 

app = FastAPI(title="Genuine Mechanic POS Engine")

# 1. CORS MIDDLEWARE 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. MODULE REGISTRATION
# Note: We don't add a prefix to auth here because the prefix is already 
# defined as "/auth" inside your auth.py router definition.
app.include_router(auth.router) 
app.include_router(products.router, prefix="/products", tags=["Inventory"])
app.include_router(sales.router, prefix="/sales", tags=["Sales"])
app.include_router(customers.router, prefix="/customers", tags=["Customers"])
app.include_router(ledger.router, prefix="/ledger", tags=["Ledger"])
app.include_router(shifts.router, prefix="/shifts", tags=["Shifts"])

@app.get("/")
def root():
    return {
        "status": "Online",
        "system": "Genuine Mechanic POS",
        "engine": "AuditLedger Multi-Module",
        "version": "1.0.0-Secure"
    }
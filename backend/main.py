from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import re

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

shopping_list = []

CATEGORIES = {
    "milk": "dairy",
    "apple": "produce",
    "mango": "produce",
    "banana": "produce",
    "bread": "bakery",
    "chips": "snacks",
    "water": "beverages"
}

class Command(BaseModel):
    text: str

@app.get("/")
def home():
    return {"message": "Backend is running"}

@app.post("/process")
def process_command(command: Command):
    text = command.text.lower()

    # Extract quantity
    quantity_match = re.search(r"\d+", text)
    quantity = int(quantity_match.group()) if quantity_match else 1

    # Remove numbers and keywords
    cleaned_text = re.sub(r"\d+", "", text)
    cleaned_text = cleaned_text.replace("add", "").replace("buy", "").replace("remove", "").strip()

    item_name = cleaned_text

    if "add" in text or "buy" in text:
        # Check if item already exists
        for item in shopping_list:
            if item["name"] == item_name:
                item["quantity"] += quantity
                return {
                    "message": f"Updated {item_name} quantity",
                    "list": shopping_list
                }

        # If not found, add new item
        category = CATEGORIES.get(item_name, "others")
        shopping_list.append({
            "name": item_name,
            "quantity": quantity,
            "category": category
        })

        return {
            "message": f"{item_name} added",
            "list": shopping_list
        }

    if "remove" in text:
        for item in shopping_list:
            if item["name"] == item_name:
                shopping_list.remove(item)
                return {
                    "message": f"{item_name} removed",
                    "list": shopping_list
                }

        return {
            "message": f"{item_name} not found",
            "list": shopping_list
        }

    return {
        "message": "Command not recognized",
        "list": shopping_list
    }
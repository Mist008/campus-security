# Sample entities with linked identifiers
entities = {
    "S12345": {
        "name": "John Doe",
        "type": "student",
        "email": "john@campus.edu",
        "card_id": "CRD789",
        "device_hash": "AB:CD:EF:12:34:56",
        "last_seen": "2023-10-01 08:30"
    },
    "ST67890": {
        "name": "Dr. Smith",
        "type": "staff",
        "email": "smith@campus.edu",
        "card_id": "CRD456",
        "device_hash": "FE:DC:BA:98:76:54",
        "last_seen": "2023-10-01 14:15"
    }
}

# Sample timeline activities
# Rename activities to initial_activities
initial_activities = {
    "S12345": [
        {"time": "08:00", "location": "Main Entrance", "type": "Card Swipe"},
        {"time": "08:30", "location": "Library", "type": "Wi-Fi"},
        {"time": "10:00", "location": "Cafeteria", "type": "Card Swipe"},
        {"time": "12:00", "location": "Lecture Hall", "type": "Wi-Fi"},
        {"time": "15:00", "location": "Library", "type": "Checkout"}
    ],
    "ST67890": [
        {"time": "09:00", "location": "Staff Parking", "type": "Card Swipe"},
        {"time": "09:30", "location": "Research Lab", "type": "Wi-Fi"},
        {"time": "12:30", "location": "Cafeteria", "type": "Card Swipe"},
        {"time": "14:00", "location": "Admin Building", "type": "Card Swipe"}
    ]
}

# Keep the rest of the data (entities, behavioral_patterns) the same
# Behavioral patterns (simplified)
behavioral_patterns = {
    "S12345": {
        "monday": ["08:00-10:00: Library", "12:00-14:00: Cafeteria", "15:00-17:00: Library"],
        "tuesday": ["09:00-11:00: Lecture Hall", "13:00-15:00: Gym"]
    }
}
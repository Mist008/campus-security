from flask import Flask, render_template, request, jsonify
import datetime
import random

app = Flask(__name__)

# Sample entities with detailed schedules
entities = {
    "S12345": {
        "name": "John Doe",
        "type": "student",
        "email": "john@campus.edu",
        "card_id": "CRD789",
        "device_hash": "AB:CD:EF:12:34:56",
        "schedule": {
            "allowed_hours": {"start": "08:00", "end": "18:00"},
            "restricted_areas": ["Research Lab", "Staff Parking", "Admin Building"],
            "class_hours": {"start": "09:00", "end": "17:00"},
            "usual_locations": ["Library", "Cafeteria", "Lecture Hall", "Student Center"]
        }
    },
    "ST67890": {
        "name": "Dr. Smith",
        "type": "staff",
        "email": "smith@campus.edu",
        "card_id": "CRD456",
        "device_hash": "FE:DC:BA:98:76:54",
        "schedule": {
            "allowed_hours": {"start": "07:00", "end": "20:00"},
            "restricted_areas": ["Student Center", "Gym"],
            "class_hours": {"start": "09:00", "end": "17:00"},
            "usual_locations": ["Research Lab", "Admin Building", "Cafeteria", "Lecture Hall"]
        }
    }
}

# Database structure to store activities, alerts, and video footages
database = {
    "activities": {
        "S12345": [],
        "ST67890": []
    },
    "alerts": {
        "S12345": [],
        "ST67890": []
    },
    "video_footages": {
        "S12345": [],
        "ST67890": []
    }
}

# Location transition probabilities for predictions
location_transitions = {
    "Main Entrance": {"Library": 0.4, "Cafeteria": 0.3, "Lecture Hall": 0.3},
    "Library": {"Cafeteria": 0.4, "Lecture Hall": 0.4, "Student Center": 0.2},
    "Cafeteria": {"Library": 0.3, "Lecture Hall": 0.4, "Gym": 0.3},
    "Lecture Hall": {"Library": 0.5, "Cafeteria": 0.3, "Student Center": 0.2},
    "Gym": {"Cafeteria": 0.6, "Student Center": 0.4},
    "Staff Parking": {"Research Lab": 0.6, "Admin Building": 0.4},
    "Research Lab": {"Cafeteria": 0.5, "Admin Building": 0.5},
    "Admin Building": {"Cafeteria": 0.7, "Staff Parking": 0.3}
}

@app.route('/')
def dashboard():
    """Render the main dashboard page"""
    return render_template('dashboard.html', entities=entities)

@app.route('/add_activity', methods=['POST'])
def add_activity():
    """Add a new activity for an entity"""
    data = request.json
    entity_id = data['entity_id']
    location = data['location']
    activity_type = data['activity_type']
    activity_time = data['activity_time']
    
    # Parse the custom time
    hour, minute = map(int, activity_time.split(':'))
    
    # Create datetime with today's date and the selected time
    now = datetime.datetime.now()
    activity_datetime = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
    timestamp = activity_time
    
    # Create activity record
    activity = {
        "id": len(database["activities"][entity_id]) + 1,
        "time": timestamp,
        "datetime": activity_datetime,
        "location": location,
        "type": activity_type
    }
    
    # Add activity to database
    database["activities"][entity_id].append(activity)
    
    # Keep only last 10 activities
    if len(database["activities"][entity_id]) > 10:
        database["activities"][entity_id] = database["activities"][entity_id][-10:]
    
    # Generate video footage for this activity
    footage = generate_video_footage(entity_id, location, activity_datetime)
    
    # Generate alerts based on various conditions
    alerts = generate_alerts(entity_id, location, activity_datetime)
    
    # Add alerts to database only if they don't already exist
    for alert in alerts:
        # Check if alert already exists
        alert_exists = False
        for existing_alert in database["alerts"][entity_id]:
            if (existing_alert["type"] == alert["type"] and 
                existing_alert["message"] == alert["message"]):
                alert_exists = True
                break
        
        if not alert_exists:
            alert["id"] = len(database["alerts"][entity_id]) + 1
            database["alerts"][entity_id].append(alert)
    
    # Generate prediction for next activity
    prediction = generate_prediction(entity_id, location)
    
    return jsonify({
        "status": "success",
        "activity": activity,
        "footage": footage,
        "alerts": alerts,
        "prediction": prediction
    })

def generate_video_footage(entity_id, location, activity_datetime):
    """Generate simulated video footage data"""
    # Create a video footage record
    footage = {
        "id": len(database["video_footages"][entity_id]) + 1,
        "timestamp": activity_datetime.strftime("%Y-%m-%d %H:%M:%S"),
        "location": location,
        "duration": random.randint(10, 60),  # Random duration in seconds
        "camera_id": f"CAM{random.randint(1, 10):03d}",
        "thumbnail": f"https://picsum.photos/seed/{entity_id}{activity_datetime.strftime('%Y%m%d%H%M%S')}/320/180.jpg",
        "video_url": f"https://example.com/video/{entity_id}_{activity_datetime.strftime('%Y%m%d%H%M%S')}.mp4"
    }
    
    # Add footage to database
    database["video_footages"][entity_id].append(footage)
    
    # Keep only last 10 footages
    if len(database["video_footages"][entity_id]) > 10:
        database["video_footages"][entity_id] = database["video_footages"][entity_id][-10:]
    
    return footage

def generate_prediction(entity_id, current_location):
    """Generate prediction for next activity based on current location"""
    if current_location in location_transitions:
        next_locations = location_transitions[current_location]
        rand_val = random.random()
        cumulative_prob = 0
        next_location = None
        
        for location, prob in next_locations.items():
            cumulative_prob += prob
            if rand_val <= cumulative_prob:
                next_location = location
                break
        
        if next_location:
            next_time_minutes = random.randint(30, 90)
            return {
                "location": next_location,
                "time_estimate": f"In {next_time_minutes} minutes",
                "reason": f"Based on movement pattern from {current_location}"
            }
    
    return None

def generate_alerts(entity_id, location, activity_datetime):
    """Generate alerts based on various conditions"""
    alerts = []
    entity = entities[entity_id]
    schedule = entity["schedule"]
    hour = activity_datetime.hour
    
    # 1. Suspicious Location Alert
    if location in schedule["restricted_areas"]:
        start_hour = int(schedule["allowed_hours"]["start"].split(':')[0])
        end_hour = int(schedule["allowed_hours"]["end"].split(':')[0])
        
        if hour < start_hour or hour >= end_hour:
            alerts.append({
                "type": "suspicious_location",
                "message": f"⚠️ ALERT: {entity['name']} in restricted area '{location}' after hours",
                "severity": "high",
                "timestamp": activity_datetime.strftime("%Y-%m-%d %H:%M:%S"),
                "suggestion": "Security team should investigate immediately"
            })
    
    # 2. Schedule Deviation Alert
    if entity["type"] == "student" and location == "Gym":
        start_hour = int(schedule["class_hours"]["start"].split(':')[0])
        end_hour = int(schedule["class_hours"]["end"].split(':')[0])
        
        if start_hour <= hour < end_hour:
            alerts.append({
                "type": "schedule_deviation",
                "message": f"⚠️ ALERT: {entity['name']} at Gym during class hours",
                "severity": "medium",
                "timestamp": activity_datetime.strftime("%Y-%m-%d %H:%M:%S"),
                "suggestion": "Verify if student has permission to skip classes"
            })
    
    # 3. Unusual Activity Alert (staff in student areas during class)
    if entity["type"] == "staff" and location in ["Student Center", "Gym"]:
        start_hour = int(schedule["class_hours"]["start"].split(':')[0])
        end_hour = int(schedule["class_hours"]["end"].split(':')[0])
        
        if start_hour <= hour < end_hour:
            alerts.append({
                "type": "unusual_activity",
                "message": f"⚠️ ALERT: {entity['name']} in student area during work hours",
                "severity": "medium",
                "timestamp": activity_datetime.strftime("%Y-%m-%d %H:%M:%S"),
                "suggestion": "Check if this is part of official duties"
            })
    
    return alerts

@app.route('/get_entity_data/<entity_id>')
def get_entity_data(entity_id):
    """Get all data for a specific entity including activities, alerts, and footages"""
    entity = entities.get(entity_id, {})
    activities = database["activities"].get(entity_id, [])
    footages = database["video_footages"].get(entity_id, [])
    
    # Create display timeline
    display_timeline = []
    for activity in activities:
        display_timeline.append({
            "time": activity["time"],
            "location": activity["location"],
            "type": activity["type"]
        })
    
    # Get alerts from database
    alerts = database["alerts"].get(entity_id, [])
    
    # Check for inactivity alert
    now = datetime.datetime.now()
    if activities:
        last_activity_datetime = activities[-1]["datetime"]
        if (now - last_activity_datetime) > datetime.timedelta(hours=12):
            inactivity_alert = {
                "type": "inactivity",
                "message": f"⚠️ ALERT: {entity['name']} not detected in last 12 hours",
                "severity": "high",
                "timestamp": now.strftime("%Y-%m-%d %H:%M:%S"),
                "suggestion": "Attempt to contact entity immediately"
            }
            
            # Check if this alert already exists
            alert_exists = False
            for alert in alerts:
                if alert["type"] == "inactivity":
                    alert_exists = True
                    break
            
            if not alert_exists:
                alerts.append(inactivity_alert)
                database["alerts"][entity_id].append(inactivity_alert)
        else:
            # Remove any existing inactivity alert if entity has been active recently
            alerts = [alert for alert in alerts if alert["type"] != "inactivity"]
            database["alerts"][entity_id] = alerts
    else:
        # No Activity Alert
        no_activity_alert = {
            "type": "no_activity",
            "message": f"⚠️ ALERT: No activities detected for {entity['name']}",
            "severity": "medium",
            "timestamp": now.strftime("%Y-%m-%d %H:%M:%S"),
            "suggestion": "Verify if entity is expected on campus today"
        }
        
        # Check if this alert already exists
        alert_exists = False
        for alert in alerts:
            if alert["type"] == "no_activity":
                alert_exists = True
                break
        
        if not alert_exists:
            alerts.append(no_activity_alert)
            database["alerts"][entity_id].append(no_activity_alert)
    
    # Generate prediction
    prediction = None
    if activities:
        last_location = activities[-1]["location"]
        prediction = generate_prediction(entity_id, last_location)
    
    return jsonify({
        "entity": entity,
        "timeline": display_timeline,
        "footages": footages,
        "alerts": alerts,
        "prediction": prediction
    })

@app.route('/get_alerts/<entity_id>')
def get_alerts(entity_id):
    """Get all alerts for an entity"""
    alerts = database["alerts"].get(entity_id, [])
    return jsonify({"alerts": alerts})

if __name__ == '__main__':
    app.run(debug=True)
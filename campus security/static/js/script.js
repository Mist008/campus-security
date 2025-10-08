document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const entitySelect = document.getElementById('entity-select');
    const locationSelect = document.getElementById('location-select');
    const activityTypeSelect = document.getElementById('activity-type');
    const activityTimeInput = document.getElementById('activity-time');
    const addActivityBtn = document.getElementById('add-activity-btn');
    
    const profilePanel = document.getElementById('entity-profile');
    const timelinePanel = document.getElementById('timeline-panel');
    const predictionPanel = document.getElementById('prediction-panel');
    const alertPanel = document.getElementById('alert-panel');
    const footagePanel = document.getElementById('footage-panel');
    const alertContent = document.getElementById('alert-content');
    const footageContent = document.getElementById('footage-content');
    
    const alertNotification = document.getElementById('alert-notification');
    const notificationMessage = document.getElementById('notification-message');
    const notificationSuggestion = document.getElementById('notification-suggestion');
    const closeNotification = document.getElementById('close-notification');
    
    let currentEntityId = null;
    let updateInterval = null;
    
    // Initialize with animation
    setTimeout(() => {
        document.querySelectorAll('.panel').forEach((panel, index) => {
            setTimeout(() => {
                panel.style.opacity = '0';
                panel.style.transform = 'translateY(20px)';
                panel.style.transition = 'all 0.5s ease';
                
                setTimeout(() => {
                    panel.style.opacity = '1';
                    panel.style.transform = 'translateY(0)';
                }, 50);
            }, index * 100);
        });
    }, 100);
    
    // Close notification
    closeNotification.addEventListener('click', function() {
        alertNotification.classList.add('hidden');
    });
    
    // Entity selection change with animation
    entitySelect.addEventListener('change', function() {
        const entityId = this.value;
        currentEntityId = entityId;
        
        // Hide panels with animation
        const panels = [profilePanel, timelinePanel, predictionPanel, alertPanel, footagePanel];
        panels.forEach(panel => {
            if (!panel.classList.contains('hidden')) {
                panel.style.opacity = '0';
                panel.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    panel.classList.add('hidden');
                }, 300);
            }
        });
        
        // Clear update interval
        if (updateInterval) {
            clearInterval(updateInterval);
            updateInterval = null;
        }
        
        if (!entityId) {
            return;
        }
        
        // Fetch entity data after animation
        setTimeout(() => {
            fetchEntityData(entityId);
            
            // Set up periodic updates
            updateInterval = setInterval(() => {
                fetchEntityData(entityId);
            }, 2000);
        }, 350);
    });
    
    // Add activity button with loading state
    addActivityBtn.addEventListener('click', function() {
        const entityId = entitySelect.value;
        const location = locationSelect.value;
        const activityType = activityTypeSelect.value;
        const activityTime = activityTimeInput.value;
        
        if (!entityId) {
            showMessage('Please select an entity', 'error');
            shakeElement(entitySelect);
            return;
        }
        
        if (!activityTime) {
            showMessage('Please select an activity time', 'error');
            shakeElement(activityTimeInput);
            return;
        }
        
        // Add loading state
        const originalContent = addActivityBtn.innerHTML;
        addActivityBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        addActivityBtn.disabled = true;
        
        // Add the activity
        fetch('/add_activity', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                entity_id: entityId,
                location: location,
                activity_type: activityType,
                activity_time: activityTime
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                showMessage('Activity added successfully', 'success');
                
                // Display alerts immediately
                if (data.alerts && data.alerts.length > 0) {
                    displayAlerts(data.alerts);
                    
                    // Show notification for high-severity alerts
                    const highSeverityAlerts = data.alerts.filter(alert => alert.severity === 'high');
                    if (highSeverityAlerts.length > 0) {
                        showAlertNotification(highSeverityAlerts);
                    }
                }
                
                // Update prediction
                displayPrediction(data.prediction);
                
                // Refresh entity data
                fetchEntityData(entityId);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('Error adding activity', 'error');
        })
        .finally(() => {
            // Restore button state
            addActivityBtn.innerHTML = originalContent;
            addActivityBtn.disabled = false;
        });
    });
    
    // Fetch entity data with animation
    function fetchEntityData(entityId) {
        fetch(`/get_entity_data/${entityId}`)
            .then(response => response.json())
            .then(data => {
                console.log('Fetched data:', data);
                
                // Show panels with animation
                const panels = [
                    { panel: profilePanel, display: () => displayEntityProfile(data.entity) },
                    { panel: timelinePanel, display: () => displayTimeline(data.timeline) },
                    { panel: predictionPanel, display: () => displayPrediction(data.prediction) },
                    { panel: alertPanel, display: () => displayAlerts(data.alerts) },
                    { panel: footagePanel, display: () => displayVideoFootages(data.footages) }
                ];
                
                panels.forEach((item, index) => {
                    setTimeout(() => {
                        item.panel.classList.remove('hidden');
                        item.panel.style.opacity = '0';
                        item.panel.style.transform = 'translateY(20px)';
                        
                        setTimeout(() => {
                            item.panel.style.opacity = '1';
                            item.panel.style.transform = 'translateY(0)';
                            item.display();
                        }, 50);
                    }, index * 100);
                });
            })
            .catch(error => console.error('Error:', error));
    }
    
    // Display entity profile with animation
    function displayEntityProfile(entity) {
        const profileContent = document.getElementById('profile-content');
        profileContent.innerHTML = `
            <p><i class="fas fa-user"></i> <strong>Name:</strong> ${entity.name}</p>
            <p><i class="fas fa-tag"></i> <strong>Type:</strong> ${entity.type}</p>
            <p><i class="fas fa-envelope"></i> <strong>Email:</strong> ${entity.email}</p>
            <p><i class="fas fa-credit-card"></i> <strong>Card ID:</strong> ${entity.card_id}</p>
            <p><i class="fas fa-fingerprint"></i> <strong>Device Hash:</strong> ${entity.device_hash}</p>
        `;
        
        // Animate profile items
        profileContent.querySelectorAll('p').forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'translateX(-20px)';
            setTimeout(() => {
                item.style.transition = 'all 0.3s ease';
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, index * 50);
        });
    }
    
    // Display timeline with animation
    function displayTimeline(timeline) {
        const tbody = document.querySelector('#timeline-table tbody');
        tbody.innerHTML = '';
        
        if (timeline.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #9ca3af;">No activities recorded</td></tr>';
            return;
        }
        
        timeline.forEach((activity, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><i class="fas fa-clock"></i> ${activity.time}</td>
                <td><i class="fas fa-map-marker-alt"></i> ${activity.location}</td>
                <td><i class="fas fa-tag"></i> ${activity.type}</td>
            `;
            row.style.opacity = '0';
            row.style.transform = 'translateX(-20px)';
            tbody.appendChild(row);
            
            setTimeout(() => {
                row.style.transition = 'all 0.3s ease';
                row.style.opacity = '1';
                row.style.transform = 'translateX(0)';
            }, index * 50);
        });
    }
    
    // Display prediction with animation
    function displayPrediction(prediction) {
        const predictionContent = document.getElementById('prediction-content');
        if (prediction) {
            predictionContent.innerHTML = `
                <div class="prediction">
                    <p><i class="fas fa-map-marker-alt"></i> <strong>Predicted Location:</strong> ${prediction.location}</p>
                    <p><i class="fas fa-clock"></i> <strong>Time Estimate:</strong> ${prediction.time_estimate}</p>
                    <p><i class="fas fa-brain"></i> <strong>Reason:</strong> ${prediction.reason}</p>
                </div>
            `;
        } else {
            predictionContent.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-question-circle"></i>
                    <p>No prediction available</p>
                </div>
            `;
        }
    }
    
    // Display alerts with animation
    function displayAlerts(alerts) {
        console.log('Displaying alerts:', alerts);
        
        alertContent.innerHTML = '';
        
        if (alerts && alerts.length > 0) {
            alerts.forEach((alert, index) => {
                const alertDiv = document.createElement('div');
                alertDiv.className = `alert ${alert.severity}`;
                alertDiv.innerHTML = `
                    <div class="alert-header">
                        <span class="alert-type">
                            <i class="fas fa-exclamation-circle"></i> 
                            ${alert.type.replace('_', ' ').toUpperCase()}
                        </span>
                        <span class="alert-timestamp">
                            <i class="fas fa-clock"></i> ${alert.timestamp}
                        </span>
                    </div>
                    <div class="alert-message">${alert.message}</div>
                    <div class="alert-suggestion">
                        <i class="fas fa-lightbulb"></i> <strong>Suggestion:</strong> ${alert.suggestion}
                    </div>
                `;
                alertDiv.style.opacity = '0';
                alertDiv.style.transform = 'translateY(20px)';
                alertContent.appendChild(alertDiv);
                
                setTimeout(() => {
                    alertDiv.style.transition = 'all 0.3s ease';
                    alertDiv.style.opacity = '1';
                    alertDiv.style.transform = 'translateY(0)';
                }, index * 100);
            });
        } else {
            alertContent.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-check-circle"></i>
                    <p>No active alerts</p>
                </div>
            `;
        }
    }
    
    // Display video footages with animation
    function displayVideoFootages(footages) {
        console.log('Displaying footages:', footages);
        
        footageContent.innerHTML = '';
        
        if (footages && footages.length > 0) {
            const footageGrid = document.createElement('div');
            footageGrid.className = 'footage-grid';
            
            footages.forEach((footage, index) => {
                const footageDiv = document.createElement('div');
                footageDiv.className = 'footage-item';
                
                const minutes = Math.floor(footage.duration / 60);
                const seconds = footage.duration % 60;
                const durationText = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
                
                footageDiv.innerHTML = `
                    <div class="footage-thumbnail">
                        <img src="${footage.thumbnail}" alt="Footage from ${footage.location}" loading="lazy">
                        <div class="footage-duration">
                            <i class="fas fa-play"></i> ${durationText}
                        </div>
                    </div>
                    <div class="footage-info">
                        <div class="footage-location">
                            <i class="fas fa-map-marker-alt"></i> ${footage.location}
                        </div>
                        <div class="footage-timestamp">
                            <i class="fas fa-clock"></i> ${footage.timestamp}
                        </div>
                        <div class="footage-camera">
                            <i class="fas fa-video"></i> Camera: ${footage.camera_id}
                        </div>
                    </div>
                    <div class="footage-actions">
                        <button class="btn-view" data-url="${footage.video_url}">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button class="btn-download" data-url="${footage.video_url}">
                            <i class="fas fa-download"></i> Download
                        </button>
                    </div>
                `;
                footageDiv.style.opacity = '0';
                footageDiv.style.transform = 'translateY(20px)';
                footageGrid.appendChild(footageDiv);
                
                setTimeout(() => {
                    footageDiv.style.transition = 'all 0.3s ease';
                    footageDiv.style.opacity = '1';
                    footageDiv.style.transform = 'translateY(0)';
                }, index * 100);
            });
            
            footageContent.appendChild(footageGrid);
            
            // Add event listeners with feedback
            document.querySelectorAll('.btn-view').forEach(button => {
                button.addEventListener('click', function() {
                    const videoUrl = this.getAttribute('data-url');
                    showMessage(`Opening video player...`, 'info');
                });
            });
            
            document.querySelectorAll('.btn-download').forEach(button => {
                button.addEventListener('click', function() {
                    const videoUrl = this.getAttribute('data-url');
                    showMessage(`Downloading video...`, 'info');
                });
            });
        } else {
            footageContent.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-video-slash"></i>
                    <p>No video footage available</p>
                </div>
            `;
        }
    }
    
    // Show alert notification with enhanced animation
    function showAlertNotification(alerts) {
        console.log('Showing notification for alerts:', alerts);
        
        if (alerts && alerts.length > 0) {
            const alert = alerts[0];
            
            notificationMessage.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${alert.message}`;
            notificationSuggestion.innerHTML = `<i class="fas fa-lightbulb"></i> Suggestion: ${alert.suggestion}`;
            
            alertNotification.classList.remove('hidden');
            
            setTimeout(() => {
                alertNotification.classList.add('hidden');
            }, 15000);
        }
    }
    
    // Show message with enhanced styling
    function showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                    type === 'error' ? 'exclamation-circle' : 'info-circle';
        
        messageDiv.innerHTML = `<i class="fas fa-${icon}"></i> ${message}`;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            messageDiv.style.transform = 'translateX(100%)';
            setTimeout(() => {
                messageDiv.remove();
            }, 300);
        }, 3000);
    }
    
    // Shake element for validation feedback
    function shakeElement(element) {
        element.style.animation = 'shake 0.5s';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    }
    
    // Add shake animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
    `;
    document.head.appendChild(style);
});
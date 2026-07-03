// LifeBridge AI - Emergency Response & Disaster Assistant
// Client-side Application Logic

document.addEventListener('DOMContentLoaded', () => {

  // --- MOCK DATABASE ---
  const database = {
    alerts: [
      { id: 1, type: 'Flood Alert', severity: 'critical', title: 'Sector 4 Flash Flood', desc: 'Water level rose 1.5m in the last hour. Evacuation recommended immediately.', time: '5 mins ago' },
      { id: 2, type: 'Road Block', severity: 'major', title: 'Landslide on Route 3', desc: 'Route 3 near North Bridge is fully blocked. Road clearing teams dispatched.', time: '12 mins ago' },
      { id: 3, type: 'Cyclone Alert', severity: 'moderate', title: 'Cyclone Albert Warning', desc: 'Category 3 storm approaching coastal borders. Expected landfall in 12 hours.', time: '20 mins ago' },
      { id: 4, type: 'Shelter Update', severity: 'moderate', title: 'Central Gym Shelter Medical Staff', desc: 'Emergency trauma team has arrived at Central Gym to assist.', time: '35 mins ago' }
    ],
    roads: [
      { name: 'Route 1 (East Highway)', status: 'safe', details: 'Clear & fully operational' },
      { name: 'Route 2 (Scenic Way)', status: 'caution', details: 'Minor flooding, slow traffic' },
      { name: 'Route 3 (North Crossing)', status: 'blocked', details: 'Blocked due to landslide' }
    ],
    shelters: [
      { 
        id: 1, 
        name: 'Central Gym Shelter', 
        distance: '1.2 km', 
        occupancy: 42, 
        tags: ['meals', 'power', 'medical'], 
        desc: 'Capacity: 120/300. Fully equipped with emergency beds, food, and active trauma care.'
      },
      { 
        id: 2, 
        name: 'North Medical Shelter', 
        distance: '2.5 km', 
        occupancy: 88, 
        tags: ['medical', 'power'], 
        desc: 'Capacity: 176/200. High medical capacity. Power backup online.' 
      },
      { 
        id: 3, 
        name: 'River Heights Shelter', 
        distance: '4.1 km', 
        occupancy: 95, 
        tags: ['meals', 'pets'], 
        desc: 'Capacity: 95/100. Near capacity limit. Pet boarding available.' 
      }
    ],
    checklists: {
      flood: [
        { text: 'Move critical valuables to high-shelves/upstairs', checked: false },
        { text: 'Turn off primary electrical breaker and gas valves', checked: false },
        { text: 'Pack waterproof emergency grab-bag (documents, cash)', checked: false },
        { text: 'Identify the safest high-elevation route to shelter', checked: false }
      ],
      cyclone: [
        { text: 'Secure or store loose outdoor patio furniture/bins', checked: false },
        { text: 'Reinforce windows with plywood or heavy duct tape', checked: false },
        { text: 'Prepare emergency lanterns, flashlights & power banks', checked: false },
        { text: 'Identify the strongest interior room of the house', checked: false }
      ],
      earthquake: [
        { text: 'Drop, Cover, and Hold On under heavy furniture', checked: false },
        { text: 'Stay away from glass windows, mirrors, and outer walls', checked: false },
        { text: 'Extinguish all open flames and shut off main gas valve', checked: false },
        { text: 'Do not use elevators; identify exits for safe evacuation', checked: false }
      ],
      firstaid: [
        { text: 'Severe bleeding: Apply direct hard pressure on wound', checked: false },
        { text: 'Elevate wounded extremities above heart level', checked: false },
        { text: 'Fracture: Immobilize the limb using splints/boards', checked: false },
        { text: 'Keep patient warm and calm to prevent shock', checked: false }
      ],
      supplies: [
        { text: 'Drinking water (3 liters per person per day for 3 days)', checked: false },
        { text: 'Non-perishable canned food and manual can opener', checked: false },
        { text: 'First-aid kit with bandages, antiseptic, and key meds', checked: false },
        { text: 'Flashlight, emergency radio, and extra batteries', checked: false },
        { text: 'Fully charged power banks and phone cables', checked: false },
        { text: 'Waterproof pouch with cash, ID, and insurance papers', checked: false }
      ]
    }
  };

  // --- STATE VARIABLES ---
  let selectedFilter = 'all';
  let activeChecklistTab = 'flood';
  let sosSelectedAid = new Set();
  let gpsSimulated = false;
  let simulatedLat = "45.4215";
  let simulatedLng = "-75.6972";
  let pickingHazardMode = false;

  // --- DOM SELECTORS ---
  const alertListContainer = document.getElementById('alert-list-container');
  const routeListContainer = document.getElementById('route-list-container');
  const shelterListContainer = document.getElementById('shelter-list-container');
  const alertCountBadge = document.getElementById('alert-count');
  
  // Map Elements
  const mapOverlay = document.getElementById('map-overlay');
  const mapOverlayContent = document.getElementById('map-overlay-content');
  const mapOverlayCloseBtn = document.getElementById('map-overlay-close-btn');
  
  // AI Chat Elements
  const chatMessagesContainer = document.getElementById('chat-messages-container');
  const chatInputField = document.getElementById('chat-input-field');
  const chatSendBtn = document.getElementById('chat-send-btn');
  const quickPromptBtns = document.querySelectorAll('.quick-prompt-btn');

  // Shelter Filter Elements
  const filterChips = document.querySelectorAll('.filter-chip');

  // Checklist Elements
  const checklistItemsContainer = document.getElementById('checklist-items-container');
  const guideTabs = document.querySelectorAll('.guide-tab');
  const checklistProgress = document.getElementById('checklist-progress');

  // SOS Elements
  const sosTrigger = document.getElementById('sos-trigger');
  const sosModal = document.getElementById('sos-modal');
  const sosClose = document.getElementById('sos-close');
  const sosTypeBtns = document.querySelectorAll('.sos-type-btn');
  const sosSubmitPanic = document.getElementById('sos-submit-panic');
  const sosRequestForm = document.getElementById('sos-request-form');
  const sosDispatchStatus = document.getElementById('sos-dispatch-status');
  const gpsStatusLabel = document.getElementById('gps-status-label');
  const gpsCoordsLabel = document.getElementById('gps-coords-label');
  const sosFinalCoords = document.getElementById('sos-final-coords');
  const dispatchEta = document.getElementById('dispatch-eta');
  const dispatchProgressBar = document.getElementById('dispatch-progress-bar');

  // LIFEBRIDGE DOM ADDITIONS
  const bandwidthToggle = document.getElementById('bandwidth-toggle');
  const reportHazardBtn = document.getElementById('report-hazard-btn');
  const mapSvg = document.querySelector('.map-svg');

  // --- RENDERING FUNCTIONS ---

  // Render Alerts
  function renderAlerts() {
    alertListContainer.innerHTML = '';
    alertCountBadge.innerText = `${database.alerts.length} Alerts`;
    
    database.alerts.forEach(alert => {
      const alertDiv = document.createElement('div');
      alertDiv.className = `alert-item ${alert.severity}`;
      alertDiv.innerHTML = `
        <div class="alert-item-header">
          <span class="alert-type">${alert.type}</span>
          <span class="alert-time">${alert.time}</span>
        </div>
        <div style="font-weight: 700; font-size: 13px; margin-bottom: 2px;">${alert.title}</div>
        <div class="alert-desc">${alert.desc}</div>
      `;
      alertDiv.addEventListener('click', () => {
        // Trigger AI Chat response for details
        addMessage(`Tell me more about the ${alert.title}`, 'user');
        setTimeout(() => {
          let reply = `<strong>LifeBridge AI:</strong> Regarding the <strong>${alert.title}</strong> (${alert.severity} severity): ${alert.desc} `;
          if (alert.id === 1) {
            reply += `Evacuating is strongly advised. Use Route 1 (East Highway), which is currently verified as safe. The nearest shelter is the Central Gym Shelter (1.2 km away).`;
          } else if (alert.id === 2) {
            reply += `Route 3 is blocked. Please divert to Route 2 (Caution) or Route 1 (Safe) to navigate around the blockage.`;
          } else {
            reply += `Monitor the Area Monitor Map for up-to-date hazard zones and safety corridors.`;
          }
          addMessage(reply, 'assistant');
        }, 600);
      });
      alertListContainer.appendChild(alertDiv);
    });
  }

  // Render Road Transits
  function renderRoads() {
    routeListContainer.innerHTML = '';
    database.roads.forEach(road => {
      const roadDiv = document.createElement('div');
      roadDiv.className = 'route-item';
      roadDiv.innerHTML = `
        <div class="route-info">
          <span class="route-name">${road.name}</span>
          <span class="route-details">${road.details}</span>
        </div>
        <span class="route-status-badge status-${road.status}">${road.status}</span>
      `;
      routeListContainer.appendChild(roadDiv);
    });
  }

  // Render Shelters with filter
  function renderShelters() {
    shelterListContainer.innerHTML = '';
    
    const filteredShelters = database.shelters.filter(shelter => {
      if (selectedFilter === 'all') return true;
      return shelter.tags.includes(selectedFilter);
    });

    if (filteredShelters.length === 0) {
      shelterListContainer.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 13px; padding: 20px;">No shelters matching filters found.</div>`;
      return;
    }

    filteredShelters.forEach(shelter => {
      const shelterDiv = document.createElement('div');
      shelterDiv.className = 'shelter-item';
      
      // Select bar fill color based on occupancy
      let barColor = 'var(--accent-green)';
      if (shelter.occupancy > 90) barColor = 'var(--accent-red)';
      else if (shelter.occupancy > 70) barColor = 'var(--accent-amber)';

      // Render facilities tags icons/labels
      const tagsHtml = shelter.tags.map(tag => {
        let label = tag.toUpperCase();
        if (tag === 'meals') label = '<i class="fa-solid fa-utensils"></i> Food';
        if (tag === 'medical') label = '<i class="fa-solid fa-heart-pulse"></i> Medical';
        if (tag === 'pets') label = '<i class="fa-solid fa-paw"></i> Pets';
        if (tag === 'power') label = '<i class="fa-solid fa-plug"></i> Power';
        return `<span class="shelter-tag">${label}</span>`;
      }).join(' ');

      shelterDiv.innerHTML = `
        <div class="shelter-item-header">
          <span class="shelter-name">${shelter.name}</span>
          <span class="shelter-distance">${shelter.distance}</span>
        </div>
        <div class="shelter-occupancy-container">
          <div class="shelter-occupancy-text">
            <span>Occupancy</span>
            <span style="font-weight: 700;">${shelter.occupancy}%</span>
          </div>
          <div class="shelter-bar-bg">
            <div class="shelter-bar-fill" style="width: ${shelter.occupancy}%; background-color: ${barColor};"></div>
          </div>
        </div>
        <div class="shelter-tags">${tagsHtml}</div>
      `;

      // Interactive click to show details on map overlay
      shelterDiv.addEventListener('click', () => {
        showMapOverlay(shelter.name, `Occupancy: ${shelter.occupancy}% occupied | Distance: ${shelter.distance} | Amenities: ${shelter.tags.join(', ').toUpperCase()}<br>${shelter.desc}`);
        
        // Highlights respective node on SVG map by flashing it
        const nodeId = shelter.id === 1 ? 'node-shelter-1' : (shelter.id === 2 ? 'node-shelter-2' : 'node-shelter-3');
        const element = document.getElementById(nodeId);
        if (element) {
          element.style.transformOrigin = 'center';
          element.style.transition = 'transform 0.2s ease-in-out';
          element.style.transform = 'scale(1.3)';
          setTimeout(() => element.style.transform = 'scale(1)', 300);
        }
      });

      shelterListContainer.appendChild(shelterDiv);
    });
  }

  // Render Survival Checklists
  function renderChecklist() {
    checklistItemsContainer.innerHTML = '';
    const currentList = database.checklists[activeChecklistTab];
    
    currentList.forEach((item, index) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = `checklist-item ${item.checked ? 'checked' : ''}`;
      
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = item.checked;
      checkbox.addEventListener('change', () => {
        item.checked = checkbox.checked;
        if (checkbox.checked) {
          itemDiv.classList.add('checked');
        } else {
          itemDiv.classList.remove('checked');
        }
        updateChecklistProgress();
      });

      const label = document.createElement('span');
      label.innerText = item.text;

      itemDiv.appendChild(checkbox);
      itemDiv.appendChild(label);
      checklistItemsContainer.appendChild(itemDiv);
    });

    updateChecklistProgress();
  }

  function updateChecklistProgress() {
    const currentList = database.checklists[activeChecklistTab];
    const total = currentList.length;
    const checkedCount = currentList.filter(item => item.checked).length;
    const pct = total > 0 ? Math.round((checkedCount / total) * 100) : 0;
    
    checklistProgress.innerText = `${pct}% Done`;
    if (pct === 100) {
      checklistProgress.className = 'route-status-badge status-safe';
    } else if (pct > 0) {
      checklistProgress.className = 'route-status-badge status-caution';
    } else {
      checklistProgress.className = 'route-status-badge status-blocked';
    }
  }

  // --- MAP DETAILS OVERLAY ---
  function showMapOverlay(title, text) {
    mapOverlayContent.innerHTML = `
      <h4>${title}</h4>
      <p>${text}</p>
    `;
    mapOverlay.classList.add('active');
  }

  mapOverlayCloseBtn.addEventListener('click', () => {
    mapOverlay.classList.remove('active');
  });

  // SVG nodes event attachments
  const nodeShelter1 = document.getElementById('node-shelter-1');
  const nodeShelter2 = document.getElementById('node-shelter-2');
  const nodeShelter3 = document.getElementById('node-shelter-3');
  const nodeHazard1 = document.getElementById('node-hazard-1');

  if (nodeShelter1) {
    nodeShelter1.addEventListener('click', () => {
      showMapOverlay('Central Gym Shelter', 'Status: OPEN | Occupancy: 42% occupied | High Capacity Emergency Center. Route 1 is fully clear for vehicle transit.');
    });
  }
  if (nodeShelter2) {
    nodeShelter2.addEventListener('click', () => {
      showMapOverlay('North Medical Shelter', 'Status: OPEN | Occupancy: 88% occupied | Specialized in medical emergencies. Power generator operating at 100%. Access via Route 1.');
    });
  }
  if (nodeShelter3) {
    nodeShelter3.addEventListener('click', () => {
      showMapOverlay('River Heights Shelter', 'Status: NEAR CAPACITY | Occupancy: 95% occupied | Pet boarding shelter. Recommended to use alternative locations if pets are not present.');
    });
  }
  if (nodeHazard1) {
    nodeHazard1.addEventListener('click', () => {
      showMapOverlay('Landslide Blockage (Hazard)', 'Status: DANGER | Heavy land debris on Route 3 near North Bridge. Road maintenance crews are on-site but transit is completely suspended.');
    });
  }

  // --- AI DISASTER ASSISTANT LOGIC ---
  function addMessage(text, sender) {
    const msgBubble = document.createElement('div');
    msgBubble.className = `chat-bubble ${sender}`;
    
    if (sender === 'assistant') {
      msgBubble.innerHTML = `
        <div class="chat-bubble-text">${text}</div>
        <button class="tts-speak-btn" title="Read Aloud" aria-label="Read Aloud"><i class="fa-solid fa-volume-high"></i></button>
      `;
    } else {
      msgBubble.innerHTML = `<div class="chat-bubble-text"><strong>You:</strong> ${text}</div>`;
    }
    
    chatMessagesContainer.appendChild(msgBubble);
    
    // Auto-scroll chat
    chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
  }

  function handleAIChatResponse(userText) {
    const textLower = userText.toLowerCase();
    let reply = "";

    if (textLower.includes('shelter') || textLower.includes('evacuate') || textLower.includes('where to go')) {
      reply = `<strong>LifeBridge AI:</strong> There are currently <strong>3 active shelters</strong> in the area:<br>
        1. <strong>Central Gym Shelter</strong> (1.2 km away) - 42% full. <em>Has meals, medical support, power charging.</em> (Recommended)<br>
        2. <strong>North Medical Shelter</strong> (2.5 km away) - 88% full. <em>Equipped for trauma/first aid.</em><br>
        3. <strong>River Heights Shelter</strong> (4.1 km away) - 95% full (Close to limit). <em>Pet friendly.</em><br>
        Click any shelter in the <strong>Shelter Finder</strong> panel to view details on the map.`;
    } 
    else if (textLower.includes('route') || textLower.includes('road') || textLower.includes('block') || textLower.includes('safe path')) {
      reply = `<strong>LifeBridge AI:</strong> Here is the real-time road conditions report:<br>
        • <strong>Route 1 (East Highway)</strong>: <span style="color:var(--accent-green);font-weight:700;">SAFE</span> - Clear and fully operational. Highly recommended for evacuation.<br>
        • <strong>Route 2 (Scenic Way)</strong>: <span style="color:var(--accent-amber);font-weight:700;">CAUTION</span> - Minor waterlogging. Drive slowly.<br>
        • <strong>Route 3 (North Crossing)</strong>: <span style="color:var(--accent-red);font-weight:700;">BLOCKED</span> - Closed due to landslide debris.<br>
        Please stay clear of Sector 4 floodways.`;
    } 
    else if (textLower.includes('bleed') || textLower.includes('blood') || textLower.includes('first aid') || textLower.includes('wound') || textLower.includes('hurt')) {
      reply = `<strong>LifeBridge AI:</strong> 🚑 <strong>First Aid for Severe Bleeding:</strong><br>
        1. <strong>Apply Pressure:</strong> Use a clean cloth, bandage, or your hand to apply firm, direct pressure to the wound.<br>
        2. <strong>Elevate:</strong> Keep the wounded limb raised above the level of the heart to slow down flow.<br>
        3. <strong>Keep Pressing:</strong> Do not release pressure to check. Wrap securely with bandages when flow slows.<br>
        4. <strong>Prevent Shock:</strong> Keep the person warm, lying down, and try to calm them down.<br>
        <em>If bleeding does not stop, press the red **SOS Panic Button** above to request search and rescue units.</em>`;
    } 
    else if (textLower.includes('earthquake') || textLower.includes('quake') || textLower.includes('tremor')) {
      reply = `<strong>LifeBridge AI:</strong> 🌋 <strong>Earthquake Survival Guidelines:</strong><br>
        • <strong>INDOORS:</strong> Drop, Cover, and Hold On. Take shelter under a sturdy table. Stay away from glass and outer walls.<br>
        • <strong>OUTDOORS:</strong> Move to an open area clear of buildings, power lines, and trees.<br>
        • <strong>DRIVING:</strong> Pull over safely to an open spot, avoid bridges/overpasses, and stay inside your vehicle.<br>
        • <strong>POST-QUAKE:</strong> Shut off your gas valve and power breaker immediately to avoid fires. Prepare for aftershocks. Check the **Earthquake Checklist** tab.`;
    }
    else if (textLower.includes('supply') || textLower.includes('supplies') || textLower.includes('gear') || textLower.includes('kit') || textLower.includes('bag') || textLower.includes('pack')) {
      reply = `<strong>LifeBridge AI:</strong> 🎒 <strong>Emergency Supplies & Grab-Bag Checklist:</strong><br>
        • <strong>Hydration & Food:</strong> 3 Liters of water per person per day (for 3 days) and non-perishable canned food.<br>
        • <strong>Emergency Gear:</strong> Waterproof flashlight, emergency radio (battery/crank), multi-tool, and extra batteries.<br>
        • <strong>Power Backup:</strong> High-capacity power banks and charging cables.<br>
        • <strong>Medical Support:</strong> First-aid kit with basic dressings, antiseptic, and critical prescription medicines.<br>
        • <strong>Papers & Cash:</strong> ID papers, insurance policies in a waterproof pouch, and cash (ATMs fail in blackouts).`;
    }
    else if (textLower.includes('accident') || textLower.includes('crash') || textLower.includes('wreck') || textLower.includes('collision')) {
      reply = `<strong>LifeBridge AI:</strong> 🚗 <strong>Road Accident Response Checklist:</strong><br>
        1. <strong>Ensure Safety:</strong> Pull your vehicle over if driving. Check for hazards like fuel leaks or live power lines before stepping out.<br>
        2. <strong>Call for Help:</strong> Click the red **SOS Panic Button** above or call emergency services immediately.<br>
        3. <strong>Check Victims:</strong> Do NOT move injured individuals unless there is an immediate danger of fire or explosion.<br>
        4. <strong>Apply First Aid:</strong> Stop severe bleeding by applying direct pressure with clean wraps. Keep victims warm to prevent shock.`;
    }
    else if (textLower.includes('flood') || textLower.includes('water') || textLower.includes('rain')) {
      reply = `<strong>LifeBridge AI:</strong> 🌊 <strong>Flood Survival Instructions:</strong><br>
        • Disconnect power and gas lines before water enters your home.<br>
        • Prepare a high-elevation survival kit containing dry food, fresh water, medicines, and key papers.<br>
        • Avoid walking or driving through moving water. Even 6 inches of moving water can knock you off balance.<br>
        • Seek high ground immediately. Evacuate to the <strong>Central Gym Shelter</strong> via Route 1.`;
    } 
    else if (textLower.includes('cyclone') || textLower.includes('storm') || textLower.includes('wind')) {
      reply = `<strong>LifeBridge AI:</strong> 🌀 <strong>Cyclone/Hurricane Safety Guide:</strong><br>
        • Bring all loose outdoor items (trash bins, flower pots) indoors.<br>
        • Secure doors and board/tape windows to prevent shattering from high-speed debris.<br>
        • Retain a battery-powered radio or monitor local channels for weather alerts.<br>
        • Stay in the center-most room, basement, or hallway away from windows.`;
    } 
    else {
      reply = `<strong>LifeBridge AI:</strong> I have received your request. I can help coordinate your evacuation plan. For local road closures, type <strong>"routes"</strong>. For shelter statuses, type <strong>"shelters"</strong>. For trauma treatment, type <strong>"first aid"</strong>. If this is a life-threatening scenario, tap the **SOS Panic Button** in the header.`;
    }

    addMessage(reply, 'assistant');
  }

  function handleSendMessage() {
    const text = chatInputField.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    chatInputField.value = '';

    // Show simulated typing status
    setTimeout(() => {
      handleAIChatResponse(text);
    }, 700);
  }

  chatSendBtn.addEventListener('click', handleSendMessage);
  
  chatInputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  });

  // Attach quick prompt buttons
  quickPromptBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const query = btn.getAttribute('data-query');
      addMessage(query, 'user');
      setTimeout(() => {
        handleAIChatResponse(query);
      }, 600);
    });
  });


  // --- FILTER CHIPS EVENTS ---
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      selectedFilter = chip.getAttribute('data-filter');
      renderShelters();
    });
  });


  // --- CHECKLIST TABS EVENTS ---
  guideTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      guideTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeChecklistTab = tab.getAttribute('data-tab');
      renderChecklist();
    });
  });


  // --- EMERGENCY SOS SYSTEM FLOW ---
  
  // Show SOS Modal
  sosTrigger.addEventListener('click', () => {
    sosModal.classList.add('active');
    
    // Simulate GPS coordinates retrieval
    if (!gpsSimulated) {
      gpsStatusLabel.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Finding satellite locks...`;
      gpsCoordsLabel.innerText = 'Acquiring GPS coordinates...';
      
      setTimeout(() => {
        gpsSimulated = true;
        gpsStatusLabel.innerHTML = `<i class="fa-solid fa-check-double" style="color:var(--accent-green);"></i> GPS Lock Established`;
        gpsCoordsLabel.innerText = `Lat: ${simulatedLat}° N | Lng: ${simulatedLng}° W`;
        sosFinalCoords.innerText = `LAT: ${simulatedLat} | LNG: ${simulatedLng} | ACCURACY: 4m`;
      }, 1500);
    }
  });

  // Close SOS Modal
  sosClose.addEventListener('click', () => {
    resetSOSModal();
  });

  // Handle SOS type selection
  sosTypeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const aidType = btn.getAttribute('data-aid');
      if (sosSelectedAid.has(aidType)) {
        sosSelectedAid.delete(aidType);
        btn.classList.remove('active');
      } else {
        sosSelectedAid.add(aidType);
        btn.classList.add('active');
      }
    });
  });

  // Submit SOS Broadcast
  sosSubmitPanic.addEventListener('click', () => {
    if (sosSelectedAid.size === 0) {
      alert("Please select at least one type of required emergency aid.");
      return;
    }

    // Switch screens
    sosRequestForm.style.display = 'none';
    sosDispatchStatus.classList.add('active');
    
    // Perform simulated countdown dispatch
    let timeLeft = 10;
    dispatchEta.innerText = `Transmitting emergency packets (${timeLeft}s)`;
    
    const interval = setInterval(() => {
      timeLeft--;
      if (timeLeft > 0) {
        dispatchEta.innerText = `Transmitting emergency packets (${timeLeft}s)`;
      } else {
        clearInterval(interval);
        // Completed State
        dispatchEta.innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--accent-green);"></i> <strong>DISPATCH COMPLETED!</strong>`;
        
        // Add active alert dynamically to feed
        const selectedAidsArray = Array.from(sosSelectedAid).map(a => a.toUpperCase());
        const newAlert = {
          id: Date.now(),
          type: 'SOS Beacon',
          severity: 'critical',
          title: `SOS Dispatch Active`,
          desc: `Aid Requests: ${selectedAidsArray.join(', ')}. Coordinate lock at [${simulatedLat}, ${simulatedLng}]. First responders ETA: 12 minutes.`,
          time: 'Just now'
        };
        database.alerts.unshift(newAlert);
        renderAlerts();
        
        // Display AI confirmation in background chat
        addMessage(`🚨 <strong>EMERGENCY SOS BEACON RECEIVED:</strong> Requesting ${selectedAidsArray.join(' & ')}. Search & Rescue team <strong>Alpha-Unit</strong> has been dispatched to coordinates <strong>[${simulatedLat}, ${simulatedLng}]</strong>. Stand by.`, 'assistant');
      }
    }, 1000);
  });

  function resetSOSModal() {
    sosModal.classList.remove('active');
    
    // Reset components after delay to prevent visual flashes
    setTimeout(() => {
      sosRequestForm.style.display = 'block';
      sosDispatchStatus.classList.remove('active');
      sosSelectedAid.clear();
      sosTypeBtns.forEach(btn => btn.classList.remove('active'));
      
      // Force GPS regeneration next open
      gpsSimulated = false;
      gpsStatusLabel.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Accessing GPS satellites...`;
      gpsCoordsLabel.innerText = 'Retrieving location...';
      dispatchEta.innerText = '';
    }, 300);
  }

  // --- LIFEBRIDGE AI ADDED FUNCTIONALITIES ---

  // TTS voice synthesis speech handler
  function speakText(text) {
    const cleanText = text.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  }

  // Handle speaker clicks using event delegation
  chatMessagesContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.tts-speak-btn');
    if (!btn) return;
    
    const bubble = btn.closest('.chat-bubble');
    if (!bubble) return;
    
    const textContent = bubble.querySelector('.chat-bubble-text').innerHTML;
    
    // Play visual feedback
    const icon = btn.querySelector('i');
    icon.className = 'fa-solid fa-volume-high fa-beat';
    icon.style.color = 'var(--accent-green)';
    
    speakText(textContent);
    
    setTimeout(() => {
      icon.className = 'fa-solid fa-volume-high';
      icon.style.color = '';
    }, 2000);
  });

  // Bandwidth Mode toggle handler
  if (bandwidthToggle) {
    bandwidthToggle.addEventListener('change', () => {
      if (bandwidthToggle.checked) {
        document.body.classList.add('low-bandwidth');
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        addMessage("<strong>LifeBridge AI:</strong> ⚙️ Low Bandwidth Mode activated. Disabled heavy animations and background SVG map to conserve phone battery and cellular network data.", "assistant");
      } else {
        document.body.classList.remove('low-bandwidth');
        addMessage("<strong>LifeBridge AI:</strong> ⚙️ Standard mode restored. Dynamic mapping and visual telemetry are back online.", "assistant");
      }
    });
  }

  // Interactive Hazard Reporting Click Handler
  if (reportHazardBtn) {
    reportHazardBtn.addEventListener('click', () => {
      pickingHazardMode = !pickingHazardMode;
      if (pickingHazardMode) {
        reportHazardBtn.classList.add('active');
        reportHazardBtn.innerHTML = `<i class="fa-solid fa-xmark"></i> Cancel Reporting`;
        mapSvg.classList.add('picking-hazard');
        addMessage("<strong>LifeBridge AI:</strong> 📍 <strong>Hazard Reporting Tool Active:</strong> Click anywhere on the map to pin a new hazard (road debris, flood, accident).", "assistant");
      } else {
        resetHazardReporting();
      }
    });
  }

  function resetHazardReporting() {
    pickingHazardMode = false;
    if (reportHazardBtn) {
      reportHazardBtn.classList.remove('active');
      reportHazardBtn.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Report Hazard`;
    }
    if (mapSvg) {
      mapSvg.classList.remove('picking-hazard');
    }
  }

  if (mapSvg) {
    mapSvg.addEventListener('click', (e) => {
      if (!pickingHazardMode) return;
      
      const rect = mapSvg.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / rect.width) * 600);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * 400);
      
      const hazardTitle = prompt("Enter hazard title (e.g., Downed Powerline, High Water, Road Debris):");
      if (!hazardTitle) {
        resetHazardReporting();
        return;
      }
      
      const hazardDesc = prompt("Enter brief details about this hazard (e.g., Blocked lane on Scenic Way, high risk of shock):");
      if (!hazardDesc) {
        resetHazardReporting();
        return;
      }
      
      const newHazardId = `reported-node-${Date.now()}`;
      const newG = document.createElementNS("http://www.w3.org/2000/svg", "g");
      newG.setAttribute("class", "map-node reported-hazard");
      newG.setAttribute("id", newHazardId);
      
      const circleOuter = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circleOuter.setAttribute("cx", x);
      circleOuter.setAttribute("cy", y);
      circleOuter.setAttribute("r", 12);
      circleOuter.setAttribute("fill", "#2d1515");
      circleOuter.setAttribute("stroke", "var(--accent-red)");
      circleOuter.setAttribute("stroke-width", "2");
      circleOuter.setAttribute("filter", "url(#glow-red)");
      
      const pathMark = document.createElementNS("http://www.w3.org/2000/svg", "path");
      pathMark.setAttribute("d", `M ${x} ${y-5} L ${x} ${y+1} M ${x} ${y+5} L ${x} ${y+6}`);
      pathMark.setAttribute("stroke", "var(--accent-red)");
      pathMark.setAttribute("stroke-width", "2");
      pathMark.setAttribute("stroke-linecap", "round");
      
      const textLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
      textLabel.setAttribute("x", x + 15);
      textLabel.setAttribute("y", y + 4);
      textLabel.setAttribute("fill", "var(--accent-red)");
      textLabel.setAttribute("font-size", "10");
      textLabel.setAttribute("font-weight", "700");
      textLabel.textContent = hazardTitle;
      
      newG.appendChild(circleOuter);
      newG.appendChild(pathMark);
      newG.appendChild(textLabel);
      mapSvg.appendChild(newG);
      
      newG.addEventListener('click', (ev) => {
        ev.stopPropagation();
        showMapOverlay(`⚠️ Reported Hazard: ${hazardTitle}`, `Status: DANGER | PIN LOCATION: [X: ${x}, Y: ${y}]<br>Details: ${hazardDesc}`);
      });
      
      const newAlert = {
        id: Date.now(),
        type: 'User Report',
        severity: 'critical',
        title: `CRITICAL: ${hazardTitle}`,
        desc: `${hazardDesc} (Reported via interactive monitor at coords ${x}, ${y}).`,
        time: 'Just now'
      };
      database.alerts.unshift(newAlert);
      renderAlerts();
      
      addMessage(`🚨 <strong>NEW HAZARD Pinned:</strong> "${hazardTitle}" at map region [${x}, ${y}]. Emergency feed updated. Route safely!`, "assistant");
      resetHazardReporting();
    });
  }

  // --- INITIAL APPLICATION LOAD ---
  renderAlerts();
  renderRoads();
  renderShelters();
  renderChecklist();

});

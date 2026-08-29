const DisruptionGroup = require('../../models/DisruptionGroup');

class EventCorrelator {
  async correlate(event) {
    try {
      // Find active groups with same event type in same country
      const query = { 
        status: { $in: ['DEVELOPING', 'ACTIVE'] },
        'location.country': event.location?.country 
      };

      const groups = await DisruptionGroup.find(query);
      
      for (const group of groups) {
        // Simple correlation: same country and same primary event type
        if (group.primary_event_type === event.event_type) {
          group.events.push(event.event_id);
          // Escalate severity if new event is higher
          const severities = { 'LOW': 1, 'MEDIUM': 2, 'HIGH': 3, 'CRITICAL': 4 };
          if (severities[event.severity] > (severities[group.severity] || 0)) {
             group.severity = event.severity;
          }
          await group.save();
          return group.group_id;
        }
      }

      // No match, create new group
      const newGroup = new DisruptionGroup({
        group_id: `GRP-${Date.now()}`,
        title: `${event.event_type} in ${event.location.country}`,
        description: `Correlated events in ${event.location.country}`,
        primary_event_type: event.event_type,
        severity: event.severity,
        status: 'DEVELOPING',
        events: [event.event_id],
        location: {
          country: event.location.country,
          region: event.location.region
        },
        data_mode: event.data_mode
      });
      await newGroup.save();
      return newGroup.group_id;
    } catch (error) {
      console.error('Event Correlation Error:', error.message);
      // Return null if DB not configured
      return null; 
    }
  }
}

module.exports = new EventCorrelator();

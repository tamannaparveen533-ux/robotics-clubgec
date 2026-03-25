const fs = require("fs");
const path = require("path");

const generateUpcomingEvents = (existingEvents) => {
    const today = new Date();
    const futureEvents = [];
    
    // Target 2-3 months in the future
    const minDate = new Date(today);
    minDate.setMonth(today.getMonth() + 2);
    
    const maxDate = new Date(today);
    maxDate.setMonth(today.getMonth() + 3);

    const eventTemplates = [
        {
            title: "Advanced AI in Robotics",
            description: "Deep dive into integrating neural networks with hardware controllers.",
            icon: "fas fa-brain",
            duration: "2 Hours",
            location: "Virtual (Google Meet)"
        },
        {
            title: "Drones & Computer Vision",
            description: "Learning how to build autonomous flying vehicles with object tracking.",
            icon: "fas fa-helicopter",
            duration: "3 Hours",
            location: "Robotics Lab, Room 13"
        },
        {
            title: "Industrial Automation Expo",
            description: "Showcasing the latest in PLC and robotic arm technology.",
            icon: "fas fa-industry",
            duration: "4 Hours",
            location: "College Main Hall"
        }
    ];

    let currentRefDate = new Date(minDate);
    
    eventTemplates.forEach((template, index) => {
        // Space events out by 1 week to avoid overlap
        const eventStart = new Date(currentRefDate);
        eventStart.setDate(currentRefDate.getDate() + (index * 7));
        eventStart.setHours(10, 0, 0, 0); // 10:00 AM

        const eventEnd = new Date(eventStart);
        const durationHours = parseInt(template.duration);
        eventEnd.setHours(eventStart.getHours() + durationHours);

        const newEvent = {
            id: `dynamic-${Date.now()}-${index}`,
            title: template.title,
            description: template.description,
            date: eventStart.toISOString().split('T')[0],
            startTime: eventStart.toISOString(),
            endTime: eventEnd.toISOString(),
            timezone: "IST (UTC+5:30)",
            duration: template.duration,
            seats: "Unlimited",
            location: template.location,
            icon: template.icon,
            status: "open",
            isDynamic: true
        };

        if (!isOverlapping(newEvent, [...existingEvents, ...futureEvents])) {
            futureEvents.push(newEvent);
        }
    });

    return futureEvents;
};

const isOverlapping = (newEvent, events) => {
    const newStart = new Date(newEvent.startTime);
    const newEnd = new Date(newEvent.endTime);

    return events.some(event => {
        if (!event.startTime || !event.endTime) return false;
        const start = new Date(event.startTime);
        const end = new Date(event.endTime);
        
        return (newStart < end && newEnd > start);
    });
};

module.exports = {
    generateUpcomingEvents,
    isOverlapping
};

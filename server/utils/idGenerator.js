// server/utils/idGenerator.js

// NOTE: This is a simple counter. In a production app, use MongoDB counters for reliability.
let currentId = 0; 

exports.generatePatientId = () => {
    currentId += 1;
    // Format the ID with leading zeros (e.g., HMS-0001)
    return `HMS-${String(currentId).padStart(4, '0')}`;
};
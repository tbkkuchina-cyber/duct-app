// State Management Module

let objects = [];
let dimensions = [];
let nextId = 0;
let fittings = {};

const camera = {
    x: 0,
    y: 0,
    zoom: 1
};

// --- State Mutation Functions ---

function addObject(object) {
    objects.push(object);
}

function getNextId() {
    return nextId++;
}

function getObjects() {
    return objects;
}

export { 
    getObjects,
    addObject,
    getNextId,
    camera,
    fittings,
    dimensions
};
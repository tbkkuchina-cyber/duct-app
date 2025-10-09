import { getNextId, camera } from './state.js';

// This file defines the data structure of duct parts.
// All drawing logic has been removed.

class DuctPart {
    constructor(x, y, options = {}) {
        this.id = getNextId();
        this.groupId = this.id;
        this.x = x;
        this.y = y;
        this.rotation = options.rotation || 0;
        this.diameter = options.diameter || 100;
        this.systemName = options.systemName || 'SYS';
        this.type = 'DuctPart';
        this.isSelected = false;
        this.isFlipped = options.isFlipped || false;
    }
}

class StraightDuct extends DuctPart {
    constructor(x, y, options = {}) {
        super(x, y, options);
        this.type = 'StraightDuct';
        this.length = options.length === undefined ? 400 : options.length;
    }
}

const partClasses = {
    StraightDuct,
    // Other classes will be added here
};

function createDuctPart(type, x, y, options) {
    const PartClass = partClasses[type];
    if (!PartClass) throw new Error(`Unknown part type: ${type}`);
    return new PartClass(x, y, options);
}

export { createDuctPart };
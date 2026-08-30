// Custom LCG for deterministic generation without dependencies
// Let's implement a simple fast LCG so we don't depend on external npm packages.

class DeterministicRNG {
    constructor(seed) {
        this.seed = seed;
    }

    // Returns a float between 0 (inclusive) and 1 (exclusive)
    next() {
        // LCG constants
        const a = 1664525;
        const c = 1013904223;
        const m = Math.pow(2, 32);
        
        this.seed = (a * this.seed + c) % m;
        return this.seed / m;
    }

    // Returns an integer between min and max (inclusive)
    nextInt(min, max) {
        return Math.floor(this.next() * (max - min + 1)) + min;
    }

    // Returns a random element from an array
    pick(arr) {
        if (!arr || arr.length === 0) return null;
        const index = this.nextInt(0, arr.length - 1);
        return arr[index];
    }
    
    // Returns n random unique elements from an array
    pickMultiple(arr, n) {
        if (!arr || arr.length === 0) return [];
        if (n >= arr.length) return [...arr];
        const copy = [...arr];
        const result = [];
        for (let i = 0; i < n; i++) {
            const index = this.nextInt(0, copy.length - 1);
            result.push(copy.splice(index, 1)[0]);
        }
        return result;
    }
}

module.exports = DeterministicRNG;

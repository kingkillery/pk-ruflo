export class InMemoryFleetRepository {
    fleets = new Map();
    async save(fleet) {
        this.fleets.set(fleet.fleetId, { ...fleet, updatedAt: new Date() });
    }
    async findById(fleetId) {
        return this.fleets.get(fleetId);
    }
    async findAll() {
        return Array.from(this.fleets.values());
    }
    async delete(fleetId) {
        return this.fleets.delete(fleetId);
    }
    async count() {
        return this.fleets.size;
    }
}
//# sourceMappingURL=in-memory-fleet-repository.js.map
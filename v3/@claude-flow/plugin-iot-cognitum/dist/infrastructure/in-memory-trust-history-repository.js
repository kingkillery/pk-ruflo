export class InMemoryTrustHistoryRepository {
    entries = [];
    async append(entry) {
        this.entries.push(entry);
    }
    async findByDevice(deviceId, limit) {
        const matches = this.entries.filter((e) => e.deviceId === deviceId);
        return limit !== undefined ? matches.slice(-limit) : matches;
    }
    async findByLevel(level) {
        return this.entries.filter((e) => e.newLevel === level);
    }
    async deleteByDevice(deviceId) {
        let removed = 0;
        for (let i = this.entries.length - 1; i >= 0; i--) {
            if (this.entries[i].deviceId === deviceId) {
                this.entries.splice(i, 1);
                removed++;
            }
        }
        return removed;
    }
    async count() {
        return this.entries.length;
    }
}
//# sourceMappingURL=in-memory-trust-history-repository.js.map
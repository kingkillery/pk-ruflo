import type { DeviceTrustLevel } from '../domain/entities/index.js';
import type { TrustHistoryEntry, TrustHistoryRepository } from '../domain/repositories/index.js';
export declare class InMemoryTrustHistoryRepository implements TrustHistoryRepository {
    private readonly entries;
    append(entry: TrustHistoryEntry): Promise<void>;
    findByDevice(deviceId: string, limit?: number): Promise<TrustHistoryEntry[]>;
    findByLevel(level: DeviceTrustLevel): Promise<TrustHistoryEntry[]>;
    deleteByDevice(deviceId: string): Promise<number>;
    count(): Promise<number>;
}
//# sourceMappingURL=in-memory-trust-history-repository.d.ts.map
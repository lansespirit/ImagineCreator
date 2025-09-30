import { Injectable } from '@nestjs/common';

export interface SseEvent<T = any> {
  event: string;
  data: T;
}

@Injectable()
export class JobsSseService {
  private listeners = new Map<string, Set<(e: SseEvent) => void>>();

  subscribe(jobId: string, listener: (e: SseEvent) => void): () => void {
    const key = `job:${jobId}`;
    if (!this.listeners.has(key)) this.listeners.set(key, new Set());
    this.listeners.get(key)!.add(listener);
    return () => {
      this.listeners.get(key)?.delete(listener);
      if (this.listeners.get(key)?.size === 0) this.listeners.delete(key);
    };
  }

  broadcast(jobId: string, event: SseEvent) {
    const key = `job:${jobId}`;
    const set = this.listeners.get(key);
    if (!set || set.size === 0) return;
    for (const cb of set) {
      try {
        cb(event);
      } catch (_) {
        // ignore listener errors
      }
    }
  }

  subscribeUser(userId: string, listener: (e: SseEvent) => void): () => void {
    const key = `user:${userId}`;
    if (!this.listeners.has(key)) this.listeners.set(key, new Set());
    this.listeners.get(key)!.add(listener);
    return () => {
      this.listeners.get(key)?.delete(listener);
      if (this.listeners.get(key)?.size === 0) this.listeners.delete(key);
    };
  }

  broadcastUser(userId: string | undefined, event: SseEvent) {
    if (!userId) return;
    const key = `user:${userId}`;
    const set = this.listeners.get(key);
    if (!set || set.size === 0) return;
    for (const cb of set) {
      try {
        cb(event);
      } catch (_) {}
    }
  }
}

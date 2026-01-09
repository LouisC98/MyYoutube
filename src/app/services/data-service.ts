import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DataService {

  getItem<T>(key: string, storage: Storage): T | null {
    const data = storage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  setItem<T>(key: string, storage: Storage, value: T): void {
    storage.setItem(key, JSON.stringify(value));
  }

  removeItem(key: string, storage: Storage): void {
    storage.removeItem(key);
  }
}

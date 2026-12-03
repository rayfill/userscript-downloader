import { z } from 'zod';

export class StorageHelper<T> {
  private expired: number | undefined = undefined;
  private cacheValue: T | undefined = undefined;
  public constructor(private validator: z.ZodType<T>, private key: string, private storage: Storage = localStorage, private lifetime: number) {
  }

  private load() {
    const value = this.storage.getItem(this.key);
    if (value === null) {
      this.cacheValue = undefined;
    } else {
      const jsonData = JSON.parse(value);
      this.cacheValue = this.validator.parse(jsonData);
      this.expired = Date.now() + this.lifetime;
    }
  }

  public get value(): T {
    if (this.expired === undefined || this.expired < Date.now() || this.cacheValue === undefined) {
      this.load();
      return this.cacheValue!;
    }

    return this.cacheValue;
  }

  public set value(value: T) {
    this.cacheValue = value;
    this.expired = Date.now() + this.lifetime;
    this.storage.setItem(this.key, JSON.stringify(value));
  }
}

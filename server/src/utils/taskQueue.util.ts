/**
 * Runs background tasks a few at a time, in order. In-process, like the
 * scheduler: work that a restart interrupts is picked up again at boot.
 */
export class TaskQueue {
  private waiting: Array<() => Promise<void>> = [];
  private active = 0;

  constructor(
    private readonly name: string,
    private readonly concurrency: number
  ) {}

  add(task: () => Promise<void>): void {
    this.waiting.push(task);
    this.next();
  }

  private next(): void {
    while (this.active < this.concurrency) {
      const task = this.waiting.shift();
      if (!task) return;
      this.active++;
      task()
        .catch((error) => console.error(`[${this.name}] task failed:`, error))
        .finally(() => {
          this.active--;
          this.next();
        });
    }
  }
}

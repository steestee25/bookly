import { Queue, Worker, Job } from 'bullmq';
import Jobs from './jobs';

class Cron {
  connection = {
    host: process.env.REDIS_HOSTNAME,
    port: Number.parseInt(process.env.REDIS_PORT||"6379"),
  };
  workers: Worker[] = [];
  queues: Map<String, Queue> = new Map;

  async enqueue(queueName: String, jobData: object): Promise<Job> {
    return new Promise((acc, rej) => {
      let queue = this.queues.get(queueName);
      if (queue !== undefined) {
        queue.add(queueName as string, jobData).then(acc).catch(rej);
      } else {
        rej(queueName);
      }
    });
  }

  async init(): Promise<void> {
    return new Promise((acc, rej) => {
      let queue: Queue = new Queue('computeAdvices', {
        connection: this.connection
      });
      // Upserting a job with a cron expression
      // Runs at 9:00 AM every Monday to Friday
      /*
       *    *    *    *    *    *
       ┬    ┬    ┬    ┬    ┬    ┬
       │    │    │    │    │    │
       │    │    │    │    │    └ day of week (0 - 7, 1L - 7L, where 0 or 7 is Sunday)
       │    │    │    │    └───── month (1 - 12)
       │    │    │    └────────── day of month (1 - 31, L for the last day of the month)
       │    │    └─────────────── hour (0 - 23)
       │    └──────────────────── minute (0 - 59)
       └───────────────────────── second (0 - 59, optional)
      * */
      queue.upsertJobScheduler(
        'computeAdvices',
        // Every day, at 01:01:01 of night
        {pattern: '1 1 1 * * 1-7'},
        {name: 'computeAdvices',
         data: {activity: 'computeAdvices'},
         opts: {}},
      );
      this.queues.set('computeAdvices', queue);

      this.workers.push(new Worker(
        'computeAdvices',
        async job => {
          console.log(`Processing job ${job.id} at ${new Date()} with data: ${job.data}`);
          Jobs.computeAdvices();
        },
        { connection: this.connection },
      ));
    });
  }
}

let cron = new Cron();
cron.init();
export default cron;

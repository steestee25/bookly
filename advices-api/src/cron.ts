import { Queue, Worker, Job } from 'bullmq';
import Jobs from './jobs';

class Cron {
  connection = {
    host: process.env.REDIS_HOSTNAME,
    port: Number.parseInt(process.env.REDIS_PORT||"6379"),
  };
  workers: Worker[] = [];
  queue: Queue = new Queue('my-cron-jobs', {
    connection: this.connection
  });

  async enqueue(jobId: string, jobData: object): Promise<Job> {
    return this.queue.add(jobId, jobData);
  }

  async init(): Promise<void> {
    return new Promise((acc, rej) => {
      // Upserting a job with a cron expression
      // Runs at 9:00 AM every Monday to Friday
      this.queue.upsertJobScheduler(
        'nighly-recomputation-of-advices',
        {pattern: '0 0 9 * * 1-5'},
        {name: 'recompute-advices',
         data: {},
         opts: {}},
      );

      this.workers.push(new Worker(
        'cron-jobs-worker',
        async job => {
          console.log(`Processing job ${job.id} at ${new Date()} with data: ${job.data}`);
          if (job.id == 'recompute-advices') {
            Jobs.computeAdvices();
          }
        },
        { connection: this.connection },
      ));
    });
  }
}

let cron = new Cron();
cron.init();
export default cron;

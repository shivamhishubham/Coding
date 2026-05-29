/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs/promises';
import path from 'path';
import { VideoJob } from '../src/types.js';

const DB_FILE = path.join(process.cwd(), 'jobs_db.json');

export class JobDatabase {
  private static lock = Promise.resolve();

  private static async init(): Promise<void> {
    try {
      await fs.access(DB_FILE);
    } catch {
      await fs.writeFile(DB_FILE, JSON.stringify({ jobs: [] }, null, 2));
    }
  }

  static async getAllJobs(): Promise<VideoJob[]> {
    await this.init();
    try {
      const content = await fs.readFile(DB_FILE, 'utf-8');
      const data = JSON.parse(content);
      return data.jobs || [];
    } catch (err) {
      console.error('Failed to read jobs database', err);
      return [];
    }
  }

  static async getJob(id: string): Promise<VideoJob | null> {
    const jobs = await this.getAllJobs();
    return jobs.find(job => job.id === id) || null;
  }

  static async saveJob(job: VideoJob): Promise<VideoJob> {
    return this.runLocked(async () => {
      await this.init();
      const jobs = await this.getAllJobs();
      const index = jobs.findIndex(j => j.id === job.id);
      if (index > -1) {
        jobs[index] = job;
      } else {
        jobs.push(job);
      }
      await fs.writeFile(DB_FILE, JSON.stringify({ jobs }, null, 2));
      return job;
    });
  }

  static async deleteJob(id: string): Promise<boolean> {
    return this.runLocked(async () => {
      await this.init();
      const jobs = await this.getAllJobs();
      const filtered = jobs.filter(j => j.id !== id);
      if (filtered.length === jobs.length) return false;
      await fs.writeFile(DB_FILE, JSON.stringify({ jobs: filtered }, null, 2));
      return true;
    });
  }

  private static async runLocked<T>(fn: () => Promise<T>): Promise<T> {
    const nextLock = this.lock.then(fn);
    this.lock = nextLock.then(() => {}, () => {});
    return nextLock;
  }
}

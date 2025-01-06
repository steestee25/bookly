import {createClient, RedisClientType, RedisModules, RedisFunctions, RedisScripts} from 'redis';
import crypto from 'crypto';
import child_process from 'child_process';

export class Cache {
  connectionString(): string {
    const hostname = (process.env.REDIS_HOSTNAME||"localhost");
    const port = (process.env.REDIS_PORT||"6379");
    return `redis://${hostname}:${port}`;
  };
  get_client(): Promise<RedisClientType<RedisModules, RedisFunctions, RedisScripts>> {
    return createClient({
      url: this.connectionString()
    }).connect();
  };
  download_file(url: string, dest: string): Promise<string> {
    return new Promise((acc, rej) => {
      let command = `wget -O ${dest}  '${url}'`;
      child_process.exec(command, (error) => {
        if (error) {
          rej(error);
        } else {
          acc(dest);
        }
      });
    });
  };
  cache_json_request(url: string): Promise<any> {
    return new Promise((acc, rej) => {
      this.get_client()
      .then(client => {
        client.get(url)
        .then(obj => {
          if (obj === null) {
            fetch(url)
            .then((res) => res.text())
            .then(text => JSON.parse(text))
            .then((json) => {
              client.set(url, JSON.stringify(json))
              .then(() => acc(json))
              .catch(rej);
            })
            .catch(rej);
          } else {
            acc(JSON.parse(obj));
          }
        })
        .catch(rej);
      })
      .catch(rej);
    });
  };
  cache_file_request(url: string, ext: string): Promise<any> {
    return new Promise((acc, rej) => {
      this.get_client()
      .then(client => {
        client.get(url)
        .then(obj => {
          if (obj === null) {
            const ID = crypto.createHash('sha256').update(url).digest('hex');
            const cache_path = (process.env.CACHE_PATH||"/tmp");
            const filepath = `${cache_path}/books-api-svc-${ID}.${ext}`;
            console.log(filepath);
            this.download_file(url, filepath).then(() => {
              client.set(url, filepath)
              .then(() => acc(filepath))
              .catch(rej);
            }).catch(rej);
          } else {
            acc(obj);
          }
        })
        .catch(rej);
      })
      .catch(rej);
    });
  };
};

export default new Cache();

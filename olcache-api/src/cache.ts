import {createClient, RedisClientType, RedisModules, RedisFunctions, RedisScripts} from 'redis';
import child_process from 'child_process';
import fs from "fs";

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
  cache_file_request(encoded_url: string, decoded_url: string, format: string): Promise<any> {
    return new Promise((acc, rej) => {
      this.get_client()
      .then(client => {
        client.on("error", function(error) {
          console.error(error);
        });
        client.get(decoded_url)
        .then(obj => {
          if (obj === null) {
            const cache_path = (process.env.CACHE_PATH||"/tmp");
            const filepath = `${cache_path}/olcache-${encoded_url}.${format}`;
            console.log(`Caching ${filepath}`);
            this.download_file(decoded_url, filepath).then(() => {
              client.set(decoded_url, filepath)
              .then(() => acc(filepath))
              .catch(rej);
            }).catch(rej);
          } else {
            const filepath = obj;
            if (!fs.existsSync(filepath)) {
              console.log(`Caching ${filepath}`);
              this.download_file(decoded_url, filepath).then(() => {
                client.set(decoded_url, filepath)
                .then(() => acc(filepath))
                .catch(rej);
              }).catch(rej);
            } else {
              acc(filepath);
            }
          }
        })
        .catch(rej);
      })
      .catch(rej);
    });
  };
};

export default new Cache();

import security from './security';

export class Cache {
  file_request(url: string, format: string): Promise<Blob> {
    return new Promise((acc, rej) => {
      const endpoint = process.env.OLCACHE_ENDPOINT||"http://localhost:3004";
      const encoded_url = Buffer.from(url).toString('base64');
      const request_url = `${endpoint}/api/cache/${format}/${encoded_url}`;
      const token = security.Generate.apiJwt();
      fetch(request_url, {
        headers: new Headers({
          'Authorization': token, 
        })}).then(response => response.blob()).then(acc).catch(rej);
    });
  }
  json_request(url: string): Promise<any> {
    return new Promise((acc, rej) => {
      const endpoint = process.env.OLCACHE_ENDPOINT||"http://localhost:3004";
      const encoded_url = Buffer.from(url).toString('base64').replace(new RegExp("/", 'g'), "-");
      console.log(url);
      console.log(encoded_url);
      const request_url = `${endpoint}/api/cache/json/${encoded_url}`;
      const token = security.Generate.apiJwt();
      fetch(request_url, {
        headers: new Headers({
          'Authorization': token, 
        })}).then(response => {
          if (response.ok) {
            return response.json();
          }
          return {};
        }).then(acc).catch(rej);
    });
  }
};

export default new Cache();

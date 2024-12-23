// src/index.ts
import express, { Express, Request, Response } from "express";
import React from 'react';
import { renderToString } from 'react-dom/server';
import HelloWorld, {HelloWorldProps} from './pages/HelloWorld';
import html from './html';
import dotenv from "dotenv";
import Api from './api';
dotenv.config();

const port = process.env.PORT || 3000;
const app: Express = express();

app.use(express.static('dist'));

app.get('/', (req: Request, res: Response) => {
  let props: HelloWorldProps = {
    books: "",
    users: "",
    readings: "",
    advices: ""
  };
  fetch(`${Api.books}/api`)
  .then(reply => reply.json())
  .then(reply => {
    props.books = JSON.stringify(reply);
  }).catch((err: any) => {
    props.books = `request failed: ${err}`;
  }).then(() => {
    fetch(`${Api.users}/api`)
    .then(reply => reply.json())
    .then(reply => {
      props.users = JSON.stringify(reply);
    }).catch((err: any) => {
      props.users = `request failed: ${err}`;
    }).then(() => {
      fetch(`${Api.readings}/api`)
      .then(reply => reply.json())
      .then(reply => {
        props.readings = JSON.stringify(reply);
      }).catch((err: any) => {
        props.readings = `request failed: ${err}`;
      }).then(() => {
        fetch(`${Api.advices}/api`)
        .then(reply => reply.json())
        .then(reply => {
          props.advices = JSON.stringify(reply);
        }).catch((err: any) => {
          props.advices = `request failed: ${err}`;
        }).then(() => {
          const body = renderToString(React.createElement(HelloWorld, props));
          res.send(
            html({
              body
            })
          );
        });
      });
    });
  });
})

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});

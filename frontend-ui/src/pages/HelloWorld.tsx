import React from 'react';

export interface HelloWorldProps {
  books: String,
  users: String,
  readings: String,
  advices: String
};

export default class HelloWorld extends React.Component<HelloWorldProps> {
  constructor(props: any) {
    super(props);
  }

  render() {
    return (
      <div>
      <h1>GET books.bookly.info</h1>
      <p>{JSON.stringify(this.props.books)}</p>
      <h1>GET users.bookly.info</h1>
      <p>{JSON.stringify(this.props.users)}</p>
      <h1>GET readings.bookly.info</h1>
      <p>{JSON.stringify(this.props.readings)}</p>
      <h1>GET advices.bookly.info</h1>
      <p>{JSON.stringify(this.props.advices)}</p>
      </div>
    );
  }
}

const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand,
ScanCommand, UpdateCommand } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');
const app = express();
const client = new DynamoDBClient({ region: process.env.REGION });
const docClient = DynamoDBDocumentClient.from(client);
const TABLE_NAME = 'todos';
// GraphQL schema definition
const typeDefs = `#graphql
type Todo { id: ID! name: String!
description: String completed: Boolean! }
type Query { getTodos: [Todo] }
type Mutation {
addTodo(name: String!, description: String): Todo
toggleTodo(id: ID!): Todo }`
// Resolvers — functions that fetch or modify data
const resolvers = {
Query: {
getTodos: async () => {
const result = await docClient.send(
new ScanCommand({ TableName: TABLE_NAME }));
return result.Items || [];
},
},
Mutation: {
addTodo: async (_, { name, description }) => {
const newTodo = { id: uuidv4(), name,
description, completed: false };
await docClient.send(new PutCommand(
{ TableName: TABLE_NAME, Item: newTodo }));
return newTodo;
},
toggleTodo: async (_, { id }) => {
const result = await docClient.send(new UpdateCommand({
TableName: TABLE_NAME, Key: { id },
UpdateExpression: 'SET completed = :c',
ExpressionAttributeValues: { ':c': true },
ReturnValues: 'ALL_NEW' }));
return result.Attributes;
},
},
};
const server = new ApolloServer({ typeDefs, resolvers });
app.use(require('body-parser').json());
async function startServer() {
await server.start();
app.use('/graphql', expressMiddleware(server));
}
startServer();
module.exports.handler = require('serverless-http')(app);
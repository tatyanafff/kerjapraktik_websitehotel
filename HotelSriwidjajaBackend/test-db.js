const { MongoClient } = require('mongodb');
require('dotenv').config();

async function test() {
  const client = new MongoClient(process.env.MONGODB_URI, { 
    connectTimeoutMS: 5000,
    serverSelectionTimeoutMS: 5000
  });
  try {
    console.log('Testing connection to:', process.env.MONGODB_URI.split('@')[1]);
    await client.connect();
    console.log('Success!');
  } catch (e) {
    console.error('Failed:', e.message);
  } finally {
    await client.close();
  }
}

test();

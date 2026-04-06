const { MongoClient } = require('mongodb');
const fs = require('fs');

async function run() {
  const client = new MongoClient('mongodb+srv://jal:12345@cluster0.1klinyq.mongodb.net/ALLINDIA?retryWrites=true&w=majority&appName=Cluster0');
  await client.connect();
  const db = client.db();
  const col = db.collection('PINCODE');
  const doc = await col.findOne();
  fs.writeFileSync('sample.json', JSON.stringify(doc, null, 2));
  console.log('Sample written to sample.json');
  await client.close();
}

run().catch(console.error);

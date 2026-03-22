const { Pinecone } = require('@pinecone-database/pinecone');

let pinecone = null;
let pineconeIndex = null;

const connectPinecone = () => {
  if (!process.env.PINECONE_API_KEY) {
    console.warn('PINECONE_API_KEY is not defined. Pinecone search will be disabled. Create an index on Pinecone (dimension 768) and set PINECONE_API_KEY in .env.');
    return;
  }

  try {
    pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
    const indexName = process.env.PINECONE_INDEX_NAME || 'ai-notes-locker';
    pineconeIndex = pinecone.index(indexName);
    console.log(`Pinecone client initialized for index: ${indexName}`);
  } catch (error) {
    console.error('Pinecone Connection Error:', error);
  }
};

const getPineconeIndex = () => pineconeIndex;

module.exports = { connectPinecone, getPineconeIndex };

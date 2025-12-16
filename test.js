// Install the assemblyai package by executing the command "npm install assemblyai"

const { AssemblyAI } = require('assemblyai');

const client = new AssemblyAI({
  apiKey: "ee51b3ec64bd4808aabb850ca08b8e12",
});

 const audioFile = "./deneme.mp3";
//const audioFile = 'https://assembly.ai/wildfires.mp3'

const params = {
  audio: audioFile,
  speech_models: ["universal"],
  "language_code": "tr",
};

const run = async () => {
  const transcript = await client.transcripts.transcribe(params);

  console.log(transcript.text);
};

run();
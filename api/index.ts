import express, { Request, Response } from 'express';
import 'dotenv/config';
import { mkdir } from 'node:fs';
import cors from 'cors';
import blog from './endpoints/blog';
import audio from './endpoints/audio';
import { downloadsFolder, archivePrepFolder, bucket, initBucket } from './config/gcs';
import payments from './endpoints/payments';
import './config/stripe';
import './config/multer';
import { getCurrentId } from './tools/utils';
import jwt from 'jsonwebtoken';
import { email } from './config/email';

// Express config
const app = express();
app.use(cors());
app.use(/^(?!\/payments\/send\-link\-email).*$/, express.json()); // filtered because the webhook cannot use this middleware

app.use('/audio', audio);
app.use ('/payments', payments);
app.use('/blog', blog);
app.get('/health', (_: Request, res: Response) => res.status(200).send());

app.listen(8080, async () => {
  // TODO: fail if the secrets aren't there
  console.info('Server configuration starting...');
  await Promise.all([
    mkdir(downloadsFolder, () => console.info(`💾 Downloads folder created at ${downloadsFolder}`)),
    mkdir(archivePrepFolder, () => console.info(`🗄️ Archive prep folder created at ${archivePrepFolder}`))
  ]);
  console.info('Getting storage bucket...');
  initBucket();
  console.info(`🪣 Bucket retrieved (name: ${bucket.name})`);

  if (await email.verify()) {
    console.info('📫 Email connection ready to go!');
  } else {
    console.error('❌ Error connecting to the email service. Shutting down.');
    return;
  }
  
  await getCurrentId();
  console.info('Server ready to go! 👌');
})
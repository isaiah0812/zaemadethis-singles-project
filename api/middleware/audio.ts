import { NextFunction, Request, Response } from "express";
import { AudioFormats, BitRates } from "../endpoints/audio";

export const validateSave = (req: Request, res: Response, next: NextFunction) => {
    // Error out if the files don't show up
    if (!req.files || Array.isArray(req.files)) {
      console.info('Request:', req);
      console.error(`Request files isn't an array for some reason: ${req.files ? JSON.stringify(req.files, null, 2) : req.files} `);
      res.status(500).send('Server error. Check logs.');
      return;
    }

    const { audio: audios, cover: covers, tags: tagForms } = req.files;
    
    // Form validation
    if (!audios || !audios[0]) {
      res.status(400).send('audio field required');
      return;
    }

    if (!covers || !covers[0]) {
      res.status(400).send('covers field required');
      return;
    }

    if (!tagForms || !tagForms[0]) {
      res.status(400).send('tags field required');
      return;
    }

    const audio = audios[0];
    const cover = covers[0];
    const tagForm = tagForms[0];

    if (audio.mimetype.toLowerCase() !== 'audio/wav') {
      res.status(400).send('audio file must be wav file');
      return;
    }

    if (!(['image/jpeg', 'image/png'].includes(cover.mimetype.toLowerCase()))) {
      res.status(400).send('cover art file must be jpeg or png file');
    }

    if (tagForm.mimetype.toLowerCase() !== 'application/json') {
      res.status(400).send('tags file must be json file');
      return;
    }

    next();
}

export const validateDownload = (req: Request, res: Response, next: NextFunction) => {
  const { format, bitRate } = req.query;

  if (!format) {
    res.status(400).send('format required');
    return;
  }

  if (!Object.values(AudioFormats).includes(format.toString().toLowerCase() as AudioFormats)) {
    res.status(400).send('invalid format');
    return;
  }

  if (format === AudioFormats.MP3) {
    if (!bitRate) {
      res.status(400).send('bitRate required when format is mp3');
      return;
    }
  
    if (!Object.values(BitRates).includes(parseFloat(bitRate!.toString()))) {
      res.status(400).send('invalid bitRate');
      return;
    }
  }

  next();
}
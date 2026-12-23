import sharp from 'sharp';const [,,a,b,w=1400]=process.argv;await sharp(a).resize(+w).jpeg({quality:88}).toFile(b);

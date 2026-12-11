import { z } from 'zod';
import { download } from '@/lib/download.js';
import { fileMapType, imageMapType, postArticleBodyType, postFileBodyType, postImageBodyType, postInfoType } from './types.js';
import type { XHRResult } from '@/lib/xhr.js';
import { createZipData, type ZipCallbackType } from '@/lib/zip.js';
import { htmlWrapper } from '@/lib/html-wapper.js';
import { ZipDeflate, ZipPassThrough } from 'fflate/browser';
import { Buffer } from 'buffer';

export function parse(postInfo: z.infer<typeof postInfoType>) {
  const { creatorId, updatedDatetime, title, coverImageUrl, type, id, user } = postInfo.body.post;
  const updated = new Date(updatedDatetime);
  const typedContent = postInfo.body.post.body;
  return {
    id,
    user,
    creatorId,
    updated,
    title,
    coverImageUrl,
    type,
    body: typedContent,
  } as const;
}

export type FileValueType = z.infer<typeof fileMapType>[string] & { data: XHRResult; } ;
export async function loadFileMap(fileMap: z.infer<typeof fileMapType>) {
  const keys = Object.keys(fileMap) as Array<keyof z.infer<typeof fileMapType>>;
  const fileMaps = await Promise.all(keys.map(async (key) => {
    const file = fileMap[key]!;
    return {
      ...file,
      data: await download(file.url),
    } as const;
  }));

  return fileMaps.reduce((state, fileMap) => {
    return {
      ...state,
      [fileMap.id]: fileMap
    } as const;
  }, {} as Record<string, FileValueType>);
}



export type ImageValueType = z.infer<typeof imageMapType>[string] & { data: XHRResult; thumbData: XHRResult; };
async function loadImageMap(imageMap: z.infer<typeof imageMapType>) {
  const keys = Object.keys(imageMap) as Array<keyof z.infer<typeof imageMapType>>;
  const imageMaps = await Promise.all(keys.map(async (key) => {
    const image = imageMap[key]!;
    return {
      ...image,
      data: await download(image.originalUrl),
      thumbData: await download(image.thumbnailUrl),
    } as const;
  }));

    return imageMaps.reduce((state, imageMap) => {
    return {
      ...state,
      [imageMap.id]: imageMap
    } as const;
  }, {} as Record<string, ImageValueType>);
}

function createFilePath(file: FileValueType): string {
  return `files/${file.id}.${file.extension}`;
}

function createImagePath(image: ImageValueType): string {
  return `images/${image.id}.${image.extension}`;
}

function createThumbImagePath(image: ImageValueType): string {
  return `thumbs/${image.id}.${image.extension}`;
}

export async function constructFile(fileBody: z.infer<typeof postFileBodyType>, abortSignal: AbortSignal) {
  const text = fileBody.text;
  const resolvedFileMap = (await Promise.all(fileBody.files.map(async (file): Promise<FileValueType> => {
    const data = await download(file.url);
    return {
      ...file,
      size: data.data.size,
      data: data,
    } as const;
  }))).reduce((state, file) => {
    return {
      ...state,
      [file.id]: file,
    };
  }, {} as Record<string, FileValueType>);

  return {
    type: 'file',
    text,
    fileMap: resolvedFileMap
  } as const;
}

export async function constructImage(imageBody: z.infer<typeof postImageBodyType>, abortSignal: AbortSignal) {
  const text = imageBody.text;

    const resolvedImageMap = (await Promise.all(imageBody.images.map(async (image): Promise<ImageValueType> => {
      const data = await download(image.originalUrl);
      const thumbData = await download(image.thumbnailUrl);
      return {
        ...image,
        data: data,
        thumbData: thumbData
      } as const;
    }))).reduce((state, image) => {
      return {
        ...state,
        [image.id]: image,
      };
    }, {} as Record<string, ImageValueType>);

  return {
    type: 'image',
    text,
    imageMap: resolvedImageMap
  } as const;
}


export async function constructArticle(articleBody: z.infer<typeof postArticleBodyType>, abortSignal: AbortSignal) {
  const { blocks, embedMap: _, fileMap, imageMap, urlEmbedMap } = articleBody;
  const [resolvedFileMap, resolvedImageMap] = await Promise.all([loadFileMap(fileMap), loadImageMap(imageMap)]);
  const elements = blocks.map((block): HTMLElement => {
    switch (block.type) {
      case 'p':
        const paragraph = document.createElement('p');
        paragraph.innerText = block.text;
        return paragraph;
      case 'header':
        const header = document.createElement('header');
        header.innerText = block.text;
        return header;

      case 'file':
        const file = resolvedFileMap[block.fileId];
        if (file === undefined) {
          throw new Error('fileId entry not defined');
        }
        const fileAnchor = document.createElement('a');
        const fileLink = createFilePath(file);
        fileAnchor.href = fileLink;
        fileAnchor.innerText = file.name;
        return fileAnchor;

      case 'image':
        const image = resolvedImageMap[block.imageId];
        if (image === undefined) {
          throw new Error('imageId entry not defined');
        }
        const imageAnchor = document.createElement('a');
        const img = document.createElement('img');
        imageAnchor.appendChild(img);
        const imageLink = createImagePath(image);
        const thumbLink = createThumbImagePath(image);
        img.src = thumbLink;
        imageAnchor.href = imageLink;
        return imageAnchor;

      case 'url_embed':
        const urlEmbed = urlEmbedMap[block.urlEmbedId];
        if (urlEmbed === undefined) {
          throw new Error('urlEmbedId entry not defined');
        }
        const urlEmbedAnchor = document.createElement('a');
        const div = document.createElement('div');

        urlEmbedAnchor.appendChild(div);
        if (urlEmbed.html !== undefined) {
          div.innerHTML = urlEmbed.html;
          return urlEmbedAnchor;
        }
        if (urlEmbed.url !== undefined) {
          urlEmbedAnchor.href = urlEmbed.url;
          div.innerText = urlEmbed.host!;
        }
        return urlEmbedAnchor;

      case 'embed':
        throw new Error('embed type not supported');
    }
  });
  const root = document.createElement('div');
  elements.forEach((child) => root.appendChild(child));
  const html = htmlWrapper(root);

  return {
    type: 'article',
    html,
    fileMap: resolvedFileMap,
    imageMap: resolvedImageMap,
  } as const;
}

type ZipArgsType = Awaited<ReturnType<typeof constructArticle> | ReturnType<typeof constructFile> | ReturnType<typeof constructImage>>;
export async function toZip(data: ZipArgsType, url?: string, signal?: AbortSignal) {

  const generator: ZipCallbackType = async (zip) => {
    if (url !== undefined) {
      const urlFile = new ZipDeflate('url.txt');
      zip.add(urlFile);
      urlFile.push(Buffer.from(`${url}\n`), true);
    }

    if (data.type === 'article') {
      const html = new ZipDeflate('message.html');
      zip.add(html);
      html.push(Buffer.from(data.html), true);
      const fileKeys = Object.keys(data.fileMap);
      for (const key of fileKeys) {
        const file = data.fileMap[key]!;
        const fileEntry = new ZipPassThrough(`files/${file.data.filename ?? `${file.name}.${file.extension}`}`);
        zip.add(fileEntry);
        for await (const chunk of file.data.data.stream()) {
          fileEntry.push(chunk, false);
        }
        fileEntry.push(new Uint8Array(0), true);
      }
      const imageKeys = Object.keys(data.imageMap);
      for (const key of imageKeys) {
        const image = data.imageMap[key]!;
        const imageEntry = new ZipPassThrough(`images/${image.data.filename ?? `${image.id}.${image.extension}`}`);
        zip.add(imageEntry);
        for await (const chunk of image.data.data.stream()) {
          imageEntry.push(chunk, false);
        }
        imageEntry.push(new Uint8Array(0), true);
      }
    } else if (data.type === 'file') {
      const message = new ZipDeflate('message.txt');
      zip.add(message);
      message.push(Buffer.from(data.text), true);
      const fileKeys = Object.keys(data.fileMap);
      for (const key of fileKeys) {
        const file = data.fileMap[key]!;
        const fileEntry = new ZipPassThrough(`files/${file.data.filename ?? `${file.name}.${file.extension}`}`);
        zip.add(fileEntry);
        for await (const chunk of file.data.data.stream()) {
          fileEntry.push(chunk, false);
        }
        fileEntry.push(new Uint8Array(0), true);
      }
    } else if (data.type === 'image') {
      const message = new ZipDeflate('message.txt');
      zip.add(message);
      message.push(Buffer.from(data.text), true);
      const imageKeys = Object.keys(data.imageMap);
      for (const key of imageKeys) {
        const image = data.imageMap[key]!;
        const imageEntry = new ZipPassThrough(`images/${image.data.filename ?? `${image.id}.${image.extension}`}`);
        zip.add(imageEntry);
        for await (const chunk of image.data.data.stream()) {
          imageEntry.push(chunk, false);
        }
        imageEntry.push(new Uint8Array(0), true);
      }
    } else {
      throw new Error();
    }
    zip.end();
  }

  const zipChunk: Array<Blob> = [];
  for await (const chunk of createZipData(generator)) {
    if (signal?.aborted) {
      throw new Error('user cancel');
    }
    zipChunk.push(chunk);
  }

  return new Blob(zipChunk);
}

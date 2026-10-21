import { type Plugin, type PluginBuild } from 'esbuild';
import postcss from 'postcss';
import tailwindcss from '@tailwindcss/postcss';
import { readFile } from 'node:fs/promises';

export function tailwindCssPlugin(): Plugin {
  const processor = postcss([tailwindcss()]);
  const plugin: Plugin = {
    name: 'tailwindCssPlugin',
    async setup(build: PluginBuild): Promise<void> {
      build.onLoad({ filter: /\.css$/ }, async (args) => {
        const css = await readFile(args.path, 'utf8');
        const result = await processor.process(css, { from: args.path });
        return {
          contents: result.css,
          loader: 'text'
        };
      });
    }
  };

  return plugin;
}


